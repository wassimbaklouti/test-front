import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ProductServiceService } from '../../../services/product-service.service';
import { Product } from '../../../services/models/product.model';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css'
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductServiceService);

  product: Product | null = null;
  productId: number | null = null;
  loading = false;
  deleting = false;
  errorMessage = '';

  ngOnInit(): void {
    const routeId = this.route.snapshot.paramMap.get('id');
    const parsedId = Number(routeId);

    if (!routeId || Number.isNaN(parsedId)) {
      this.errorMessage = 'Invalid product id.';
      return;
    }

    this.productId = parsedId;
    this.loadProduct(parsedId);
  }

  categoryName(): string {
    if (!this.product) {
      return 'N/A';
    }

    const category = this.product.category;

    if (!category) {
      return 'N/A';
    }

    if (typeof category === 'string' || typeof category === 'number') {
      return String(category);
    }

    if (typeof category === 'object' && 'name' in category) {
      const name = (category as { name?: unknown }).name;
      return typeof name === 'string' && name.trim() ? name : 'N/A';
    }

    return 'N/A';
  }

  deleteProduct(): void {
    if (this.productId === null) {
      return;
    }

    const confirmed = window.confirm('Delete this product?');
    if (!confirmed) {
      return;
    }

    this.deleting = true;
    this.errorMessage = '';

    this.productService
      .delete(this.productId)
      .pipe(finalize(() => (this.deleting = false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/products']);
        },
        error: () => {
          this.errorMessage = 'Unable to delete product.';
        }
      });
  }

  private loadProduct(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService
      .getById(id)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (product) => {
          this.product = product;
        },
        error: () => {
          this.errorMessage = 'Unable to load product.';
        }
      });
  }
}
