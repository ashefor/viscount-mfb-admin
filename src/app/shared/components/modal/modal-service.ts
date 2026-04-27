import { Injectable, Injector, Type } from '@angular/core';
import { Overlay, OverlayConfig, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { ModalRef } from './modal-ref';
import { DIALOG_DATA } from './modal-token';

export interface ModalConfig {
  maxWidth?: string;
  maxHeight?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  constructor(private overlay: Overlay, private injector: Injector) {}

  open<T>(component: Type<T>, data?: unknown, config: ModalConfig = {}): ModalRef {
    const overlayConfig: OverlayConfig = {
      hasBackdrop: true,
      backdropClass: 'vmb-modal-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.block(),
      positionStrategy: this.overlay.position().global().centerHorizontally().centerVertically(),
      panelClass: ['vmb-modal-panel', ...(config.maxWidth ? [] : [])],
    };

    const overlayRef: OverlayRef = this.overlay.create(overlayConfig);
    const modalRef = new ModalRef(overlayRef);

    if (config.maxWidth) {
      overlayRef.overlayElement.style.maxWidth = config.maxWidth;
    }
    if (config.maxHeight) {
      overlayRef.overlayElement.style.maxHeight = config.maxHeight;
    }

    const portalInjector = Injector.create({
      parent: this.injector,
      providers: [
        { provide: ModalRef, useValue: modalRef },
        { provide: DIALOG_DATA, useValue: data ?? null },
      ],
    });

    const portal = new ComponentPortal<T>(component, null, portalInjector);
    const componentRef = overlayRef.attach(portal);
    modalRef.componentInstance = componentRef.instance as any;

    overlayRef.backdropClick().subscribe(() => modalRef.close());

    return modalRef;
  }
}
