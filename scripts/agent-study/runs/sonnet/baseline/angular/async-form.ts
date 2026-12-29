import { Component, computed, signal } from '@angular/core';

type Availability = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

@Component({
  selector: 'app-async-form',
  standalone: true,
  template: `
    <form (submit)="submit($event)" novalidate>
      <div class="field">
        <label for="su-username">Username</label>
        <input
          id="su-username"
          type="text"
          autocomplete="username"
          [value]="username()"
          [attr.aria-invalid]="status() === 'taken' || status() === 'invalid'"
          aria-describedby="su-username-msg"
          (input)="onUsername($any($event.target).value)"
        />
        <div id="su-username-msg" class="msg" [class.ok]="status() === 'available'" [class.err]="status() === 'taken' || status() === 'invalid'" aria-live="polite">
          @switch (status()) {
            @case ('checking') { Checking availability... }
            @case ('available') { Username is available. }
            @case ('taken') { Username is already taken. }
            @case ('invalid') { Use at least 3 letters, numbers or underscores. }
            @default { Choose a username. }
          }
        </div>
      </div>
      <div class="field">
        <label for="su-password">Password</label>
        <input id="su-password" type="password" autocomplete="new-password" [value]="password()" (input)="password.set($any($event.target).value)" />
      </div>
      <button type="submit" class="btn" [disabled]="!canSubmit()">Sign up</button>
      @if (done()) {
        <p role="status" class="ok">Account created for {{ username() }}.</p>
      }
    </form>
  `,
  styles: [`
    form { max-width: 320px; display: flex; flex-direction: column; gap: 14px; }
    .field { display: flex; flex-direction: column; gap: 4px; }
    label { font-weight: 600; }
    input { font: inherit; padding: 8px 10px; border: 1px solid #888; border-radius: 6px; }
    input[aria-invalid=true] { border-color: #b91c1c; }
    input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 1px; }
    .msg { font-size: .875rem; color: #555; min-height: 1.2em; }
    .msg.ok, p.ok { color: #166534; }
    .msg.err { color: #b91c1c; }
    .btn { font: inherit; padding: 8px 16px; border: 0; border-radius: 6px; background: #1d4ed8; color: #fff; cursor: pointer; }
    .btn:disabled { background: #9ca3af; cursor: not-allowed; }
    .btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  `],
})
export class AsyncForm {
  username = signal('');
  password = signal('');
  status = signal<Availability>('idle');
  done = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private reqId = 0;
  private taken = ['admin', 'root', 'user', 'test', 'mani'];

  canSubmit = computed(() => this.status() === 'available' && this.password().length >= 8);

  private mockCheck(name: string): Promise<boolean> {
    return new Promise((resolve) => setTimeout(() => resolve(!this.taken.includes(name.toLowerCase())), 700));
  }

  onUsername(v: string) {
    this.username.set(v);
    this.done.set(false);
    clearTimeout(this.timer);
    const id = ++this.reqId;
    if (!v) { this.status.set('idle'); return; }
    if (!/^\w{3,}$/.test(v)) { this.status.set('invalid'); return; }
    this.status.set('checking');
    this.timer = setTimeout(async () => {
      const ok = await this.mockCheck(v);
      if (id === this.reqId) this.status.set(ok ? 'available' : 'taken');
    }, 300);
  }

  submit(e: Event) {
    e.preventDefault();
    if (this.canSubmit()) this.done.set(true);
  }
}
