import {
    ChangeDetectionStrategy,
    Component,
    contentChildren,
    input,
    linkedSignal,
    output,
    TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TabComponent } from './tab';

export interface TabInfo {
  id: string;
  index: number;
  label: string | TemplateRef<unknown>;
}

export interface TabChangeEvent {
  previousTab: TabInfo;
  currentTab: TabInfo;
}

export interface TabClickEvent {
  tab: TabInfo;
  isAlreadyActive: boolean;
}

@Component({
  selector: 'vmb-tabs',
  imports: [NgTemplateOutlet],
  templateUrl: './tabs.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsComponent {
  defaultActiveTabId = input<string>('');
  styleClass = input<string>('');

  protected readonly tabs = contentChildren(TabComponent);

  protected readonly _activeTabId = linkedSignal(
    () => this.defaultActiveTabId() || (this.tabs()[0]?.id() ?? ''),
  );

  tabChanged = output<TabChangeEvent>();
  tabClicked = output<TabClickEvent>();

  protected isString(value: unknown): value is string {
    return typeof value === 'string';
  }

  protected asTemplate(value: unknown): TemplateRef<unknown> {
    return value as TemplateRef<unknown>;
  }

  protected selectTab(tab: TabComponent, index: number): void {
    const isAlreadyActive = tab.id() === this._activeTabId();
    const currentTabInfo: TabInfo = { id: tab.id(), index, label: tab.label() };

    if (!isAlreadyActive) {
      const prevIndex = this.tabs().findIndex((t) => t.id() === this._activeTabId());
      const prevTab = this.tabs()[prevIndex];
      const previousTabInfo: TabInfo = {
        id: prevTab?.id() ?? '',
        index: prevIndex,
        label: prevTab?.label() ?? '',
      };

      this.tabChanged.emit({ previousTab: previousTabInfo, currentTab: currentTabInfo });
      this._activeTabId.set(tab.id());
    }

    this.tabClicked.emit({ tab: currentTabInfo, isAlreadyActive });
  }
}
