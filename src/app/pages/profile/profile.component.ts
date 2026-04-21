import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="profile-card">
        <h2>My Profile</h2>
        <div *ngIf="user" class="profile-info">
          <p><strong>Name</strong> {{ user.name }}</p>
          <p><strong>Email</strong> {{ user.email }}</p>
          <p><strong>Role</strong> {{ user.role | titlecase }}</p>
          <p><strong>ID</strong> #{{ userId }}</p>
        </div>
        <div *ngIf="!user" style="color:#dc2626;font-size:0.9rem;">Could not load user data.</div>
        <button class="btn btn-danger" style="margin-top:32px;width:100%;padding:12px;" (click)="logout()">Sign Out</button>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  userId: string | null = null;

  constructor(private authService: AuthService, private cartService: CartService) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.userId = localStorage.getItem('userId');
  }

  logout(): void {
    this.cartService.clearCart();
    this.authService.logout();
  }
}
