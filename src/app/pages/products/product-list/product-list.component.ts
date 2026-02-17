import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ProductServiceService } from '../../../services/product-service.service';
import { Product } from '../../../services/models/product.model';

@Component({
  selector: 'app-product-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent implements OnInit {
  private productService = inject(ProductServiceService);

  products: Product[] = [];
  loading = false;
  deletingId: number | null = null;
  errorMessage = '';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService
      .getAll()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (page) => {
          this.products = page.content;
        },
        error: () => {
          this.errorMessage = 'Unable to load products.';
        }
      });
  }

  deleteProduct(id: number): void {
    const confirmed = window.confirm('Delete this product?');
    if (!confirmed) {
      return;
    }

    this.deletingId = id;
    this.errorMessage = '';

    this.productService
      .delete(id)
      .pipe(finalize(() => (this.deletingId = null)))
      .subscribe({
        next: () => {
          this.products = this.products.filter((product) => product.id !== id);
        },
        error: () => {
          this.errorMessage = 'Unable to delete product.';
        }
      });
  }

  categoryName(product: Product): string {
    const category = product.category;

    if (!category) {
      return 'N/A';
    }

    if (typeof category === 'number' || typeof category === 'string') {
      return String(category);
    }

    if (typeof category === 'object' && 'name' in category) {
      const name = (category as { name?: unknown }).name;
      return typeof name === 'string' && name.trim() ? name : 'N/A';
    }

    return 'N/A';
  }
}
