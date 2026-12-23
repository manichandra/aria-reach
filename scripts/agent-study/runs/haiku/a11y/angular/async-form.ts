import { Component } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

const TAKEN_USERNAMES = ['admin', 'root', 'test', 'support'];

/** Mocked availability API. Replace with a real HTTP call. */
function mockCheckUsernameAvailable(username: string): Promise<boolean> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(!TAKEN_USERNAMES.includes(username.toLowerCase())), 700),
  );
}

function usernameAvailable(): AsyncValidatorFn {
  return (control: AbstractControl): Promise<ValidationErrors | null> => {
    const value = (control.value ?? '').trim();
    if (!value) {
      return Promise.resolve(null);
    }
    return mockCheckUsernameAvailable(value).then((ok) => (ok ? null : { taken: true }));
  };
}

/**
 * Sign-up form. The username is checked against a mocked async API. While the
 * check runs, the status is announced politely, and the submit button stays
 * disabled until the username is confirmed available. Each field has a visible
 * label, aria-invalid, and error text linked with aria-describedby.
 */
@Component({
  selector: 'app-async-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="signup">
      <h2>Create your account</h2>

      <div class="field">
        <label for="username">Username</label>
        <input
          id="username"
          type="text"
          formControlName="username"
          autocomplete="username"
          aria-describedby="username-hint username-status username-error"
          [attr.aria-invalid]="usernameInvalid ? 'true' : null"
        />
        <p id="username-hint" class="hint">
          3 or more letters, numbers or underscores.
        </p>
        <p id="username-status" class="hint" role="status" aria-live="polite">
          @if (username.pending) {
            Checking availability…
          } @else if (username.valid && username.dirty) {
            Username is available.
          }
        </p>
        <p id="username-error" class="error">{{ usernameError }}</p>
      </div>

      <div class="field">
        <label for="email">Email</label>
        <input
          id="email"
          type="email"
          formControlName="email"
          autocomplete="email"
          aria-describedby="email-error"
          [attr.aria-invalid]="emailInvalid ? 'true' : null"
        />
        <p id="email-error" class="error">{{ emailError }}</p>
      </div>

      <div class="field">
        <label for="password">Password</label>
        <input
          id="password"
          type="password"
          formControlName="password"
          autocomplete="new-password"
          aria-describedby="password-hint password-error"
          [attr.aria-invalid]="passwordInvalid ? 'true' : null"
        />
        <p id="password-hint" class="hint">At least 12 characters.</p>
        <p id="password-error" class="error">{{ passwordError }}</p>
      </div>

      <button
        type="submit"
        class="submit"
        [disabled]="form.invalid || form.pending"
        aria-describedby="submit-hint"
      >
        Sign up
      </button>
      <p id="submit-hint" class="hint">
        {{ form.pending ? 'Waiting for the username check to finish.' : 'Complete all fields to continue.' }}
      </p>

      @if (submitted) {
        <p class="success" role="status">Account created for {{ username.value }}.</p>
      }
    </form>
  `,
  styles: [`
    .signup {
      max-width: 24rem;
      color: #1a1a1a;
      font-family: system-ui, sans-serif;
    }
    .field {
      margin-bottom: 1rem;
    }
    label {
      display: block;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }
    input {
      width: 100%;
      box-sizing: border-box;
      font: inherit;
      padding: 0.5rem;
      border: 2px solid #1a1a1a;
      border-radius: 4px;
    }
    input[aria-invalid='true'] {
      border-color: #b50909;
    }
    input:focus-visible,
    .submit:focus-visible {
      outline: 3px solid #1a4480;
      outline-offset: 2px;
    }
    .hint {
      font-size: 0.875rem;
      margin: 0.25rem 0 0;
      color: #1a1a1a;
    }
    .error {
      font-size: 0.875rem;
      margin: 0.25rem 0 0;
      color: #b50909;
      min-height: 1em;
    }
    .submit {
      font: inherit;
      padding: 0.625rem 1.25rem;
      border: 2px solid #1a4480;
      border-radius: 4px;
      background: #1a4480;
      color: #ffffff;
      cursor: pointer;
    }
    .submit:disabled {
      background: #595959;
      border-color: #595959;
      cursor: not-allowed;
    }
    .success {
      margin-top: 1rem;
      font-weight: 600;
    }
  `],
})
export class AsyncFormComponent {
  readonly form = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern(/^[A-Za-z0-9_]+$/),
      ],
      asyncValidators: [usernameAvailable()],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(12)],
    }),
  });

  submitted = false;

  get username(): FormControl<string> {
    return this.form.controls.username;
  }

  get usernameInvalid(): boolean {
    return this.username.touched && this.username.invalid && !this.username.pending;
  }

  get usernameError(): string {
    if (!this.usernameInvalid) {
      return '';
    }
    if (this.username.hasError('required')) return 'Enter a username.';
    if (this.username.hasError('minlength')) return 'Use at least 3 characters.';
    if (this.username.hasError('pattern')) return 'Use only letters, numbers and underscores.';
    if (this.username.hasError('taken')) return 'That username is taken. Try another.';
    return '';
  }

  get emailInvalid(): boolean {
    const c = this.form.controls.email;
    return c.touched && c.invalid;
  }

  get emailError(): string {
    if (!this.emailInvalid) return '';
    return this.form.controls.email.hasError('required')
      ? 'Enter an email address.'
      : 'Enter a valid email address.';
  }

  get passwordInvalid(): boolean {
    const c = this.form.controls.password;
    return c.touched && c.invalid;
  }

  get passwordError(): string {
    if (!this.passwordInvalid) return '';
    return this.form.controls.password.hasError('required')
      ? 'Enter a password.'
      : 'Password must be at least 12 characters.';
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.form.pending) {
      return;
    }
    this.submitted = true;
  }
}
