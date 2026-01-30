import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Expense, CreateExpenseDto, UpdateExpenseDto } from '../interfaces/expense.interface';
import { Category } from '../interfaces/category.interface';

const CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', icon: 'restaurant', color: '#e91e63' },
  { id: 'transport', name: 'Transport', icon: 'directions_car', color: '#2196f3' },
  { id: 'shopping', name: 'Shopping', icon: 'shopping_cart', color: '#ff9800' },
  { id: 'bills', name: 'Bills', icon: 'receipt', color: '#9c27b0' },
  { id: 'entertainment', name: 'Entertainment', icon: 'movie', color: '#00bcd4' },
  { id: 'health', name: 'Health', icon: 'local_hospital', color: '#4caf50' },
  { id: 'other', name: 'Other', icon: 'more_horiz', color: '#607d8b' },
];

function toDateKey(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toISOString().slice(0, 10);
}

function isInRange(dateStr: string, start: Date, end: Date): boolean {
  const d = new Date(dateStr);
  return d >= start && d <= end;
}

@Injectable({ providedIn: 'root' })
export class MockExpenseApiService {
  private expenses: Expense[] = [];
  private categories = [...CATEGORIES];
  private idCounter = 1;

  getCategories(): Observable<Category[]> {
    return of(this.categories).pipe(delay(150));
  }

  getExpensesByDate(date: Date | string): Observable<Expense[]> {
    const key = toDateKey(date);
    const list = this.expenses.filter((e) => toDateKey(e.date) === key);
    return of(list).pipe(delay(100));
  }

  getExpensesByDateRange(start: Date, end: Date): Observable<Expense[]> {
    const list = this.expenses.filter((e) => isInRange(e.date, start, end));
    return of(list).pipe(delay(150));
  }

  addExpense(dto: CreateExpenseDto): Observable<Expense> {
    const expense: Expense = {
      id: `exp-${this.idCounter++}`,
      date: dto.date,
      amount: dto.amount,
      categoryId: dto.categoryId,
      note: dto.note,
      createdAt: new Date().toISOString(),
    };
    this.expenses.push(expense);
    return of(expense).pipe(delay(120));
  }

  updateExpense(id: string, dto: UpdateExpenseDto): Observable<Expense | null> {
    const idx = this.expenses.findIndex((e) => e.id === id);
    if (idx === -1) return of(null).pipe(delay(100));
    this.expenses[idx] = { ...this.expenses[idx], ...dto };
    return of(this.expenses[idx]).pipe(delay(120));
  }

  deleteExpense(id: string): Observable<boolean> {
    const idx = this.expenses.findIndex((e) => e.id === id);
    if (idx === -1) return of(false).pipe(delay(100));
    this.expenses.splice(idx, 1);
    return of(true).pipe(delay(100));
  }
}
