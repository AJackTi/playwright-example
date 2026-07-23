// ===== STATE =====
const state = {
  user: null,
  todos: [],
  filter: 'all',
  searchQuery: '',
  editingId: null,
  nextId: 1,
};

// Mock users database
const users = {};

// ===== UTILITY =====
function $(selector) { return document.querySelector(selector); }
function $$(selector) { return document.querySelectorAll(selector); }

function showToast(message, type = 'info') {
  const container = $('#toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('toast-exit');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3000);
}

function formatDate(date) {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ===== VALIDATION =====
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { level: 'weak', color: '#ef4444', width: '25%' };
  if (score <= 2) return { level: 'fair', color: '#f59e0b', width: '50%' };
  if (score <= 3) return { level: 'good', color: '#6366f1', width: '75%' };
  return { level: 'strong', color: '#22c55e', width: '100%' };
}

function showFieldError(fieldId, message) {
  const errorEl = $(`#${fieldId}-error`);
  const inputEl = $(`#${fieldId}`);
  if (errorEl) errorEl.textContent = message;
  if (inputEl) inputEl.classList.add('input-error');
}

function clearFieldError(fieldId) {
  const errorEl = $(`#${fieldId}-error`);
  const inputEl = $(`#${fieldId}`);
  if (errorEl) errorEl.textContent = '';
  if (inputEl) inputEl.classList.remove('input-error');
}

function clearAllErrors(formId) {
  const form = $(`#${formId}`);
  if (!form) return;
  form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
}

// ===== AUTH =====
function switchToRegister() {
  $('#login-form').style.display = 'none';
  $('#register-form').style.display = 'block';
  clearAllErrors('login-form');
}

function switchToLogin() {
  $('#register-form').style.display = 'none';
  $('#login-form').style.display = 'block';
  clearAllErrors('register-form');
}

function handleLogin(e) {
  e.preventDefault();
  clearAllErrors('login-form');

  const email = $('#login-email').value.trim();
  const password = $('#login-password').value;
  let valid = true;

  if (!email) {
    showFieldError('login-email', 'Email is required');
    valid = false;
  } else if (!validateEmail(email)) {
    showFieldError('login-email', 'Please enter a valid email');
    valid = false;
  }

  if (!password) {
    showFieldError('login-password', 'Password is required');
    valid = false;
  } else if (password.length < 6) {
    showFieldError('login-password', 'Password must be at least 6 characters');
    valid = false;
  }

  if (!valid) return;

  // Check credentials
  const user = users[email];
  if (!user || user.password !== password) {
    showFieldError('login-email', 'Invalid email or password');
    showToast('Invalid credentials. Please try again.', 'error');
    return;
  }

  // Success
  state.user = { name: user.name, email: user.email };
  showApp();
  showToast(`Welcome back, ${user.name}!`, 'success');
}

function handleRegister(e) {
  e.preventDefault();
  clearAllErrors('register-form');

  const name = $('#register-name').value.trim();
  const email = $('#register-email').value.trim();
  const password = $('#register-password').value;
  const confirm = $('#register-confirm').value;
  let valid = true;

  if (!name) {
    showFieldError('register-name', 'Name is required');
    valid = false;
  } else if (name.length < 2) {
    showFieldError('register-name', 'Name must be at least 2 characters');
    valid = false;
  }

  if (!email) {
    showFieldError('register-email', 'Email is required');
    valid = false;
  } else if (!validateEmail(email)) {
    showFieldError('register-email', 'Please enter a valid email');
    valid = false;
  } else if (users[email]) {
    showFieldError('register-email', 'Email already registered');
    valid = false;
  }

  if (!password) {
    showFieldError('register-password', 'Password is required');
    valid = false;
  } else if (password.length < 6) {
    showFieldError('register-password', 'Password must be at least 6 characters');
    valid = false;
  }

  if (!confirm) {
    showFieldError('register-confirm', 'Please confirm your password');
    valid = false;
  } else if (password !== confirm) {
    showFieldError('register-confirm', 'Passwords do not match');
    valid = false;
  }

  if (!valid) return;

  // Register user
  users[email] = { name, email, password };
  state.user = { name, email };
  showApp();
  showToast(`Account created! Welcome, ${name}!`, 'success');
}

function handleLogout() {
  state.user = null;
  state.todos = [];
  state.filter = 'all';
  state.searchQuery = '';
  state.nextId = 1;

  $('#auth-section').style.display = 'flex';
  $('#app-section').style.display = 'none';

  // Reset forms
  $('#login-form').reset();
  $('#register-form').reset();
  switchToLogin();

  showToast('Logged out successfully', 'info');
}

function showApp() {
  $('#auth-section').style.display = 'none';
  $('#app-section').style.display = 'block';

  // Set user info
  const initials = state.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  $('#user-avatar').textContent = initials;
  $('#user-name').textContent = state.user.name;

  renderTodos();
}

// ===== TODO CRUD =====
function addTodo(text, priority) {
  const todo = {
    id: state.nextId++,
    text: text.trim(),
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  state.todos.unshift(todo);
  renderTodos();
  showToast('Task added!', 'success');
}

function toggleTodo(id) {
  const todo = state.todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    renderTodos();
    showToast(todo.completed ? 'Task completed!' : 'Task reactivated', 'info');
  }
}

function deleteTodo(id) {
  showConfirmDialog(
    'Delete Task',
    'Are you sure you want to delete this task? This action cannot be undone.',
    () => {
      const item = document.querySelector(`[data-todo-id="${id}"]`);
      if (item) {
        item.classList.add('removing');
        setTimeout(() => {
          state.todos = state.todos.filter(t => t.id !== id);
          renderTodos();
          showToast('Task deleted', 'success');
        }, 250);
      } else {
        state.todos = state.todos.filter(t => t.id !== id);
        renderTodos();
        showToast('Task deleted', 'success');
      }
    }
  );
}

function editTodo(id) {
  const todo = state.todos.find(t => t.id === id);
  if (!todo) return;

  state.editingId = id;
  $('#edit-input').value = todo.text;
  $('#edit-priority').value = todo.priority;
  $('#edit-input-error').textContent = '';
  $('#edit-dialog').style.display = 'flex';
  $('#edit-input').focus();
}

function saveEdit() {
  const text = $('#edit-input').value.trim();
  const priority = $('#edit-priority').value;

  if (!text) {
    $('#edit-input-error').textContent = 'Task name cannot be empty';
    $('#edit-input').classList.add('input-error');
    return;
  }

  const todo = state.todos.find(t => t.id === state.editingId);
  if (todo) {
    todo.text = text;
    todo.priority = priority;
    renderTodos();
    showToast('Task updated!', 'success');
  }

  closeEditDialog();
}

function closeEditDialog() {
  $('#edit-dialog').style.display = 'none';
  state.editingId = null;
}

function completeAll() {
  state.todos.forEach(t => t.completed = true);
  renderTodos();
  showToast('All tasks completed!', 'success');
}

function clearCompleted() {
  const count = state.todos.filter(t => t.completed).length;
  if (count === 0) {
    showToast('No completed tasks to clear', 'info');
    return;
  }
  showConfirmDialog(
    'Clear Completed',
    `Remove ${count} completed task${count > 1 ? 's' : ''}?`,
    () => {
      state.todos = state.todos.filter(t => !t.completed);
      renderTodos();
      showToast(`${count} completed task${count > 1 ? 's' : ''} cleared`, 'success');
    }
  );
}

// ===== CONFIRM DIALOG =====
let confirmCallback = null;

function showConfirmDialog(title, message, onConfirm) {
  $('#confirm-title').textContent = title;
  $('#confirm-message').textContent = message;
  confirmCallback = onConfirm;
  $('#confirm-dialog').style.display = 'flex';
}

function closeConfirmDialog() {
  $('#confirm-dialog').style.display = 'none';
  confirmCallback = null;
}

// ===== FILTERING =====
function getFilteredTodos() {
  let filtered = [...state.todos];

  // Apply filter
  if (state.filter === 'active') {
    filtered = filtered.filter(t => !t.completed);
  } else if (state.filter === 'completed') {
    filtered = filtered.filter(t => t.completed);
  }

  // Apply search
  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter(t => t.text.toLowerCase().includes(query));
  }

  return filtered;
}

