import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('kk_token');
  let sessionToken = localStorage.getItem('kk_session_token');
  if (!sessionToken) {
    sessionToken = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
    localStorage.setItem('kk_session_token', sessionToken);
  }

  let headers = req.headers.set('X-Session-Token', sessionToken);
  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  return next(req.clone({ headers }));
};
