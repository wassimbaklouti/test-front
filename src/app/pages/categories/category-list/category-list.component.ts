import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CategoryServiceService } from '../../../services/category-service.service';
import { Category } from '../../../services/models/category.model';

@Component({
  selector: 'app-category-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.css'
})
export class CategoryListComponent implements OnInit {
  private categoryService = inject(CategoryServiceService);

  categories: Category[] = [];
  loading = false;
  deletingId: number | null = null;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.errorMessage = '';

    this.categoryService
      .getAll()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (page) => {
          this.categories = page.content;
        },
        error: () => {
          this.errorMessage = 'Unable to load categories.';
        }
      });
  }

  deleteCategory(id: number): void {
    const confirmed = window.confirm('Delete this category?');
    if (!confirmed) {
      return;
    }

    this.deletingId = id;
    this.errorMessage = '';

    this.categoryService
      .delete(id)
      .pipe(finalize(() => (this.deletingId = null)))
      .subscribe({
        next: () => {
          this.categories = this.categories.filter((category) => category.id !== id);
        },
        error: () => {
          this.errorMessage = 'Unable to delete category.';
        }
      });
  }
}