// ===== RENDERING =====
function renderTodos() {
  const list = $('#todo-list');
  const emptyState = $('#empty-state');
  const emptyMessage = $('#empty-message');
  const bulkActions = $('#bulk-actions');
  const filtered = getFilteredTodos();

  // Update stats
  const total = state.todos.length;
  const completed = state.todos.filter(t => t.completed).length;
  const active = total - completed;
  $('#stat-total').textContent = total;
  $('#stat-active').textContent = active;
  $('#stat-completed').textContent = completed;

  // Show/hide bulk actions
  bulkActions.style.display = total > 0 ? 'flex' : 'none';

  // Empty state
  if (filtered.length === 0) {
    list.innerHTML = '';
    emptyState.style.display = 'block';
    if (state.searchQuery) {
      emptyMessage.textContent = `No tasks matching "${state.searchQuery}"`;
    } else if (state.filter === 'active') {
      emptyMessage.textContent = 'No active tasks. Great job!';
    } else if (state.filter === 'completed') {
      emptyMessage.textContent = 'No completed tasks yet.';
    } else {
      emptyMessage.textContent = 'No tasks yet. Add one above!';
    }
    return;
  }

  emptyState.style.display = 'none';

  list.innerHTML = filtered.map(todo => `
    <li class="todo-item ${todo.completed ? 'completed' : ''}" data-todo-id="${todo.id}" role="listitem">
      <button class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
              onclick="toggleTodo(${todo.id})" 
              aria-label="${todo.completed ? 'Mark as incomplete' : 'Mark as complete'}"
              data-testid="toggle-${todo.id}">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </button>
      <div class="todo-content">
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <div class="todo-meta">
          <span class="priority-badge priority-${todo.priority}">${todo.priority}</span>
          <span class="todo-date">${formatDate(todo.createdAt)}</span>
        </div>
      </div>
      <div class="todo-actions">
        <button class="todo-action-btn edit-btn" onclick="editTodo(${todo.id})" aria-label="Edit task" data-testid="edit-${todo.id}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button class="todo-action-btn delete-btn" onclick="deleteTodo(${todo.id})" aria-label="Delete task" data-testid="delete-${todo.id}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
          </svg>
        </button>
      </div>
    </li>
  `).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== PASSWORD TOGGLE =====
function setupPasswordToggle(toggleId, inputId) {
  const toggle = $(`#${toggleId}`);
  const input = $(`#${inputId}`);
  if (!toggle || !input) return;

  toggle.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    toggle.querySelector('.eye-icon').style.display = isPassword ? 'none' : 'block';
    toggle.querySelector('.eye-off-icon').style.display = isPassword ? 'block' : 'none';
  });
}

