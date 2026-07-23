// ===== STATE =====
const state = {
  user: null,
  todos: [],
  filter: 'all',
  searchQuery: '',
  editingId: null,
  nextId: 1,
  currentPage: 'dashboard',
  tablePage: 1,
  tablePageSize: 5,
  tableSort: { key: 'createdAt', dir: 'desc' },
  timer: { minutes: 25, seconds: 0, running: false, interval: null, total: 25 * 60, remaining: 25 * 60 },
  theme: 'dark',
};

const users = {};

// ===== UTILITY =====
function $(sel) { return document.querySelector(sel); }
function $$(sel) { return document.querySelectorAll(sel); }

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

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== VALIDATION =====
function validateEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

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

// ===== THEME =====
function setTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('taskflow-theme', theme);
  const sunIcon = $('.theme-icon-sun');
  const moonIcon = $('.theme-icon-moon');
  if (theme === 'dark') {
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  } else {
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  }
}

function toggleTheme() {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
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

  if (!email) { showFieldError('login-email', 'Email is required'); valid = false; }
  else if (!validateEmail(email)) { showFieldError('login-email', 'Please enter a valid email'); valid = false; }

  if (!password) { showFieldError('login-password', 'Password is required'); valid = false; }
  else if (password.length < 6) { showFieldError('login-password', 'Password must be at least 6 characters'); valid = false; }

  if (!valid) return;

  const user = users[email];
  if (!user || user.password !== password) {
    showFieldError('login-email', 'Invalid email or password');
    showToast('Invalid credentials. Please try again.', 'error');
    return;
  }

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

  if (!name) { showFieldError('register-name', 'Name is required'); valid = false; }
  else if (name.length < 2) { showFieldError('register-name', 'Name must be at least 2 characters'); valid = false; }

  if (!email) { showFieldError('register-email', 'Email is required'); valid = false; }
  else if (!validateEmail(email)) { showFieldError('register-email', 'Please enter a valid email'); valid = false; }
  else if (users[email]) { showFieldError('register-email', 'Email already registered'); valid = false; }

  if (!password) { showFieldError('register-password', 'Password is required'); valid = false; }
  else if (password.length < 6) { showFieldError('register-password', 'Password must be at least 6 characters'); valid = false; }

  if (!confirm) { showFieldError('register-confirm', 'Please confirm your password'); valid = false; }
  else if (password !== confirm) { showFieldError('register-confirm', 'Passwords do not match'); valid = false; }

  if (!valid) return;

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
  resetTimer();

  $('#auth-section').style.display = 'flex';
  $('#app-section').style.display = 'none';
  $('#login-form').reset();
  $('#register-form').reset();
  switchToLogin();
  showToast('Logged out successfully', 'info');
}

function showApp() {
  $('#auth-section').style.display = 'none';
  $('#app-section').style.display = 'block';

  const initials = state.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  $('#user-avatar').textContent = initials;
  $('#user-name').textContent = state.user.name;
  $('#profile-name').value = state.user.name;

  navigateTo('dashboard');
  renderTodos();
  requestGeolocation();
}

// ===== NAVIGATION =====
function navigateTo(pageName) {
  state.currentPage = pageName;
  $$('.page').forEach(p => p.style.display = 'none');
  const page = $(`#page-${pageName}`);
  if (page) page.style.display = 'block';

  $$('.nav-item').forEach(n => n.classList.remove('active'));
  const navItem = $(`[data-page="${pageName}"]`);
  if (navItem) navItem.classList.add('active');

  // Update specific pages
  if (pageName === 'table') renderTable();
  if (pageName === 'timer') updateTimerTaskSelect();
  if (pageName === 'help') {
    const iframe = $('#help-iframe');
    if (iframe && !iframe.src) iframe.src = 'help.html';
  }
}

// ===== TODO CRUD =====
function addTodo(text, priority) {
  const todo = { id: state.nextId++, text: text.trim(), priority, completed: false, createdAt: new Date().toISOString() };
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
  showConfirmDialog('Delete Task', 'Are you sure you want to delete this task? This action cannot be undone.', () => {
    const item = document.querySelector(`[data-todo-id="${id}"]`);
    if (item) {
      item.classList.add('removing');
      setTimeout(() => { state.todos = state.todos.filter(t => t.id !== id); renderTodos(); showToast('Task deleted', 'success'); }, 250);
    } else {
      state.todos = state.todos.filter(t => t.id !== id);
      renderTodos();
      showToast('Task deleted', 'success');
    }
  });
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
  if (!text) { $('#edit-input-error').textContent = 'Task name cannot be empty'; $('#edit-input').classList.add('input-error'); return; }
  const todo = state.todos.find(t => t.id === state.editingId);
  if (todo) { todo.text = text; todo.priority = priority; renderTodos(); showToast('Task updated!', 'success'); }
  closeEditDialog();
}

