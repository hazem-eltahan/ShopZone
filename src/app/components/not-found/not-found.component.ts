import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found">
      <h1>404</h1>
      <h2>Page not found.</h2>
      <p style="color:#888;margin-bottom:28px;font-size:0.9rem;">The page you're looking for doesn't exist.</p>
      <a routerLink="/products" class="btn btn-primary">Back to Products</a>
    </div>
  `
})
export class NotFoundComponent {}
