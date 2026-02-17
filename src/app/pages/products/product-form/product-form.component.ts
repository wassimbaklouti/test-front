import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CategoryServiceService } from '../../../services/category-service.service';
import { ProductServiceService } from '../../../services/product-service.service';
import { Category } from '../../../services/models/category.model';
import { Product, ProductRequest } from '../../../services/models/product.model';

@Component({
  selector: 'app-product-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css'
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductServiceService);
  private categoryService = inject(CategoryServiceService);

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    quantity: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(0)]],
    categoryId: [null as number | null, [Validators.required]],
    file: [null as File | null]
  });

  categories: Category[] = [];
  productId: number | null = null;
  loading = false;
  loadingCategories = false;
  saving = false;
  errorMessage = '';

  get isEditMode(): boolean {
    return this.productId !== null;
  }

  ngOnInit(): void {
    this.loadCategories();

    const routeId = this.route.snapshot.paramMap.get('id');
    if (!routeId) {
      return;
    }

    const parsedId = Number(routeId);
    if (Number.isNaN(parsedId)) {
      this.errorMessage = 'Invalid product id.';
      return;
    }

    this.productId = parsedId;
    this.loadProduct(parsedId);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selectedFile = input.files && input.files.length > 0 ? input.files[0] : null;
    this.form.patchValue({ file: selectedFile });
  }

  submit(): void {
    this.errorMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload();
    if (!payload) {
      return;
    }

    this.saving = true;
    const request$ = this.isEditMode
      ? this.productService.update(this.productId as number, payload)
      : this.productService.create(payload);

    request$
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (product) => {
          this.router.navigate(['/product', product.id]);
        },
        error: () => {
          this.errorMessage = this.isEditMode
            ? 'Unable to update product.'
            : 'Unable to create product.';
        }
      });
  }

  private loadCategories(): void {
    this.loadingCategories = true;

    this.categoryService
      .getAll()
      .pipe(finalize(() => (this.loadingCategories = false)))
      .subscribe({
        next: (page) => {
          this.categories = page.content;
        },
        error: () => {
          this.errorMessage = 'Unable to load categories.';
        }
      });
  }

  private loadProduct(id: number): void {
    this.loading = true;

    this.productService
      .getById(id)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (product) => {
          this.patchFormForEdit(product);
        },
        error: () => {
          this.errorMessage = 'Unable to load product.';
        }
      });
  }

  private patchFormForEdit(product: Product): void {
    this.form.patchValue({
      name: product.name,
      quantity: product.quantity,
      price: product.price,
      categoryId: this.extractCategoryId(product.category),
      file: null
    });
  }

  private extractCategoryId(category: Product['category']): number | null {
    if (typeof category === 'number') {
      return category;
    }

    if (typeof category === 'object' && category !== null && 'id' in category) {
      const id = Number((category as { id?: unknown }).id);
      return Number.isNaN(id) ? null : id;
    }

    return null;
  }

  private buildPayload(): ProductRequest | null {
    const raw = this.form.getRawValue();
    const name = (raw.name ?? '').trim();
    const quantity = String(raw.quantity ?? '').trim();
    const price = Number(raw.price);
    const categoryId = Number(raw.categoryId);

    if (!name || !quantity || Number.isNaN(price) || Number.isNaN(categoryId)) {
      this.errorMessage = 'Please fill all required fields with valid values.';
      return null;
    }

    return {
      name,
      quantity,
      price,
      categoryId,
      file: raw.file ?? null
    };
  }
}