function closeEditDialog() { $('#edit-dialog').style.display = 'none'; state.editingId = null; }

function completeAll() { state.todos.forEach(t => t.completed = true); renderTodos(); showToast('All tasks completed!', 'success'); }

function clearCompleted() {
  const count = state.todos.filter(t => t.completed).length;
  if (count === 0) { showToast('No completed tasks to clear', 'info'); return; }
  showConfirmDialog('Clear Completed', `Remove ${count} completed task${count > 1 ? 's' : ''}?`, () => {
    state.todos = state.todos.filter(t => !t.completed);
    renderTodos();
    showToast(`${count} completed task${count > 1 ? 's' : ''} cleared`, 'success');
  });
}

// ===== DRAG & DROP =====
let draggedId = null;

function handleDragStart(e, id) {
  draggedId = id;
  e.target.closest('.todo-item').classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', id);
}

function handleDragEnd(e) {
  draggedId = null;
  $$('.todo-item').forEach(item => { item.classList.remove('dragging', 'drag-over'); });
}

function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const item = e.target.closest('.todo-item');
  if (item) { $$('.todo-item').forEach(i => i.classList.remove('drag-over')); item.classList.add('drag-over'); }
}

function handleDrop(e, targetId) {
  e.preventDefault();
  if (draggedId === null || draggedId === targetId) return;
  const fromIdx = state.todos.findIndex(t => t.id === draggedId);
  const toIdx = state.todos.findIndex(t => t.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return;
  const [moved] = state.todos.splice(fromIdx, 1);
  state.todos.splice(toIdx, 0, moved);
  renderTodos();
  showToast('Task reordered', 'info');
}

// ===== EXPORT / IMPORT =====
function exportTodos() {
  if (state.todos.length === 0) { showToast('No tasks to export', 'info'); return; }
  const data = JSON.stringify(state.todos, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'taskflow-export.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Tasks exported!', 'success');
}

function importTodos(file) {
  if (!file || !file.name.endsWith('.json')) { showToast('Please select a valid JSON file', 'error'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!Array.isArray(data)) { showToast('Invalid file format', 'error'); return; }
      let count = 0;
      data.forEach(item => {
        if (item.text && typeof item.text === 'string') {
          state.todos.push({ id: state.nextId++, text: item.text, priority: item.priority || 'medium', completed: !!item.completed, createdAt: item.createdAt || new Date().toISOString() });
          count++;
        }
      });
      renderTodos();
      showToast(`${count} tasks imported!`, 'success');
    } catch { showToast('Failed to parse JSON file', 'error'); }
  };
  reader.readAsText(file);
}

// ===== CONFIRM DIALOG =====
let confirmCallback = null;
function showConfirmDialog(title, message, onConfirm) { $('#confirm-title').textContent = title; $('#confirm-message').textContent = message; confirmCallback = onConfirm; $('#confirm-dialog').style.display = 'flex'; }
function closeConfirmDialog() { $('#confirm-dialog').style.display = 'none'; confirmCallback = null; }

// ===== FILTERING =====
function getFilteredTodos() {
  let filtered = [...state.todos];
  if (state.filter === 'active') filtered = filtered.filter(t => !t.completed);
  else if (state.filter === 'completed') filtered = filtered.filter(t => t.completed);
  if (state.searchQuery) { const q = state.searchQuery.toLowerCase(); filtered = filtered.filter(t => t.text.toLowerCase().includes(q)); }
  return filtered;
}

