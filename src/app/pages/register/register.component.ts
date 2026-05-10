import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo-icon">💰</div>
          <h1>Create Account</h1>
          <p>Start tracking your expenses today</p>
        </div>

        @if (error()) {
          <div class="alert alert-error">⚠️ {{ error() }}</div>
        }
        @if (success()) {
          <div class="alert alert-success">✅ Account created! Redirecting…</div>
        }

        <div class="form-group">
          <label>Full Name</label>
          <input type="text" class="form-control" [(ngModel)]="name"
            placeholder="John Doe" (keyup.enter)="submit()">
        </div>

        <div class="form-group">
          <label>Email address</label>
          <input type="email" class="form-control" [(ngModel)]="email"
            placeholder="you@example.com" (keyup.enter)="submit()">
        </div>

        <div class="form-group">
          <label>Password <small style="color:var(--text-muted)">(min 6 characters)</small></label>
          <input type="password" class="form-control" [(ngModel)]="password"
            placeholder="••••••••" (keyup.enter)="submit()">
        </div>

        <button class="btn btn-primary btn-block btn-lg" (click)="submit()" [disabled]="loading()">
          @if (loading()) {
            <div class="spinner"></div> Creating account…
          } @else {
            Create Account
          }
        </button>

        <p class="auth-link">
          Already have an account? <a routerLink="/login">Sign in</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      padding: 24px;
    }
    .auth-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.4);
    }
    .auth-logo {
      text-align: center;
      margin-bottom: 32px;
      .logo-icon {
        width: 60px; height: 60px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        border-radius: 16px;
        display: flex; align-items: center; justify-content: center;
        font-size: 28px; margin: 0 auto 12px;
      }
      h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; }
      p { color: var(--text-secondary); font-size: 14px; }
    }
    .auth-link {
      text-align: center; margin-top: 20px;
      font-size: 14px; color: var(--text-secondary);
      a { color: var(--primary); text-decoration: none; font-weight: 500; }
    }
  `],
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');
  success = signal(false);

  constructor(private authService: AuthService, private router: Router) {}

  submit() {
    if (!this.name || !this.email || !this.password) {
      this.error.set('Please fill in all fields.');
      return;
    }
    if (this.password.length < 6) {
      this.error.set('Password must be at least 6 characters.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.authService.register(this.name, this.email, this.password).subscribe({
      next: () => {
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/dashboard']), 800);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Registration failed. Please try again.');
      },
    });
  }
}
