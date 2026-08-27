import { Component, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    @if (isLoggedIn()) {
      <div class="app-layout">
        <!-- Sidebar -->
        <nav class="sidebar">
          <div class="sidebar-brand">
            <div class="brand-icon">💰</div>
            <div class="brand-text">
              <span class="brand-name">ExpenseTrack</span>
              <span class="brand-sub">Finance Dashboard</span>
            </div>
          </div>

          <ul class="nav-links">
            <li>
              <a routerLink="/dashboard" routerLinkActive="active">
                <span class="nav-icon">📊</span>
                <span>Dashboard</span>
              </a>
            </li>
            <li>
              <a routerLink="/upload" routerLinkActive="active">
                <span class="nav-icon">⬆️</span>
                <span>Upload Statement</span>
              </a>
            </li>
            <li>
              <a routerLink="/transactions" routerLinkActive="active">
                <span class="nav-icon">📋</span>
                <span>Transactions</span>
              </a>
            </li>
            <li>
              <a routerLink="/statements" routerLinkActive="active">
                <span class="nav-icon">🗂️</span>
                <span>Statements</span>
              </a>
            </li>
            <li>
              <a routerLink="/categories" routerLinkActive="active">
                <span class="nav-icon">🏷️</span>
                <span>Categories</span>
              </a>
            </li>
          </ul>

          <div class="sidebar-footer">
            <div class="user-info">
              <div class="user-avatar">{{ userInitial() }}</div>
              <div class="user-details">
                <span class="user-name">{{ userName() }}</span>
                <span class="user-email">{{ userEmail() }}</span>
              </div>
            </div>
            <button class="btn btn-ghost btn-sm logout-btn" (click)="logout()">
              <span>↩</span> Logout
            </button>
          </div>
        </nav>

        <!-- Main Content -->
        <main class="main-content">
          <router-outlet />
        </main>
      </div>
    } @else {
      <router-outlet />
    }
  `,
  styles: [`
    .app-layout {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: 240px;
      min-width: 240px;
      background: #0f172a;
      display: flex;
      flex-direction: column;
      padding: 0;
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      z-index: 100;
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 20px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }

    .brand-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
    }

    .brand-name {
      font-size: 15px;
      font-weight: 700;
      color: white;
    }

    .brand-sub {
      font-size: 11px;
      color: #64748b;
    }

    .nav-links {
      list-style: none;
      padding: 16px 12px;
      flex: 1;
      overflow-y: auto;

      li { margin-bottom: 2px; }

      a {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 8px;
        color: #94a3b8;
        text-decoration: none;
        font-size: 14px;
        font-weight: 500;
        transition: all 0.15s;

        .nav-icon { font-size: 16px; width: 20px; text-align: center; }

        &:hover { background: rgba(255,255,255,0.06); color: white; }
        &.active { background: rgba(99,102,241,0.2); color: #a5b4fc; }
      }
    }

    .sidebar-footer {
      padding: 16px;
      border-top: 1px solid rgba(255,255,255,0.08);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
    }

    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 15px;
      flex-shrink: 0;
    }

    .user-details {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .user-name {
      font-size: 13px;
      font-weight: 600;
      color: white;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-email {
      font-size: 11px;
      color: #64748b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .logout-btn {
      width: 100%;
      justify-content: center;
      color: #64748b;
      &:hover { color: #ef4444; background: rgba(239,68,68,0.1); }
    }

    .main-content {
      margin-left: 240px;
      flex: 1;
      min-height: 100vh;
      background: var(--bg-page);
    }

    @media (max-width: 768px) {
      .sidebar { display: none; }
      .main-content { margin-left: 0; }
    }
  `],
})
export class AppComponent {
  constructor(private authService: AuthService) {}

  isLoggedIn = computed(() => !!this.authService.user());
  userName = computed(() => this.authService.user()?.name ?? '');
  userEmail = computed(() => this.authService.user()?.email ?? '');
  userInitial = computed(() => (this.authService.user()?.name?.[0] ?? '?').toUpperCase());

  logout() { this.authService.logout(); }
}
