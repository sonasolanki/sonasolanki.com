import { TestBed } from '@angular/core/testing';
import { Notification } from './notification';

describe('Notification', () => {
  function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(Notification);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('shows the heading and has no dismiss button by default', () => {
    const el = render({ heading: 'Message sent' }).nativeElement as HTMLElement;
    expect(el.querySelector('.title')?.textContent).toContain('Message sent');
    expect(el.querySelector('button')).toBeNull();
  });

  it('adds a labelled dismiss button when dismissible, and emits when it is used', () => {
    const fixture = render({ heading: 'Saved', dismissible: true });
    const dismissed = vi.fn();
    fixture.componentInstance.dismissed.subscribe(dismissed);
    const button = (fixture.nativeElement as HTMLElement).querySelector(
      'button',
    )!;
    expect(button.getAttribute('aria-label')).toBe('Dismiss notification');
    button.click();
    expect(dismissed).toHaveBeenCalledOnce();
  });
});
