import { Component, ElementRef, ViewChild, computed, signal } from '@angular/core';

type UState = 'idle' | 'invalid' | 'checking' | 'available' | 'taken';

@Component({
  selector: 'app-async-form',
  standalone: true,
  template: `
    <form novalidate (submit)="onSubmit($event)" aria-labelledby="af-title">
      <h2 id="af-title">Create your account</h2>

      @if (errors().length && submitted()) {
        <div #summary class="summary" role="alert" tabindex="-1" aria-labelledby="af-sum-title">
          <h3 id="af-sum-title">There are {{ errors().length }} problems with your submission</h3>
          <ul>
            @for (er of errors(); track er.id) {
              <li><a [href]="'#' + er.id" (click)="focusField($event, er.id)">{{ er.text }}</a></li>
            }
          </ul>
        </div>
      }
      @if (done()) {
        <p class="success" role="status">Account created for {{ username() }}.</p>
      }

      <div class="field">
        <label for="af-username">Username</label>
        <input
          id="af-username"
          type="text"
          autocomplete="username"
          required
          aria-required="true"
          aria-describedby="af-username-msg"
          [attr.aria-invalid]="usernameBad() ? 'true' : null"
          [attr.aria-busy]="ustate() === 'checking'"
          [value]="username()"
          (input)="onUsername($event)"
          (blur)="onUsernameBlur()"
        />
        <div id="af-username-msg" class="msg" aria-live="polite" [class.bad]="usernameBad()" [class.good]="ustate() === 'available'">
          {{ usernameMessage() }}
        </div>
      </div>

      <div class="field">
        <label for="af-email">Email</label>
        <input
          id="af-email"
          type="email"
          autocomplete="email"
          required
          aria-required="true"
          aria-describedby="af-email-msg"
          [attr.aria-invalid]="emailError() ? 'true' : null"
          [value]="email()"
          (input)="email.set($any($event.target).value)"
        />
        <div id="af-email-msg" class="msg bad">{{ emailError() }}</div>
      </div>

      <div class="field">
        <label for="af-password">Password</label>
        <input
          id="af-password"
          type="password"
          autocomplete="new-password"
          required
          aria-required="true"
          aria-describedby="af-password-hint af-password-msg"
          [attr.aria-invalid]="passwordError() ? 'true' : null"
          [value]="password()"
          (input)="password.set($any($event.target).value)"
        />
        <div id="af-password-hint" class="msg">At least 8 characters.</div>
        <div id="af-password-msg" class="msg bad">{{ passwordError() }}</div>
      </div>

      <button type="submit" class="submit" [attr.aria-busy]="submitting()">
        {{ submitting() ? 'Checking...' : 'Sign up' }}
      </button>
    </form>
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, sans-serif; color: #1f2937; max-width: 24rem; }
      h2 { margin: 0 0 1rem; font-size: 1.3rem; }
      .field { margin-bottom: 1rem; }
      label { display: block; font-weight: 600; margin-bottom: 0.3rem; }
      input { width: 100%; box-sizing: border-box; font: inherit; min-height: 44px; padding: 0.5rem 0.75rem; color: #1f2937; background: #fff; border: 2px solid #4b5563; border-radius: 6px; }
      input[aria-invalid='true'] { border-color: #b91c1c; }
      input:focus-visible, .submit:focus-visible, .summary:focus-visible, .summary a:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
      .msg { min-height: 1.25rem; margin-top: 0.3rem; font-size: 0.875rem; color: #374151; }
      .msg.bad { color: #b91c1c; font-weight: 600; }
      .msg.good { color: #166534; font-weight: 600; }
      .submit { font: inherit; font-weight: 600; min-height: 44px; padding: 0.6rem 1.4rem; background: #1d4ed8; color: #fff; border: 2px solid transparent; border-radius: 6px; cursor: pointer; }
      .submit:hover { background: #1e40af; }
      .summary { margin-bottom: 1rem; padding: 0.75rem 1rem; border: 3px solid #b91c1c; border-radius: 6px; background: #fef2f2; }
      .summary h3 { margin: 0 0 0.4rem; font-size: 1rem; color: #7f1d1d; }
      .summary ul { margin: 0; padding-left: 1.2rem; }
      .summary a { color: #7f1d1d; }
      .success { padding: 0.75rem 1rem; background: #f0fdf4; border: 2px solid #166534; border-radius: 6px; color: #14532d; font-weight: 600; }
    `,
  ],
})
export class AsyncFormComponent {
  @ViewChild('summary') summary?: ElementRef<HTMLElement>;

