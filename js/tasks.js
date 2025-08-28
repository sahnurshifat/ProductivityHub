// Tasks page JavaScript

let tasksData = {
    tasks: [],
    currentFilter: 'all',
    editingTaskId: null
};

// Initialize tasks page
function initTasks() {
    loadTasks();
    renderTasks();
    updateTaskCounts();
    setupEventListeners();
}

// Load tasks from localStorage
function loadTasks() {
    tasksData.tasks = getFromStorage('tasks', []);
}

// Save tasks to localStorage
function saveTasks() {
    saveToStorage('tasks', tasksData.tasks);
}

// Add new task
function addTask() {
    const titleInput = document.getElementById('newTaskInput');
    const categorySelect = document.getElementById('taskCategory');
    
    const title = titleInput.value.trim();
    const category = categorySelect.value;
    
    if (!title) {
        showToast('Please enter a task title', 'warning');
        titleInput.focus();
        return;
    }
    
    const newTask = {
        id: generateId(),
        title: title,
        category: category,
        completed: false,
        createdAt: new Date().toISOString(),
        dueDate: null
    };
    
    tasksData.tasks.unshift(newTask);
    saveTasks();
    
    // Clear input
    titleInput.value = '';
    categorySelect.selectedIndex = 0;
    
    // Update UI
    renderTasks();
    updateTaskCounts();
    
    showToast('Task added successfully!', 'success');
    titleInput.focus();
}

// Toggle task completion
function toggleTask(taskId) {
    const task = tasksData.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    task.completed = !task.completed;
    if (task.completed) {
        task.completedAt = new Date().toISOString();
    } else {
        delete task.completedAt;
    }
    
    saveTasks();
    renderTasks();
    updateTaskCounts();
    
    const action = task.completed ? 'completed' : 'marked as pending';
    showToast(`Task ${action}!`, 'success');
}

// Delete task
function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }
    
    tasksData.tasks = tasksData.tasks.filter(t => t.id !== taskId);
    saveTasks();
    renderTasks();
    updateTaskCounts();
    
    showToast('Task deleted!', 'success');
}

// Edit task
function editTask(taskId) {
    const task = tasksData.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    tasksData.editingTaskId = taskId;
    
    // Populate modal with task data
    document.getElementById('editTaskTitle').value = task.title;
    document.getElementById('editTaskCategory').value = task.category;
    
    showModal('taskModal');
}

// Save edited task
function saveTask() {
    if (!tasksData.editingTaskId) return;
    
    const title = document.getElementById('editTaskTitle').value.trim();
    const category = document.getElementById('editTaskCategory').value;
    
    if (!title) {
        showToast('Please enter a task title', 'warning');
        return;
    }
    
    const task = tasksData.tasks.find(t => t.id === tasksData.editingTaskId);
    if (task) {
        task.title = title;
        task.category = category;
        task.updatedAt = new Date().toISOString();
        
        saveTasks();
        renderTasks();
        updateTaskCounts();
        
        showToast('Task updated successfully!', 'success');
    }
    
    closeTaskModal();
}

// Close task modal
function closeTaskModal() {
    hideModal('taskModal');
    tasksData.editingTaskId = null;
    
    // Clear form
    document.getElementById('editTaskTitle').value = '';
    document.getElementById('editTaskCategory').selectedIndex = 0;
}

// Filter tasks
function filterTasks(filter) {
    tasksData.currentFilter = filter;
    
    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    
    renderTasks();
}

// Render tasks
function renderTasks() {
    const pendingContainer = document.getElementById('pendingTasks');
    const completedContainer = document.getElementById('completedTasks');
    
    if (!pendingContainer || !completedContainer) return;
    
    // Filter tasks based on current filter
    let filteredTasks = tasksData.tasks;
    
    if (tasksData.currentFilter !== 'all') {
        if (tasksData.currentFilter === 'pending') {
            filteredTasks = tasksData.tasks.filter(t => !t.completed);
        } else if (tasksData.currentFilter === 'completed') {
            filteredTasks = tasksData.tasks.filter(t => t.completed);
        } else {
            // Filter by category
            filteredTasks = tasksData.tasks.filter(t => t.category === tasksData.currentFilter);
        }
    }
    
    // Separate pending and completed tasks
    const pendingTasks = filteredTasks.filter(t => !t.completed);
    const completedTasks = filteredTasks.filter(t => t.completed);
    
    // Render pending tasks
    if (pendingTasks.length === 0) {
        pendingContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">✅</div>
                <h4>No pending tasks</h4>
                <p>All caught up! Add a new task to get started.</p>
            </div>
        `;
    } else {
        pendingContainer.innerHTML = pendingTasks.map(task => createTaskElement(task)).join('');
    }
    
    // Render completed tasks
    if (completedTasks.length === 0) {
        completedContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎉</div>
                <h4>No completed tasks</h4>
                <p>Complete some tasks to see them here.</p>
            </div>
        `;
    } else {
        completedContainer.innerHTML = completedTasks.map(task => createTaskElement(task)).join('');
    }
}

