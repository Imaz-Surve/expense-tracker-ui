export interface AuthResponse {
  token: string;
  name: string;
  email: string;
  userId: number;
}

// ── Category ────────────────────────────────────────────────────────────────
export interface Category {
  id: number;
  name: string;
  slug: string;
  color: string;
  icon: string;
  isSystem: boolean;
  keywords?: string[];
}

export interface CategoryRequest {
  name: string;
  color?: string;
  icon?: string;
  keywords?: string[];
}

// ── Transactions ────────────────────────────────────────────────────────────
export interface TransactionResponse {
  id: number;
  description: string;
  merchantName: string;
  amount: number;
  transactionDate: string;
  category: Category | null;
  statementType: StatementType;
  isDebit: boolean;
  createdAt: string;
  statementId: number;
}

export interface CategorySummary {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}

export interface MonthlySummary {
  month: string;
  total: number;
}

export interface DashboardResponse {
  totalSpentThisMonth: number;
  totalSpentAllTime: number;
  categoryBreakdown: CategorySummary[];
  monthlyTrend: MonthlySummary[];
  recentTransactions: TransactionResponse[];
  totalTransactions: number;
}

export interface StatementResponse {
  id: number;
  fileName: string;
  statementType: StatementType;
  monthYear: string;
  transactionCount: number;
  uploadedAt: string;
}

export interface UploadResponse {
  statementId: number;
  fileName: string;
  parsedCount: number;
  message: string;
}

export type StatementType = 'BANK' | 'CREDIT_CARD';

// ── Parse / Save flow ───────────────────────────────────────────────────────
export interface ParsedTransactionDto {
  description: string;
  merchantName: string;
  amount: number;
  transactionDate: string;
  isDebit: boolean;
  suggestedCategoryId: number | null;
}

export interface ParseResponse {
  fileName: string;
  statementType: StatementType;
  monthYear: string | null;
  parsed: ParsedTransactionDto[];
}

export interface SaveTransactionItem {
  description: string;
  merchantName: string;
  amount: number;
  transactionDate: string;
  isDebit: boolean;
  categoryId: number | null;
}

export interface SaveStatementRequest {
  fileName: string;
  statementType: StatementType;
  monthYear: string | null;
  transactions: SaveTransactionItem[];
}

// ── Helpers ─────────────────────────────────────────────────────────────────
export function categoryLabel(c: Category | null | undefined): string {
  return c?.name ?? 'Uncategorized';
}

export function categoryColor(c: Category | null | undefined): string {
  return c?.color ?? '#94a3b8';
}

export function categoryIcon(c: Category | null | undefined): string {
  return c?.icon ?? '📦';
}
