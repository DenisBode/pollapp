import { Component, computed, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';

// Ein Eintrag im Dropdown: value wird gespeichert, label angezeigt
export interface DropdownOption {
  value: string;
  label: string;
}

let nextId = 0;

@Component({
  selector: 'app-dropdown',
  styleUrl: './dropdown.scss',
  templateUrl: './dropdown.html',
  host: { '(document:pointerdown)': 'onDocumentPointerdown($event)' },
})
export class Dropdown {
  label = input.required<string>();
  options = input.required<DropdownOption[]>();
  selected = input<string>('');
  // Wert, bei dem keine Auswahl angezeigt wird (z. B. 'all' fuer "All Surveys")
  emptyValue = input<string>('');

  selectedChange = output<string>();
  closed = output<void>();

  isOpen = signal(false);
  activeIndex = signal(0);
  id = 'dropdown-' + nextId++;

  private toggleButton = viewChild.required<ElementRef<HTMLButtonElement>>('toggleButton');
  private list = viewChild<ElementRef<HTMLUListElement>>('list');
  private host: HTMLElement = inject(ElementRef).nativeElement;

  selectedLabel = computed(() => {
    if (this.selected() === this.emptyValue()) return '';
    return this.options().find((option) => option.value === this.selected())?.label ?? '';
  });

  toggle() {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  // Oeffnen: Fokus in die Liste, markiert ist der gewaehlte Eintrag
  open() {
    const index = this.options().findIndex((option) => option.value === this.selected());
    this.activeIndex.set(Math.max(index, 0));
    this.isOpen.set(true);
    setTimeout(() => this.list()?.nativeElement.focus());
  }

  close(focusButton = false) {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.closed.emit();
    if (focusButton) this.toggleButton().nativeElement.focus();
  }

  choose(option: DropdownOption) {
    this.selectedChange.emit(option.value);
    this.close(true);
  }

  // Tastatur in der offenen Liste: Pfeile, Pos1/Ende, Enter/Leertaste, Esc, Tab
  onListKeydown(event: KeyboardEvent) {
    const last = this.options().length - 1;
    switch (event.key) {
      case 'ArrowDown':
        this.activeIndex.update((i) => Math.min(i + 1, last));
        break;
      case 'ArrowUp':
        this.activeIndex.update((i) => Math.max(i - 1, 0));
        break;
      case 'Home':
        this.activeIndex.set(0);
        break;
      case 'End':
        this.activeIndex.set(last);
        break;
      case 'Enter':
      case ' ':
        this.choose(this.options()[this.activeIndex()]);
        break;
      case 'Escape':
        this.close(true);
        break;
      case 'Tab':
        this.close();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  // Pfeil nach unten auf dem Button oeffnet ebenfalls
  onButtonKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' && !this.isOpen()) {
      event.preventDefault();
      this.open();
    }
  }

  // Klick ausserhalb schliesst (pointerdown, weil das Modal click-Events stoppt)
  onDocumentPointerdown(event: PointerEvent) {
    if (!this.host.contains(event.target as Node)) this.close();
  }

  optionId(index: number) {
    return this.id + '-option-' + index;
  }
}
