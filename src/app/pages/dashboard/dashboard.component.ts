import {
  Component, OnInit, AfterViewInit, OnDestroy,
  ElementRef, ViewChild, signal,
} from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { TransactionService } from '../../services/transaction.service';
import {
  DashboardResponse, Category,
  categoryColor, categoryIcon, categoryLabel,
} from '../../models/models';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, RouterLink],
  template: `
    <div class="page-container page-enter">
      <div class="page-header">
        <div>
          <h2>Dashboard</h2>
          <p class="page-sub">Your financial overview at a glance</p>
        </div>
        <a routerLink="/upload" class="btn btn-primary">⬆️ Upload Statement</a>
      </div>

      @if (loading()) {
        <div class="loading-state">
          <div class="spinner spinner-dark"></div>
          <span>Loading dashboard…</span>
        </div>
      } @else if (error()) {
        <div class="alert alert-error">⚠️ {{ error() }}</div>
      } @else if (data()) {
        <!-- Stat Cards -->
        <div class="grid-4" style="margin-bottom:24px">
          <div class="stat-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
              <span class="stat-label">This Month</span>
              <div class="stat-icon" style="background:#e0e7ff">💳</div>
            </div>
            <div class="stat-value">{{ data()!.totalSpentThisMonth | currency:'INR':'symbol':'1.0-0' }}</div>
            <div class="stat-sub">Total expenditure</div>
          </div>

          <div class="stat-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
              <span class="stat-label">All Time</span>
              <div class="stat-icon" style="background:#dcfce7">📈</div>
            </div>
            <div class="stat-value">{{ data()!.totalSpentAllTime | currency:'INR':'symbol':'1.0-0' }}</div>
            <div class="stat-sub">Total tracked</div>
          </div>

          <div class="stat-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
              <span class="stat-label">Transactions</span>
              <div class="stat-icon" style="background:#fef3c7">🔢</div>
            </div>
            <div class="stat-value">{{ data()!.totalTransactions }}</div>
            <div class="stat-sub">Total recorded</div>
          </div>

          <div class="stat-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
              <span class="stat-label">Top Category</span>
              <div class="stat-icon" style="background:#fce7f3">🏆</div>
            </div>
            <div class="stat-value" style="font-size:18px">{{ topCategory() }}</div>
            <div class="stat-sub">Highest spending</div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid-2" style="margin-bottom:24px">
          <div class="card">
            <div class="card-header"><h3>Spending by Category</h3></div>
            <div class="chart-wrap" style="height:280px;position:relative">
              <canvas #doughnutCanvas></canvas>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><h3>Monthly Spending Trend</h3></div>
            <div class="chart-wrap" style="height:280px;position:relative">
              <canvas #lineCanvas></canvas>
            </div>
          </div>
        </div>

        <!-- Category Breakdown Table + Recent Transactions -->
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3>Category Breakdown</h3></div>
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Txns</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  @for (cat of data()!.categoryBreakdown; track cat.category.id) {
                    <tr>
                      <td>
                        <span class="badge cat-chip"
                          [style.background]="catBg(cat.category)"
                          [style.color]="catFg(cat.category)">
                          {{ catIcon(cat.category) }} {{ catLabel(cat.category) }}
                        </span>
                      </td>
                      <td><strong>{{ cat.total | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                      <td>{{ cat.count }}</td>
                      <td>
                        <div class="pct-bar">
                          <div class="pct-fill"
                            [style.width.%]="cat.percentage"
                            [style.background]="catFg(cat.category)"></div>
                          <span>{{ cat.percentage | number:'1.1-1' }}%</span>
                        </div>
                      </td>
                    </tr>
                  }
                  @if (data()!.categoryBreakdown.length === 0) {
                    <tr><td colspan="4" style="text-align:center;padding:24px;color:var(--text-secondary)">
                      No categorized spending this month yet.
                    </td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3>Recent Transactions</h3>
              <a routerLink="/transactions" class="btn btn-ghost btn-sm">View all →</a>
            </div>
            <div class="recent-list">
              @for (tx of data()!.recentTransactions.slice(0,8); track tx.id) {
                <div class="recent-item">
                  <div class="recent-icon"
                    [style.background]="catBg(tx.category)"
                    [style.color]="catFg(tx.category)">
                    {{ catIcon(tx.category) }}
                  </div>
                  <div class="recent-info">
                    <span class="recent-desc">{{ tx.merchantName || tx.description }}</span>
                    <span class="recent-date">{{ tx.transactionDate | date:'dd MMM yyyy' }}</span>
                  </div>
                  <span [class]="tx.isDebit ? 'amount-debit' : 'amount-credit'">
                    {{ tx.isDebit ? '-' : '+' }}{{ tx.amount | currency:'INR':'symbol':'1.0-0' }}
                  </span>
                </div>
              }
              @if (data()!.recentTransactions.length === 0) {
                <div class="empty-state" style="padding:24px">
                  <div class="empty-icon">📭</div>
                  <p>No transactions yet</p>
                  <span>Upload a bank statement to get started</span>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;
      h2 { font-size: 22px; }
      .page-sub { color: var(--text-secondary); font-size: 14px; margin-top: 2px; }
    }
    .loading-state {
      display: flex; align-items: center; gap: 12px;
      justify-content: center; padding: 80px; color: var(--text-secondary);
    }
    .cat-chip { display: inline-flex; align-items: center; gap: 4px; }
    .pct-bar {
      display: flex; align-items: center; gap: 8px; min-width: 120px;
      .pct-fill {
        height: 6px; background: var(--primary); border-radius: 3px;
        flex: 1; max-width: 80px; opacity: 0.8;
      }
      span { font-size: 12px; color: var(--text-secondary); }
    }
    .recent-list { display: flex; flex-direction: column; }
    .recent-item {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 0; border-bottom: 1px solid var(--border);
      &:last-child { border-bottom: none; }
    }
    .recent-icon {
      width: 38px; height: 38px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; flex-shrink: 0;
    }
    .recent-info {
      flex: 1; overflow: hidden;
      .recent-desc {
        display: block; font-size: 13px; font-weight: 500;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .recent-date { font-size: 12px; color: var(--text-muted); }
    }
  `],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('doughnutCanvas') doughnutRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('lineCanvas') lineRef!: ElementRef<HTMLCanvasElement>;

  data = signal<DashboardResponse | null>(null);
  loading = signal(true);
  error = signal('');

  private doughnutChart?: Chart;
  private lineChart?: Chart;

  constructor(private svc: TransactionService) {}

  ngOnInit() {
    this.svc.getDashboard().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Failed to load dashboard.');
      },
    });
  }

  ngAfterViewInit() {
    const poll = setInterval(() => {
      if (this.data()) { clearInterval(poll); this.buildCharts(); }
    }, 100);
  }

  ngOnDestroy() {
    this.doughnutChart?.destroy();
    this.lineChart?.destroy();
  }

  catLabel(c: Category | null | undefined) { return categoryLabel(c); }
  catIcon(c: Category | null | undefined) { return categoryIcon(c); }
  catBg(c: Category | null | undefined) { return categoryColor(c) + '22'; }
  catFg(c: Category | null | undefined) { return categoryColor(c); }

  topCategory(): string {
    const cats = this.data()?.categoryBreakdown;
    if (!cats || cats.length === 0) return '—';
    return categoryLabel(cats[0].category);
  }

  private buildCharts() {
    const d = this.data();
    if (!d || !this.doughnutRef || !this.lineRef) return;

    const cats = d.categoryBreakdown;
    if (cats.length > 0) {
      this.doughnutChart = new Chart(this.doughnutRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: cats.map(c => categoryLabel(c.category)),
          datasets: [{
            data: cats.map(c => Number(c.total)),
            backgroundColor: cats.map(c => categoryColor(c.category)),
            borderWidth: 2,
            borderColor: '#fff',
            hoverOffset: 8,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '65%',
          plugins: {
            legend: { position: 'right', labels: { font: { size: 12 }, padding: 10, boxWidth: 14 } },
            tooltip: {
              callbacks: {
                label: ctx => `  ₹${Number(ctx.parsed).toLocaleString('en-IN')} (${cats[ctx.dataIndex].percentage.toFixed(1)}%)`,
              },
            },
          },
        },
      });
    }

    const months = d.monthlyTrend;
    this.lineChart = new Chart(this.lineRef.nativeElement, {
      type: 'line',
      data: {
        labels: months.map(m => {
          const [y, mo] = m.month.split('-');
          return new Date(+y, +mo - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
        }),
        datasets: [{
          label: 'Spending',
          data: months.map(m => Number(m.total)),
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.08)',
          borderWidth: 2.5,
          pointBackgroundColor: '#6366f1',
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.35,
          fill: true,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: ctx => `  ₹${Number(ctx.parsed.y).toLocaleString('en-IN')}` },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 } } },
          y: {
            grid: { color: 'rgba(0,0,0,0.04)' },
            ticks: {
              font: { size: 11 },
              callback: v => `₹${Number(v).toLocaleString('en-IN')}`,
            },
          },
        },
      },
    });
  }
}
