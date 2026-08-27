import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Category, CategoryRequest } from '../models/models';

const API = 'http://localhost:8080/api/categories';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private cache$ = new BehaviorSubject<Category[] | null>(null);

  constructor(private http: HttpClient) {}

  /** Streams the current category list; auto-loads on first subscribe. */
  categories$(): Observable<Category[]> {
    if (this.cache$.value === null) this.list().subscribe();
    return this.cache$.asObservable() as Observable<Category[]>;
  }

  list() {
    return this.http.get<Category[]>(API).pipe(tap(cs => this.cache$.next(cs)));
  }

  create(req: CategoryRequest) {
    return this.http.post<Category>(API, req).pipe(tap(() => this.list().subscribe()));
  }

  update(id: number, req: CategoryRequest) {
    return this.http.put<Category>(`${API}/${id}`, req).pipe(tap(() => this.list().subscribe()));
  }

  delete(id: number) {
    return this.http.delete<void>(`${API}/${id}`).pipe(tap(() => this.list().subscribe()));
  }

  /** Synchronous snapshot; returns [] if not yet loaded. */
  snapshot(): Category[] {
    return this.cache$.value ?? [];
  }

  invalidate() {
    this.list().subscribe();
  }
}
