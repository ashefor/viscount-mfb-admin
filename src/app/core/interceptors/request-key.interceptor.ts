import { HttpInterceptorFn } from '@angular/common/http';
import { SKIP_INTERCEPTOR } from './token'; // keep your context token

export const requestKeyInterceptor: HttpInterceptorFn = (request, next) => {
    if (request.context.get(SKIP_INTERCEPTOR)) {
        return next(request);
    }

    const idempotencyKey = () => {
        const now = new Date();
        const pad = (n: number, l = 2) => String(n).padStart(l, '0');
        const date = now.getFullYear()
            + pad(now.getMonth() + 1) + pad(now.getDate())
            + pad(now.getHours()) + pad(now.getMinutes())
            + pad(now.getSeconds());
        const numbers: number[] = [];
        let remaining = 1000;
        for (let i = 0; i < 6; i++) {
            const max = Math.min(remaining - (6 - i), 9999);
            const n = Math.floor(Math.random() * max) + 1;
            numbers.push(n);
            remaining -= n;
        }
        numbers.push(remaining);
        const numBlock = numbers.map(n => String(n).padStart(4, '0')).join('');
        const randChar = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));
        const alpha1 = Array.from({ length: 7 }, randChar).join('');
        const digits = Array.from({ length: 30 }, () => Math.floor(Math.random() * 10)).join('');
        const alpha2 = Array.from({ length: 20 }, randChar).join('');
        return date + numBlock + alpha1 + digits + alpha2;
    };

    const modifiedRequest = request.clone({
        setHeaders: { 'Request-key': idempotencyKey() }
    });

    return next(modifiedRequest);
};