// ===== RENDERING =====
function renderTodos() {
  const list = $('#todo-list');
  const emptyState = $('#empty-state');
  const emptyMessage = $('#empty-message');
  const bulkActions = $('#bulk-actions');
  const filtered = getFilteredTodos();

  const total = state.todos.length;
  const completed = state.todos.filter(t => t.completed).length;
  const active = total - completed;
  $('#stat-total').textContent = total;
  $('#stat-active').textContent = active;
  $('#stat-completed').textContent = completed;

  bulkActions.style.display = total > 0 ? 'flex' : 'none';

  if (filtered.length === 0) {
    list.innerHTML = '';
    emptyState.style.display = 'block';
    if (state.searchQuery) emptyMessage.textContent = `No tasks matching "${state.searchQuery}"`;
    else if (state.filter === 'active') emptyMessage.textContent = 'No active tasks. Great job!';
    else if (state.filter === 'completed') emptyMessage.textContent = 'No completed tasks yet.';
    else emptyMessage.textContent = 'No tasks yet. Add one above!';
    return;
  }

  emptyState.style.display = 'none';
  list.innerHTML = filtered.map(todo => `
    <li class="todo-item ${todo.completed ? 'completed' : ''}" data-todo-id="${todo.id}" role="listitem"
        draggable="true" ondragstart="handleDragStart(event, ${todo.id})" ondragend="handleDragEnd(event)"
        ondragover="handleDragOver(event)" ondrop="handleDrop(event, ${todo.id})">
      <div class="drag-handle" aria-label="Drag to reorder">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="5" r="1.5"/><circle cx="15" cy="5" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="15" cy="19" r="1.5"/></svg>
      </div>
      <button class="todo-checkbox ${todo.completed ? 'checked' : ''}"
              onclick="toggleTodo(${todo.id})"
              aria-label="${todo.completed ? 'Mark as incomplete' : 'Mark as complete'}"
              data-testid="toggle-${todo.id}">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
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
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="todo-action-btn delete-btn" onclick="deleteTodo(${todo.id})" aria-label="Delete task" data-testid="delete-${todo.id}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
        </button>
      </div>
    </li>
  `).join('');
}

// ===== DATA TABLE =====
function renderTable() {
  const sorted = [...state.todos].sort((a, b) => {
    const key = state.tableSort.key;
    let va = a[key], vb = b[key];
    if (key === 'priority') { const order = { high: 3, medium: 2, low: 1 }; va = order[va]; vb = order[vb]; }
    if (key === 'completed') { va = va ? 1 : 0; vb = vb ? 1 : 0; }
    if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase(); }
    if (va < vb) return state.tableSort.dir === 'asc' ? -1 : 1;
    if (va > vb) return state.tableSort.dir === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / state.tablePageSize));
  state.tablePage = Math.min(state.tablePage, totalPages);
  const start = (state.tablePage - 1) * state.tablePageSize;
  const pageItems = sorted.slice(start, start + state.tablePageSize);

  const tbody = $('#table-body');
  if (sorted.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:32px">No tasks available</td></tr>';
  } else {
    tbody.innerHTML = pageItems.map(t => `
      <tr data-row-id="${t.id}">
        <td>${escapeHtml(t.text)}</td>
        <td><span class="priority-badge priority-${t.priority}">${t.priority}</span></td>
        <td><span class="${t.completed ? 'status-completed' : 'status-active'}">${t.completed ? 'Completed' : 'Active'}</span></td>
        <td>${new Date(t.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
      </tr>
    `).join('');
  }

  $('#page-info').textContent = `Page ${state.tablePage} of ${totalPages}`;
  $('#page-prev').disabled = state.tablePage <= 1;
  $('#page-next').disabled = state.tablePage >= totalPages;

  // Update sort icons
  $$('.data-table th').forEach(th => { th.classList.remove('sorted-asc', 'sorted-desc'); });
  const activeHeader = $(`.data-table th[data-sort="${state.tableSort.key}"]`);
  if (activeHeader) activeHeader.classList.add(`sorted-${state.tableSort.dir}`);
}

// ===== POMODORO TIMER =====
function updateTimerDisplay() {
  const mins = Math.floor(state.timer.remaining / 60);
  const secs = state.timer.remaining % 60;
  $('#timer-minutes').textContent = String(mins).padStart(2, '0');
  $('#timer-seconds').textContent = String(secs).padStart(2, '0');

  const circumference = 2 * Math.PI * 90;
  const progress = 1 - (state.timer.remaining / state.timer.total);
  $('#timer-progress').style.strokeDashoffset = circumference * (1 - progress);

  const pct = state.timer.remaining / state.timer.total;
  const progressEl = $('#timer-progress');
  progressEl.classList.remove('warning', 'danger');
  if (pct <= 0.1) progressEl.classList.add('danger');
  else if (pct <= 0.3) progressEl.classList.add('warning');
}

