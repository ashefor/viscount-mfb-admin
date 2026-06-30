import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { LoaderService } from '@core/services/loader.service';
import { SKIP_LOADER } from './token';
import { finalize } from 'rxjs';

export const loaderInterceptor: HttpInterceptorFn = (request, next) => {
    const loaderService = inject(LoaderService);

    if (request.context.get(SKIP_LOADER)) {
        return next(request);
    }

    loaderService.show();
    return next(request).pipe(
        finalize(() => loaderService.hide())
    );
};