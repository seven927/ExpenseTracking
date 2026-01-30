import { Component, Input } from '@angular/core';
import { Category } from '../../../core/interfaces/category.interface';

@Component({
  selector: 'app-category-badge',
  templateUrl: './category-badge.component.html',
  styleUrls: ['./category-badge.component.scss'],
})
export class CategoryBadgeComponent {
  @Input() category: Category | null = null;
  @Input() label?: string;
}
