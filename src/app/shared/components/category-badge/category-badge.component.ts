import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Category } from '../../../core/interfaces/category.interface';

@Component({
  selector: 'app-category-badge',
  templateUrl: './category-badge.component.html',
  styleUrls: ['./category-badge.component.scss'],
  standalone: true,
  imports: [CommonModule, MatIconModule],
})
export class CategoryBadgeComponent {
  @Input() category: Category | null = null;
  @Input() label?: string;
}
