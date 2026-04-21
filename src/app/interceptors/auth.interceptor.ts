import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs';
import { User } from '../models/user.model';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const userId = localStorage.getItem('userId');

  // Attach Authorization header if userId exists
  let clonedReq = req;
  if (userId) {
    clonedReq = req.clone({
      setHeaders: { Authorization: `Bearer ${userId}` }
    });
  }

  return next(clonedReq).pipe(
    tap(event => {
      // After login response: save userId and currentUser
      if (event instanceof HttpResponse) {
        const isLoginRequest = req.url.includes('/users') && req.method === 'GET' && req.urlWithParams.includes('email=');
        if (isLoginRequest && Array.isArray(event.body) && event.body.length > 0) {
          const user = event.body[0] as User;
          localStorage.setItem('userId', String(user.id));
          localStorage.setItem('currentUser', JSON.stringify(user));
        }
      }
    })
  );
};
