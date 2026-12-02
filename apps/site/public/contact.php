<?php
// Receives the contact form on sonasolanki.com and emails it to the site owner.
// Answers with JSON: {"ok": true} or {"ok": false, "error": "..."}.
declare(strict_types=1);

const RECIPIENT = 'iam@sonasolanki.com';
// Sent from the site's own domain so mail providers accept it; the visitor goes in Reply-To.
const SENDER = 'noreply@sonasolanki.com';
const MIN_SECONDS_BETWEEN_MESSAGES = 30;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, bool $ok, string $error = ''): never
{
    http_response_code($status);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error]);
    exit;
}

function field(string $key, int $max): string
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value)) {
        return '';
    }
    // Normalise and cap length. Control characters would let someone inject mail headers.
    $value = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? '');
    return mb_substr($value, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false, 'Method not allowed.');
}

// Only accept posts from this site's own pages.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== ($_SERVER['HTTP_HOST'] ?? '')) {
    respond(403, false, 'Forbidden.');
}

// Honeypot: real visitors never fill this in. Pretend it worked so bots move on.
if (field('website', 200) !== '') {
    respond(200, true);
}

$name = field('name', 100);
$email = field('email', 200);
$message = field('message', 5000);

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, false, 'Please fill in your name, a valid email and a message.');
}

// One message per visitor every half minute.
$stamp = sys_get_temp_dir() . '/ss-contact-' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'ss');
if (is_file($stamp) && time() - (int) filemtime($stamp) < MIN_SECONDS_BETWEEN_MESSAGES) {
    respond(429, false, 'Please wait a moment before sending another message.');
}

// SMTP settings live in smtp-config.php, one folder above the public website folder so the web can't
// reach it (it holds the sender mailbox password). Without that file this falls back to PHP's mail(),
// which works but is much more likely to land in spam.
$configFile = dirname($_SERVER['DOCUMENT_ROOT'] ?? __DIR__) . '/smtp-config.php';
$smtp = is_file($configFile) ? include $configFile : null;

if (is_array($smtp)) {
    require __DIR__ . '/phpmailer/Exception.php';
    require __DIR__ . '/phpmailer/PHPMailer.php';
    require __DIR__ . '/phpmailer/SMTP.php';

    try {
        $mailer = new PHPMailer\PHPMailer\PHPMailer(true);
        $mailer->isSMTP();
        $mailer->Host = (string) $smtp['host'];
        $mailer->Port = (int) $smtp['port'];
        $mailer->SMTPAuth = true;
        $mailer->Username = (string) $smtp['user'];
        $mailer->Password = (string) $smtp['pass'];
        $mailer->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS;
        $mailer->Timeout = 10;
        $mailer->CharSet = 'UTF-8';
        // A human-looking sender name: a display name that is itself a domain is a classic spam signal.
        $mailer->setFrom((string) $smtp['from'], 'Website contact form');
        $mailer->XMailer = ' '; // drop the PHPMailer advert header
        $mailer->addAddress(RECIPIENT);
        $mailer->addReplyTo($email, $name);
        $mailer->Subject = 'New message from ' . $name;
        $mailer->Body = "Name: $name\nEmail: $email\n\n$message\n";
        $mailer->send();
    } catch (Throwable $e) {
        error_log('contact.php SMTP failed: ' . $e->getMessage());
        respond(500, false, 'The message could not be sent.');
    }
} else {
    $subject = mb_encode_mimeheader('New message from ' . $name, 'UTF-8');
    $body = "Name: $name\nEmail: $email\n\n$message\n";
    $headers = [
        'From' => SENDER,
        'Reply-To' => $email,
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'X-Mailer' => 'sonasolanki.com contact form',
    ];

    if (!mail(RECIPIENT, $subject, $body, $headers)) {
        respond(500, false, 'The message could not be sent.');
    }
}

@touch($stamp);
respond(200, true);
