import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CategoryServiceService } from '../../../services/category-service.service';
import { Category } from '../../../services/models/category.model';

@Component({
  selector: 'app-category-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './category-detail.component.html',
  styleUrl: './category-detail.component.css'
})
export class CategoryDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private categoryService = inject(CategoryServiceService);

  category: Category | null = null;
  categoryId: number | null = null;
  loading = false;
  deleting = false;
  errorMessage = '';

  ngOnInit(): void {
    const routeId = this.route.snapshot.paramMap.get('id');
    const parsedId = Number(routeId);

    if (!routeId || Number.isNaN(parsedId)) {
      this.errorMessage = 'Invalid category id.';
      return;
    }

    this.categoryId = parsedId;
    this.loadCategory(parsedId);
  }

  deleteCategory(): void {
    if (this.categoryId === null) {
      return;
    }

    const confirmed = window.confirm('Delete this category?');
    if (!confirmed) {
      return;
    }

    this.deleting = true;
    this.errorMessage = '';

    this.categoryService
      .delete(this.categoryId)
      .pipe(finalize(() => (this.deleting = false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/categories']);
        },
        error: () => {
          this.errorMessage = 'Unable to delete category.';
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
          this.category = category;
        },
        error: () => {
          this.errorMessage = 'Unable to load category.';
        }
      });
  }
}