function startTimer() {
  if (state.timer.running) return;
  state.timer.running = true;
  $('#timer-start').style.display = 'none';
  $('#timer-pause').style.display = 'inline-flex';

  state.timer.interval = setInterval(() => {
    if (state.timer.remaining <= 0) {
      clearInterval(state.timer.interval);
      state.timer.running = false;
      $('#timer-start').style.display = 'inline-flex';
      $('#timer-pause').style.display = 'none';
      showToast("⏰ Time's up!", 'success');
      return;
    }
    state.timer.remaining--;
    updateTimerDisplay();
  }, 1000);
}

function pauseTimer() {
  clearInterval(state.timer.interval);
  state.timer.running = false;
  $('#timer-start').style.display = 'inline-flex';
  $('#timer-pause').style.display = 'none';
}

function resetTimer() {
  clearInterval(state.timer.interval);
  state.timer.running = false;
  state.timer.remaining = state.timer.total;
  $('#timer-start').style.display = 'inline-flex';
  $('#timer-pause').style.display = 'none';
  updateTimerDisplay();
}

function setTimerPreset(minutes) {
  resetTimer();
  state.timer.total = minutes * 60;
  state.timer.remaining = state.timer.total;
  state.timer.minutes = minutes;
  $$('.timer-preset').forEach(p => p.classList.remove('active'));
  const preset = $(`.timer-preset[data-minutes="${minutes}"]`);
  if (preset) preset.classList.add('active');
  updateTimerDisplay();
}

function updateTimerTaskSelect() {
  const select = $('#timer-task-select');
  const activeTodos = state.todos.filter(t => !t.completed);
  select.innerHTML = '<option value="">Select a task...</option>' +
    activeTodos.map(t => `<option value="${t.id}">${escapeHtml(t.text)}</option>`).join('');
}

// ===== PROFILE =====
function handleProfileSave(e) {
  e.preventDefault();
  const name = $('#profile-name').value.trim();
  if (!name || name.length < 2) { showToast('Name must be at least 2 characters', 'error'); return; }
  state.user.name = name;
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  $('#user-avatar').textContent = initials;
  $('#user-name').textContent = name;
  $('#profile-avatar-text').textContent = initials;
  showToast('Profile updated!', 'success');
}

function handleAvatarUpload(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) { $('#avatar-error').textContent = 'Please select an image file'; showToast('Invalid file type', 'error'); return; }
  if (file.size > 5 * 1024 * 1024) { $('#avatar-error').textContent = 'File too large (max 5MB)'; showToast('File too large', 'error'); return; }
  $('#avatar-error').textContent = '';
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = $('#profile-avatar-img');
    img.src = e.target.result;
    img.style.display = 'block';
    $('#profile-avatar-text').style.display = 'none';
    // Also update header avatar
    const headerAvatar = $('#user-avatar');
    headerAvatar.textContent = '';
    headerAvatar.innerHTML = `<img src="${e.target.result}" alt="Avatar">`;
    showToast('Avatar uploaded!', 'success');
  };
  reader.readAsDataURL(file);
}

// ===== CONTACT FORM =====
function handleContactSubmit(e) {
  e.preventDefault();
  clearAllErrors('contact-form');
  const name = $('#contact-name').value.trim();
  const email = $('#contact-email').value.trim();
  const subject = $('#contact-subject').value;
  const message = $('#contact-message').value.trim();
  const agree = $('#contact-agree').checked;
  let valid = true;

  if (!name || name.length < 2) { showFieldError('contact-name', 'Name is required (min 2 chars)'); valid = false; }
  if (!email) { showFieldError('contact-email', 'Email is required'); valid = false; }
  else if (!validateEmail(email)) { showFieldError('contact-email', 'Invalid email format'); valid = false; }
  if (!subject) { showFieldError('contact-subject', 'Please select a subject'); valid = false; }
  if (!message || message.length < 10) { showFieldError('contact-message', 'Message must be at least 10 characters'); valid = false; }
  if (!agree) { showFieldError('contact-agree', 'You must agree to the terms'); valid = false; }

  if (!valid) return;

  showToast('Feedback sent! Thank you.', 'success');
  $('#contact-form').reset();
  $('#rating-value').textContent = '5';
}

