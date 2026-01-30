import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Expense, CreateExpenseDto, UpdateExpenseDto } from '../interfaces/expense.interface';
import { MockExpenseApiService } from './mock-expense-api.service';

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  constructor(private api: MockExpenseApiService) {}

  getExpensesForDate(date: Date | string): Observable<Expense[]> {
    return this.api.getExpensesByDate(date);
  }

  getExpensesForRange(start: Date, end: Date): Observable<Expense[]> {
    return this.api.getExpensesByDateRange(start, end);
  }

  addExpense(dto: CreateExpenseDto): Observable<Expense> {
    return this.api.addExpense(dto);
  }

  updateExpense(id: string, dto: UpdateExpenseDto): Observable<Expense | null> {
    return this.api.updateExpense(id, dto);
  }

  deleteExpense(id: string): Observable<boolean> {
    return this.api.deleteExpense(id);
  }
}
