import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ModalService } from '@shared/components/modal/modal-service';
import { SwitchAccountModal } from '@shared/modals/switch-account/switch-account-modal';
import { UpgradeModal } from '@shared/modals/upgrade/upgrade-modal';
import { VmbTooltipDirective } from '@shared/components/tooltip/tooltip.directive';

@Component({
  selector: 'vmb-dashboard',
  imports: [VmbTooltipDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly modalService = inject(ModalService);

  protected readonly balanceVisible = signal(true);
  protected readonly copiedNuban = signal(false);
  protected readonly refreshSpinning = signal(false);
  protected readonly monthIsEmpty = signal(false);

  protected toggleBalance(): void {
    this.balanceVisible.update(v => !v);
  }

  protected copyNuban(): void {
    navigator.clipboard.writeText('5112600042').then(() => {
      this.copiedNuban.set(true);
      setTimeout(() => this.copiedNuban.set(false), 2000);
    });
  }

  protected openAccountSwitch(): void {
    this.modalService.open(SwitchAccountModal, undefined, { maxWidth: '540px' });
  }

  protected openUpgrade(): void {
    this.modalService.open(UpgradeModal, undefined, { maxWidth: '640px' });
  }

  protected refreshMonth(): void {
    if (this.refreshSpinning()) return;
    this.refreshSpinning.set(true);
    setTimeout(() => this.refreshSpinning.set(false), 900);
  }
}
