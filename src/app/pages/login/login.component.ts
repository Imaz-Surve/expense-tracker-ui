import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo-icon">💰</div>
          <h1>ExpenseTrack</h1>
          <p>Sign in to your account</p>
        </div>

        @if (error()) {
          <div class="alert alert-error">⚠️ {{ error() }}</div>
        }

        <div class="form-group">
          <label>Email address</label>
          <input type="email" class="form-control" [(ngModel)]="email"
            placeholder="you@example.com" (keyup.enter)="submit()">
        </div>

        <div class="form-group">
          <label>Password</label>
          <input type="password" class="form-control" [(ngModel)]="password"
            placeholder="••••••••" (keyup.enter)="submit()">
        </div>

        <button class="btn btn-primary btn-block btn-lg" (click)="submit()" [disabled]="loading()">
          @if (loading()) {
            <div class="spinner"></div> Signing in…
          } @else {
            Sign in
          }
        </button>

        <p class="auth-link">
          Don't have an account? <a routerLink="/register">Create one</a>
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
        width: 60px;
        height: 60px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        margin: 0 auto 12px;
      }

      h1 {
        font-size: 22px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 4px;
      }

      p { color: var(--text-secondary); font-size: 14px; }
    }

    .auth-link {
      text-align: center;
      margin-top: 20px;
      font-size: 14px;
      color: var(--text-secondary);

      a { color: var(--primary); text-decoration: none; font-weight: 500; }
    }
  `],
})
export class LoginComponent {
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  constructor(private authService: AuthService, private router: Router) {}

  submit() {
    if (!this.email || !this.password) {
      this.error.set('Please fill in all fields.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.authService.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Invalid credentials. Please try again.');
      },
    });
  }
}
