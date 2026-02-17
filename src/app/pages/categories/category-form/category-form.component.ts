import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CategoryServiceService } from '../../../services/category-service.service';
import { CategoryRequest } from '../../../services/models/category.model';

@Component({
  selector: 'app-category-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './category-form.component.html',
  styleUrl: './category-form.component.css'
})
export class CategoryFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private categoryService = inject(CategoryServiceService);

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    file: [null as File | null]
  });

  categoryId: number | null = null;
  saving = false;
  loading = false;
  errorMessage = '';

  get isEditMode(): boolean {
    return this.categoryId !== null;
  }

  ngOnInit(): void {
    const routeId = this.route.snapshot.paramMap.get('id');
    if (!routeId) {
      return;
    }

    const parsedId = Number(routeId);
    if (Number.isNaN(parsedId)) {
      this.errorMessage = 'Invalid category id.';
      return;
    }

    this.categoryId = parsedId;
    this.loadCategory(parsedId);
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
      ? this.categoryService.update(this.categoryId as number, payload)
      : this.categoryService.create(payload);

    request$
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (category) => {
          this.router.navigate(['/category', category.id]);
        },
        error: () => {
          this.errorMessage = this.isEditMode
            ? 'Unable to update category.'
            : 'Unable to create category.';
        }
      });
  }

  private loadCategory(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.categoryService
      .getById(id)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (category) => {
          this.form.patchValue({ name: category.name, file: null });
        },
        error: () => {
          this.errorMessage = 'Unable to load category.';
        }
      });
  }

  private buildPayload(): CategoryRequest | null {
    const raw = this.form.getRawValue();
    const name = (raw.name ?? '').trim();
    if (!name) {
      this.errorMessage = 'Category name is required.';
      return null;
    }

    return {
      name,
      file: raw.file ?? null
    };
  }
}
