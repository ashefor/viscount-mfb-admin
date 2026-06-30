import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';

type DeveloperTab = 'keys' | 'webhooks' | 'wh-history' | 'req-history';
type Environment = 'live' | 'sandbox';

interface Webhook {
  id: string;
  url: string;
  events: readonly string[];
  status: 'active' | 'paused';
}

interface LogRow {
  id: string;
  type: 'Webhook Delivery' | 'API Request';
  status: 'success' | 'failed';
  title: string;
  detail: string;
  time: string;
}

interface WebhookForm {
  url: FormControl<string>;
  accountCredits: FormControl<boolean>;
  transfers: FormControl<boolean>;
  billPayments: FormControl<boolean>;
}

@Component({
  selector: 'vmb-developers',
  imports: [CdkTrapFocus, ReactiveFormsModule, AppButtonComponent, PageEyebrowComponent, TabsComponent, TabComponent],
  templateUrl: './developers.html',
  styleUrl: './developers.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeOverlays()',
  },
})
export class DevelopersComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);

  protected readonly tab = signal<DeveloperTab>('keys');
  protected readonly environment = signal<Environment>('live');
  protected readonly secretRevealed = signal(false);
  protected readonly keys = signal({
    live: {
      clientId: 'vmfb_live_cid_9f7e2a1d4c8b6501e3a9f26c75d1b48e',
      secret: 'vmfb_live_sk_8a3b7c2d1e4f9080a6b5c4d3e2f10987',
    },
    sandbox: {
      clientId: 'vmfb_test_cid_4e1f8b2a9c6d3750f1b8a2c6d4e9f07a',
      secret: 'vmfb_test_sk_6c2d7e1a3b5f4980a1b2c3d4e5f60718',
    },
  });
  protected readonly webhooks = signal<readonly Webhook[]>([
    { id: 'wh_001', url: 'https://api.oxygen.ng/webhooks/viscount', events: ['account.credit', 'transfer.completed'], status: 'active' },
    { id: 'wh_002', url: 'https://ops.oxygen.ng/banking/events', events: ['bill.payment'], status: 'paused' },
  ]);
  protected readonly logs = signal<readonly LogRow[]>([
    { id: 'evt_9f21', type: 'Webhook Delivery', status: 'success', title: 'account.credit', detail: 'Delivered in 284ms', time: '25 Apr 2026 · 10:21' },
    { id: 'evt_9f20', type: 'Webhook Delivery', status: 'failed', title: 'transfer.completed', detail: 'Endpoint returned 401', time: '25 Apr 2026 · 09:44' },
    { id: 'req_4421', type: 'API Request', status: 'success', title: 'GET /accounts', detail: '200 OK · 93ms', time: '25 Apr 2026 · 08:12' },
  ]);
  protected readonly selectedLog = signal<LogRow | null>(null);
  protected readonly webhookDialogOpen = signal(false);
  protected readonly toast = signal('');
  protected readonly webhookForm = new FormGroup<WebhookForm>({
    url: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^https:\/\/.+/)] }),
    accountCredits: new FormControl(true, { nonNullable: true }),
    transfers: new FormControl(true, { nonNullable: true }),
    billPayments: new FormControl(false, { nonNullable: true }),
  });
  private readonly webhookFormValue = toSignal(this.webhookForm.valueChanges.pipe(map(() => this.webhookForm.getRawValue())), {
    initialValue: this.webhookForm.getRawValue(),
  });
  protected readonly currentKeys = computed(() => this.keys()[this.environment()]);
  protected readonly displayedSecret = computed(() => this.secretRevealed() ? this.currentKeys().secret : '•••• •••• •••• •••• •••• •••• •••• ••••');
  protected readonly visibleLogs = computed(() => {
    if (this.tab() === 'req-history') return this.logs().filter((log) => log.type === 'API Request');
    return this.logs().filter((log) => log.type === 'Webhook Delivery');
  });
  protected readonly canSaveWebhook = computed(() => {
    const value = this.webhookFormValue();
    return this.webhookForm.valid && (value.accountCredits || value.transfers || value.billPayments);
  });

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbs.set([{ label: 'Banking' }, { label: 'Developers' }]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  protected setTab(id: string): void {
    this.tab.set(id as DeveloperTab);
  }

  protected setEnvironment(environment: Environment): void {
    this.environment.set(environment);
    this.secretRevealed.set(false);
  }

  protected toggleSecret(): void {
    this.secretRevealed.update((value) => !value);
    if (!this.secretRevealed()) return;
    this.showToast('Secret key revealed. It will re-hide when you switch environment.');
  }

  protected rotateSecret(): void {
    if (!window.confirm('Rotating the Secret Key will invalidate the current key immediately. Continue?')) return;
    const env = this.environment();
    const nextSecret = `vmfb_${env}_sk_${Math.random().toString(36).slice(2, 26)}`;
    this.keys.update((keys) => ({ ...keys, [env]: { ...keys[env], secret: nextSecret } }));
    this.secretRevealed.set(true);
    this.showToast('Secret key rotated successfully. Copy it now.');
  }

  protected copy(value: string): void {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    this.showToast('Copied to clipboard');
  }

  protected openWebhookDialog(): void {
    this.webhookDialogOpen.set(true);
  }

  protected closeOverlays(): void {
    this.webhookDialogOpen.set(false);
    this.selectedLog.set(null);
  }

  protected saveWebhook(): void {
    if (!this.canSaveWebhook()) return;
    const value = this.webhookFormValue();
    const events = [
      value.accountCredits ? 'account.credit' : '',
      value.transfers ? 'transfer.completed' : '',
      value.billPayments ? 'bill.payment' : '',
    ].filter(Boolean);
    this.webhooks.update((items) => [
      { id: `wh_${Date.now()}`, url: value.url, events, status: 'active' },
      ...items,
    ]);
    this.webhookDialogOpen.set(false);
    this.webhookForm.reset({ url: '', accountCredits: true, transfers: true, billPayments: false });
    this.showToast('Webhook endpoint added');
  }

  protected removeWebhook(id: string): void {
    this.webhooks.update((items) => items.filter((item) => item.id !== id));
    this.showToast('Webhook removed');
  }

  protected openLog(log: LogRow): void {
    this.selectedLog.set(log);
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
