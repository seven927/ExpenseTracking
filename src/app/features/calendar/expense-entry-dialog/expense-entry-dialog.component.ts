import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ExpenseService } from '../../../core/services/expense.service';
import { CategoryService } from '../../../core/services/category.service';
import { Expense } from '../../../core/interfaces/expense.interface';
import { Category } from '../../../core/interfaces/category.interface';

export interface ExpenseEntryDialogData {
  date: string;
  expenses: Expense[];
}

@Component({
  selector: 'app-expense-entry-dialog',
  templateUrl: './expense-entry-dialog.component.html',
  styleUrls: ['./expense-entry-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    CurrencyPipe,
  ],
})
export class ExpenseEntryDialogComponent implements OnInit {
  form: FormGroup;
  categories: Category[] = [];
  expenses: Expense[] = [];
  dateLabel: string;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ExpenseEntryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ExpenseEntryDialogData,
    private expenseService: ExpenseService,
    private categoryService: CategoryService
  ) {
    this.expenses = data.expenses ?? [];
    this.dateLabel = new Date(data.date + 'T12:00:00').toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    this.form = this.fb.group({
      amount: [null, [Validators.required, Validators.min(0.01)]],
      categoryId: ['', Validators.required],
      note: [''],
    });
  }

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe((cats) => (this.categories = cats));
  }

  getCategoryName(categoryId: string): string {
    return this.categories.find((c) => c.id === categoryId)?.name ?? categoryId;
  }

  addExpense(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.value;
    this.expenseService
      .addExpense({
        date: this.data.date,
        amount: value.amount,
        categoryId: value.categoryId,
        note: value.note || undefined,
      })
      .subscribe((expense) => {
        this.expenses = [...this.expenses, expense];
        this.form.reset({ categoryId: '', note: '' });
      });
  }

  deleteExpense(expense: Expense): void {
    if (!confirm('Delete this expense?')) return;
    this.expenseService.deleteExpense(expense.id).subscribe((ok) => {
      if (ok) this.expenses = this.expenses.filter((e) => e.id !== expense.id);
    });
  }

  totalAmount(): number {
    return this.expenses.reduce((sum, e) => sum + e.amount, 0);
  }

  close(reload = false): void {
    this.dialogRef.close(reload);
  }
}
