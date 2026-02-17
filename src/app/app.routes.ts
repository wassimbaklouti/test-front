import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home-page/home-page.component';
import { ProductFormComponent } from './pages/products/product-form/product-form.component';
import { ProductDetailComponent } from './pages/products/product-detail/product-detail.component';
import { ProductListComponent } from './pages/products/product-list/product-list.component';
import { CategoryListComponent } from './pages/categories/category-list/category-list.component';
import { CategoryFormComponent } from './pages/categories/category-form/category-form.component';
import { CategoryDetailComponent } from './pages/categories/category-detail/category-detail.component';

export const routes: Routes = [
    {path: '',pathMatch: 'full', redirectTo: 'home'},
    {path: 'home', component: HomePageComponent},
    {path: 'products', component: ProductListComponent},
    {path: 'product/new', component: ProductFormComponent},
    {path: 'product/:id', component: ProductDetailComponent},
    {path: 'product/edit/:id', component: ProductFormComponent},
    {path: 'categories', component: CategoryListComponent},
    {path: 'category/new', component: CategoryFormComponent},
    {path: 'category/:id', component: CategoryDetailComponent},
    {path: 'category/edit/:id', component: CategoryFormComponent},
    {path: '**', redirectTo:  'home'},
];
