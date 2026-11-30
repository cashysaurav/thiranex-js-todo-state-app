// State Management with LocalStorage Persistence
const STORAGE_KEY = 'thiranex_tasks_saurav';
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');
const taskCounter = document.getElementById('task-counter');
const clearCompletedBtn = document.getElementById('clear-completed');

// Save State to LocalStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Render Tasks based on Active Filter (Read)
function renderTasks() {
  todoList.innerHTML = '';

  const filteredTasks = tasks.filter(task => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  if (filteredTasks.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'empty-msg';
    emptyLi.textContent = 'No tasks found in this view.';
    todoList.appendChild(emptyLi);
  } else {
    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `todo-item ${task.completed ? 'completed' : ''}`;
      li.dataset.id = task.id;

      li.innerHTML = `
        <div class="todo-left">
          <input type="checkbox" class="todo-checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task completed">
          <span class="todo-text"></span>
        </div>
        <div class="todo-actions">
          <button type="button" class="edit-btn">Edit</button>
          <button type="button" class="delete-btn">Delete</button>
        </div>
      `;

      // Safe text insertion to prevent XSS
      li.querySelector('.todo-text').textContent = task.text;
      todoList.appendChild(li);
    });
  }

  const activeCount = tasks.filter(t => !t.completed).length;
  taskCounter.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
}

// Create Task
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  const newTask = {
    id: Date.now().toString(),
    text: text,
    completed: false
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  todoInput.value = '';
});

// Delegated Event Listener for Update (Toggle & Edit) and Delete
todoList.addEventListener('click', (e) => {
  const itemEl = e.target.closest('.todo-item');
  if (!itemEl) return;
  const taskId = itemEl.dataset.id;

  // Toggle Complete Status
  if (e.target.classList.contains('todo-checkbox')) {
    tasks = tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
  }

  // Update Task Text
  if (e.target.classList.contains('edit-btn')) {
    const targetTask = tasks.find(t => t.id === taskId);
    if (!targetTask) return;
    const updatedText = prompt('Update your task:', targetTask.text);
    if (updatedText !== null && updatedText.trim() !== '') {
      tasks = tasks.map(task =>
        task.id === taskId ? { ...task, text: updatedText.trim() } : task
      );
      saveTasks();
      renderTasks();
    }
  }

  // Delete Task
  if (e.target.classList.contains('delete-btn')) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
  }
});

// Filter Switching (All, Active, Completed)
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Clear Completed Tasks
clearCompletedBtn.addEventListener('click', () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

// Initial Render on Page Load
renderTasks();
