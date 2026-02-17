import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductRequest } from './models/product.model';
import { SpringPage } from './models/spring-page';


@Injectable({
  providedIn: 'root'
})
export class ProductServiceService {

  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8081/api/products';

  getAll(page = 0, size = 50): Observable<SpringPage<Product>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<SpringPage<Product>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  create(req: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, this.toFormData(req));
  }

  update(id: number, req: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, this.toFormData(req));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  private toFormData(req: ProductRequest): FormData {
    const fd = new FormData();
    fd.append('name', req.name);
    fd.append('quantity', req.quantity);
    fd.append('price', String(req.price));
    fd.append('categoryId', String(req.categoryId));

    if (req.file) fd.append('file', req.file);
    return fd;
  }
}