  username = signal('');
  email = signal('');
  password = signal('');
  ustate = signal<UState>('idle');
  submitted = signal(false);
  submitting = signal(false);
  done = signal(false);

  private token = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private pending: Promise<void> | null = null;
  private readonly taken = ['admin', 'root', 'user', 'test', 'mani'];

  usernameBad = computed(() => this.ustate() === 'taken' || this.ustate() === 'invalid' || (this.submitted() && !this.username().trim()));
  usernameMessage = computed(() => {
    const u = this.username().trim();
    switch (this.ustate()) {
      case 'checking': return 'Checking availability...';
      case 'available': return u + ' is available.';
      case 'taken': return u + ' is already taken. Try another username.';
      case 'invalid': return 'Use 3 to 20 letters, numbers or underscores.';
      default: return this.submitted() && !u ? 'Enter a username.' : '';
    }
  });
  emailError = computed(() => {
    if (!this.submitted()) return '';
    const v = this.email().trim();
    if (!v) return 'Enter your email address.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.';
  });
  passwordError = computed(() => {
    if (!this.submitted()) return '';
    return this.password().length >= 8 ? '' : 'Password must be at least 8 characters.';
  });
  errors = computed(() => {
    const list: { id: string; text: string }[] = [];
    if (this.usernameBad() && this.usernameMessage()) list.push({ id: 'af-username', text: this.usernameMessage() });
    if (this.emailError()) list.push({ id: 'af-email', text: this.emailError() });
    if (this.passwordError()) list.push({ id: 'af-password', text: this.passwordError() });
    return list;
  });

  private mockApi(name: string): Promise<boolean> {
    return new Promise((res) => setTimeout(() => res(!this.taken.includes(name.toLowerCase())), 700));
  }

  private validFormat(u: string): boolean {
    return /^[A-Za-z0-9_]{3,20}$/.test(u);
  }

  onUsername(e: Event): void {
    this.username.set((e.target as HTMLInputElement).value);
    this.done.set(false);
    clearTimeout(this.timer);
    this.token++;
    this.pending = null;
    const u = this.username().trim();
    if (!u) { this.ustate.set('idle'); return; }
    if (!this.validFormat(u)) { this.ustate.set('idle'); return; }
    this.ustate.set('idle');
    this.timer = setTimeout(() => this.runCheck(), 500);
  }

  onUsernameBlur(): void {
    const u = this.username().trim();
    if (u && !this.validFormat(u)) this.ustate.set('invalid');
    else if (u && this.ustate() === 'idle') { clearTimeout(this.timer); this.runCheck(); }
  }

  private runCheck(): Promise<void> {
    const u = this.username().trim();
    const my = ++this.token;
    if (!this.validFormat(u)) { this.ustate.set('invalid'); return Promise.resolve(); }
    this.ustate.set('checking');
    this.pending = this.mockApi(u).then((ok) => {
      if (my === this.token) this.ustate.set(ok ? 'available' : 'taken');
    });
    return this.pending;
  }

  async onSubmit(e: Event): Promise<void> {
    e.preventDefault();
    this.submitted.set(true);
    this.done.set(false);
    this.submitting.set(true);
    const u = this.username().trim();
    if (u) {
      if (this.ustate() === 'checking' && this.pending) await this.pending;
      else if (this.ustate() === 'idle') await this.runCheck();
    }
    this.submitting.set(false);
    if (this.errors().length === 0 && this.ustate() === 'available') {
      this.done.set(true);
      this.submitted.set(false);
    } else {
      setTimeout(() => this.summary?.nativeElement.focus());
    }
  }

  focusField(e: Event, id: string): void {
    e.preventDefault();
    document.getElementById(id)?.focus();
  }
}
