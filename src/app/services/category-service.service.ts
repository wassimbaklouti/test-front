import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category, CategoryRequest } from './models/category.model';
import { SpringPage } from './models/spring-page';

@Injectable({
  providedIn: 'root'
})
export class CategoryServiceService {

  private http = inject(HttpClient);

  // adjust port if your backend is 8081
  private readonly baseUrl = 'http://localhost:8081/api/categories';

  getAll(page = 0, size = 50): Observable<SpringPage<Category>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<SpringPage<Category>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.baseUrl}/${id}`);
  }

  /**
   * Because your Spring controller uses @ModelAttribute, we send FormData.
   */
  create(req: CategoryRequest): Observable<Category> {
    return this.http.post<Category>(this.baseUrl, this.toFormData(req));
  }

  /**
   * Because your Spring controller uses @ModelAttribute, we send FormData.
   */
  update(id: number, req: CategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${this.baseUrl}/${id}`, this.toFormData(req));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  private toFormData(req: CategoryRequest): FormData {
    const fd = new FormData();
    fd.append('name', req.name);
    if (req.file) {
      fd.append('file', req.file); // key must match "file" in CategoryRequest
    }
    return fd;
  }
}
