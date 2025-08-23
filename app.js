// Theme Manager Class
class ThemeManager {
    constructor() {
        this.darkModeToggle = document.getElementById('darkModeToggle');
        this.toggleIcon = this.darkModeToggle.querySelector('.theme-toggle-icon');
        this.toggleText = this.darkModeToggle.querySelector('.theme-toggle-text');
        this.init();
    }

    init() {
        // Set initial theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.setTheme(savedTheme);

        // Add event listener
        this.darkModeToggle.addEventListener('click', () => this.toggleTheme());
    }

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.toggleIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        this.toggleText.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
        localStorage.setItem('theme', theme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }
}

// Task Manager Class
class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.taskForm = document.getElementById('taskForm');
        this.taskInput = document.getElementById('taskInput');
        this.tasksList = document.getElementById('tasks');
        this.currentFilter = 'all';
        
        this.init();
    }

    init() {
        // Event Listeners
        this.taskForm.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Filter buttons event listeners
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(button => {
            button.addEventListener('click', () => this.handleFilter(button));
        });
        
        // Initial render
        this.renderTasks();
    }

    handleSubmit(e) {
      e.preventDefault();
      const taskText = this.taskInput.value.trim();

      // Input validation: prevent empty tasks
      if (!taskText) {
        this.taskInput.value = '';
        this.taskInput.focus();
        return;
      }

      this.addTask(taskText);
      this.taskInput.value = '';
      this.taskInput.focus();
    }

    addTask(text) {
      const trimmedText = text.trim();
      if (!trimmedText) return; // Extra safety

      const task = {
        id: Date.now(),
        text: trimmedText,
        completed: false,
        createdAt: new Date()
      };

      this.tasks.unshift(task);
      this.saveTasks();
      this.renderTasks();
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.renderTasks();
    }

    toggleComplete(id) {
        this.tasks = this.tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        this.saveTasks();
        this.renderTasks();
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.setAttribute('data-id', task.id);

        // Checkbox for completion
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);
        
        // Task text
        const taskText = document.createElement('span');
        taskText.className = `task-text ${task.completed ? 'task-completed' : ''}`;
        taskText.textContent = task.text;

        // Action buttons container
        const actions = document.createElement('div');
        actions.className = 'task-actions';

        // Complete button
        const completeBtn = document.createElement('button');
        completeBtn.className = 'btn-complete';
        completeBtn.innerHTML = '✓';
        completeBtn.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);
        
        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.innerHTML = '×';
        deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);

        // Event listeners
        completeBtn.addEventListener('click', () => this.toggleComplete(task.id));
        deleteBtn.addEventListener('click', () => this.deleteTask(task.id));
        checkbox.addEventListener('change', () => this.toggleComplete(task.id));

        // Append elements
        actions.appendChild(completeBtn);
        actions.appendChild(deleteBtn);
        li.appendChild(checkbox);
        li.appendChild(taskText);
        li.appendChild(actions);

        return li;
    }

    handleFilter(button) {
        // Update current filter
        this.currentFilter = button.dataset.filter;
        
        // Update active state of filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('active');
        button.setAttribute('aria-pressed', 'true');
        
        // Re-render tasks with current filter
        this.renderTasks();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            default:
                return this.tasks;
        }
    }

    renderTasks() {
        this.tasksList.innerHTML = '';
        const filteredTasks = this.getFilteredTasks();
        
        if (this.tasks.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = 'No tasks yet. Add a task to get started!';
            emptyMessage.style.textAlign = 'center';
            emptyMessage.style.padding = '1rem';
            this.tasksList.appendChild(emptyMessage);
            return;
        }

        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = `No ${this.currentFilter} tasks found.`;
            emptyMessage.style.textAlign = 'center';
            emptyMessage.style.padding = '1rem';
            this.tasksList.appendChild(emptyMessage);
            return;
        }

        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.tasksList.appendChild(taskElement);
        });
    }
}

// Initialize the Task Manager and Theme Manager when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
    new ThemeManager();
});
