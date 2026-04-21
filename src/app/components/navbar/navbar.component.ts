import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { User } from '../../models/user.model';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar">
      <a class="navbar-brand" routerLink="/products">SHOP<span>ZONE</span></a>
      <ul class="navbar-links">
        <ng-container *ngIf="!isLoggedIn">
          <li><a routerLink="/login" routerLinkActive="active">Login</a></li>
          <li><a routerLink="/register" routerLinkActive="active">Register</a></li>
        </ng-container>
        <ng-container *ngIf="isLoggedIn">
          <li><a routerLink="/products" routerLinkActive="active">Products</a></li>
          <li>
            <a routerLink="/cart" routerLinkActive="active">
              Cart<span class="cart-badge" *ngIf="cartCount > 0">{{ cartCount }}</span>
            </a>
          </li>
          <li><a routerLink="/orders" routerLinkActive="active">Orders</a></li>
          <li><a routerLink="/profile" routerLinkActive="active">Profile</a></li>
          <li *ngIf="currentUser" class="user-info">{{ currentUser.name }}</li>
          <li>
            <button class="btn btn-outline" style="font-size:0.75rem;padding:5px 14px;color:#fff;border-color:rgba(255,255,255,0.3);" (click)="logout()">
              Logout
            </button>
          </li>
        </ng-container>
      </ul>
    </nav>
  `
})
export class NavbarComponent implements OnInit {
  isLoggedIn = false;
  currentUser: User | null = null;
  cartCount = 0;

  constructor(private authService: AuthService, private cartService: CartService, private router: Router) {}

  ngOnInit(): void {
    this.checkAuth();
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.checkAuth());
    this.cartService.cartCount.subscribe(count => { this.cartCount = count; });
    const userId = localStorage.getItem('userId');
    if (userId) this.cartService.refreshCount(Number(userId));
  }

  checkAuth(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.currentUser = this.authService.getCurrentUser();
  }

  logout(): void {
    this.cartService.clearCart();
    this.authService.logout();
    this.isLoggedIn = false;
    this.currentUser = null;
  }
}
