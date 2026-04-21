import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  template: `
    <div class="form-container">
      <div class="form-left"></div>

      <div class="form-right">
        <div class="form-content">
          <h2>Welcome back.</h2>

          <div class="alert alert-success" *ngIf="successMsg">{{ successMsg }}</div>
          <div class="alert alert-danger" *ngIf="errorMsg">{{ errorMsg }}</div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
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

            <button type="submit" class="btn btn-primary"
              style="width:100%;padding:13px;"
              [disabled]="loginForm.invalid || loading">
              {{ loading ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <div class="form-link">
            No account? <a routerLink="/register">Register</a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  errorMsg = '';
  successMsg = '';
  loading = false;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) this.router.navigate(['/products']);
    const nav = history.state;
    if (nav?.['successMsg']) this.successMsg = nav['successMsg'];
  }

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.errorMsg = '';

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (users) => {
        this.loading = false;
        if (users && users.length > 0) {
          localStorage.setItem('userId', String(users[0].id));
          localStorage.setItem('currentUser', JSON.stringify(users[0]));
          this.router.navigate(['/products']);
        } else {
          this.errorMsg = 'Invalid email or password';
        }
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Something went wrong.';
      }
    });
  }
}