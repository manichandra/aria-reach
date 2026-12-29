import { Component, signal } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Observable, delay, map, of, take } from 'rxjs';

const TAKEN_USERNAMES = ['admin', 'root', 'support', 'test'];

/** Mocked API call: resolves after a short delay. */
function fakeUsernameApi(username: string): Observable<boolean> {
  const taken = TAKEN_USERNAMES.includes(username.toLowerCase());
  return of(taken).pipe(delay(700));
}

function usernameAvailable(): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value: string = control.value ?? '';
    if (!value) {
      return of(null);
    }
    return fakeUsernameApi(value).pipe(
      take(1),
      map((taken) => (taken ? { usernameTaken: true } : null)),
    );
  };
}

@Component({
  selector: 'app-async-signup-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form class="signup" [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <h2>Create your account</h2>

      <div class="field">
        <label for="username">Username</label>
        <input
          id="username"
          type="text"
          formControlName="username"
          autocomplete="username"
          [attr.aria-invalid]="username.invalid && username.touched"
          [attr.aria-describedby]="'username-status'"
        />
        <p id="username-status" class="status" aria-live="polite">
          @if (username.pending) {
            Checking availability...
          } @else if (username.touched && username.hasError('required')) {
            Username is required.
          } @else if (username.touched && username.hasError('usernameTaken')) {
            That username is already taken.
          } @else if (username.valid && username.value) {
            <span class="ok">Username is available.</span>
          }
        </p>
      </div>

      <div class="field">
        <label for="password">Password</label>
        <input id="password" type="password" formControlName="password" autocomplete="new-password" />
      </div>

      <button type="submit" class="submit" [disabled]="form.invalid || form.pending">
        Sign up
      </button>

      @if (submitted()) {
        <p class="success" role="status">Account created for {{ username.value }}.</p>
      }
    </form>
  `,
  styles: [`
    .signup { width: 320px; font-family: system-ui, sans-serif; }
    h2 { margin: 0 0 1rem; font-size: 1.3rem; }
    .field { margin-bottom: 1rem; }
    label { display: block; margin-bottom: 0.3rem; font-weight: 600; }
    input {
      width: 100%; box-sizing: border-box; padding: 0.5rem; border: 1px solid #767676; border-radius: 4px; font: inherit;
    }
    input[aria-invalid='true'] { border-color: #b00020; }
    input:focus-visible { outline: 3px solid #1a73e8; outline-offset: 1px; }
    .status { min-height: 1.2em; margin: 0.35rem 0 0; font-size: 0.85rem; color: #b00020; }
    .status .ok { color: #0b6e4f; }
    .submit {
      width: 100%; padding: 0.6rem; border: 0; border-radius: 4px; background: #0b4ea2; color: #fff;
      font: inherit; font-weight: 600; cursor: pointer;
    }
    .submit:disabled { background: #9aa9bd; cursor: not-allowed; }
    .submit:focus-visible { outline: 3px solid #1a73e8; outline-offset: 2px; }
    .success { margin-top: 1rem; color: #0b6e4f; }
  `],
})
export class AsyncSignupFormComponent {
  readonly form = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
      asyncValidators: [usernameAvailable()],
      updateOn: 'blur',
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(12)],
    }),
  });

  readonly submitted = signal(false);

  get username(): FormControl<string> {
    return this.form.controls.username;
  }

  submit(): void {
    this.form.markAllAsTouched();
    // Async validation may still be running; never submit while it is pending.
    if (this.form.status === 'PENDING' || this.form.invalid) {
      return;
    }
    this.submitted.set(true);
  }
}
