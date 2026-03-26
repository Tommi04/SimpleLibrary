import { CommonModule } from '@angular/common';
import { Component, computed, input, output, signal, ViewChildren, QueryList, ElementRef, AfterViewChecked } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { FormsModule } from '@angular/forms';
import { EntityMetadata, EntityType, entityMetadata, MODIFIED, genreOptions, genreOptionsList } from '../models';

@Component({
  selector: 'app-grid-list',
  imports: [CommonModule, MatTableModule, FormsModule],
  templateUrl: './grid-list.html'
})
export class GridListComponent implements AfterViewChecked {
  items = input<object[]>([]);
  showFilters = input<boolean>(true);
  entityType = input<EntityType>();
  showIndexedColumns = input<boolean>(true);
  showRestoreButton = input<boolean>(false);
  editable = input<boolean>(false);
  checkboxPosition = input<'start' | 'end' | null>(null);
  genreOptions = genreOptionsList;

  selectedRow = signal<object | null>(null);
  filters = signal<Record<string, string>>({});
  editingCell = signal<{ row: object; column: string } | null>(null);
  editValue = signal<string>('');
  originalEditValue = signal<string>('');

  rowSelected = output<{row: object, deselect:boolean}>();
  rowDeleted = output<object>();
  rowRestored = output<object>();
  cellEdited = output<{ row: object; column: string; oldValue: unknown; newValue: unknown }>();

  @ViewChildren('editInput') editInputs!: QueryList<ElementRef<HTMLInputElement>>;

  // Prendi i  metadata per il tipo di entità corrente
  private metadata = computed((): EntityMetadata => {
    const type = this.entityType();
    if (type) {
      return entityMetadata[type];
    }
    return new EntityMetadata();
  });

  // filtra gli articoli
  filteredItems = computed(() => {
    const allItems = this.items();
    const currentFilters = this.filters();

    return allItems.filter(item => {
      return Object.entries(currentFilters).every(([key, filterValue]) => {
        if (!filterValue) return true;
        const displayValue = this.getDisplayedValue(item, key);
        return displayValue.toLowerCase().includes(filterValue.toLowerCase());
      });
    });
  });

  getDisplayedColumns(): string[] {
    return this.metadata().displayKeys.filter(dk =>
      this.showIndexedColumns() || !this.metadata().foreignDisplayKeys[dk]
    );
  }

  getColumns(): string[] {
    const cols = [...this.getDisplayedColumns(), 'actions'];
    if (this.checkboxPosition() === 'start') {
      return ['select', ...cols];
    } else if (this.checkboxPosition() === 'end') {
      return [...cols, 'select'];
    }
    return cols;
  }

  getDisplayedValue(item: object, key: string): string {
    const metadata = this.metadata();
    const foreignKeys = metadata.foreignDisplayKeys;
    const itemRecord = item as Record<string, unknown>;

    // Controlla se c'è una foreign key (e.g., "Authors" -> foreignKeys["Authors"] = "Id")
    if (key in foreignKeys) {
      const indexField = foreignKeys[key];
      const value = itemRecord[key];

      if (Array.isArray(value)) {
        // Se siamo nel pannello eliminati (showRestoreButton), mostra anche gli elementi eliminati
        // Altrimenti filtra gli elementi eliminati (IsDeleted = true)
        const showDeleted = this.showRestoreButton();
        return value
          .filter(v => showDeleted || !(v as Record<string, unknown>)['IsDeleted'])
          .map(v => (v as Record<string, unknown>)[indexField])
          .join(', ');
      }
      if (value && typeof value === 'object') {
        // Controlla se l'oggetto singolo è eliminato (solo se non siamo nel pannello eliminati)
        if (!this.showRestoreButton() && (value as Record<string, unknown>)['IsDeleted']) {
          return '';
        }
        return String((value as Record<string, unknown>)[indexField]);
      }
    }

    // è un campo semplice, ritorna direttamente il valore
    const value = itemRecord[key];

    // Se è il campo Genre, converti il numero nel nome
    if (key === 'Genre' && typeof value === 'number') {
      return genreOptions()[value] ?? String(value);
    }

    return String(value ?? '');
  }

  // Seleziona una riga e le relative righe dell'altra griglia
  selectRow(row: object): void {
    const deselect = this.selectedRow() === row;
    if (deselect) {
      this.selectedRow.set(null);
    } else {
      this.selectedRow.set(row);
    }
    this.rowSelected.emit({row, deselect});
  }

  updateFilter(column: string, value: string): void {
    this.filters.update(f => ({ ...f, [column]: value }));
  }
  getFilterValue(column: string): string {
    return this.filters()[column] || '';
  }

  deleteRow(row: object, event: Event): void {
    event.stopPropagation();
    this.rowDeleted.emit(row);
  }

  restoreRow(row: object, event: Event): void {
    event.stopPropagation();
    this.rowRestored.emit(row);
  }

  ngAfterViewChecked(): void {
    if (this.editingCell() && this.editInputs.length > 0) {
      const input = this.editInputs.first?.nativeElement;
      if (input && document.activeElement !== input) {
        input.focus();
        input.select();
      }
    }
  }

  isColumnEditable(column: string): boolean {
    const metadata = this.metadata();
    return !(column in metadata.foreignDisplayKeys);
  }

  isCellEditing(row: object, column: string): boolean {
    const editing = this.editingCell();
    return editing !== null && editing.row === row && editing.column === column;
  }

  isGenreColumn(col: string): boolean{
    return col == "Genre";
  }

  startEditing(row: object, column: string, event: Event): void {
    event.stopPropagation();

    if (!this.editable() || !this.isColumnEditable(column)) {
      return;
    }

    const currentValue = this.getDisplayedValue(row, column);
    this.originalEditValue.set(currentValue);
    this.editValue.set(currentValue);
    this.editingCell.set({ row, column });
  }

  saveEdit(): void {
    const editing = this.editingCell();
    if (!editing) return;

    const newValue = this.editValue();
    const oldValue = this.originalEditValue();

    if (newValue !== oldValue) {
      const itemRecord = editing.row as Record<string, unknown>;
      itemRecord[editing.column] = newValue;
      itemRecord['State'] = MODIFIED;

      this.cellEdited.emit({
        row: editing.row,
        column: editing.column,
        oldValue: oldValue,
        newValue: newValue
      });
    }

    this.cancelEdit();
  }

  cancelEdit(): void {
    this.editingCell.set(null);
    this.editValue.set('');
    this.originalEditValue.set('');
  }

  handleEditKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.saveEdit();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.cancelEdit();
    }
  }

  updateEditValue(value: string): void {
    this.editValue.set(value);
  }
}
