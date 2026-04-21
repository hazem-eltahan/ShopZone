import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container" style="padding-top:24px;">
      <a routerLink="/products" style="font-size:0.78rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#888;text-decoration:none;">← Back</a>

      <div *ngIf="product" class="product-detail">
        <img [src]="product.image" [alt]="product.name" />
        <div class="product-detail-info">
          <div class="out-of-stock-badge" *ngIf="product.stock === 0">Sold Out</div>
          <p style="font-size:0.7rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#888;margin-bottom:10px;">{{ product.category }}</p>
          <h1 style="font-family:'Syne',sans-serif;font-size:2rem;font-weight:800;letter-spacing:-1px;line-height:1.1;color:#0a0a0a;margin-bottom:16px;">{{ product.name }}</h1>
          <p style="font-size:0.85rem;font-weight:600;color:#d97706;margin-bottom:20px;">★ {{ product.rating }} / 5.0</p>
          <p style="font-family:'Syne',sans-serif;font-size:2.4rem;font-weight:800;letter-spacing:-1.5px;color:#0a0a0a;margin-bottom:8px;">
            {{ product.price | currency:'EGP ':'symbol':'1.0-0' }}
          </p>
          <p style="font-size:0.82rem;color:#888;margin-bottom:32px;padding-bottom:28px;border-bottom:1px solid #e8e6df;">
            {{ product.stock }} units in stock
          </p>

          <div style="margin-bottom:24px;">
            <label style="font-size:0.7rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#444;display:block;margin-bottom:8px;">Quantity</label>
            <input type="number" [(ngModel)]="quantity" [min]="1" [max]="product.stock"
              [disabled]="product.stock === 0"
              style="width:90px;padding:10px 14px;border:1.5px solid #dddbd3;border-radius:3px;font-family:'Inter',sans-serif;font-size:1rem;" />
            <p *ngIf="quantity > product.stock" style="color:#dc2626;font-size:0.78rem;margin-top:5px;">Exceeds stock</p>
          </div>

          <button
            class="btn btn-primary"
            style="padding:14px 32px;font-size:0.85rem;width:100%;"
            [disabled]="product.stock === 0 || quantity < 1 || quantity > product.stock || !isLoggedIn"
            (click)="addToCart()">
            {{ product.stock === 0 ? 'Sold Out' : 'Add to Cart' }}
          </button>

          <p *ngIf="!isLoggedIn" style="margin-top:12px;font-size:0.82rem;color:#888;">
            <a routerLink="/login" style="color:#ff4d00;font-weight:600;">Login</a> to add items to cart.
          </p>
        </div>
      </div>

      <div *ngIf="!product && !loading" class="empty-state"><h3>Product not found</h3></div>
      <div class="toast" *ngIf="showToast">Added to cart</div>
    </div>
  `
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  quantity = 1;
  loading = true;
  showToast = false;
  isLoggedIn = false;

  constructor(private route: ActivatedRoute, private productService: ProductService, private cartService: CartService, private authService: AuthService) {}

  ngOnInit(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getProductById(id).subscribe({ next: p => { this.product = p; this.loading = false; }, error: () => { this.loading = false; } });
  }

  addToCart(): void {
    if (!this.product) return;
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    this.cartService.addToCart({ userId: Number(userId), productId: this.product.id, quantity: this.quantity, name: this.product.name, price: this.product.price })
      .subscribe(() => { this.showToast = true; setTimeout(() => this.showToast = false, 2200); });
  }
}
