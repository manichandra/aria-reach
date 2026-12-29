import { Component, ElementRef, HostListener, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-menu-button',
  standalone: true,
  template: `
    <div class="wrap">
      <button
        #trigger
        type="button"
        class="trigger"
        aria-haspopup="menu"
        [attr.aria-expanded]="open()"
        aria-controls="actions-menu"
        (click)="toggle()"
        (keydown)="onTriggerKey($event)"
      >
        More actions
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
      </button>
      @if (open()) {
        <ul id="actions-menu" class="menu" role="menu" aria-label="More actions" (keydown)="onMenuKey($event)">
          @for (item of items; track item) {
            <li role="none">
              <button type="button" role="menuitem" tabindex="-1" (click)="choose(item)">{{ item }}</button>
            </li>
          }
        </ul>
      }
      @if (last()) {
        <p class="status" role="status">Selected: {{ last() }}</p>
      }
    </div>
  `,
  styles: [`
    .wrap { position: relative; display: inline-block; }
    .trigger { display: inline-flex; align-items: center; gap: 6px; font: inherit; padding: 8px 14px; border: 1px solid #888; border-radius: 6px; background: #fff; cursor: pointer; }
    .trigger:focus-visible, .menu button:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .menu { position: absolute; top: calc(100% + 4px); left: 0; min-width: 160px; margin: 0; padding: 4px; list-style: none; background: #fff; border: 1px solid #ccc; border-radius: 8px; box-shadow: 0 6px 20px rgba(0,0,0,.15); z-index: 10; }
    .menu button { width: 100%; text-align: left; font: inherit; padding: 8px 12px; border: 0; background: none; border-radius: 4px; cursor: pointer; }
    .menu button:hover, .menu button:focus { background: #e5edff; }
    .status { margin-top: 48px; }
  `],
})
export class MenuButton {
  items = ['Edit', 'Duplicate', 'Delete'];
  open = signal(false);
  last = signal('');
  @ViewChild('trigger') trigger!: ElementRef<HTMLButtonElement>;
  constructor(private host: ElementRef<HTMLElement>) {}

  private menuItems(): HTMLElement[] {
    return Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[role=menuitem]'));
  }
  toggle() {
    this.open() ? this.close(false) : this.openMenu(0);
  }
  openMenu(index: number) {
    this.open.set(true);
    setTimeout(() => {
      const items = this.menuItems();
      items[index < 0 ? items.length - 1 : index]?.focus();
    });
  }
  close(refocus = true) {
    this.open.set(false);
    if (refocus) this.trigger.nativeElement.focus();
  }
  choose(item: string) {
    this.last.set(item);
    this.close();
  }
  onTriggerKey(e: KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); this.openMenu(0); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); this.openMenu(-1); }
  }
  onMenuKey(e: KeyboardEvent) {
    const items = this.menuItems();
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); this.close(); }
    else if (e.key === 'Tab') { this.close(false); }
  }
  @HostListener('document:click', ['$event'])
  onDocClick(e: Event) {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.close(false);
  }
}