// Create task element HTML
function createTaskElement(task) {
    const createdDate = formatDate(new Date(task.createdAt));
    const dueDate = task.dueDate ? formatDate(new Date(task.dueDate)) : '';
    
    return `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
            <div class="task-checkbox ${task.completed ? 'completed' : ''}" 
                 onclick="toggleTask('${task.id}')"></div>
            <div class="task-content">
                <div class="task-title ${task.completed ? 'completed' : ''}">${task.title}</div>
                <div class="task-meta">
                    <span class="task-category ${task.category}">${task.category}</span>
                    <span class="task-date">Created: ${createdDate}</span>
                    ${dueDate ? `<span class="task-date">Due: ${dueDate}</span>` : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="task-action-btn" onclick="editTask('${task.id}')" title="Edit task">
                    ✏️
                </button>
                <button class="task-action-btn delete" onclick="deleteTask('${task.id}')" title="Delete task">
                    🗑️
                </button>
            </div>
        </div>
    `;
}

// Update task counts
function updateTaskCounts() {
    const pendingCount = tasksData.tasks.filter(t => !t.completed).length;
    const completedCount = tasksData.tasks.filter(t => t.completed).length;
    
    document.getElementById('pendingCount').textContent = pendingCount;
    document.getElementById('completedCount').textContent = completedCount;
}

// Setup event listeners
function setupEventListeners() {
    // Add task on Enter key
    const taskInput = document.getElementById('newTaskInput');
    if (taskInput) {
        taskInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addTask();
            }
        });
    }
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            filterTasks(this.dataset.filter);
        });
    });
    
    // Modal form submission
    const taskModal = document.getElementById('taskModal');
    if (taskModal) {
        taskModal.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
                e.preventDefault();
                saveTask();
            }
        });
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl/Cmd + N for new task
    if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
        event.preventDefault();
        const taskInput = document.getElementById('newTaskInput');
        if (taskInput) {
            taskInput.focus();
        }
    }
    
    // Escape to close modal
    if (event.key === 'Escape') {
        closeTaskModal();
    }
});

// Search functionality
function searchTasks(query) {
    if (!query.trim()) {
        renderTasks();
        return;
    }
    
    const searchResults = tasksData.tasks.filter(task =>
        task.title.toLowerCase().includes(query.toLowerCase()) ||
        task.category.toLowerCase().includes(query.toLowerCase())
    );
    
    // Temporarily store original tasks
    const originalTasks = tasksData.tasks;
    tasksData.tasks = searchResults;
    
    renderTasks();
    
    // Restore original tasks
    tasksData.tasks = originalTasks;
}

// Bulk operations
function selectAllTasks() {
    // Implementation for selecting all tasks
    const checkboxes = document.querySelectorAll('.task-checkbox:not(.completed)');
    checkboxes.forEach(checkbox => {
        checkbox.classList.add('selected');
    });
}

function deleteSelectedTasks() {
    const selectedTasks = document.querySelectorAll('.task-checkbox.selected');
    if (selectedTasks.length === 0) {
        showToast('No tasks selected', 'warning');
        return;
    }
    
    if (!confirm(`Delete ${selectedTasks.length} selected tasks?`)) {
        return;
    }
    
    selectedTasks.forEach(checkbox => {
        const taskItem = checkbox.closest('.task-item');
        const taskId = taskItem.dataset.taskId;
        tasksData.tasks = tasksData.tasks.filter(t => t.id !== taskId);
    });
    
    saveTasks();
    renderTasks();
    updateTaskCounts();
    
    showToast(`${selectedTasks.length} tasks deleted!`, 'success');
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initTasks();
});