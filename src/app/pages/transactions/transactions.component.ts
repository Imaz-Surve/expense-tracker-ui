import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ViewChild, ElementRef, signal,
} from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { TransactionService } from '../../services/transaction.service';
import { TransactionResponse, Category, CATEGORY_LABELS, CATEGORY_COLORS } from '../../models/models';

Chart.register(...registerables);

const CATEGORIES: Category[] = [
  'FOOD_AND_DINING','TRANSPORT','SHOPPING','UTILITIES',
  'HEALTH','ENTERTAINMENT','TRAVEL','EDUCATION','GROCERIES','OTHER',
];

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, FormsModule],
  template: `
    <div class="page-container page-enter">
      <div class="page-header">
        <div>
          <h2>Transactions</h2>
          <p class="page-sub">{{ filtered().length }} transactions found</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="card filters-card">
        <div class="filters-row">
          <div class="form-group" style="margin:0">
            <label>From Date</label>
            <input type="date" class="form-control" [(ngModel)]="from" (change)="load()">
          </div>
          <div class="form-group" style="margin:0">
            <label>To Date</label>
            <input type="date" class="form-control" [(ngModel)]="to" (change)="load()">
          </div>
          <div class="form-group" style="margin:0">
            <label>Category</label>
            <select class="form-control" [(ngModel)]="category" (change)="load()">
              <option value="">All Categories</option>
              @for (cat of categories; track cat) {
                <option [value]="cat">{{ getCatLabel(cat) }}</option>
              }
            </select>
          </div>
          <div class="form-group" style="margin:0">
            <label>Search</label>
            <input type="text" class="form-control" [(ngModel)]="search"
              placeholder="Search merchant or description…" (input)="applySearch()">
          </div>
          <button class="btn btn-secondary" (click)="clearFilters()">✕ Clear</button>
        </div>
      </div>

      <!-- Bar Chart by Category -->
      @if (!loading() && filtered().length > 0) {
        <div class="card" style="margin-bottom:20px">
          <div class="card-header"><h3>Spending by Category</h3></div>
          <div style="height:220px;position:relative">
            <canvas #barCanvas></canvas>
          </div>
        </div>
      }

      @if (loading()) {
        <div class="loading-state">
          <div class="spinner spinner-dark"></div> Loading transactions…
        </div>
      } @else if (error()) {
        <div class="alert alert-error">⚠️ {{ error() }}</div>
      } @else if (filtered().length === 0) {
        <div class="card">
          <div class="empty-state">
            <div class="empty-icon">🔍</div>
            <p>No transactions found</p>
            <span>Try adjusting your filters or upload a statement</span>
          </div>
        </div>
      } @else {
        <div class="card" style="padding:0">
          <div class="table-wrapper" style="border-radius:var(--radius);border:none">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Merchant</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th style="text-align:right">Amount</th>
                </tr>
              </thead>
              <tbody>
                @for (tx of paginated(); track tx.id) {
                  <tr>
                    <td style="white-space:nowrap">{{ tx.transactionDate | date:'dd MMM yy' }}</td>
                    <td class="desc-cell">{{ tx.description }}</td>
                    <td>{{ tx.merchantName || '—' }}</td>
                    <td>
                      <span class="badge" [ngClass]="getCatClass(tx.category)">
                        {{ getCatLabel(tx.category) }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [ngClass]="tx.statementType === 'BANK' ? 'type-bank' : 'type-cc'">
                        {{ tx.statementType === 'BANK' ? 'Bank' : 'Credit' }}
                      </span>
                    </td>
                    <td style="text-align:right">
                      <span [class]="tx.isDebit ? 'amount-debit' : 'amount-credit'">
                        {{ tx.isDebit ? '-' : '+' }}{{ tx.amount | currency:'INR':'symbol':'1.2-2' }}
                      </span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="pagination">
            <span class="pag-info">
              {{ (page - 1) * pageSize + 1 }}–{{ Math.min(page * pageSize, filtered().length) }}
              of {{ filtered().length }}
            </span>
            <div class="pag-btns">
              <button class="btn btn-ghost btn-sm" [disabled]="page <= 1" (click)="page = page - 1">← Prev</button>
              @for (p of pageRange(); track p) {
                <button class="btn btn-sm" [class.btn-primary]="p === page"
                  [class.btn-ghost]="p !== page" (click)="page = p">{{ p }}</button>
              }
              <button class="btn btn-ghost btn-sm" [disabled]="page >= totalPages()" (click)="page = page + 1">Next →</button>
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

    .filters-card { margin-bottom: 20px; }
    .filters-row {
      display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end;
      button { align-self: flex-end; }
    }
    .filters-row .form-group { flex: 1; min-width: 160px; }

    .loading-state {
      display: flex; align-items: center; gap: 12px;
      justify-content: center; padding: 80px; color: var(--text-secondary);
    }

    .desc-cell {
      max-width: 200px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .type-bank { background: #dbeafe; color: #1e40af; }
    .type-cc { background: #fce7f3; color: #9d174d; }

    .pagination {
      display: flex; align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-top: 1px solid var(--border);
    }

    .pag-info { font-size: 13px; color: var(--text-secondary); }
    .pag-btns { display: flex; gap: 4px; align-items: center; }
  `],
})
export class TransactionsComponent implements OnInit, OnDestroy {
  @ViewChild('barCanvas') barRef!: ElementRef<HTMLCanvasElement>;

