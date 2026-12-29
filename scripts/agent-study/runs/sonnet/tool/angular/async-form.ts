import { Component, computed, signal } from '@angular/core';

type Availability = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

@Component({
  selector: 'app-async-form',
  standalone: true,
  template: `
    <form (submit)="submit($event)" novalidate>
      <h2>Sign up</h2>

      <div class="field">
        <label for="su-username">Username</label>
        <input
          id="su-username"
          name="username"
          type="text"
          autocomplete="username"
          required
          [value]="username()"
          [attr.aria-invalid]="status() === 'taken' || status() === 'invalid'"
          aria-describedby="su-username-msg"
          (input)="onUsername($event)"
        />
        <p id="su-username-msg" class="msg" [class.error]="status() === 'taken' || status() === 'invalid'" role="status" aria-live="polite">
          {{ message() }}
        </p>
      </div>

      <div class="field">
        <label for="su-email">Email</label>
        <input id="su-email" name="email" type="email" autocomplete="email" required />
      </div>

      <button type="submit" class="btn" [disabled]="!canSubmit()">Create account</button>
      @if (done()) {
        <p role="status">Account created for {{ username() }}.</p>
      }
    </form>
  `,
  styles: [`
    form { max-width: 320px; color: #111; }
    .field { margin-bottom: 12px; }
    label { display: block; font-weight: 600; margin-bottom: 4px; }
    input { width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #555; border-radius: 6px; font: inherit; }
    input:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    input[aria-invalid='true'] { border-color: #b42318; }
    .msg { min-height: 1.4em; margin: 4px 0 0; font-size: .875rem; }
    .msg.error { color: #b42318; }
    .btn { padding: 8px 16px; border: 1px solid #1a56db; border-radius: 6px; background: #1a56db; color: #fff; font: inherit; cursor: pointer; }
    .btn:disabled { background: #6b7280; border-color: #6b7280; cursor: not-allowed; }
    .btn:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
  `],
})
export class AsyncFormComponent {
  username = signal('');
  status = signal<Availability>('idle');
  done = signal(false);
  private token = 0;
  private timer?: ReturnType<typeof setTimeout>;

  message = computed(() => {
    switch (this.status()) {
      case 'checking': return 'Checking availability...';
      case 'available': return 'Username is available.';
      case 'taken': return 'That username is already taken.';
      case 'invalid': return 'Use at least 3 letters, numbers or underscores.';
      default: return '';
    }
  });

  canSubmit = computed(() => this.status() === 'available');

  onUsername(e: Event) {
    const value = (e.target as HTMLInputElement).value;
    this.username.set(value);
    this.done.set(false);
    clearTimeout(this.timer);
    const id = ++this.token;
    if (!value) { this.status.set('idle'); return; }
    if (!/^\w{3,}$/.test(value)) { this.status.set('invalid'); return; }
    this.status.set('checking');
    this.timer = setTimeout(async () => {
      const taken = await this.mockCheck(value);
      if (id === this.token) this.status.set(taken ? 'taken' : 'available');
    }, 300);
  }

  private mockCheck(name: string): Promise<boolean> {
    const reserved = ['admin', 'root', 'user', 'test'];
    return new Promise((resolve) => setTimeout(() => resolve(reserved.includes(name.toLowerCase())), 600));
  }

  submit(e: Event) {
    e.preventDefault();
    if (this.canSubmit()) this.done.set(true);
  }
}
