import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Order History</h1>
      </div>

      <div *ngIf="loading" style="text-align:center;padding:60px 20px;color:#888;">
        Loading orders...
      </div>

      <div *ngIf="!loading && orders.length === 0" class="empty-state">
        <h3>No orders yet</h3>
        <p style="margin-bottom:20px;">Start shopping to see your orders here.</p>
        <a routerLink="/products" class="btn btn-primary">Browse Products</a>
      </div>

      <div class="order-card" *ngFor="let order of orders">
        <div class="order-header">
          <div>
            <strong>Order #{{ order.id }}</strong>
            <span style="font-size:0.8rem;color:#888;margin-left:12px;">{{ order.date }}</span>
            <span *ngIf="order.paymentMethod" class="payment-badge">
              {{ paymentLabel(order.paymentMethod) }}
            </span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="status-badge" [ngClass]="'status-' + order.status">
              {{ order.status | titlecase }}
            </span>
            <strong>{{ order.total | currency:'EGP ':'symbol':'1.0-0' }}</strong>
            <button
              *ngIf="order.status === 'pending' || order.status === 'processing'"
              class="btn-cancel"
              (click)="cancelOrder(order)"
              [disabled]="cancellingId === order.id">
              {{ cancellingId === order.id ? 'Cancelling...' : 'Cancel Order' }}
            </button>
          </div>
        </div>

        <div class="order-items-list">
          <div *ngFor="let item of order.items"
            style="display:flex;justify-content:space-between;padding:4px 0;font-size:0.9rem;">
            <span>{{ item.name }} x {{ item.quantity }}</span>
            <span>{{ (item.price * item.quantity) | currency:'EGP ':'symbol':'1.0-0' }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-badge {
      display: inline-block;
      background: #e9ecef;
      color: #555;
      font-size: 0.75rem;
      padding: 2px 8px;
      border-radius: 2px;
      margin-left: 10px;
      font-weight: 500;
    }
    .btn-cancel {
      background: transparent;
      border: 1.5px solid var(--danger, #b83232);
      color: var(--danger, #b83232);
      font-size: 0.78rem;
      padding: 4px 12px;
      border-radius: 3px;
      cursor: pointer;
      font-weight: 600;
      transition: background 0.18s, color 0.18s;
    }
    .btn-cancel:hover:not(:disabled) {
      background: var(--danger, #b83232);
      color: #fff;
    }
    .btn-cancel:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  cancellingId: number | null = null;

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    const userId = localStorage.getItem('userId');
    if (!userId) { this.loading = false; return; }

    this.orderService.getOrders(Number(userId)).subscribe({
      next: (orders) => {
        this.orders = orders.slice().reverse();
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  paymentLabel(method: string): string {
    const labels: Record<string, string> = {
      card: 'Card',
      cash: 'Cash on Delivery',
      wallet: 'Mobile Wallet'
    };
    return labels[method] || method;
  }

  cancelOrder(order: Order): void {
    if (this.cancellingId) return;
    this.cancellingId = order.id;
    this.orderService.cancelOrder(order.id).subscribe({
      next: (updated) => {
        order.status = updated.status;
        this.cancellingId = null;
      },
      error: () => {
        this.cancellingId = null;
      }
    });
  }
}
