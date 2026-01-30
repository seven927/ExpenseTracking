import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Category } from '../interfaces/category.interface';
import { MockExpenseApiService } from './mock-expense-api.service';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  constructor(private api: MockExpenseApiService) {}

  getCategories(): Observable<Category[]> {
    return this.api.getCategories();
  }
}
