import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <main style="flex:1;"><router-outlet></router-outlet></main>
    <footer class="site-footer">
      <div class="footer-row">
        <span class="footer-brand">SHOPZONE</span>
        <nav class="footer-nav">
          <a href="/products">Products</a>
          <a href="/orders">Orders</a>
          <a href="/profile">Account</a>
          <a href="#">Help</a>
        </nav>
        <span class="footer-copy">© {{ year }} ShopZone</span>
      </div>
    </footer>
  `,
  styles: [`
    .site-footer {
      border-top: 1px solid #dddbd3;
      background: #0a0a0a;
      padding: 20px 32px;
      margin-top: auto;
    }
    .footer-row {
      max-width: 1280px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
    }
    .footer-brand {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: 0.9rem;
      color: #fff;
      letter-spacing: 0.1em;
    }
    .footer-nav { display: flex; gap: 24px; }
    .footer-nav a {
      color: rgba(255,255,255,0.4);
      text-decoration: none;
      font-size: 0.78rem;
      font-weight: 500;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      transition: color 0.15s;
    }
    .footer-nav a:hover { color: rgba(255,255,255,0.85); }
    .footer-copy {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.25);
      letter-spacing: 0.04em;
    }
  `]
})
export class AppComponent {
  year = new Date().getFullYear();
}
