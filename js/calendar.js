// Calendar page JavaScript

let calendarData = {
    currentDate: new Date(),
    selectedDate: null,
    tasks: []
};

const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Initialize calendar
function initCalendar() {
    loadTasks();
    renderCalendar();
    updateCurrentMonthDisplay();
}

// Load tasks from localStorage
function loadTasks() {
    calendarData.tasks = getFromStorage('tasks', []);
}

// Navigate to previous month
function previousMonth() {
    calendarData.currentDate.setMonth(calendarData.currentDate.getMonth() - 1);
    renderCalendar();
    updateCurrentMonthDisplay();
}

// Navigate to next month
function nextMonth() {
    calendarData.currentDate.setMonth(calendarData.currentDate.getMonth() + 1);
    renderCalendar();
    updateCurrentMonthDisplay();
}

// Go to today
function goToToday() {
    calendarData.currentDate = new Date();
    calendarData.selectedDate = new Date();
    renderCalendar();
    updateCurrentMonthDisplay();
    showDayTasks(calendarData.selectedDate);
}

// Update current month display
function updateCurrentMonthDisplay() {
    const currentMonthElement = document.getElementById('currentMonth');
    if (currentMonthElement) {
        const monthYear = `${monthNames[calendarData.currentDate.getMonth()]} ${calendarData.currentDate.getFullYear()}`;
        currentMonthElement.textContent = monthYear;
    }
}

// Render calendar
function renderCalendar() {
    const calendarDays = document.getElementById('calendarDays');
    if (!calendarDays) return;
    
    const year = calendarData.currentDate.getFullYear();
    const month = calendarData.currentDate.getMonth();
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    // Get previous month's last days
    const prevMonth = new Date(year, month, 0);
    const daysInPrevMonth = prevMonth.getDate();
    
    let calendarHTML = '';
    
    // Previous month's trailing days
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const date = new Date(year, month - 1, day);
        calendarHTML += createDayElement(date, true);
    }
    
    // Current month's days
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        calendarHTML += createDayElement(date, false);
    }
    
    // Next month's leading days
    const totalCells = calendarHTML.split('calendar-day').length - 1;
    const remainingCells = 42 - totalCells; // 6 rows × 7 days = 42 cells
    
    for (let day = 1; day <= remainingCells; day++) {
        const date = new Date(year, month + 1, day);
        calendarHTML += createDayElement(date, true);
    }
    
    calendarDays.innerHTML = calendarHTML;
}

// Create day element
function createDayElement(date, isOtherMonth) {
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    const isSelected = calendarData.selectedDate && 
                      date.toDateString() === calendarData.selectedDate.toDateString();
    
    // Get tasks for this day
    const dayTasks = getTasksForDate(date);
    const hasTasks = dayTasks.length > 0;
    
    let classes = 'calendar-day';
    if (isOtherMonth) classes += ' other-month';
    if (isToday) classes += ' today';
    if (isSelected) classes += ' selected';
    if (hasTasks) classes += ' has-tasks';
    
    // Create task dots
    const taskDots = dayTasks.slice(0, 3).map(task => 
        `<div class="task-dot ${task.category}"></div>`
    ).join('');
    
    const moreTasksCount = dayTasks.length > 3 ? dayTasks.length - 3 : 0;
    const moreTasksIndicator = moreTasksCount > 0 ? 
        `<div class="task-dot more">+${moreTasksCount}</div>` : '';
    
    return `
        <div class="${classes}" onclick="selectDate('${date.toISOString()}')">
            <div class="day-number">${date.getDate()}</div>
            <div class="day-tasks-preview">
                ${taskDots}
                ${moreTasksIndicator}
            </div>
        </div>
    `;
}

// Get tasks for specific date
function getTasksForDate(date) {
    const dateString = date.toDateString();
    return calendarData.tasks.filter(task => {
        if (task.dueDate) {
            return new Date(task.dueDate).toDateString() === dateString;
        }
        // Also include tasks created on this day if no due date
        return new Date(task.createdAt).toDateString() === dateString;
    });
}

