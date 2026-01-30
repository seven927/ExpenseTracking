import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

export type PeriodPreset = 'thisMonth' | 'lastMonth' | 'last7';

@Component({
  selector: 'app-period-picker',
  templateUrl: './period-picker.component.html',
  styleUrls: ['./period-picker.component.scss'],
  standalone: true,
  imports: [CommonModule, MatButtonModule],
})
export class PeriodPickerComponent {
  @Input() selected: PeriodPreset = 'thisMonth';
  @Output() periodChange = new EventEmitter<PeriodPreset>();

  presets: { value: PeriodPreset; label: string }[] = [
    { value: 'thisMonth', label: 'This month' },
    { value: 'lastMonth', label: 'Last month' },
    { value: 'last7', label: 'Last 7 days' },
  ];

  select(p: PeriodPreset): void {
    this.selected = p;
    this.periodChange.emit(p);
  }
}
