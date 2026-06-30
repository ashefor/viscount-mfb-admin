import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { take } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { ModalService } from '@shared/components/modal/modal-service';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';
import {
  DeveloperWebhookModalComponent,
  DeveloperWebhookModalResult,
} from './developer-webhook-modal';

type DeveloperTab = 'keys' | 'webhooks' | 'wh-history' | 'req-history';
type Environment = 'live' | 'sandbox';
type LogStatus = 'success' | 'failed' | 'pending';

interface Webhook {
  id: string;
  url: string;
  events: readonly string[];
  status: 'active' | 'failing';
  secretTail: string;
  failureNote?: string;
}

interface LogRow {
  id: string;
  type: 'Webhook Delivery' | 'API Request';
  status: LogStatus;
  title: string;
  detail: string;
  time: string;
  endpoint: string;
  statusLabel: string;
  responseTime: string;
  method?: 'GET' | 'POST';
}

interface IpAddress {
  id: string;
  address: string;
  label: string;
}

interface EventReference {
  name: string;
  description: string;
}

@Component({
  selector: 'vmb-developers',
  imports: [CdkTrapFocus, AppButtonComponent, PageEyebrowComponent, TabsComponent, TabComponent],
  templateUrl: './developers.html',
  styleUrls: ['./developers.scss', './developers-ip.scss', './developers-webhooks.scss', './developers-logs.scss', './developers-overlays.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeOverlays()',
  },
})
export class DevelopersComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);
  private readonly modalService = inject(ModalService);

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
    { id: 'wh_001', url: 'https://api.viscount-merchant.com/webhooks/viscount', events: ['payment.received', 'payment.failed', 'account.updated', 'statement.generated'], status: 'active', secretTail: 'aY2e' },
    { id: 'wh_002', url: 'https://backup.viscount-merchant.com/hooks/notifications', events: ['payment.received', 'direct_debit.executed'], status: 'failing', secretTail: '9Kp1', failureNote: '14 failed attempts since yesterday' },
  ]);
  protected readonly ipAddresses = signal<readonly IpAddress[]>([
    { id: 'ip_1', address: '102.165.87.122', label: 'Production · AWS Lagos · Added 12 Mar 2026' },
    { id: 'ip_2', address: '102.165.87.123', label: 'Staging · AWS Lagos · Added 12 Mar 2026' },
    { id: 'ip_3', address: '41.184.231.8', label: 'Office · Wuse 2, Abuja · Added 28 Feb 2026' },
  ]);
  protected readonly events: readonly EventReference[] = [
    { name: 'payment.received', description: 'Inbound transfer credited to a virtual account' },
    { name: 'payment.failed', description: 'Inbound transfer failed or was rejected' },
    { name: 'transfer.successful', description: 'Outbound transfer completed successfully' },
    { name: 'transfer.reversed', description: 'Outbound transfer was reversed' },
    { name: 'direct_debit.executed', description: 'Direct debit mandate charged successfully' },
    { name: 'direct_debit.failed', description: 'Direct debit execution failed' },
    { name: 'account.updated', description: 'Virtual account status or metadata changed' },
    { name: 'statement.generated', description: 'Monthly statement ready for download' },
  ];
  protected readonly logs = signal<readonly LogRow[]>([
    { id: 'evt_8f7a2c3d1e4b', type: 'Webhook Delivery', status: 'success', statusLabel: '200 OK', title: 'payment.received', detail: '1st attempt', endpoint: '/webhooks/viscount', responseTime: '184ms', time: '2 min ago' },
    { id: 'evt_7d6c5b4a3f2e', type: 'Webhook Delivery', status: 'failed', statusLabel: '500 ERR', title: 'payment.failed', detail: 'Attempt 3 · Retrying in 45s', endpoint: '/hooks/notifications', responseTime: 'timeout', time: '8 min ago' },
    { id: 'evt_4e3f8b1a6c5d', type: 'Webhook Delivery', status: 'success', statusLabel: '200 OK', title: 'direct_debit.executed', detail: '1st attempt', endpoint: '/webhooks/viscount', responseTime: '412ms', time: '12 min ago' },
    { id: 'evt_0a9b8c7d6e5f', type: 'Webhook Delivery', status: 'pending', statusLabel: 'Pending', title: 'payment.received', detail: 'Queued for retry', endpoint: '/hooks/notifications', responseTime: '—', time: '15 min ago' },
    { id: 'req_9a8b7c6d5e4f3', type: 'API Request', status: 'success', statusLabel: '201', title: '/v1/virtual-accounts', detail: 'Create static account', endpoint: '/v1/virtual-accounts', responseTime: '142ms', time: '1 min ago', method: 'POST' },
    { id: 'req_1f2e3d4c5b6a7', type: 'API Request', status: 'success', statusLabel: '200', title: '/v1/transfers', detail: 'Single transfer', endpoint: '/v1/transfers', responseTime: '289ms', time: '3 min ago', method: 'POST' },
    { id: 'req_7g8h9i0j1k2l3', type: 'API Request', status: 'failed', statusLabel: '422', title: '/v1/direct-debits/mandates', detail: 'Create recurring mandate', endpoint: '/v1/direct-debits/mandates', responseTime: '42ms', time: '8 min ago', method: 'POST' },
    { id: 'req_2m3n4o5p6q7r8', type: 'API Request', status: 'success', statusLabel: '200', title: '/v1/transactions/TXN_8821', detail: 'Fetch transaction', endpoint: '/v1/transactions/TXN_8821', responseTime: '67ms', time: '12 min ago', method: 'GET' },
  ]);
  protected readonly selectedLog = signal<LogRow | null>(null);
  protected readonly toast = signal('');
  protected readonly currentKeys = computed(() => this.keys()[this.environment()]);
  protected readonly displayedSecret = computed(() => this.secretRevealed() ? this.currentKeys().secret : '•••• •••• •••• •••• •••• •••• •••• ••••');
  protected readonly visibleLogs = computed(() => {
    if (this.tab() === 'req-history') return this.logs().filter((log) => log.type === 'API Request');
    return this.logs().filter((log) => log.type === 'Webhook Delivery');
  });
  protected readonly webhookStats = computed(() => {
    const rows = this.logs().filter((log) => log.type === 'Webhook Delivery');
    return {
      total: 1284,
      delivered: rows.filter((log) => log.status === 'success').length,
      failed: rows.filter((log) => log.status === 'failed').length,
      pending: rows.filter((log) => log.status === 'pending').length,
    };
  });
  protected readonly requestStats = computed(() => ({
    total: '8,421',
    ok: '8,289',
    client: 118,
    server: 14,
  }));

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
    const modalRef = this.modalService.open(
      DeveloperWebhookModalComponent,
      undefined,
      { maxWidth: '520px', maxHeight: '85vh' },
    );
    modalRef.afterClosed().pipe(take(1)).subscribe((result: unknown) => {
      if (!this.isWebhookModalResult(result)) return;
      this.addWebhook(result);
    });
  }

  protected closeOverlays(): void {
    this.selectedLog.set(null);
  }

  private addWebhook(value: DeveloperWebhookModalResult): void {
    this.webhooks.update((items) => [
      {
        id: `wh_${Date.now()}`,
        url: value.url,
        events: value.events,
        status: 'active',
        secretTail: Math.random().toString(36).slice(2, 6),
      },
      ...items,
    ]);
    this.showToast('Webhook endpoint added');
  }

  private isWebhookModalResult(value: unknown): value is DeveloperWebhookModalResult {
    return !!value && typeof value === 'object' && 'url' in value && 'events' in value;
  }

  protected removeWebhook(id: string): void {
    this.webhooks.update((items) => items.filter((item) => item.id !== id));
    this.showToast('Webhook removed');
  }

  protected addIp(event: Event): void {
    const input = event.target instanceof HTMLFormElement
      ? event.target.elements.namedItem('ipAddress')
      : null;
    if (!(input instanceof HTMLInputElement) || !input.value.trim()) return;
    this.ipAddresses.update((items) => [
      ...items,
      { id: `ip_${Date.now()}`, address: input.value.trim(), label: 'Manual · Added just now' },
    ]);
    input.value = '';
    this.showToast('IP address added');
  }

  protected removeIp(id: string): void {
    this.ipAddresses.update((items) => items.filter((item) => item.id !== id));
    this.showToast('IP address removed');
  }

  protected testWebhook(webhook: Webhook): void {
    this.showToast(`Test event sent to ${webhook.url}`);
  }

  protected openLog(log: LogRow): void {
    this.selectedLog.set(log);
  }

  protected showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
