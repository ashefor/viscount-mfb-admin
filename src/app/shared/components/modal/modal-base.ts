import { DestroyRef, Directive, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { ModalRef } from './modal-ref';
import { DIALOG_DATA } from './modal-token';

@Directive()
export abstract class ModalBase<T = any> {
  protected modalRef = inject(ModalRef);
  protected router = inject(Router);
  public data: T = inject(DIALOG_DATA);
  protected destroyRef = inject(DestroyRef);

 constructor() {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe(() => this.close());
    

    this.destroyRef.onDestroy(() => {
       console.info('Base class cleanup running...');
    });
  }

  close(result?: unknown) {
    this.modalRef.close(result);
  }
}
