import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  DashboardResponse,
  ParseResponse,
  SaveStatementRequest,
  StatementResponse,
  StatementType,
  TransactionResponse,
  UploadResponse,
} from '../models/models';

const API = 'http://localhost:8080/api';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  constructor(private http: HttpClient) {}

  getDashboard() {
    return this.http.get<DashboardResponse>(`${API}/dashboard`);
  }

  getStatements() {
    return this.http.get<StatementResponse[]>(`${API}/statements`);
  }

  deleteStatement(id: number) {
    return this.http.delete(`${API}/statements/${id}`);
  }

  /** Parse a PDF (preview only, does not persist). */
  parseStatement(file: File, statementType: StatementType, monthYear?: string) {
    const form = new FormData();
    form.append('file', file);
    form.append('statementType', statementType);
    if (monthYear) form.append('monthYear', monthYear);
    return this.http.post<ParseResponse>(`${API}/statements/parse`, form);
  }

  /** Save reviewed transactions after user categorization. */
  saveStatement(payload: SaveStatementRequest) {
    return this.http.post<UploadResponse>(`${API}/statements/save`, payload);
  }

  getTransactions(filters: { from?: string; to?: string; categoryId?: number } = {}) {
    let params = new HttpParams();
    if (filters.from) params = params.set('from', filters.from);
    if (filters.to) params = params.set('to', filters.to);
    if (filters.categoryId != null) params = params.set('categoryId', String(filters.categoryId));
    return this.http.get<TransactionResponse[]>(`${API}/transactions`, { params });
  }

  updateTransactionCategory(id: number, categoryId: number | null) {
    return this.http.patch<TransactionResponse>(`${API}/transactions/${id}`, { categoryId });
  }
}
