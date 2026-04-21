import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>All Products</h1>
      </div>

      <div class="filters-bar">
        <input type="text" [(ngModel)]="searchTerm" placeholder="Search..." />
        <select [(ngModel)]="selectedCategory">
          <option value="">All Categories</option>
          <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
        </select>
      </div>

      <div *ngIf="filteredProducts.length === 0" class="empty-state">
        <h3>No products found</h3>
        <p>Try adjusting your search or filters.</p>
      </div>

      <div class="products-grid">
        <div class="product-card" *ngFor="let product of filteredProducts">
          <a [routerLink]="['/products', product.id]" style="display:block;overflow:hidden;">
            <img [src]="product.image" [alt]="product.name" />
          </a>
          <div class="product-card-body">
            <div class="category">{{ product.category }}</div>
            <h3>{{ product.name }}</h3>
            <div class="rating">★ {{ product.rating }}</div>
            <div class="price">{{ product.price | currency:'EGP ':'symbol':'1.0-0' }}</div>
            <div class="card-actions">
              <a [routerLink]="['/products', product.id]" class="btn btn-outline" style="flex:1;text-decoration:none;">View</a>
              <button
                class="btn btn-primary"
                style="flex:1;"
                [disabled]="product.stock === 0 || !isLoggedIn"
                (click)="addToCart(product)">
                {{ product.stock === 0 ? 'Sold Out' : '+ Cart' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="toast" *ngIf="showToast">Added to cart</div>
    </div>
  `
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [];
  isLoggedIn = false;
  showToast = false;

  constructor(private productService: ProductService, private cartService: CartService, private authService: AuthService) {}

  ngOnInit(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.productService.getAllProducts().subscribe(products => {
      this.products = products;
      this.categories = [...new Set(products.map(p => p.category))];
    });
  }

  get filteredProducts(): Product[] {
    return this.products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesCategory = this.selectedCategory === '' || p.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }

  addToCart(product: Product): void {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    this.cartService.addToCart({ userId: Number(userId), productId: product.id, quantity: 1, name: product.name, price: product.price }).subscribe(() => {
      this.showToast = true;
      setTimeout(() => this.showToast = false, 2200);
    });
  }
}
