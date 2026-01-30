import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { startOfMonth, endOfMonth, subMonths, subDays, startOfDay, endOfDay } from 'date-fns';
import { ExpenseService } from '../../core/services/expense.service';
import { CategoryService } from '../../core/services/category.service';
import { Expense } from '../../core/interfaces/expense.interface';
import { Category } from '../../core/interfaces/category.interface';
import { PeriodPickerComponent } from '../../shared/components/period-picker/period-picker.component';
import { CategoryBadgeComponent } from '../../shared/components/category-badge/category-badge.component';

export type PeriodPreset = 'thisMonth' | 'lastMonth' | 'last7';

export interface CategoryTotal {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    PeriodPickerComponent,
    CurrencyPipe,
    DecimalPipe,
  ],
})
export class DashboardComponent implements OnInit {
  startDate: Date = startOfMonth(new Date());
  endDate: Date = endOfMonth(new Date());
  preset: PeriodPreset = 'thisMonth';
  expenses: Expense[] = [];
  categories: Category[] = [];
  totalAmount = 0;
  transactionCount = 0;
  byCategory: CategoryTotal[] = [];

  constructor(
    private expenseService: ExpenseService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe((cats) => {
      this.categories = cats;
      this.cdr.markForCheck();
    });
    this.loadData();
  }

  setPreset(p: PeriodPreset): void {
    this.preset = p;
    const now = new Date();
    switch (p) {
      case 'thisMonth':
        this.startDate = startOfMonth(now);
        this.endDate = endOfMonth(now);
        break;
      case 'lastMonth':
        const lastMonth = subMonths(now, 1);
        this.startDate = startOfMonth(lastMonth);
        this.endDate = endOfMonth(lastMonth);
        break;
      case 'last7':
        this.endDate = endOfDay(now);
        this.startDate = startOfDay(subDays(now, 6));
        break;
    }
    this.loadData();
  }

  loadData(): void {
    this.expenseService.getExpensesForRange(this.startDate, this.endDate).subscribe((expenses) => {
      this.expenses = expenses;
      this.totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
      this.transactionCount = expenses.length;
      const categoryMap = new Map(this.categories.map((c) => [c.id, c]));
      const byId = new Map<string, number>();
      for (const e of expenses) {
        byId.set(e.categoryId, (byId.get(e.categoryId) ?? 0) + e.amount);
      }
      this.byCategory = Array.from(byId.entries()).map(([categoryId, amount]) => ({
        categoryId,
        categoryName: categoryMap.get(categoryId)?.name ?? categoryId,
        amount,
        percentage: this.totalAmount > 0 ? (amount / this.totalAmount) * 100 : 0,
      }));
      this.byCategory.sort((a, b) => b.amount - a.amount);
      this.cdr.markForCheck();
    });
  }

  get periodLabel(): string {
    switch (this.preset) {
      case 'thisMonth':
        return 'This month';
      case 'lastMonth':
        return 'Last month';
      case 'last7':
        return 'Last 7 days';
      default:
        return `${this.startDate.toLocaleDateString()} – ${this.endDate.toLocaleDateString()}`;
    }
  }
}
