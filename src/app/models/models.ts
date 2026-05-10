export interface AuthResponse {
  token: string;
  name: string;
  email: string;
  userId: number;
}

export interface TransactionResponse {
  id: number;
  description: string;
  merchantName: string;
  amount: number;
  transactionDate: string;
  category: Category;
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

export type Category =
  | 'FOOD_AND_DINING'
  | 'TRANSPORT'
  | 'SHOPPING'
  | 'UTILITIES'
  | 'HEALTH'
  | 'ENTERTAINMENT'
  | 'TRAVEL'
  | 'EDUCATION'
  | 'GROCERIES'
  | 'OTHER';

export type StatementType = 'BANK' | 'CREDIT_CARD';

export const CATEGORY_LABELS: Record<string, string> = {
  FOOD_AND_DINING: 'Food & Dining',
  TRANSPORT: 'Transport',
  SHOPPING: 'Shopping',
  UTILITIES: 'Utilities',
  HEALTH: 'Health',
  ENTERTAINMENT: 'Entertainment',
  TRAVEL: 'Travel',
  EDUCATION: 'Education',
  GROCERIES: 'Groceries',
  OTHER: 'Other',
};

export const CATEGORY_CSS: Record<string, string> = {
  FOOD_AND_DINING: 'cat-food',
  TRANSPORT: 'cat-transport',
  SHOPPING: 'cat-shopping',
  UTILITIES: 'cat-utilities',
  HEALTH: 'cat-health',
  ENTERTAINMENT: 'cat-entertainment',
  TRAVEL: 'cat-travel',
  EDUCATION: 'cat-education',
  GROCERIES: 'cat-groceries',
  OTHER: 'cat-other',
};

export const CATEGORY_COLORS: string[] = [
  '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6',
  '#10b981', '#f97316', '#06b6d4', '#64748b',
  '#22c55e', '#94a3b8',
];
