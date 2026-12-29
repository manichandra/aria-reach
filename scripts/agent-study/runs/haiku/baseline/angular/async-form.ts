import { Component, Injectable, inject } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  ReactiveFormsModule,
  FormBuilder,
  Validators,
} from '@angular/forms';
import { Observable, delay, map, of } from 'rxjs';

// Mocked API: pretends these usernames are already taken.
@Injectable({ providedIn: 'root' })
export class UsernameApiService {
  private readonly taken = ['admin', 'root', 'alice', 'bob'];

  checkAvailability(username: string): Observable<boolean> {
    const isAvailable = !this.taken.includes(username.toLowerCase());
    return of(isAvailable).pipe(delay(800));
  }
}

@Component({
  selector: 'app-async-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" class="signup-form" novalidate>
      <h2>Create your account</h2>

      <label class="field">
        <span>Username</span>
        <input
          type="text"
          formControlName="username"
          autocomplete="username"
          [attr.aria-invalid]="username.invalid && username.touched"
          aria-describedby="username-status"
        />
      </label>
      <p id="username-status" class="status" aria-live="polite">
        @if (username.pending) {
          Checking availability...
        } @else if (username.touched && username.hasError('required')) {
          Username is required.
        } @else if (username.touched && username.hasError('minlength')) {
          Username must be at least 3 characters.
        } @else if (username.touched && username.hasError('taken')) {
          That username is already taken.
        } @else if (username.valid) {
          Username is available.
        }
      </p>

      <label class="field">
        <span>Email</span>
        <input type="email" formControlName="email" autocomplete="email" />
      </label>

      <label class="field">
        <span>Password</span>
        <input type="password" formControlName="password" autocomplete="new-password" />
      </label>

      <button type="submit" class="submit-btn" [disabled]="form.invalid || form.pending">
        Sign up
      </button>

      @if (submitted()) {
        <p class="success" role="status">Account created for {{ form.value.username }}.</p>
      }
    </form>
  `,
  styles: [`
    .signup-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
      width: 320px;
      font-family: system-ui, sans-serif;
    }
    h2 { margin: 0 0 4px; font-size: 1.25rem; }
    .field { display: flex; flex-direction: column; gap: 4px; font-weight: 600; font-size: 0.9rem; }
    .field input {
      padding: 8px 10px;
      font: inherit;
      font-weight: 400;
      border: 1px solid #888;
      border-radius: 4px;
    }
    .field input[aria-invalid='true'] { border-color: #b00020; }
    .field input:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .status { margin: -6px 0 0; min-height: 1.2em; font-size: 0.8rem; color: #555; }
    .status:has(+ *) {}
    .submit-btn {
      padding: 10px;
      background: #1a73e8;
      color: #fff;
      border: none;
      border-radius: 4px;
      font: inherit;
      cursor: pointer;
    }
    .submit-btn:disabled { background: #9aa0a6; cursor: not-allowed; }
    .success { color: #0b7a3e; margin: 0; }
  `],
})
export class AsyncFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(UsernameApiService);

  readonly submitted = signal(false);

  readonly form = this.fb.group({
    username: this.fb.control('', {
      validators: [Validators.required, Validators.minLength(3)],
      asyncValidators: [this.usernameAvailable()],
      updateOn: 'blur',
    }),
    email: this.fb.control('', [Validators.required, Validators.email]),
    password: this.fb.control('', [Validators.required, Validators.minLength(12)]),
  });

  get username(): AbstractControl {
    return this.form.controls.username;
  }

  submit(): void {
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.set(true);
  }

  private usernameAvailable(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      const value = control.value as string;
      if (!value) {
        return of(null);
      }
      return this.api.checkAvailability(value).pipe(
        map((available) => (available ? null : { taken: true })),
      );
    };
  }
}
