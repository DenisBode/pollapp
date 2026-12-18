import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

/** One dropdown entry: `value` is stored, `label` is shown. */
export interface DropdownOption {
  value: string;
  label: string;
}

/** Counter for unique element ids when several dropdowns are on one page. */
let nextId = 0;

/** Dropdown in the Figma design with keyboard support, used instead of a native select. */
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
  emptyValue = input<string>('');
  required = input<boolean>(false);

  selectedChange = output<string>();
  closed = output<void>();

  isOpen = signal(false);
  activeIndex = signal(0);
  id = 'dropdown-' + nextId++;

  private toggleButton = viewChild.required<ElementRef<HTMLButtonElement>>('toggleButton');
  private list = viewChild<ElementRef<HTMLUListElement>>('list');
  private host: HTMLElement = inject(ElementRef).nativeElement;

  /** Label of the selected entry. Empty while the selection equals `emptyValue`. */
  selectedLabel = computed<string>(() => {
    if (this.selected() === this.emptyValue()) return '';
    return this.options().find((option) => option.value === this.selected())?.label ?? '';
  });

  /** Opens the closed list or closes the open list. */
  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /** Opens the list, marks the selected entry and moves the focus into the list. */
  open(): void {
    const index = this.options().findIndex((option) => option.value === this.selected());
    this.activeIndex.set(Math.max(index, 0));
    this.isOpen.set(true);
    setTimeout(() => this.list()?.nativeElement.focus());
  }

  /**
   * Closes the list and reports it with `closed`.
   * @param focusButton True to move the focus back to the button.
   */
  close(focusButton = false): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.closed.emit();
    if (focusButton) this.toggleButton().nativeElement.focus();
  }

  /**
   * Reports the chosen entry with `selectedChange` and closes the list.
   * @param option The chosen entry.
   */
  choose(option: DropdownOption): void {
    this.selectedChange.emit(option.value);
    this.close(true);
  }

  /**
   * Keyboard control of the open list: arrows, Home, End, Enter, Space, Escape, Tab.
   * @param event The keydown event of the list.
   */
  onListKeydown(event: KeyboardEvent): void {
    if (event.key === 'Tab') return this.close();
    const handled = this.moveActive(event.key) || this.confirmOrCancel(event.key);
    if (!handled) return;
    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * Opens the list with the arrow down key on the button.
   * @param event The keydown event of the button.
   */
  onButtonKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' && !this.isOpen()) {
      event.preventDefault();
      this.open();
    }
  }

  /**
   * Closes the list on a press outside of the dropdown.
   * @param event The pointerdown event of the document.
   */
  onDocumentPointerdown(event: PointerEvent): void {
    if (!this.host.contains(event.target as Node)) this.close();
  }

  /**
   * Builds the element id of a list entry.
   * @param index Position of the entry.
   * @returns The id used for aria-activedescendant.
   */
  optionId(index: number): string {
    return this.id + '-option-' + index;
  }

  /**
   * Moves the marked entry with the arrow, Home and End keys.
   * @param key The pressed key.
   * @returns True if the key was handled.
   */
  private moveActive(key: string): boolean {
    const last = this.options().length - 1;
    if (key === 'ArrowDown') this.activeIndex.update((index) => Math.min(index + 1, last));
    else if (key === 'ArrowUp') this.activeIndex.update((index) => Math.max(index - 1, 0));
    else if (key === 'Home') this.activeIndex.set(0);
    else if (key === 'End') this.activeIndex.set(last);
    else return false;
    return true;
  }

  /**
   * Chooses the marked entry with Enter or Space, closes the list with Escape.
   * @param key The pressed key.
   * @returns True if the key was handled.
   */
  private confirmOrCancel(key: string): boolean {
    if (key === 'Enter' || key === ' ') this.choose(this.options()[this.activeIndex()]);
    else if (key === 'Escape') this.close(true);
    else return false;
    return true;
  }
}
