# Backend integration

This app uses a **mock backend** by default. Expense data is kept in memory and lost on refresh.

## Switching to a real API

1. **Implement an API service** that matches the mock contract:
   - Create a new service (e.g. `src/app/core/services/http-expense-api.service.ts`) that implements the same methods as `MockExpenseApiService`:
     - `getCategories(): Observable<Category[]>`
     - `getExpensesByDate(date): Observable<Expense[]>`
     - `getExpensesByDateRange(start, end): Observable<Expense[]>`
     - `addExpense(dto): Observable<Expense>`
     - `updateExpense(id, dto): Observable<Expense | null>`
     - `deleteExpense(id): Observable<boolean>`
   - Use `HttpClient` and `environment.apiBaseUrl` for the base URL.

2. **Wire the real API** instead of the mock:
   - In `ExpenseService` and `CategoryService`, inject the HTTP-based API service instead of `MockExpenseApiService` (e.g. via an injection token or by changing the provider in `AppModule`).
   - Set `apiBaseUrl` in `src/environments/environment.ts` (dev) and `src/environments/environment.prod.ts` (prod) to your backend base URL (e.g. `https://api.example.com`).

3. **Interfaces** in `src/app/core/interfaces/` (`expense.interface.ts`, `category.interface.ts`) are shared; align your backend API request/response shapes with these or add a thin mapping layer in the HTTP service.

No changes are required in feature components (calendar, dashboard, dialog); they depend only on `ExpenseService` and `CategoryService`.
