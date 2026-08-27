import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../services/category.service';
import { Category, CategoryRequest } from '../../models/models';

const DEFAULT_COLORS = [
  '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#10b981',
  '#f97316', '#06b6d4', '#64748b', '#22c55e', '#ef4444',
  '#a855f7', '#14b8a6', '#eab308',
];

const EMOJI_SUGGESTIONS = [
  '🛒', '🍔', '🚗', '💡', '💊', '🎬', '✈️', '📚', '🛍️',
  '🏠', '📱', '🎮', '🐾', '💼', '🎁', '☕', '⛽', '💰', '📦',
];

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container page-enter">
      <div class="page-header">
        <div>
          <h2>Categories</h2>
          <p class="page-sub">
            Manage the categories used to classify your transactions. Defaults come pre-seeded.
          </p>
        </div>
        <button class="btn btn-primary" (click)="startCreate()">＋ New category</button>
      </div>

      @if (error()) { <div class="alert alert-error">⚠️ {{ error() }}</div> }

      <!-- Editor -->
      @if (editing()) {
        <div class="card editor-card">
          <h3 style="margin-bottom:16px">
            {{ editing()!.id ? 'Edit category' : 'New category' }}
          </h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Name *</label>
              <input class="form-control" [(ngModel)]="draft.name" placeholder="e.g. Rent">
            </div>
            <div class="form-group">
              <label>Icon</label>
              <div style="display:flex;gap:6px;align-items:center">
                <input class="form-control" style="width:80px;text-align:center;font-size:20px"
                  [(ngModel)]="draft.icon" maxlength="4">
                <div class="emoji-picker">
                  @for (e of emojis; track e) {
                    <button type="button" class="emoji-btn" (click)="draft.icon = e">{{ e }}</button>
                  }
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>Color</label>
              <div class="color-picker">
                @for (c of colors; track c) {
                  <button type="button" class="color-swatch" [style.background]="c"
                    [class.selected]="draft.color === c" (click)="draft.color = c"></button>
                }
                <input type="color" class="color-input" [(ngModel)]="draft.color">
              </div>
            </div>
            <div class="form-group full">
              <label>
                Keywords <small style="color:var(--text-muted)">
                  (comma-separated; used to auto-suggest during import)
                </small>
              </label>
              <input class="form-control" [ngModel]="keywordsText"
                (ngModelChange)="keywordsText = $event" placeholder="rent, landlord, apartment">
            </div>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">
            <button class="btn btn-ghost" (click)="cancelEdit()">Cancel</button>
            <button class="btn btn-primary" (click)="saveDraft()" [disabled]="!draft.name.trim() || busy()">
              {{ editing()!.id ? 'Save changes' : 'Create category' }}
            </button>
          </div>
        </div>
      }

      <!-- Grid -->
      @if (loading()) {
        <div class="loading-state">
          <div class="spinner spinner-dark"></div> Loading categories…
        </div>
      } @else {
        <div class="cat-grid">
          @for (c of categories(); track c.id) {
            <div class="cat-tile">
              <div class="cat-tile-head">
                <div class="cat-emoji" [style.background]="c.color + '22'" [style.color]="c.color">
                  {{ c.icon || '📦' }}
                </div>
                <div style="flex:1">
                  <div class="cat-name">{{ c.name }}</div>
                  <div class="cat-meta">
                    {{ c.isSystem ? 'Default' : 'Custom' }} ·
                    {{ (c.keywords?.length ?? 0) }} keyword(s)
                  </div>
                </div>
              </div>
              @if (c.keywords && c.keywords.length > 0) {
                <div class="kw-list">
                  @for (kw of c.keywords.slice(0, 6); track kw) {
                    <span class="kw-chip">{{ kw }}</span>
                  }
                  @if (c.keywords.length > 6) {
                    <span class="kw-chip more">+{{ c.keywords.length - 6 }}</span>
                  }
                </div>
              }
              <div class="cat-actions">
                <button class="btn btn-ghost btn-sm" (click)="startEdit(c)">✎ Edit</button>
                <button class="btn btn-ghost btn-sm danger"
                  [disabled]="c.isSystem" [title]="c.isSystem ? 'Default categories cannot be deleted' : 'Delete'"
                  (click)="remove(c)">🗑 Delete</button>
              </div>
            </div>
          }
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
    .editor-card { margin-bottom: 20px; }
    .form-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
      .full { grid-column: 1 / -1; }
    }
    @media (max-width: 700px) { .form-grid { grid-template-columns: 1fr; } }
    .emoji-picker { display: flex; flex-wrap: wrap; gap: 4px; }
    .emoji-btn {
      background: var(--secondary); border: 1px solid var(--border);
      border-radius: 6px; padding: 4px 8px; font-size: 16px; cursor: pointer;
      &:hover { background: var(--primary-light); }
    }
    .color-picker { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .color-swatch {
      width: 24px; height: 24px; border-radius: 50%; border: 2px solid transparent; cursor: pointer;
      &.selected { border-color: #0f172a; transform: scale(1.15); }
    }
    .color-input { width: 32px; height: 28px; padding: 0; border: 1px solid var(--border); border-radius: 6px; cursor: pointer; }

    .cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
    .cat-tile {
      background: var(--bg-card, #fff);
      border: 1px solid var(--border);
      border-radius: var(--radius, 10px);
      padding: 14px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .cat-tile-head { display: flex; align-items: center; gap: 12px; }
    .cat-emoji {
      width: 44px; height: 44px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 22px; flex-shrink: 0;
    }
    .cat-name { font-weight: 600; font-size: 15px; }
    .cat-meta { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

    .kw-list { display: flex; flex-wrap: wrap; gap: 4px; }
    .kw-chip {
      background: var(--secondary); border-radius: 12px;
      padding: 2px 8px; font-size: 11px; color: var(--text-secondary);
      &.more { font-weight: 600; }
    }

    .cat-actions {
      display: flex; gap: 4px; justify-content: flex-end;
      border-top: 1px solid var(--border); padding-top: 8px; margin-top: auto;
    }
    .danger { color: var(--danger, #dc2626);
      &:hover:not(:disabled) { background: #fee2e2; }
      &:disabled { color: var(--text-muted); opacity: 0.6; cursor: not-allowed; }
    }
  `],
})
export class CategoriesComponent implements OnInit {
  categories = signal<Category[]>([]);
  loading = signal(true);
  busy = signal(false);
  error = signal('');
  editing = signal<Partial<Category> | null>(null);

  colors = DEFAULT_COLORS;
  emojis = EMOJI_SUGGESTIONS;

  draft: CategoryRequest = { name: '', color: DEFAULT_COLORS[0], icon: '📦', keywords: [] };
  keywordsText = '';

  constructor(private categoryService: CategoryService) {}

  ngOnInit() { this.reload(); }

  private reload() {
    this.loading.set(true);
    this.categoryService.list().subscribe({
      next: cs => { this.categories.set(cs); this.loading.set(false); },
      error: err => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Failed to load categories.');
      },
    });
  }

  startCreate() {
    this.editing.set({});
    this.draft = { name: '', color: DEFAULT_COLORS[0], icon: '📦', keywords: [] };
    this.keywordsText = '';
    this.error.set('');
  }

  startEdit(c: Category) {
    this.editing.set({ id: c.id });
    this.draft = {
      name: c.name,
      color: c.color,
      icon: c.icon,
      keywords: [...(c.keywords ?? [])],
    };
    this.keywordsText = (c.keywords ?? []).join(', ');
    this.error.set('');
  }

  cancelEdit() { this.editing.set(null); this.error.set(''); }

  saveDraft() {
    const kws = this.keywordsText
      .split(',').map(s => s.trim()).filter(Boolean);
    const payload: CategoryRequest = { ...this.draft, keywords: kws };
    this.busy.set(true);
    const req = this.editing()?.id
      ? this.categoryService.update(this.editing()!.id!, payload)
      : this.categoryService.create(payload);
    req.subscribe({
      next: () => { this.busy.set(false); this.editing.set(null); this.reload(); },
      error: err => {
        this.busy.set(false);
        this.error.set(err?.error?.message ?? 'Failed to save category.');
      },
    });
  }

  remove(c: Category) {
    if (c.isSystem) return;
    if (!confirm(`Delete category "${c.name}"? Transactions using it will become uncategorized.`)) return;
    this.categoryService.delete(c.id).subscribe({
      next: () => this.reload(),
      error: err => this.error.set(err?.error?.message ?? 'Failed to delete category.'),
    });
  }
}
