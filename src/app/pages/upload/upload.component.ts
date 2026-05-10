import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../services/transaction.service';
import { UploadResponse, StatementType } from '../../models/models';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container page-enter">
      <div class="page-header">
        <div>
          <h2>Upload Statement</h2>
          <p class="page-sub">Parse your bank or credit card PDF statements automatically</p>
        </div>
      </div>

      <div class="upload-layout">
        <!-- Upload Card -->
        <div class="card upload-card">
          <!-- Drop Zone -->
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

          <!-- Form Options -->
          <div class="upload-options">
            <div class="form-group">
              <label>Statement Type *</label>
              <select class="form-control" [(ngModel)]="statementType">
                <option value="BANK">🏦 Bank Statement</option>
                <option value="CREDIT_CARD">💳 Credit Card Statement</option>
              </select>
            </div>

            <div class="form-group">
              <label>Month/Year <small style="color:var(--text-muted)">(optional, e.g. 2024-03)</small></label>
              <input type="month" class="form-control" [(ngModel)]="monthYear">
            </div>
          </div>

          @if (error()) {
            <div class="alert alert-error">⚠️ {{ error() }}</div>
          }

          <button class="btn btn-primary btn-block btn-lg" (click)="upload()"
            [disabled]="!selectedFile() || loading()">
            @if (loading()) {
              <div class="spinner"></div> Parsing statement…
            } @else {
              ⬆️ Upload & Parse
            }
          </button>
        </div>

        <!-- Results / Info -->
        <div class="right-column">
          @if (result()) {
            <div class="card result-card">
              <div class="result-success">
                <div class="result-icon">✅</div>
                <h3>Statement Parsed!</h3>
                <p>{{ result()!.message }}</p>
              </div>
              <div class="result-stats">
                <div class="result-stat">
                  <span class="label">File</span>
                  <span class="value">{{ result()!.fileName }}</span>
                </div>
                <div class="result-stat">
                  <span class="label">Transactions Found</span>
                  <span class="value highlight">{{ result()!.parsedCount }}</span>
                </div>
                <div class="result-stat">
                  <span class="label">Statement ID</span>
                  <span class="value">#{{ result()!.statementId }}</span>
                </div>
              </div>
            </div>
          }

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
                  <strong>Auto-parse</strong>
                  <p>Transactions are extracted and categorized automatically</p>
                </div>
              </div>
              <div class="step">
                <div class="step-num">3</div>
                <div>
                  <strong>Analyze</strong>
                  <p>View charts, trends and spending insights on the dashboard</p>
                </div>
              </div>
            </div>

            <div class="supported-banks">
              <p><strong>Supported formats:</strong></p>
              <div class="bank-tags">
                <span class="badge cat-transport">SBI</span>
                <span class="badge cat-info">HDFC</span>
                <span class="badge cat-food">ICICI</span>
                <span class="badge cat-health">Axis</span>
                <span class="badge cat-other">& more</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex; align-items: center;
      justify-content: space-between; margin-bottom: 24px;
      h2 { font-size: 22px; }
      .page-sub { color: var(--text-secondary); font-size: 14px; margin-top: 2px; }
    }

    .upload-layout {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 24px;
      align-items: start;
    }

    @media (max-width: 900px) {
      .upload-layout { grid-template-columns: 1fr; }
      .right-column { order: -1; }
    }

    .drop-zone {
      border: 2px dashed var(--border);
      border-radius: 12px;
      padding: 40px 24px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
      background: var(--bg-page);
      margin-bottom: 24px;

      &:hover, &.dragover {
        border-color: var(--primary);
        background: var(--primary-light);
      }

      &.has-file {
        border-style: solid;
        border-color: var(--success);
        background: #f0fdf4;
      }
    }

    .drop-content {
      .drop-icon { font-size: 48px; margin-bottom: 12px; }
      .drop-title { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
      .drop-sub { color: var(--text-secondary); font-size: 14px; margin-bottom: 8px; }
      .drop-hint {
        display: inline-block;
        background: var(--secondary);
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 12px;
        color: var(--text-muted);
      }
    }

    .file-preview {
      display: flex;
      align-items: center;
      gap: 12px;
      text-align: left;

      .file-icon { font-size: 32px; }
      .file-info {
        flex: 1;
        .file-name { display: block; font-weight: 600; font-size: 14px; }
        .file-size { font-size: 12px; color: var(--text-muted); }
      }
    }

    .upload-options { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 600px) { .upload-options { grid-template-columns: 1fr; } }

    /* Result card */
    .result-card {
      border: 1px solid #86efac;
      background: #f0fdf4;
      margin-bottom: 16px;
    }

    .result-success {
      text-align: center;
      margin-bottom: 20px;
      .result-icon { font-size: 40px; margin-bottom: 8px; }
      h3 { color: #166534; margin-bottom: 4px; }
      p { color: #15803d; font-size: 14px; }
    }

    .result-stats { display: flex; flex-direction: column; gap: 10px; }
    .result-stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      background: white;
      border-radius: 8px;
      .label { font-size: 13px; color: var(--text-secondary); }
      .value { font-weight: 600; font-size: 14px; }
      .highlight { color: var(--primary); font-size: 20px; }
    }

    /* Info card */
    .info-card h3 { margin-bottom: 16px; font-size: 15px; }
    .steps { display: flex; flex-direction: column; gap: 16px; margin-bottom: 20px; }
    .step {
      display: flex; gap: 12px; align-items: flex-start;
      strong { display: block; font-size: 14px; margin-bottom: 2px; }
      p { font-size: 13px; color: var(--text-secondary); }
    }
    .step-num {
      width: 28px; height: 28px; border-radius: 50%;
      background: var(--primary-light); color: var(--primary);
      font-size: 13px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }

    .supported-banks {
      p { font-size: 13px; margin-bottom: 8px; }
      .bank-tags { display: flex; flex-wrap: wrap; gap: 6px; }
    }
  `],
})
export class UploadComponent {
  selectedFile = signal<File | null>(null);
  isDragging = signal(false);
  statementType: StatementType = 'BANK';
  monthYear = '';
  loading = signal(false);
  error = signal('');
  result = signal<UploadResponse | null>(null);

  constructor(private svc: TransactionService) {}

  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragging.set(true);
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging.set(false);
    const file = e.dataTransfer?.files[0];
    if (file && file.type === 'application/pdf') this.selectedFile.set(file);
    else this.error.set('Please upload a PDF file.');
  }

  onFileSelect(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) this.selectedFile.set(file);
  }

  removeFile(e: Event) {
    e.stopPropagation();
    this.selectedFile.set(null);
    this.result.set(null);
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }

  upload() {
    const file = this.selectedFile();
    if (!file) return;
    this.loading.set(true);
    this.error.set('');
    this.result.set(null);

    const monthYear = this.monthYear
      ? this.monthYear.replace('-', '-') // already yyyy-mm from input[type=month]
      : undefined;

    this.svc.uploadStatement(file, this.statementType, monthYear).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.result.set(res);
        this.selectedFile.set(null);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Upload failed. Please try again.');
      },
    });
  }
}
