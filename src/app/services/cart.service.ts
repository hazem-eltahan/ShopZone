import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { CartItem } from '../models/cart-item.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private apiUrl = 'http://localhost:3000/cart';
  private cartCount$ = new BehaviorSubject<number>(0);
  cartCount = this.cartCount$.asObservable();

  constructor(private http: HttpClient) {}

  getCartItems(userId: number): Observable<CartItem[]> {
    return this.http.get<CartItem[]>(`${this.apiUrl}?userId=${userId}`).pipe(
      tap(items => this.cartCount$.next(items.length))
    );
  }

  addToCart(item: Omit<CartItem, 'id'>): Observable<CartItem> {
    return this.http.post<CartItem>(this.apiUrl, item).pipe(
      tap(() => this.cartCount$.next(this.cartCount$.value + 1))
    );
  }

  removeFromCart(id: number): Observable<CartItem> {
    return this.http.delete<CartItem>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.cartCount$.next(Math.max(0, this.cartCount$.value - 1)))
    );
  }

  updateQuantity(id: number, quantity: number): Observable<CartItem> {
    return this.http.patch<CartItem>(`${this.apiUrl}/${id}`, { quantity });
  }

  clearCart(): void {
    this.cartCount$.next(0);
  }

  refreshCount(userId: number): void {
    this.http.get<CartItem[]>(`${this.apiUrl}?userId=${userId}`).subscribe(
      items => this.cartCount$.next(items.length)
    );
  }
}
