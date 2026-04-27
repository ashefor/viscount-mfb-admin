import { OverlayRef } from '@angular/cdk/overlay';
import { Component } from '@angular/core';
import { Subject, Observable } from 'rxjs';


export class ModalRef {
  private afterClosedSubject = new Subject<any>();
  _componentInstance: Component | null = null;

  constructor(private overlayRef: OverlayRef) {}

  public close(result?: unknown) {
    this.overlayRef.dispose();
    this.afterClosedSubject.next(result);
    this.afterClosedSubject.complete();
  }

  public afterClosed(): Observable<any> {
    return this.afterClosedSubject.asObservable();
  }

  public set componentInstance(componentInstance: Component | null) {
    this._componentInstance = componentInstance;
  }

  get componentInstance(): Component | null {
    return this._componentInstance;
  }
}
