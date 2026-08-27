import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TransactionService } from '../../services/transaction.service';
import { CategoryService } from '../../services/category.service';
import {
  Category,
  ParseResponse,
  ParsedTransactionDto,
  SaveStatementRequest,
  SaveTransactionItem,
  StatementType,
  UploadResponse,
} from '../../models/models';

interface EditableRow extends ParsedTransactionDto {
  categoryId: number | null;
}

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="page-container page-enter">
      <div class="page-header">
        <div>
          <h2>Upload Statement</h2>
          <p class="page-sub">Parse your bank or credit card PDF statements, then review & categorize</p>
        </div>
      </div>

      <!-- STEP 1: choose file -->
      @if (!parsed()) {
        <div class="upload-layout">
          <div class="card upload-card">
            <div class="drop-zone"
              [class.dragover]="isDragging()"
              [class.has-file]="selectedFile()"
              (dragover)="onDragOver($event)"
              (dragleave)="isDragging.set(false)"
              (drop)="onDrop($event)"
              (click)="fileInput.click()">
              <input #fileInput type="file" accept=".pdf" style="display:none"
                (change)="onFileSelect($event)">

              @if (selectedFile()) {
                <div class="file-preview">
                  <div class="file-icon">📄</div>
                  <div class="file-info">
                    <span class="file-name">{{ selectedFile()!.name }}</span>
                    <span class="file-size">{{ formatSize(selectedFile()!.size) }}</span>
                  </div>
                  <button class="btn btn-ghost btn-sm" (click)="removeFile($event)">✕</button>
                </div>
              } @else {
                <div class="drop-content">
                  <div class="drop-icon">☁️</div>
                  <p class="drop-title">Drop your PDF statement here</p>
                  <p class="drop-sub">or click to browse files</p>
                  <span class="drop-hint">Supports PDF bank & credit card statements</span>
                </div>
              }
            </div>

            <div class="upload-options">
              <div class="form-group">
                <label>Statement Type *</label>
                <select class="form-control" [(ngModel)]="statementType">
                  <option value="BANK">🏦 Bank Statement</option>
                  <option value="CREDIT_CARD">💳 Credit Card Statement</option>
                </select>
              </div>

              <div class="form-group">
                <label>Month/Year <small style="color:var(--text-muted)">(optional)</small></label>
                <input type="month" class="form-control" [(ngModel)]="monthYear">
              </div>
            </div>

            @if (error()) {
              <div class="alert alert-error">⚠️ {{ error() }}</div>
            }

            <button class="btn btn-primary btn-block btn-lg" (click)="parse()"
              [disabled]="!selectedFile() || parsing()">
              @if (parsing()) {
                <div class="spinner"></div> Parsing statement…
              } @else {
                ⬆️ Parse Statement
              }
            </button>
          </div>

          <div class="right-column">
            <div class="card info-card">
              <h3>📖 How it works</h3>
              <div class="steps">
                <div class="step">
                  <div class="step-num">1</div>
                  <div>
                    <strong>Upload PDF</strong>
                    <p>Drop your bank or credit card statement PDF</p>
                  </div>
                </div>
                <div class="step">
                  <div class="step-num">2</div>
                  <div>
                    <strong>Review & categorize</strong>
                    <p>We suggest a category per row — adjust anything before saving</p>
                  </div>
                </div>
                <div class="step">
                  <div class="step-num">3</div>
                  <div>
                    <strong>Analyze</strong>
                    <p>View charts & trends on the dashboard</p>
                  </div>
                </div>
              </div>
              <div style="margin-top:16px">
                <a routerLink="/categories" class="btn btn-ghost btn-sm">⚙️ Manage categories</a>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- STEP 2: preview & assign -->
      @if (parsed()) {
        <div class="card preview-card">
          <div class="preview-header">
            <div>
              <h3 style="margin:0 0 4px">Review {{ rows().length }} parsed transactions</h3>
              <p class="page-sub" style="margin:0">
                From <strong>{{ parsed()!.fileName }}</strong>. Assign a category per row, then save.
              </p>
            </div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-ghost" (click)="reset()">← Back</button>
              <button class="btn btn-primary" (click)="save()" [disabled]="saving() || rows().length === 0">
                @if (saving()) {
                  <div class="spinner"></div> Saving…
                } @else {
                  💾 Save {{ rows().length }} transactions
                }
              </button>
            </div>
          </div>

          @if (saveError()) {
            <div class="alert alert-error" style="margin:16px 24px 0">⚠️ {{ saveError() }}</div>
          }

          <div class="bulk-bar">
            <label>Bulk-set category for all rows:</label>
            <select class="form-control bulk-select" [(ngModel)]="bulkCategoryId">
              <option [ngValue]="null">— choose —</option>
              @for (c of categories(); track c.id) {
                <option [ngValue]="c.id">{{ c.icon }} {{ c.name }}</option>
              }
            </select>
            <button class="btn btn-secondary btn-sm"
              [disabled]="bulkCategoryId == null" (click)="applyBulk()">Apply to all</button>
          </div>

          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th style="text-align:right">Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (r of rows(); track $index) {
                  <tr>
                    <td style="white-space:nowrap">{{ r.transactionDate | date:'dd MMM yy' }}</td>
                    <td class="desc-cell" [title]="r.description">
                      <div>{{ r.description }}</div>
                      @if (r.merchantName && r.merchantName !== r.description) {
                        <small style="color:var(--text-muted)">{{ r.merchantName }}</small>
                      }
                    </td>
                    <td>
                      <select class="form-control cat-select" [(ngModel)]="r.categoryId">
                        <option [ngValue]="null">— none —</option>
                        @for (c of categories(); track c.id) {
                          <option [ngValue]="c.id">{{ c.icon }} {{ c.name }}</option>
                        }
                      </select>
                    </td>
                    <td>
                      <span class="badge" [class.type-debit]="r.isDebit" [class.type-credit]="!r.isDebit">
                        {{ r.isDebit ? 'Debit' : 'Credit' }}
                      </span>
                    </td>
                    <td style="text-align:right">
                      <span [class]="r.isDebit ? 'amount-debit' : 'amount-credit'">
                        {{ r.isDebit ? '-' : '+' }}{{ r.amount | currency:'INR':'symbol':'1.2-2' }}
                      </span>
                    </td>
                    <td>
                      <button class="btn btn-ghost btn-sm" (click)="removeRow($index)" title="Remove">✕</button>
                    </td>
                  </tr>
                }
                @if (rows().length === 0) {
                  <tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-secondary)">
                    No transactions were extracted. Try a different PDF or check the format.
                  </td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        @if (savedResult()) {
          <div class="card result-card" style="margin-top:16px">
            <div class="result-success">
              <div class="result-icon">✅</div>
              <h3>Statement saved!</h3>
              <p>{{ savedResult()!.message }}</p>
            </div>
            <div style="display:flex;gap:8px;justify-content:center">
              <a routerLink="/dashboard" class="btn btn-primary">Go to dashboard</a>
              <a routerLink="/transactions" class="btn btn-secondary">View transactions</a>
              <button class="btn btn-ghost" (click)="reset()">Upload another</button>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .page-header {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;
      h2 { font-size: 22px; }
      .page-sub { color: var(--text-secondary); font-size: 14px; margin-top: 2px; }
    }
    .upload-layout {
      display: grid; grid-template-columns: 1fr 360px; gap: 24px; align-items: start;
    }
    @media (max-width: 900px) {
      .upload-layout { grid-template-columns: 1fr; }
      .right-column { order: -1; }
    }
    .drop-zone {
      border: 2px dashed var(--border); border-radius: 12px; padding: 40px 24px;
      text-align: center; cursor: pointer; transition: all 0.2s;
      background: var(--bg-page); margin-bottom: 24px;
      &:hover, &.dragover { border-color: var(--primary); background: var(--primary-light); }
      &.has-file { border-style: solid; border-color: var(--success); background: #f0fdf4; }
    }
    .drop-content {
      .drop-icon { font-size: 48px; margin-bottom: 12px; }
      .drop-title { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
      .drop-sub { color: var(--text-secondary); font-size: 14px; margin-bottom: 8px; }
      .drop-hint {
        display: inline-block; background: var(--secondary);
        padding: 4px 12px; border-radius: 20px; font-size: 12px; color: var(--text-muted);
      }
    }
    .file-preview {
      display: flex; align-items: center; gap: 12px; text-align: left;
      .file-icon { font-size: 32px; }
      .file-info {
        flex: 1;
        .file-name { display: block; font-weight: 600; font-size: 14px; }
        .file-size { font-size: 12px; color: var(--text-muted); }
      }
    }
    .upload-options { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 600px) { .upload-options { grid-template-columns: 1fr; } }

    .info-card .step { display: flex; gap: 12px; margin-bottom: 12px; }
    .step-num {
      width: 28px; height: 28px; border-radius: 50%;
      background: var(--primary-light); color: var(--primary);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 13px; flex-shrink: 0;
    }
    .info-card p { color: var(--text-secondary); font-size: 13px; margin: 2px 0 0; }

    /* Preview */
    .preview-card { padding: 0; }
    .preview-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 20px 24px; border-bottom: 1px solid var(--border);
    }
    .bulk-bar {
      display: flex; gap: 8px; align-items: center;
      padding: 12px 24px; border-bottom: 1px solid var(--border);
      background: var(--bg-page);
      label { font-size: 13px; color: var(--text-secondary); }
    }
    .bulk-select { max-width: 240px; }
    .desc-cell { max-width: 320px; }
    .cat-select { min-width: 180px; padding: 4px 8px; font-size: 13px; }
    .type-debit { background: #fee2e2; color: #991b1b; }
    .type-credit { background: #dcfce7; color: #166534; }
    .amount-debit { color: #dc2626; font-weight: 600; }
    .amount-credit { color: #16a34a; font-weight: 600; }

    .result-card { border: 1px solid #86efac; background: #f0fdf4; }
    .result-success { text-align: center; margin-bottom: 20px;
      .result-icon { font-size: 40px; margin-bottom: 8px; }
      h3 { color: #166534; margin-bottom: 4px; }
      p { color: #15803d; font-size: 14px; }
    }
  `],
})
export class UploadComponent implements OnInit {
  selectedFile = signal<File | null>(null);
  isDragging = signal(false);
  parsing = signal(false);
  saving = signal(false);
  error = signal('');
  saveError = signal('');
  parsed = signal<ParseResponse | null>(null);
  rows = signal<EditableRow[]>([]);
  savedResult = signal<UploadResponse | null>(null);
  categories = signal<Category[]>([]);

  statementType: StatementType = 'CREDIT_CARD';
  monthYear = '';
  bulkCategoryId: number | null = null;

  constructor(private svc: TransactionService, private categoryService: CategoryService) {}

  ngOnInit() {
    this.categoryService.list().subscribe({
      next: cs => this.categories.set(cs),
      error: () => this.error.set('Failed to load categories.'),
    });
  }

  onDragOver(e: DragEvent) { e.preventDefault(); this.isDragging.set(true); }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging.set(false);
    const file = e.dataTransfer?.files[0];
    if (file && file.type === 'application/pdf') this.selectedFile.set(file);
  }

  onFileSelect(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.selectedFile.set(file);
  }

  removeFile(e: Event) { e.stopPropagation(); this.selectedFile.set(null); }

  parse() {
    if (!this.selectedFile()) return;
    this.parsing.set(true);
    this.error.set('');
    this.svc.parseStatement(this.selectedFile()!, this.statementType, this.monthYear || undefined)
      .subscribe({
        next: (res) => {
          this.parsed.set(res);
          this.rows.set(res.parsed.map(p => ({ ...p, categoryId: p.suggestedCategoryId })));
          this.parsing.set(false);
        },
        error: (err) => {
          this.parsing.set(false);
          this.error.set(err?.error?.message ?? 'Failed to parse statement.');
        },
      });
  }

  applyBulk() {
    if (this.bulkCategoryId == null) return;
    const id = this.bulkCategoryId;
    this.rows.update(rs => rs.map(r => ({ ...r, categoryId: id })));
  }

  removeRow(i: number) {
    this.rows.update(rs => rs.filter((_, idx) => idx !== i));
  }

  save() {
    if (this.rows().length === 0) return;
    this.saving.set(true);
    this.saveError.set('');
    const payload: SaveStatementRequest = {
      fileName: this.parsed()!.fileName,
      statementType: this.parsed()!.statementType,
      monthYear: this.parsed()!.monthYear,
      transactions: this.rows().map<SaveTransactionItem>(r => ({
        description: r.description,
        merchantName: r.merchantName,
        amount: r.amount,
        transactionDate: r.transactionDate,
        isDebit: r.isDebit,
        categoryId: r.categoryId,
      })),
    };
    this.svc.saveStatement(payload).subscribe({
      next: (res) => {
        this.saving.set(false);
        this.savedResult.set(res);
      },
      error: (err) => {
        this.saving.set(false);
        this.saveError.set(err?.error?.message ?? 'Failed to save.');
      },
    });
  }

  reset() {
    this.parsed.set(null);
    this.rows.set([]);
    this.savedResult.set(null);
    this.selectedFile.set(null);
    this.error.set('');
    this.saveError.set('');
    this.bulkCategoryId = null;
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
}
