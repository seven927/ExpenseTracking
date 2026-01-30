import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CalendarEvent } from 'calendar-utils';
import { CalendarModule } from 'angular-calendar';
import { startOfMonth, endOfMonth, startOfDay, endOfDay } from 'date-fns';
import { Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ExpenseService } from '../../core/services/expense.service';
import { CategoryService } from '../../core/services/category.service';
import { Expense } from '../../core/interfaces/expense.interface';
import { Category } from '../../core/interfaces/category.interface';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ExpenseEntryDialogComponent } from './expense-entry-dialog/expense-entry-dialog.component';

@Component({
  selector: 'app-calendar-view',
  templateUrl: './calendar-view.component.html',
  styleUrls: ['./calendar-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    CalendarModule,
    MatButtonModule,
    MatIconModule,
    DatePipe,
  ],
})
export class CalendarViewComponent implements OnInit {
  viewDate = new Date();
  events: CalendarEvent<Expense>[] = [];
  categories: Category[] = [];
  activeDayIsOpen = false;
  refresh = new Subject<void>();

  constructor(
    private expenseService: ExpenseService,
    private categoryService: CategoryService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe((cats) => {
      this.categories = cats;
      this.cdr.markForCheck();
    });
    this.loadEvents();
    this.refresh.pipe(switchMap(() => this.expenseService.getExpensesForRange(
      startOfMonth(this.viewDate),
      endOfMonth(this.viewDate)
    ))).subscribe((expenses) => {
      this.events = this.expensesToCalendarEvents(expenses);
      this.cdr.markForCheck();
    });
  }

  loadEvents(): void {
    const start = startOfMonth(this.viewDate);
    const end = endOfMonth(this.viewDate);
    this.expenseService.getExpensesForRange(start, end).subscribe((expenses) => {
      this.events = this.expensesToCalendarEvents(expenses);
      this.cdr.markForCheck();
    });
  }

  private expensesToCalendarEvents(expenses: Expense[]): CalendarEvent<Expense>[] {
    const categoryMap = new Map(this.categories.map((c) => [c.id, c]));
    return expenses.map((exp) => {
      const cat = categoryMap.get(exp.categoryId);
      const start = startOfDay(new Date(exp.date));
      const end = endOfDay(new Date(exp.date));
      return {
        id: exp.id,
        start,
        end,
        title: `${cat?.name ?? 'Other'}: $${exp.amount.toFixed(2)}`,
        color: cat?.color ? { primary: cat.color, secondary: cat.color + '40' } : undefined,
        allDay: true,
        meta: exp,
      };
    });
  }

  dayClicked({ day }: { day: { date: Date; events: CalendarEvent<Expense>[] } }): void {
    const dateStr = day.date.toISOString().slice(0, 10);
    const expenses = day.events.map((e) => e.meta).filter((m): m is Expense => !!m);
    this.dialog
      .open(ExpenseEntryDialogComponent, {
        width: '480px',
        data: { date: dateStr, expenses },
      })
      .afterClosed()
      .subscribe((reload) => {
        if (reload) this.loadEvents();
      });
  }

  eventClicked(payload: { event: CalendarEvent<Expense> }): void {
    const event = payload.event;
    if (!event.meta) return;
    const dateStr = event.meta.date;
    this.expenseService.getExpensesForDate(dateStr).subscribe((expenses) => {
      this.dialog
        .open(ExpenseEntryDialogComponent, {
          width: '480px',
          data: { date: dateStr, expenses },
        })
        .afterClosed()
        .subscribe((reload) => {
          if (reload) this.loadEvents();
        });
    });
  }

  previousMonth(): void {
    this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() - 1);
    this.loadEvents();
  }

  nextMonth(): void {
    this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + 1);
    this.loadEvents();
  }

  today(): void {
    this.viewDate = new Date();
    this.loadEvents();
  }
}
