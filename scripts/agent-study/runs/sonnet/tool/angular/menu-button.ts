import { Component, ElementRef, QueryList, signal, viewChild, viewChildren } from '@angular/core';

@Component({
  selector: 'app-menu-button',
  standalone: true,
  template: `
    <div class="wrap">
      <button
        type="button"
        #trigger
        class="btn"
        aria-haspopup="menu"
        [attr.aria-expanded]="open()"
        aria-controls="actions-menu"
        (click)="toggle()"
        (keydown)="onTriggerKey($event)"
      >
        More actions
      </button>
      @if (open()) {
        <ul id="actions-menu" class="menu" role="menu" aria-label="More actions" (keydown)="onMenuKey($event)">
          @for (item of items; track item) {
            <li role="none">
              <button type="button" role="menuitem" tabindex="-1" #menuItem (click)="choose(item)">{{ item }}</button>
            </li>
          }
        </ul>
      }
    </div>
    <p role="status" class="status">{{ last() }}</p>
  `,
  styles: [`
    .wrap { position: relative; display: inline-block; }
    .btn { padding: 8px 16px; border: 1px solid #555; border-radius: 6px; background: #fff; color: #111; font: inherit; cursor: pointer; }
    .btn:focus-visible, [role=menuitem]:focus-visible { outline: 3px solid #1a56db; outline-offset: 2px; }
    .menu { position: absolute; top: 100%; left: 0; margin: 4px 0 0; padding: 4px; list-style: none; background: #fff; border: 1px solid #888; border-radius: 6px; min-width: 160px; box-shadow: 0 4px 12px rgba(0,0,0,.2); z-index: 10; }
    [role=menuitem] { display: block; width: 100%; text-align: left; padding: 8px 12px; border: 0; background: transparent; color: #111; font: inherit; cursor: pointer; border-radius: 4px; }
    [role=menuitem]:hover { background: #e5e7eb; }
    .status { min-height: 1.5em; }
  `],
})
export class MenuButtonComponent {
  items = ['Edit', 'Duplicate', 'Delete'];
  open = signal(false);
  last = signal('');
  trigger = viewChild<ElementRef<HTMLButtonElement>>('trigger');
  menuItems = viewChildren<ElementRef<HTMLButtonElement>>('menuItem');

  toggle() {
    this.open() ? this.closeMenu() : this.openMenu(0);
  }

  openMenu(index: number) {
    this.open.set(true);
    setTimeout(() => this.focusItem(index));
  }

  closeMenu() {
    this.open.set(false);
    this.trigger()?.nativeElement.focus();
  }

  focusItem(index: number) {
    const list = this.menuItems();
    if (!list.length) return;
    const i = (index + list.length) % list.length;
    list[i].nativeElement.focus();
  }

  choose(item: string) {
    this.last.set(`${item} selected.`);
    this.closeMenu();
  }

  onTriggerKey(e: KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.openMenu(0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.openMenu(this.items.length - 1);
    }
  }

  onMenuKey(e: KeyboardEvent) {
    const els = this.menuItems().map((m) => m.nativeElement);
    const idx = els.indexOf(document.activeElement as HTMLButtonElement);
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); this.focusItem(idx + 1); break;
      case 'ArrowUp': e.preventDefault(); this.focusItem(idx - 1); break;
      case 'Home': e.preventDefault(); this.focusItem(0); break;
      case 'End': e.preventDefault(); this.focusItem(els.length - 1); break;
      case 'Escape': e.preventDefault(); this.closeMenu(); break;
      case 'Tab': this.open.set(false); break;
    }
  }
}
