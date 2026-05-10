import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  DashboardResponse,
  StatementResponse,
  TransactionResponse,
  UploadResponse,
  Category,
  StatementType,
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

  uploadStatement(file: File, statementType: StatementType, monthYear?: string) {
    const form = new FormData();
    form.append('file', file);
    form.append('statementType', statementType);
    if (monthYear) form.append('monthYear', monthYear);
    return this.http.post<UploadResponse>(`${API}/statements/upload`, form);
  }

  getTransactions(filters: { from?: string; to?: string; category?: Category } = {}) {
    let params = new HttpParams();
    if (filters.from) params = params.set('from', filters.from);
    if (filters.to) params = params.set('to', filters.to);
    if (filters.category) params = params.set('category', filters.category);
    return this.http.get<TransactionResponse[]>(`${API}/transactions`, { params });
  }
}
