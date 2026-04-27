import {
    ComponentRef,
    Directive,
    ElementRef,
    inject,
    input,
    OnDestroy,
    ViewContainerRef,
} from '@angular/core';
import {
    ConnectedPosition,
    Overlay,
    OverlayRef,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { TooltipContentComponent } from './tooltip-content';

@Directive({
  selector: '[vmbTooltip]',
  host: {
    '(mouseenter)': 'show()',
    '(mouseleave)': 'hide()',
    '(focus)': 'show()',
    '(blur)': 'hide()',
  },
})
export class VmbTooltipDirective implements OnDestroy {
  vmbTooltip = input.required<string>();
  vmbTooltipPosition = input<'above' | 'below'>('above');

  private readonly overlay = inject(Overlay);
  private readonly elementRef = inject(ElementRef);
  private readonly viewContainerRef = inject(ViewContainerRef);

  private overlayRef: OverlayRef | null = null;
  private tooltipRef: ComponentRef<TooltipContentComponent> | null = null;

  show(): void {
    if (this.overlayRef) return;

    const positionAbove: ConnectedPosition = {
      originX: 'center', originY: 'top',
      overlayX: 'center', overlayY: 'bottom',
      offsetY: -8,
    };
    const positionBelow: ConnectedPosition = {
      originX: 'center', originY: 'bottom',
      overlayX: 'center', overlayY: 'top',
      offsetY: 8,
    };

    const positions: ConnectedPosition[] =
      this.vmbTooltipPosition() === 'above'
        ? [positionAbove, positionBelow]
        : [positionBelow, positionAbove];

    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.elementRef)
        .withPositions(positions)
        .withPush(false),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      hasBackdrop: false,
    });

    const portal = new ComponentPortal(
      TooltipContentComponent,
      this.viewContainerRef,
    );
    this.tooltipRef = this.overlayRef.attach(portal);
    this.tooltipRef.setInput('text', this.vmbTooltip());
  }

  hide(): void {
    if (this.overlayRef) {
      this.overlayRef.dispose();
      this.overlayRef = null;
      this.tooltipRef = null;
    }
  }

  ngOnDestroy(): void {
    this.hide();
  }
}