// ===== GEOLOCATION =====
function requestGeolocation() {
  if (!navigator.geolocation) { setGreeting('Hello'); return; }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const hour = new Date().getHours();
      let greeting = 'Hello';
      if (hour < 12) greeting = 'Good morning';
      else if (hour < 18) greeting = 'Good afternoon';
      else greeting = 'Good evening';
      // Simulate city from coords (in a real app, you'd reverse geocode)
      const lat = pos.coords.latitude.toFixed(1);
      const lon = pos.coords.longitude.toFixed(1);
      setGreeting(`${greeting} from ${lat}°N, ${lon}°E`);
    },
    () => { setGreeting('Hello'); }
  );
}

function setGreeting(text) {
  const el = $('#geo-greeting');
  if (el) el.textContent = text;
}

// ===== KEYBOARD SHORTCUTS =====
function handleKeyboardShortcuts(e) {
  // Don't trigger if typing in input/textarea
  const tag = e.target.tagName;
  const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if (e.key === 'Escape') {
    if ($('#confirm-dialog').style.display !== 'none') closeConfirmDialog();
    if ($('#edit-dialog').style.display !== 'none') closeEditDialog();
    if ($('#shortcuts-dialog').style.display !== 'none') closeShortcutsDialog();
    return;
  }

  if (isInput) return;

  // ? → Show shortcuts
  if (e.key === '?') { e.preventDefault(); openShortcutsDialog(); return; }

  // Ctrl/Cmd + N → New task
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
    e.preventDefault();
    navigateTo('dashboard');
    $('#todo-input').focus();
    return;
  }

  // Ctrl/Cmd + F → Search
  if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
    e.preventDefault();
    navigateTo('dashboard');
    $('#search-input').focus();
    return;
  }

  // Ctrl/Cmd + E → Export
  if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
    e.preventDefault();
    exportTodos();
    return;
  }

  // Number keys 1-6 → Navigate
  if (e.key >= '1' && e.key <= '6' && !e.ctrlKey && !e.metaKey) {
    const pages = ['dashboard', 'table', 'timer', 'profile', 'contact', 'help'];
    const idx = parseInt(e.key) - 1;
    if (pages[idx]) { e.preventDefault(); navigateTo(pages[idx]); }
  }
}

