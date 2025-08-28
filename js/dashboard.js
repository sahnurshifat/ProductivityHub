// Dashboard page JavaScript

let dashboardData = {
    tasks: [],
    notes: [],
    stats: {
        completedToday: 0,
        totalTasks: 0,
        goalProgress: 0,
        streak: 0
    }
};

// Initialize dashboard
function initDashboard() {
    loadDashboardData();
    updateStats();
    loadTodaysTasks();
    loadRecentNotes();
    updateProgressChart();
}

// Load data from localStorage
function loadDashboardData() {
    dashboardData.tasks = getFromStorage('tasks', []);
    dashboardData.notes = getFromStorage('notes', []);
}

// Update statistics
function updateStats() {
    const tasks = dashboardData.tasks;
    const today = new Date().toDateString();
    
    // Calculate stats
    const completedToday = tasks.filter(task => 
        task.completed && 
        task.completedAt && 
        new Date(task.completedAt).toDateString() === today
    ).length;
    
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const goalProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Mock streak calculation (in real app, this would be based on daily completion history)
    const streak = 7;
    
    // Update DOM elements
    updateStatCard('completedTasks', completedToday);
    updateStatCard('totalTasks', totalTasks);
    updateStatCard('goalProgress', goalProgress + '%');
    updateStatCard('streak', streak);
    
    // Store updated stats
    dashboardData.stats = {
        completedToday,
        totalTasks,
        goalProgress,
        streak
    };
}

// Update individual stat card
function updateStatCard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
        
        // Add animation
        element.style.transform = 'scale(1.1)';
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 200);
    }
}

// Load today's tasks
function loadTodaysTasks() {
    const container = document.getElementById('todaysTasks');
    if (!container) return;
    
    const today = new Date();
    const todayTasks = dashboardData.tasks.filter(task => {
        if (task.dueDate) {
            const dueDate = new Date(task.dueDate);
            return dueDate.toDateString() === today.toDateString();
        }
        return false;
    });
    
    if (todayTasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📅</div>
                <h4>No tasks due today</h4>
                <p>Great! You're all caught up for today.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = todayTasks.map(task => `
        <div class="task-item" data-task-id="${task.id}">
            <div class="task-checkbox ${task.completed ? 'completed' : ''}" 
                 onclick="toggleTask('${task.id}')"></div>
            <div class="task-content">
                <div class="task-text ${task.completed ? 'completed' : ''}">${task.title}</div>
                <div class="task-category ${task.category}">${task.category}</div>
            </div>
        </div>
    `).join('');
}

// Toggle task completion
function toggleTask(taskId) {
    const tasks = getFromStorage('tasks', []);
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        if (tasks[taskIndex].completed) {
            tasks[taskIndex].completedAt = new Date().toISOString();
        } else {
            delete tasks[taskIndex].completedAt;
        }
        
        saveToStorage('tasks', tasks);
        dashboardData.tasks = tasks;
        
        // Update UI
        updateStats();
        loadTodaysTasks();
        updateProgressChart();
        
        // Show feedback
        const action = tasks[taskIndex].completed ? 'completed' : 'uncompleted';
        showToast(`Task ${action}!`, 'success');
    }
}

// Update progress chart
function updateProgressChart() {
    const bars = document.querySelectorAll('.chart-bars .bar');
    const tasks = dashboardData.tasks;
    
    // Calculate daily completion rates for the past week
    const weekData = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toDateString();
        
        const dayTasks = tasks.filter(task => {
            if (task.dueDate) {
                return new Date(task.dueDate).toDateString() === dateString;
            }
            return false;
        });
        
        const completedTasks = dayTasks.filter(task => task.completed).length;
        const completionRate = dayTasks.length > 0 ? (completedTasks / dayTasks.length) : 0;
        
        weekData.push(Math.round(completionRate * 100));
    }
    
    // Update bar heights
    bars.forEach((bar, index) => {
        if (weekData[index] !== undefined) {
            const height = Math.max(weekData[index], 10); // Minimum 10% height
            bar.style.height = `${height}%`;
            
            // Add hover tooltip
            bar.title = `${weekData[index]}% completion rate`;
        }
    });
}

// Quick note functions
function saveQuickNote() {
    const quickNoteTextarea = document.getElementById('quickNote');
    if (!quickNoteTextarea) return;
    
    const content = quickNoteTextarea.value.trim();
    if (!content) {
        showToast('Please enter some content for the note', 'warning');
        return;
    }
    
    const notes = getFromStorage('notes', []);
    const newNote = {
        id: generateId(),
        title: content.split('\n')[0].substring(0, 50) + '...',
        content: content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    notes.unshift(newNote);
    saveToStorage('notes', notes);
    
    // Clear the textarea
    quickNoteTextarea.value = '';
    
    // Reload recent notes
    dashboardData.notes = notes;
    loadRecentNotes();
    
    showToast('Quick note saved!', 'success');
}

// Load recent notes
function loadRecentNotes() {
    const container = document.getElementById('recentNotes');
    if (!container) return;
    
    const recentNotes = dashboardData.notes.slice(0, 3);
    
    if (recentNotes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>No recent notes</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recentNotes.map(note => `
        <div class="note-item" onclick="openNote('${note.id}')">
            <div class="note-title">${note.title}</div>
            <div class="note-preview">${note.content.substring(0, 100)}...</div>
            <div class="note-date">${formatDate(new Date(note.updatedAt))}</div>
        </div>
    `).join('');
}

// Open note in notes page
function openNote(noteId) {
    sessionStorage.setItem('selectedNoteId', noteId);
    window.location.href = 'notes.html';
}

// Auto-refresh dashboard data
function startAutoRefresh() {
    setInterval(() => {
        loadDashboardData();
        updateStats();
    }, 30000); // Refresh every 30 seconds
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl/Cmd + N for new quick note
    if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
        event.preventDefault();
        const quickNote = document.getElementById('quickNote');
        if (quickNote) {
            quickNote.focus();
        }
    }
    
    // Ctrl/Cmd + Enter to save quick note
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        const quickNote = document.getElementById('quickNote');
        if (quickNote && document.activeElement === quickNote) {
            event.preventDefault();
            saveQuickNote();
        }
    }
});

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in (mock check)
    const currentUser = getFromStorage('currentUser');
    if (!currentUser) {
        showToast('Please log in to access the dashboard', 'warning');
        setTimeout(() => {
            goHome();
        }, 2000);
        return;
    }
    
    initDashboard();
    startAutoRefresh();
    
    // Update welcome message with user name
    const welcomeMessage = document.querySelector('.content-header h1');
    if (welcomeMessage && currentUser.name) {
        welcomeMessage.textContent = `Welcome back, ${currentUser.name}!`;
    }
});