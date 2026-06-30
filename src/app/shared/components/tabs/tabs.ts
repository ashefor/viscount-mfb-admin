import {
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChildren,
    ElementRef,
    input,
    linkedSignal,
    output,
    TemplateRef,
    viewChildren,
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
  activeTabId = input<string | null>(null);
  styleClass = input<string>('');

  protected readonly tabs = contentChildren(TabComponent);
  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  protected readonly _activeTabId = linkedSignal(
    () => this.defaultActiveTabId() || (this.tabs()[0]?.id() ?? ''),
  );
  protected readonly activeId = computed(() => this.activeTabId() || this._activeTabId());

  tabChanged = output<TabChangeEvent>();
  tabClicked = output<TabClickEvent>();
  activeTabIdChange = output<string>();

  protected isString(value: unknown): value is string {
    return typeof value === 'string';
  }

  protected asTemplate(value: unknown): TemplateRef<unknown> {
    return value as TemplateRef<unknown>;
  }

  protected selectTab(tab: TabComponent, index: number): void {
    const currentActiveId = this.activeId();
    const isAlreadyActive = tab.id() === currentActiveId;
    const currentTabInfo: TabInfo = { id: tab.id(), index, label: tab.label() };

    if (!isAlreadyActive) {
      const prevIndex = this.tabs().findIndex((t) => t.id() === currentActiveId);
      const prevTab = this.tabs()[prevIndex];
      const previousTabInfo: TabInfo = {
        id: prevTab?.id() ?? '',
        index: prevIndex,
        label: prevTab?.label() ?? '',
      };

      this.tabChanged.emit({ previousTab: previousTabInfo, currentTab: currentTabInfo });
      this.activeTabIdChange.emit(tab.id());

      if (this.activeTabId() === null) {
        this._activeTabId.set(tab.id());
      }
    }

    this.tabClicked.emit({ tab: currentTabInfo, isAlreadyActive });
  }

  protected onTabKeydown(event: KeyboardEvent, index: number): void {
    const tabs = this.tabs();
    const lastIndex = tabs.length - 1;
    let nextIndex = index;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    if (nextTab) {
      this.selectTab(nextTab, nextIndex);
      this.tabButtons()[nextIndex]?.nativeElement.focus();
    }
  }
}