// Select a date
function selectDate(dateString) {
    calendarData.selectedDate = new Date(dateString);
    renderCalendar();
    showDayTasks(calendarData.selectedDate);
}

// Show tasks for selected day
function showDayTasks(date) {
    const selectedDateElement = document.getElementById('selectedDate');
    const dayTasksElement = document.getElementById('dayTasks');
    
    if (!selectedDateElement || !dayTasksElement) return;
    
    // Update selected date display
    const dateString = formatDate(date);
    const isToday = date.toDateString() === new Date().toDateString();
    const displayDate = isToday ? `Today (${dateString})` : dateString;
    selectedDateElement.textContent = displayDate;
    
    // Get tasks for this day
    const dayTasks = getTasksForDate(date);
    
    if (dayTasks.length === 0) {
        dayTasksElement.innerHTML = '<p class="no-tasks">No tasks for this day</p>';
        return;
    }
    
    // Render tasks
    const tasksHTML = dayTasks.map(task => `
        <div class="day-task-item">
            <div class="day-task-checkbox ${task.completed ? 'completed' : ''}" 
                 onclick="toggleTaskFromCalendar('${task.id}')"></div>
            <div class="day-task-content">
                <div class="day-task-title ${task.completed ? 'completed' : ''}">${task.title}</div>
                <div class="day-task-category ${task.category}">${task.category}</div>
            </div>
        </div>
    `).join('');
    
    dayTasksElement.innerHTML = tasksHTML;
}

// Toggle task completion from calendar
function toggleTaskFromCalendar(taskId) {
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
        calendarData.tasks = tasks;
        
        // Update UI
        renderCalendar();
        if (calendarData.selectedDate) {
            showDayTasks(calendarData.selectedDate);
        }
        
        const action = tasks[taskIndex].completed ? 'completed' : 'uncompleted';
        showToast(`Task ${action}!`, 'success');
    }
}

// Add keyboard navigation
document.addEventListener('keydown', function(event) {
    if (!calendarData.selectedDate) return;
    
    const currentSelected = new Date(calendarData.selectedDate);
    let newDate = null;
    
    switch(event.key) {
        case 'ArrowLeft':
            event.preventDefault();
            newDate = new Date(currentSelected);
            newDate.setDate(currentSelected.getDate() - 1);
            break;
        case 'ArrowRight':
            event.preventDefault();
            newDate = new Date(currentSelected);
            newDate.setDate(currentSelected.getDate() + 1);
            break;
        case 'ArrowUp':
            event.preventDefault();
            newDate = new Date(currentSelected);
            newDate.setDate(currentSelected.getDate() - 7);
            break;
        case 'ArrowDown':
            event.preventDefault();
            newDate = new Date(currentSelected);
            newDate.setDate(currentSelected.getDate() + 7);
            break;
        case 'Home':
            event.preventDefault();
            goToToday();
            return;
    }
    
    if (newDate) {
        // Update current month if we've moved to a different month
        if (newDate.getMonth() !== calendarData.currentDate.getMonth() ||
            newDate.getFullYear() !== calendarData.currentDate.getFullYear()) {
            calendarData.currentDate = new Date(newDate);
            updateCurrentMonthDisplay();
        }
        
        selectDate(newDate.toISOString());
    }
});

// Calendar view switching (future feature)
function switchToWeekView() {
    // Implementation for week view
    showToast('Week view coming soon!', 'info');
}

function switchToMonthView() {
    // Already in month view
    showToast('Already in month view', 'info');
}

// Export calendar (future feature)
function exportCalendar() {
    const calendarData = {
        month: calendarData.currentDate.getMonth() + 1,
        year: calendarData.currentDate.getFullYear(),
        tasks: calendarData.tasks
    };
    
    const dataStr = JSON.stringify(calendarData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `calendar-${calendarData.year}-${calendarData.month}.json`;
    link.click();
    
    showToast('Calendar exported!', 'success');
}

// Print calendar
function printCalendar() {
    window.print();
}

// Initialize calendar when page loads
document.addEventListener('DOMContentLoaded', function() {
    initCalendar();
    
    // Auto-select today
    const today = new Date();
    selectDate(today.toISOString());
});