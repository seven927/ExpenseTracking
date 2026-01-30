export interface Expense {
  id: string;
  date: string; // ISO date string
  amount: number;
  categoryId: string;
  note?: string;
  createdAt?: string; // ISO string
}

export interface CreateExpenseDto {
  date: string;
  amount: number;
  categoryId: string;
  note?: string;
}

export interface UpdateExpenseDto {
  date?: string;
  amount?: number;
  categoryId?: string;
  note?: string;
}
