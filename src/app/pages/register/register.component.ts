import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

function mustMatch(p: string, c: string) {
  return (g: AbstractControl): ValidationErrors | null =>
    g.get(p)?.value === g.get(c)?.value ? null : { mustMatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="form-container">
      <div class="form-left"></div>

      <div class="form-right">
        <div class="form-content">
          <h2>Create account.</h2>

          <div class="alert alert-danger" *ngIf="errorMsg">{{ errorMsg }}</div>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" formControlName="name"
                [class.invalid]="name?.invalid && name?.touched"
                placeholder="Your full name" />
              <div class="error-msg" *ngIf="name?.touched && name?.errors?.['required']">Name is required</div>
              <div class="error-msg" *ngIf="name?.touched && name?.errors?.['minlength']">Minimum 3 characters</div>
            </div>

            <div class="form-group">
              <label>Email</label>
              <input type="email" formControlName="email"
                [class.invalid]="email?.invalid && email?.touched"
                placeholder="you@example.com" />
              <div class="error-msg" *ngIf="email?.touched && email?.errors?.['required']">Email is required</div>
              <div class="error-msg" *ngIf="email?.touched && email?.errors?.['email']">Enter a valid email</div>
            </div>

            <div class="form-group">
              <label>Password</label>
              <input type="password" formControlName="password"
                [class.invalid]="password?.invalid && password?.touched"
                placeholder="Min. 8 characters" />
              <div class="error-msg" *ngIf="password?.touched && password?.errors?.['required']">Password is required</div>
              <div class="error-msg" *ngIf="password?.touched && password?.errors?.['minlength']">Minimum 8 characters</div>
            </div>

            <div class="form-group">
              <label>Confirm Password</label>
              <input type="password" formControlName="confirmPassword"
                [class.invalid]="confirmPassword?.touched && registerForm.errors?.['mustMatch']"
                placeholder="Repeat password" />
              <div class="error-msg" *ngIf="confirmPassword?.touched && registerForm.errors?.['mustMatch']">
                Passwords do not match
              </div>
            </div>

            <button type="submit" class="btn btn-primary"
              style="width:100%;padding:13px;"
              [disabled]="registerForm.invalid || loading">
              {{ loading ? 'Creating...' : 'Create Account' }}
            </button>
          </form>

          <div class="form-link">
            Already have an account? <a routerLink="/login">Sign in</a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMsg = '';
  loading = false;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.registerForm = this.fb.group(
      {
        name: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required]
      },
      { validators: mustMatch('password', 'confirmPassword') }
    );
  }

  get name() { return this.registerForm.get('name'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
  get confirmPassword() { return this.registerForm.get('confirmPassword'); }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.loading = true;
    this.errorMsg = '';

    const { name, email, password } = this.registerForm.value;

    this.authService.register({ name, email, password, role: 'user' }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/login'], {
          state: { successMsg: 'Account created! Please log in.' }
        });
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Registration failed. Try again.';
      }
    });
  }
}