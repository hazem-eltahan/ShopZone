import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { CartItem } from '../../models/cart-item.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Your Cart</h1>
      </div>

      <div *ngIf="cartItems.length === 0" class="empty-state">
        <h3>Your cart is empty</h3>
        <p style="margin-bottom:20px;">Looks like you haven't added anything yet.</p>
        <a routerLink="/products" class="btn btn-primary">Browse Products</a>
      </div>

      <div *ngIf="cartItems.length > 0">
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of cartItems">
                <td>{{ item.name }}</td>
                <td>{{ item.price | currency:'EGP ':'symbol':'1.0-0' }}</td>
                <td>
                  <input type="number" [(ngModel)]="item.quantity" [name]="'qty_' + item.id"
                    min="1" (change)="updateQuantity(item)" />
                </td>
                <td>{{ (item.price * item.quantity) | currency:'EGP ':'symbol':'1.0-0' }}</td>
                <td>
                  <button class="btn btn-danger" style="padding:6px 12px;font-size:0.85rem;" (click)="removeItem(item)">
                    Remove
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="cart-total">
          Total: {{ orderTotal | currency:'EGP ':'symbol':'1.0-0' }}
        </div>

        <div class="cart-actions">
          <a routerLink="/products" class="btn btn-outline">&#8592; Continue Shopping</a>
          <button class="btn btn-primary" (click)="openCheckout()">Proceed to Checkout &#8594;</button>
        </div>
      </div>
    </div>

    <!-- Checkout Modal -->
    <div class="modal-overlay" *ngIf="showCheckout" (click)="closeCheckout($event)">
      <div class="modal-box">

        <!-- Payment Form -->
        <div *ngIf="step === 'form'">
          <div class="modal-header">
            <h2>Checkout</h2>
            <button class="modal-close" (click)="showCheckout = false">&#x2715;</button>
          </div>

          <div class="order-summary">
            <h3>Order Summary</h3>
            <div class="summary-items">
              <div *ngFor="let item of cartItems" class="summary-item">
                <span>{{ item.name }} x {{ item.quantity }}</span>
                <span>{{ (item.price * item.quantity) | currency:'EGP ':'symbol':'1.0-0' }}</span>
              </div>
            </div>
            <div class="summary-total">
              <strong>Total</strong>
              <strong>{{ orderTotal | currency:'EGP ':'symbol':'1.0-0' }}</strong>
            </div>
          </div>

          <div class="payment-section">
            <h3>Payment Method</h3>
            <div class="payment-methods">
              <label class="payment-option" [class.selected]="paymentMethod === 'card'">
                <input type="radio" name="payment" value="card" [(ngModel)]="paymentMethod" />
                <span class="method-icon card-icon">CARD</span>
                <span>Credit / Debit Card</span>
              </label>
              <label class="payment-option" [class.selected]="paymentMethod === 'cash'">
                <input type="radio" name="payment" value="cash" [(ngModel)]="paymentMethod" />
                <span class="method-icon cash-icon">CASH</span>
                <span>Cash on Delivery</span>
              </label>
              <label class="payment-option" [class.selected]="paymentMethod === 'wallet'">
                <input type="radio" name="payment" value="wallet" [(ngModel)]="paymentMethod" />
                <span class="method-icon wallet-icon">PAY</span>
                <span>Mobile Wallet</span>
              </label>
            </div>

            <div *ngIf="paymentMethod === 'card'" class="card-fields">
              <div class="cfield-group">
                <label>Card Number</label>
                <input type="text" [(ngModel)]="card.number" placeholder="1234 5678 9012 3456"
                  maxlength="19" (input)="formatCardNumber($event)" />
              </div>
              <div class="form-row">
                <div class="cfield-group">
                  <label>Expiry Date</label>
                  <input type="text" [(ngModel)]="card.expiry" placeholder="MM/YY"
                    maxlength="5" (input)="formatExpiry($event)" />
                </div>
                <div class="cfield-group">
                  <label>CVV</label>
                  <input type="password" [(ngModel)]="card.cvv" placeholder="***" maxlength="3" />
                </div>
              </div>
              <div class="cfield-group">
                <label>Cardholder Name</label>
                <input type="text" [(ngModel)]="card.name" placeholder="Name on card" />
              </div>
            </div>

            <div *ngIf="paymentMethod === 'cash'" class="card-fields">
              <div class="cfield-group">
                <label>Delivery Address</label>
                <input type="text" [(ngModel)]="deliveryAddress" placeholder="Enter your full address" />
              </div>
              <p class="info-note">Pay when your order arrives at your door.</p>
            </div>

            <div *ngIf="paymentMethod === 'wallet'" class="card-fields">
              <div class="cfield-group">
                <label>Mobile Number</label>
                <input type="text" [(ngModel)]="walletNumber" placeholder="01xxxxxxxxx" maxlength="11" />
              </div>
              <p class="info-note">You will receive a payment request on your mobile wallet.</p>
            </div>
          </div>

          <div *ngIf="checkoutError" class="checkout-error">{{ checkoutError }}</div>

          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showCheckout = false">Cancel</button>
            <button class="btn btn-primary" [disabled]="placingOrder" (click)="placeOrder()">
              {{ placingOrder ? 'Placing Order...' : 'Place Order' }}
            </button>
          </div>
        </div>

        <!-- Success -->
        <div *ngIf="step === 'success'" class="success-screen">
          <div class="success-icon">&#10003;</div>
          <h2>Order Placed!</h2>
          <p>Your order <strong>#{{ placedOrderId }}</strong> has been confirmed.</p>
          <p class="payment-note">Payment via {{ paymentMethodLabel }}</p>
          <div class="success-actions">
            <button class="btn btn-primary" (click)="goToOrders()">View My Orders</button>
            <button class="btn btn-outline" (click)="goToProducts()">Continue Shopping</button>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .cart-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 16px;
      flex-wrap: wrap;
      gap: 12px;
    }
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 16px;
      animation: fadeIn 0.2s ease;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .modal-box {
      background: white;
      border-radius: 3px;
      width: 100%;
      max-width: 520px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0,0,0,0.25);
      animation: slideUp 0.25s ease;
    }
    @keyframes slideUp {
      from { transform: translateY(30px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px 0;
    }
    .modal-header h2 { color: #0a0a0a; font-size: 1.3rem; }
    .modal-close {
      background: none;
      border: none;
      font-size: 1.1rem;
      cursor: pointer;
      color: #888;
      padding: 4px 8px;
      border-radius: 4px;
    }
    .modal-close:hover { background: #f0f0f0; }
    .order-summary {
      margin: 20px 24px 0;
      background: #f8f9fa;
      border-radius: 3px;
      padding: 16px;
    }
    .order-summary h3, .payment-section h3 {
      font-size: 0.8rem;
      color: #888;
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      font-weight: 700;
    }
    .summary-items { margin-bottom: 12px; }
    .summary-item {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      padding: 4px 0;
      color: #444;
    }
    .summary-total {
      display: flex;
      justify-content: space-between;
      border-top: 1px solid #dee2e6;
      padding-top: 10px;
      font-size: 1rem;
      color: #0a0a0a;
    }
    .payment-section { padding: 20px 24px 0; }
    .payment-methods { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
    .payment-option {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border: 2px solid #e0e0e0;
      border-radius: 3px;
      cursor: pointer;
      transition: border-color 0.2s, background 0.2s;
      font-size: 0.95rem;
    }
    .payment-option:hover { border-color: #ff4d00; }
    .payment-option.selected { border-color: #ff4d00; background: #fff2ee; }
    .payment-option input { display: none; }
    .method-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 46px;
      height: 28px;
      border-radius: 2px;
      font-size: 0.65rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      flex-shrink: 0;
    }
    .card-icon { background: #0a0a0a; color: #fff; }
    .cash-icon { background: #00875a; color: #fff; }
    .wallet-icon { background: #ff4d00; color: #fff; }
    .card-fields { margin-top: 4px; }
    .cfield-group { margin-bottom: 14px; }
    .cfield-group label {
      display: block;
      font-size: 0.85rem;
      font-weight: 500;
      color: #555;
      margin-bottom: 6px;
    }
    .cfield-group input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 3px;
      font-size: 0.95rem;
      transition: border-color 0.2s;
    }
    .cfield-group input:focus { outline: none; border-color: #ff4d00; }
    .form-row { display: flex; gap: 12px; }
    .form-row .cfield-group { flex: 1; }
    .info-note {
      font-size: 0.85rem;
      color: #555;
      background: #f0fdf4;
      border-radius: 3px;
      padding: 10px 12px;
      margin-top: 4px;
      border-left: 3px solid #00875a;
    }
    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 20px 24px;
    }
    .checkout-error {
      margin: 12px 24px 0;
      padding: 10px 14px;
      border-radius: 3px;
      font-size: 0.85rem;
      background: #f8d7da;
      color: #842029;
      border: 1px solid #f5c2c7;
    }
    .success-screen { padding: 44px 24px; text-align: center; }
    .success-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: #d1e7dd;
      color: #00875a;
      font-size: 2rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
    }
    .success-screen h2 { font-size: 1.5rem; color: #0a0a0a; margin-bottom: 10px; }
    .success-screen p { color: #444; }
    .payment-note { color: #888 !important; font-size: 0.9rem; margin-top: 6px; }
    .success-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      margin-top: 28px;
      flex-wrap: wrap;
    }
  `]
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  showCheckout = false;
  step: 'form' | 'success' = 'form';
  placingOrder = false;
  placedOrderId: number | null = null;
  checkoutError = '';

  paymentMethod: 'card' | 'cash' | 'wallet' = 'card';
  card = { number: '', expiry: '', cvv: '', name: '' };
  deliveryAddress = '';
  walletNumber = '';

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const userId = localStorage.getItem('userId');
    if (userId) {
      this.cartService.getCartItems(Number(userId)).subscribe(items => {
        this.cartItems = items;
      });
    }
  }

  get orderTotal(): number {
    return this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  get paymentMethodLabel(): string {
    const labels: Record<string, string> = {
      card: 'Credit / Debit Card',
      cash: 'Cash on Delivery',
      wallet: 'Mobile Wallet'
    };
    return labels[this.paymentMethod] || this.paymentMethod;
  }

  updateQuantity(item: CartItem): void {
    if (item.quantity < 1) { item.quantity = 1; }
    this.cartService.updateQuantity(item.id, item.quantity).subscribe();
  }

  removeItem(item: CartItem): void {
    this.cartService.removeFromCart(item.id).subscribe(() => {
      this.cartItems = this.cartItems.filter(i => i.id !== item.id);
    });
  }

  openCheckout(): void {
    this.step = 'form';
    this.checkoutError = '';
    this.card = { number: '', expiry: '', cvv: '', name: '' };
    this.deliveryAddress = '';
    this.walletNumber = '';
    this.showCheckout = true;
  }

  closeCheckout(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      if (this.step !== 'success') { this.showCheckout = false; }
    }
  }

  formatCardNumber(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '').substring(0, 16);
    value = value.replace(/(.{4})/g, '$1 ').trim();
    this.card.number = value;
  }

  formatExpiry(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '').substring(0, 4);
    if (value.length > 2) { value = value.substring(0, 2) + '/' + value.substring(2); }
    this.card.expiry = value;
  }

  placeOrder(): void {
    this.checkoutError = '';

    if (this.paymentMethod === 'card') {
      if (!this.card.number || !this.card.expiry || !this.card.cvv || !this.card.name) {
        this.checkoutError = 'Please fill in all card details.';
        return;
      }
    } else if (this.paymentMethod === 'cash') {
      if (!this.deliveryAddress.trim()) {
        this.checkoutError = 'Please enter a delivery address.';
        return;
      }
    } else if (this.paymentMethod === 'wallet') {
      if (!this.walletNumber.trim() || this.walletNumber.length < 11) {
        this.checkoutError = 'Please enter a valid mobile number.';
        return;
      }
    }

    const userId = Number(localStorage.getItem('userId'));
    if (!userId) {
      this.checkoutError = 'You must be logged in to place an order.';
      return;
    }

    this.placingOrder = true;

    const order = {
      userId,
      total: this.orderTotal,
      status: 'pending' as const,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      paymentMethod: this.paymentMethod,
      items: this.cartItems.map(item => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      }))
    };

    // Step 1: Save order to db.json
    this.orderService.placeOrder(order).subscribe({
      next: (savedOrder) => {
        this.placedOrderId = savedOrder.id;

        // Step 2: Delete all cart items from db.json
        const itemsToDelete = [...this.cartItems];
        if (itemsToDelete.length > 0) {
          forkJoin(itemsToDelete.map(item => this.cartService.removeFromCart(item.id)))
            .subscribe(() => {
              this.cartItems = [];
              this.cartService.clearCart();
            });
        } else {
          this.cartService.clearCart();
        }

        this.placingOrder = false;
        this.step = 'success'; // Only show success AFTER server confirms
      },
      error: (err) => {
        console.error('Failed to save order:', err);
        this.placingOrder = false;
        this.checkoutError = 'Could not save order. Is json-server running? Run: npx json-server db.json --port 3000';
      }
    });
  }

  goToOrders(): void {
    this.showCheckout = false;
    // Navigate to orders - component will fetch fresh from server
    this.router.navigate(['/orders']);
  }

  goToProducts(): void {
    this.showCheckout = false;
    this.router.navigate(['/products']);
  }
}
