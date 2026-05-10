import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TransactionService } from '../../services/transaction.service';
import { StatementResponse } from '../../models/models';

@Component({
  selector: 'app-statements',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  template: `
    <div class="page-container page-enter">
      <div class="page-header">
        <div>
          <h2>Statements</h2>
          <p class="page-sub">All uploaded bank and credit card statements</p>
        </div>
        <a routerLink="/upload" class="btn btn-primary">⬆️ Upload New</a>
      </div>

      @if (loading()) {
        <div class="loading-state">
          <div class="spinner spinner-dark"></div> Loading statements…
        </div>
      } @else if (error()) {
        <div class="alert alert-error">⚠️ {{ error() }}</div>
      } @else if (statements().length === 0) {
        <div class="card">
          <div class="empty-state">
            <div class="empty-icon">🗂️</div>
            <p>No statements uploaded yet</p>
            <span>Upload your first bank statement to start tracking</span>
            <br><br>
            <a routerLink="/upload" class="btn btn-primary">⬆️ Upload Statement</a>
          </div>
        </div>
      } @else {
        <!-- Summary Row -->
        <div class="grid-3" style="margin-bottom:24px">
          <div class="stat-card">
            <span class="stat-label">Total Statements</span>
            <div class="stat-value">{{ statements().length }}</div>
          </div>
          <div class="stat-card">
            <span class="stat-label">Total Transactions</span>
            <div class="stat-value">{{ totalTxns() }}</div>
          </div>
          <div class="stat-card">
            <span class="stat-label">Latest Upload</span>
            <div class="stat-value" style="font-size:16px">
              {{ statements()[0].uploadedAt | date:'dd MMM yyyy' }}
            </div>
          </div>
        </div>

        <!-- Statements Grid -->
        <div class="statements-grid">
          @for (stmt of statements(); track stmt.id) {
            <div class="stmt-card card" [class.deleting]="deletingId() === stmt.id">
              <div class="stmt-header">
                <div class="stmt-icon" [class]="stmt.statementType === 'BANK' ? 'icon-bank' : 'icon-cc'">
                  {{ stmt.statementType === 'BANK' ? '🏦' : '💳' }}
                </div>
                <div class="stmt-type-badge">
                  <span class="badge" [class]="stmt.statementType === 'BANK' ? 'type-bank' : 'type-cc'">
                    {{ stmt.statementType === 'BANK' ? 'Bank' : 'Credit Card' }}
                  </span>
                </div>
              </div>

              <div class="stmt-name">{{ stmt.fileName }}</div>

              <div class="stmt-meta">
                <div class="meta-row">
                  <span class="meta-label">📅 Period</span>
                  <span>{{ stmt.monthYear || '—' }}</span>
                </div>
                <div class="meta-row">
                  <span class="meta-label">🔢 Transactions</span>
                  <span class="txn-count">{{ stmt.transactionCount }}</span>
                </div>
                <div class="meta-row">
                  <span class="meta-label">⬆️ Uploaded</span>
                  <span>{{ stmt.uploadedAt | date:'dd MMM yy, HH:mm' }}</span>
                </div>
              </div>

              <div class="stmt-actions">
                <button class="btn btn-danger btn-sm"
                  [disabled]="deletingId() === stmt.id"
                  (click)="confirmDelete(stmt)">
                  @if (deletingId() === stmt.id) {
                    <div class="spinner" style="width:14px;height:14px;border-color:rgba(239,68,68,0.3);border-top-color:#ef4444"></div>
                  } @else {
                    🗑️
                  }
                  Delete
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Confirm Modal -->
      @if (confirmStmt()) {
        <div class="modal-backdrop" (click)="confirmStmt.set(null)">
          <div class="modal-box" (click)="$event.stopPropagation()">
            <div class="modal-icon">⚠️</div>
            <h3>Delete Statement?</h3>
            <p>
              This will permanently delete <strong>{{ confirmStmt()!.fileName }}</strong>
              and all <strong>{{ confirmStmt()!.transactionCount }}</strong> associated transactions.
              This action cannot be undone.
            </p>
            <div class="modal-actions">
              <button class="btn btn-secondary" (click)="confirmStmt.set(null)">Cancel</button>
              <button class="btn btn-danger" (click)="deleteConfirmed()">Delete</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header {
      display: flex; align-items: center;
      justify-content: space-between; margin-bottom: 24px;
      h2 { font-size: 22px; }
      .page-sub { color: var(--text-secondary); font-size: 14px; margin-top: 2px; }
    }

    .loading-state {
      display: flex; align-items: center; gap: 12px;
      justify-content: center; padding: 80px; color: var(--text-secondary);
    }

    .statements-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .stmt-card {
      transition: all 0.2s;
      &:hover { box-shadow: var(--shadow-lg); transform: translateY(-2px); }
      &.deleting { opacity: 0.5; pointer-events: none; }
    }

    .stmt-header {
      display: flex; justify-content: space-between;
      align-items: flex-start; margin-bottom: 16px;
    }

    .stmt-icon {
      width: 48px; height: 48px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 22px;
      &.icon-bank { background: #dbeafe; }
      &.icon-cc { background: #fce7f3; }
    }

    .stmt-name {
      font-size: 14px; font-weight: 600;
      overflow: hidden; text-overflow: ellipsis;
      white-space: nowrap; margin-bottom: 12px;
      color: var(--text-primary);
    }

    .stmt-meta {
      display: flex; flex-direction: column;
      gap: 8px; margin-bottom: 16px;
    }

    .meta-row {
      display: flex; justify-content: space-between;
      font-size: 13px;
      .meta-label { color: var(--text-muted); }
    }

    .txn-count { font-weight: 700; color: var(--primary); }

    .stmt-actions { border-top: 1px solid var(--border); padding-top: 12px; }

    .type-bank { background: #dbeafe; color: #1e40af; }
    .type-cc { background: #fce7f3; color: #9d174d; }

    /* Modal */
    .modal-backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000; backdrop-filter: blur(2px);
    }

    .modal-box {
      background: white; border-radius: 16px;
      padding: 32px; max-width: 400px; width: 90%;
      text-align: center; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.4);

      .modal-icon { font-size: 40px; margin-bottom: 12px; }
      h3 { font-size: 18px; margin-bottom: 8px; }
      p { color: var(--text-secondary); font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
    }

    .modal-actions { display: flex; gap: 12px; justify-content: center; }
  `],
})
export class StatementsComponent implements OnInit {
  statements = signal<StatementResponse[]>([]);
  loading = signal(true);
  error = signal('');
  deletingId = signal<number | null>(null);
  confirmStmt = signal<StatementResponse | null>(null);

  constructor(private svc: TransactionService) {}

  ngOnInit() { this.loadStatements(); }

  loadStatements() {
    this.loading.set(true);
    this.svc.getStatements().subscribe({
      next: (data) => {
        this.statements.set(data.sort((a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()));
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Failed to load statements.');
      },
    });
  }

  totalTxns(): number {
    return this.statements().reduce((s, st) => s + (st.transactionCount ?? 0), 0);
  }

  confirmDelete(stmt: StatementResponse) { this.confirmStmt.set(stmt); }

  deleteConfirmed() {
    const stmt = this.confirmStmt();
    if (!stmt) return;
    this.confirmStmt.set(null);
    this.deletingId.set(stmt.id);
    this.svc.deleteStatement(stmt.id).subscribe({
      next: () => {
        this.statements.update(list => list.filter(s => s.id !== stmt.id));
        this.deletingId.set(null);
      },
      error: (err) => {
        this.deletingId.set(null);
        this.error.set(err?.error?.message ?? 'Delete failed.');
      },
    });
  }
}