// ===== EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', () => {
  // Auth forms
  $('#login-form').addEventListener('submit', handleLogin);
  $('#register-form').addEventListener('submit', handleRegister);
  $('#show-register').addEventListener('click', e => { e.preventDefault(); switchToRegister(); });
  $('#show-login').addEventListener('click', e => { e.preventDefault(); switchToLogin(); });
  $('#logout-btn').addEventListener('click', handleLogout);
  $('#forgot-password-link').addEventListener('click', e => {
    e.preventDefault();
    showToast('Password reset is not available in demo mode', 'info');
  });

  // Password toggles
  setupPasswordToggle('toggle-login-password', 'login-password');
  setupPasswordToggle('toggle-register-password', 'register-password');

  // Password strength
  $('#register-password').addEventListener('input', (e) => {
    const strength = getPasswordStrength(e.target.value);
    const fill = $('#strength-fill');
    const text = $('#strength-text');
    fill.style.width = e.target.value ? strength.width : '0%';
    fill.style.background = strength.color;
    text.textContent = e.target.value ? strength.level : '';
    text.style.color = strength.color;
  });

  // Clear errors on input
  $$('#login-form input').forEach(input => {
    input.addEventListener('input', () => {
      clearFieldError(input.id);
    });
  });

  $$('#register-form input').forEach(input => {
    input.addEventListener('input', () => {
      clearFieldError(input.id);
    });
  });

  // Add todo
  $('#add-todo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#todo-input');
    const priority = $('#todo-priority').value;
    const text = input.value.trim();
    if (!text) return;
    addTodo(text, priority);
    input.value = '';
    input.focus();
  });

  // Search
  $('#search-input').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    $('#clear-search').style.display = e.target.value ? 'block' : 'none';
    renderTodos();
  });

  $('#clear-search').addEventListener('click', () => {
    $('#search-input').value = '';
    state.searchQuery = '';
    $('#clear-search').style.display = 'none';
    renderTodos();
  });

  // Filters
  $$('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.filter-tab').forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      state.filter = tab.dataset.filter;
      renderTodos();
    });
  });

  // Bulk actions
  $('#complete-all-btn').addEventListener('click', completeAll);
  $('#clear-completed-btn').addEventListener('click', clearCompleted);

  // Confirm dialog
  $('#confirm-ok').addEventListener('click', () => {
    if (confirmCallback) confirmCallback();
    closeConfirmDialog();
  });
  $('#confirm-cancel').addEventListener('click', closeConfirmDialog);
  $('#confirm-dialog').addEventListener('click', (e) => {
    if (e.target === $('#confirm-dialog')) closeConfirmDialog();
  });

  // Edit dialog
  $('#edit-save').addEventListener('click', saveEdit);
  $('#edit-cancel').addEventListener('click', closeEditDialog);
  $('#edit-dialog').addEventListener('click', (e) => {
    if (e.target === $('#edit-dialog')) closeEditDialog();
  });
  $('#edit-input').addEventListener('input', () => {
    $('#edit-input-error').textContent = '';
    $('#edit-input').classList.remove('input-error');
  });
  $('#edit-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEdit();
    }
  });

  // Keyboard: Escape to close dialogs
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if ($('#confirm-dialog').style.display !== 'none') closeConfirmDialog();
      if ($('#edit-dialog').style.display !== 'none') closeEditDialog();
    }
  });

  // Pre-register a demo user
  users['demo@taskflow.com'] = { name: 'Demo User', email: 'demo@taskflow.com', password: 'demo123' };
});