  transactions = signal<TransactionResponse[]>([]);
  filtered = signal<TransactionResponse[]>([]);
  loading = signal(true);
  error = signal('');

  categories = CATEGORIES;
  from = '';
  to = '';
  category = '';
  search = '';

  page = 1;
  pageSize = 20;
  Math = Math;

  private barChart?: Chart;

  constructor(private svc: TransactionService) {}

  ngOnInit() { this.load(); }
  ngOnDestroy() { this.barChart?.destroy(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.page = 1;
    this.svc.getTransactions({
      from: this.from || undefined,
      to: this.to || undefined,
      category: this.category as Category || undefined,
    }).subscribe({
      next: (data) => {
        this.transactions.set(data);
        this.applySearch();
        this.loading.set(false);
        setTimeout(() => this.buildBarChart(), 50);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Failed to load transactions.');
      },
    });
  }

  applySearch() {
    const q = this.search.toLowerCase();
    const all = this.transactions();
    this.filtered.set(q
      ? all.filter(t =>
          t.description?.toLowerCase().includes(q) ||
          t.merchantName?.toLowerCase().includes(q))
      : all);
    this.page = 1;
    setTimeout(() => this.buildBarChart(), 50);
  }

  clearFilters() {
    this.from = ''; this.to = ''; this.category = ''; this.search = '';
    this.load();
  }

  paginated(): TransactionResponse[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  }

  totalPages(): number { return Math.ceil(this.filtered().length / this.pageSize); }

  pageRange(): number[] {
    const total = this.totalPages();
    const p = this.page;
    const range: number[] = [];
    const start = Math.max(1, p - 2);
    const end = Math.min(total, p + 2);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  }

  private buildBarChart() {
    if (!this.barRef) return;
    const txns = this.filtered();
    if (txns.length === 0) return;

    const map: Record<string, number> = {};
    txns.filter(t => t.isDebit).forEach(t => {
      map[t.category] = (map[t.category] ?? 0) + Number(t.amount);
    });
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);

    this.barChart?.destroy();
    this.barChart = new Chart(this.barRef.nativeElement, {
      type: 'bar',
      data: {
        labels: entries.map(([cat]) => CATEGORY_LABELS[cat] ?? cat),
        datasets: [{
          label: 'Spending (₹)',
          data: entries.map(([, v]) => v),
          backgroundColor: CATEGORY_COLORS.slice(0, entries.length),
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => `  ₹${Number(ctx.parsed.y).toLocaleString('en-IN')}` } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 12 } } },
          y: {
            grid: { color: 'rgba(0,0,0,0.04)' },
            ticks: { font: { size: 11 }, callback: v => `₹${Number(v).toLocaleString('en-IN')}` },
          },
        },
      },
    });
  }

  getCatLabel(cat: string) { return CATEGORY_LABELS[cat] ?? cat; }

  getCatClass(cat: string): string {
    const map: Record<string, string> = {
      FOOD_AND_DINING: 'cat-food', TRANSPORT: 'cat-transport', SHOPPING: 'cat-shopping',
      UTILITIES: 'cat-utilities', HEALTH: 'cat-health', ENTERTAINMENT: 'cat-entertainment',
      TRAVEL: 'cat-travel', EDUCATION: 'cat-education', GROCERIES: 'cat-groceries', OTHER: 'cat-other',
    };
    return map[cat] ?? 'cat-other';
  }
}