function openShortcutsDialog() { $('#shortcuts-dialog').style.display = 'flex'; }
function closeShortcutsDialog() { $('#shortcuts-dialog').style.display = 'none'; }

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
  // Theme
  const savedTheme = localStorage.getItem('taskflow-theme') || 'dark';
  setTheme(savedTheme);
  $('#theme-toggle').addEventListener('click', toggleTheme);

  // Auth
  $('#login-form').addEventListener('submit', handleLogin);
  $('#register-form').addEventListener('submit', handleRegister);
  $('#show-register').addEventListener('click', e => { e.preventDefault(); switchToRegister(); });
  $('#show-login').addEventListener('click', e => { e.preventDefault(); switchToLogin(); });
  $('#logout-btn').addEventListener('click', handleLogout);
  $('#forgot-password-link').addEventListener('click', e => { e.preventDefault(); showToast('Password reset is not available in demo mode', 'info'); });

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
  $$('#login-form input').forEach(input => { input.addEventListener('input', () => clearFieldError(input.id)); });
  $$('#register-form input').forEach(input => { input.addEventListener('input', () => clearFieldError(input.id)); });

  // Sidebar toggle
  $('#sidebar-toggle').addEventListener('click', () => { $('#sidebar').classList.toggle('collapsed'); });

  // Navigation
  $$('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', (e) => { e.preventDefault(); navigateTo(item.dataset.page); });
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
  $('#clear-search').addEventListener('click', () => { $('#search-input').value = ''; state.searchQuery = ''; $('#clear-search').style.display = 'none'; renderTodos(); });

  // Filters
  $$('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.filter-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      state.filter = tab.dataset.filter;
      renderTodos();
    });
  });

  // Bulk actions
  $('#complete-all-btn').addEventListener('click', completeAll);
  $('#clear-completed-btn').addEventListener('click', clearCompleted);
  $('#export-btn').addEventListener('click', exportTodos);
  $('#import-input').addEventListener('change', (e) => { if (e.target.files[0]) importTodos(e.target.files[0]); e.target.value = ''; });

  // Confirm dialog
  $('#confirm-ok').addEventListener('click', () => { if (confirmCallback) confirmCallback(); closeConfirmDialog(); });
  $('#confirm-cancel').addEventListener('click', closeConfirmDialog);
  $('#confirm-dialog').addEventListener('click', (e) => { if (e.target === $('#confirm-dialog')) closeConfirmDialog(); });

  // Edit dialog
  $('#edit-save').addEventListener('click', saveEdit);
  $('#edit-cancel').addEventListener('click', closeEditDialog);
  $('#edit-dialog').addEventListener('click', (e) => { if (e.target === $('#edit-dialog')) closeEditDialog(); });
  $('#edit-input').addEventListener('input', () => { $('#edit-input-error').textContent = ''; $('#edit-input').classList.remove('input-error'); });
  $('#edit-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveEdit(); } });

  // Table sorting
  $$('.data-table th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (state.tableSort.key === key) state.tableSort.dir = state.tableSort.dir === 'asc' ? 'desc' : 'asc';
      else { state.tableSort.key = key; state.tableSort.dir = 'asc'; }
      renderTable();
    });
  });
  $('#page-prev').addEventListener('click', () => { if (state.tablePage > 1) { state.tablePage--; renderTable(); } });
  $('#page-next').addEventListener('click', () => { state.tablePage++; renderTable(); });

  // Timer
  $('#timer-start').addEventListener('click', startTimer);
  $('#timer-pause').addEventListener('click', pauseTimer);
  $('#timer-reset').addEventListener('click', resetTimer);
  $$('.timer-preset').forEach(btn => {
    btn.addEventListener('click', () => setTimerPreset(parseInt(btn.dataset.minutes)));
  });
  updateTimerDisplay();

  // Profile
  $('#profile-form').addEventListener('submit', handleProfileSave);
  $('#avatar-input').addEventListener('change', (e) => { if (e.target.files[0]) handleAvatarUpload(e.target.files[0]); });
  $('#profile-bio').addEventListener('input', (e) => { $('#bio-char-count').textContent = `${e.target.value.length} / 300`; });

  // Contact
  $('#contact-form').addEventListener('submit', handleContactSubmit);
  $('#contact-rating').addEventListener('input', (e) => { $('#rating-value').textContent = e.target.value; });

  // Shortcuts
  $('#shortcuts-btn').addEventListener('click', openShortcutsDialog);
  $('#shortcuts-close').addEventListener('click', closeShortcutsDialog);
  $('#shortcuts-dialog').addEventListener('click', (e) => { if (e.target === $('#shortcuts-dialog')) closeShortcutsDialog(); });
  document.addEventListener('keydown', handleKeyboardShortcuts);

  // Clear all button with native confirm dialog
  const clearAllBtn = $('#clear-all-btn');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      const confirmed = confirm('Are you sure you want to delete ALL tasks? This cannot be undone.');
      if (confirmed) {
        const count = state.todos.length;
        state.todos = [];
        state.nextId = 1;
        renderTodos();
        showToast(`${count} tasks deleted`, 'success');
        console.log(`[TaskFlow] Cleared ${count} tasks`);
      }
    });
  }

  // Pre-register demo user
  users['demo@taskflow.com'] = { name: 'Demo User', email: 'demo@taskflow.com', password: 'demo123' };

  // Console log for monitoring
  console.log('[TaskFlow] App initialized');
});

// ===== SIMULATED API =====
// Exposes API-like methods for Playwright API testing
window.__taskflowAPI = {
  getTodos: () => ({ status: 200, data: state.todos }),
  addTodo: (text, priority = 'medium') => {
    if (!text || !text.trim()) return { status: 400, error: 'Text is required' };
    const todo = { id: state.nextId++, text: text.trim(), priority, completed: false, createdAt: new Date().toISOString() };
    state.todos.unshift(todo);
    renderTodos();
    return { status: 201, data: todo };
  },
  deleteTodo: (id) => {
    const idx = state.todos.findIndex(t => t.id === id);
    if (idx === -1) return { status: 404, error: 'Todo not found' };
    state.todos.splice(idx, 1);
    renderTodos();
    return { status: 200, data: { deleted: id } };
  },
  getStats: () => {
    const total = state.todos.length;
    const completed = state.todos.filter(t => t.completed).length;
    return { status: 200, data: { total, active: total - completed, completed } };
  },
};

