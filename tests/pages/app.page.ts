import { type Page, type Locator, expect } from '@playwright/test';

export class AppPage {
  readonly page: Page;

  // Header
  readonly userAvatar: Locator;
  readonly userName: Locator;
  readonly logoutBtn: Locator;
  readonly appSection: Locator;

  // Stats
  readonly statTotal: Locator;
  readonly statActive: Locator;
  readonly statCompleted: Locator;

  // Add todo
  readonly todoInput: Locator;
  readonly todoPriority: Locator;
  readonly addTodoBtn: Locator;
  readonly addTodoForm: Locator;

  // Search & Filter
  readonly searchInput: Locator;
  readonly clearSearchBtn: Locator;
  readonly filterAll: Locator;
  readonly filterActive: Locator;
  readonly filterCompleted: Locator;

  // Todo list
  readonly todoList: Locator;
  readonly todoItems: Locator;
  readonly emptyState: Locator;
  readonly emptyMessage: Locator;

  // Bulk actions
  readonly bulkActions: Locator;
  readonly completeAllBtn: Locator;
  readonly clearCompletedBtn: Locator;

  // Dialogs
  readonly confirmDialog: Locator;
  readonly confirmTitle: Locator;
  readonly confirmMessage: Locator;
  readonly confirmOk: Locator;
  readonly confirmCancel: Locator;
  readonly editDialog: Locator;
  readonly editInput: Locator;
  readonly editPriority: Locator;
  readonly editSave: Locator;
  readonly editCancel: Locator;
  readonly editInputError: Locator;

  // Toast
  readonly toastContainer: Locator;

  constructor(page: Page) {
    this.page = page;

    this.appSection = page.locator('#app-section');
    this.userAvatar = page.locator('#user-avatar');
    this.userName = page.locator('#user-name');
    this.logoutBtn = page.locator('#logout-btn');

    this.statTotal = page.locator('#stat-total');
    this.statActive = page.locator('#stat-active');
    this.statCompleted = page.locator('#stat-completed');

    this.todoInput = page.locator('#todo-input');
    this.todoPriority = page.locator('#todo-priority');
    this.addTodoBtn = page.locator('#add-todo-btn');
    this.addTodoForm = page.locator('#add-todo-form');

    this.searchInput = page.locator('#search-input');
    this.clearSearchBtn = page.locator('#clear-search');
    this.filterAll = page.locator('#filter-all');
    this.filterActive = page.locator('#filter-active');
    this.filterCompleted = page.locator('#filter-completed');

    this.todoList = page.locator('#todo-list');
    this.todoItems = page.locator('.todo-item');
    this.emptyState = page.locator('#empty-state');
    this.emptyMessage = page.locator('#empty-message');

    this.bulkActions = page.locator('#bulk-actions');
    this.completeAllBtn = page.locator('#complete-all-btn');
    this.clearCompletedBtn = page.locator('#clear-completed-btn');

    this.confirmDialog = page.locator('#confirm-dialog');
    this.confirmTitle = page.locator('#confirm-title');
    this.confirmMessage = page.locator('#confirm-message');
    this.confirmOk = page.locator('#confirm-ok');
    this.confirmCancel = page.locator('#confirm-cancel');

    this.editDialog = page.locator('#edit-dialog');
    this.editInput = page.locator('#edit-input');
    this.editPriority = page.locator('#edit-priority');
    this.editSave = page.locator('#edit-save');
    this.editCancel = page.locator('#edit-cancel');
    this.editInputError = page.locator('#edit-input-error');

    this.toastContainer = page.locator('#toast-container');
  }

  // ── Navigation ──
  async waitForApp() {
    await expect(this.appSection).toBeVisible();
  }

  async logout() {
    await this.logoutBtn.click();
  }

  // ── Todo CRUD ──
  async addTodo(text: string, priority: 'low' | 'medium' | 'high' = 'medium') {
    await this.todoInput.fill(text);
    await this.todoPriority.selectOption(priority);
    await this.addTodoBtn.click();
  }

  async toggleTodo(id: number) {
    await this.page.click(`[data-testid="toggle-${id}"]`);
  }

  async editTodo(id: number) {
    await this.page.hover(`[data-todo-id="${id}"]`);
    await this.page.click(`[data-testid="edit-${id}"]`);
  }

  async deleteTodo(id: number) {
    await this.page.hover(`[data-todo-id="${id}"]`);
    await this.page.click(`[data-testid="delete-${id}"]`);
  }

  async saveEdit(text: string, priority?: string) {
    await this.editInput.fill(text);
    if (priority) await this.editPriority.selectOption(priority);
    await this.editSave.click();
  }

  // ── Search & Filter ──
  async search(query: string) {
    await this.searchInput.fill(query);
  }

  async clearSearch() {
    await this.clearSearchBtn.click();
  }

  async filterBy(filter: 'all' | 'active' | 'completed') {
    const btn = { all: this.filterAll, active: this.filterActive, completed: this.filterCompleted };
    await btn[filter].click();
  }

  // ── Assertions ──
  async expectTodoCount(count: number) {
    await expect(this.todoItems).toHaveCount(count);
  }

  async expectStats(total: number, active: number, completed: number) {
    await expect(this.statTotal).toHaveText(String(total));
    await expect(this.statActive).toHaveText(String(active));
    await expect(this.statCompleted).toHaveText(String(completed));
  }

  async expectToast(text: string) {
    await expect(this.page.locator('.toast', { hasText: text })).toBeVisible();
  }

  getTodoText(index: number) {
    return this.todoItems.nth(index).locator('.todo-text');
  }

  getTodoPriority(index: number) {
    return this.todoItems.nth(index).locator('.priority-badge');
  }
}
