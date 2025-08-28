// Profile page JavaScript

let profileData = {
    user: {},
    preferences: {},
    stats: {}
};

// Initialize profile page
function initProfile() {
    loadProfileData();
    loadUserPreferences();
    loadUserStats();
    populateProfileForm();
    setupEventListeners();
}

// Load profile data from localStorage
function loadProfileData() {
    profileData.user = getFromStorage('currentUser', {
        name: 'Demo User',
        email: 'demo@productivityhub.com',
        timezone: 'utc'
    });
}

// Load user preferences
function loadUserPreferences() {
    profileData.preferences = getFromStorage('userPreferences', {
        emailNotifications: true,
        darkMode: false,
        weeklyReports: true,
        timezone: 'utc'
    });
}

// Load user statistics
function loadUserStats() {
    const tasks = getFromStorage('tasks', []);
    const notes = getFromStorage('notes', []);
    
    // Calculate statistics
    const totalTasksCompleted = tasks.filter(task => task.completed).length;
    const daysActive = calculateDaysActive();
    const notesCreated = notes.length;
    const currentStreak = calculateCurrentStreak();
    
    profileData.stats = {
        totalTasksCompleted,
        daysActive,
        notesCreated,
        currentStreak
    };
}

// Calculate days active (mock calculation)
function calculateDaysActive() {
    const userData = getFromStorage('currentUser', {});
    if (userData.signupTime || userData.loginTime) {
        const startDate = new Date(userData.signupTime || userData.loginTime);
        const daysDiff = Math.floor((new Date() - startDate) / (1000 * 60 * 60 * 24));
        return Math.max(1, daysDiff);
    }
    return 42; // Mock value
}

// Calculate current streak (mock calculation)
function calculateCurrentStreak() {
    // In a real app, this would calculate based on daily activity
    return 7; // Mock 7-day streak
}

// Populate profile form with current data
function populateProfileForm() {
    // Basic profile information
    document.getElementById('fullName').value = profileData.user.name || '';
    document.getElementById('email').value = profileData.user.email || '';
    document.getElementById('timezone').value = profileData.preferences.timezone || 'utc';
    
    // Preferences
    document.getElementById('emailNotifications').checked = profileData.preferences.emailNotifications;
    document.getElementById('darkMode').checked = profileData.preferences.darkMode;
    document.getElementById('weeklyReports').checked = profileData.preferences.weeklyReports;
    
    // Statistics
    updateStatsDisplay();
}

// Update statistics display
function updateStatsDisplay() {
    const statElements = {
        'Total Tasks Completed': profileData.stats.totalTasksCompleted,
        'Days Active': profileData.stats.daysActive,
        'Notes Created': profileData.stats.notesCreated,
        'Current Streak': `${profileData.stats.currentStreak} days`
    };
    
    document.querySelectorAll('.stat-item').forEach(item => {
        const title = item.querySelector('h4').textContent;
        const valueElement = item.querySelector('.stat-value');
        if (statElements[title] !== undefined) {
            valueElement.textContent = statElements[title];
        }
    });
}

// Save profile changes
function saveProfile() {
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const timezone = document.getElementById('timezone').value;
    
    // Validation
    if (!validateRequired(fullName)) {
        showToast('Full name is required', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    // Update profile data
    profileData.user.name = fullName;
    profileData.user.email = email;
    profileData.preferences.timezone = timezone;
    
    // Save to localStorage
    saveToStorage('currentUser', profileData.user);
    saveToStorage('userPreferences', profileData.preferences);
    
    // Show loading state
    const saveBtn = event.target;
    const originalText = saveBtn.textContent;
    saveBtn.textContent = 'Saving...';
    saveBtn.disabled = true;
    
    setTimeout(() => {
        saveBtn.textContent = originalText;
        saveBtn.disabled = false;
        showToast('Profile updated successfully!', 'success');
    }, 1000);
}

// Save preferences
function savePreferences() {
    profileData.preferences.emailNotifications = document.getElementById('emailNotifications').checked;
    profileData.preferences.darkMode = document.getElementById('darkMode').checked;
    profileData.preferences.weeklyReports = document.getElementById('weeklyReports').checked;
    
    // Save to localStorage
    saveToStorage('userPreferences', profileData.preferences);
    
    // Apply dark mode if enabled
    if (profileData.preferences.darkMode) {
        applyDarkMode();
    } else {
        removeDarkMode();
    }
    
    // Show loading state
    const saveBtn = event.target;
    const originalText = saveBtn.textContent;
    saveBtn.textContent = 'Saving...';
    saveBtn.disabled = true;
    
    setTimeout(() => {
        saveBtn.textContent = originalText;
        saveBtn.disabled = false;
        showToast('Preferences saved successfully!', 'success');
    }, 1000);
}

// Apply dark mode (future feature)
function applyDarkMode() {
    document.body.classList.add('dark-mode');
    showToast('Dark mode enabled! (Full implementation coming soon)', 'info');
}

// Remove dark mode
function removeDarkMode() {
    document.body.classList.remove('dark-mode');
}

// Export user data
function exportData() {
    const userData = {
        profile: profileData.user,
        preferences: profileData.preferences,
        tasks: getFromStorage('tasks', []),
        notes: getFromStorage('notes', []),
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(userData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `productivityhub-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(link.href);
    showToast('Data exported successfully!', 'success');
}

// Reset password (mock)
function resetPassword() {
    if (!confirm('Are you sure you want to reset your password? You will receive an email with instructions.')) {
        return;
    }
    
    // Mock password reset process
    showToast('Password reset email sent! (This is a mock notification)', 'success');
}

// Delete account (mock)
function deleteAccount() {
    const confirmDelete = prompt('This action cannot be undone. Type "DELETE" to confirm:');
    
    if (confirmDelete !== 'DELETE') {
        showToast('Account deletion cancelled', 'info');
        return;
    }
    
    if (!confirm('Are you absolutely sure? This will permanently delete your account and all data.')) {
        return;
    }
    
    // Mock account deletion
    showToast('Account deletion requested. (This is a mock process)', 'warning');
    
    // In a real app, this would redirect to a confirmation page
    setTimeout(() => {
        alert('In a real application, your account would be deleted and you would be redirected to the homepage.');
    }, 2000);
}

// Setup event listeners
function setupEventListeners() {
    // Form submissions
    const profileForm = document.querySelector('.profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProfile();
        });
    }
    
    const preferencesForm = document.querySelector('.preferences-form');
    if (preferencesForm) {
        preferencesForm.addEventListener('submit', function(e) {
            e.preventDefault();
            savePreferences();
        });
    }
    
    // Account action buttons
    document.querySelector('.account-actions').addEventListener('click', function(e) {
        if (e.target.textContent === 'Export Data') {
            exportData();
        } else if (e.target.textContent === 'Reset Password') {
            resetPassword();
        } else if (e.target.textContent === 'Delete Account') {
            deleteAccount();
        }
    });
    
    // Real-time validation
    document.getElementById('email').addEventListener('blur', function() {
        const email = this.value.trim();
        if (email && !validateEmail(email)) {
            this.classList.add('error');
            showValidationError(this, 'Please enter a valid email address');
        } else {
            this.classList.remove('error');
            clearValidationError(this);
        }
    });
    
    document.getElementById('fullName').addEventListener('blur', function() {
        const name = this.value.trim();
        if (!name) {
            this.classList.add('error');
            showValidationError(this, 'Full name is required');
        } else {
            this.classList.remove('error');
            clearValidationError(this);
        }
    });
}

// Show validation error
function showValidationError(input, message) {
    clearValidationError(input);
    
    const errorElement = document.createElement('div');
    errorElement.className = 'error-text';
    errorElement.textContent = message;
    
    input.parentNode.appendChild(errorElement);
}

// Clear validation error
function clearValidationError(input) {
    const existingError = input.parentNode.querySelector('.error-text');
    if (existingError) {
        existingError.remove();
    }
}

// Avatar upload (future feature)
function uploadAvatar() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            showToast('Avatar upload feature coming soon!', 'info');
        }
    };
    input.click();
}

// Change password modal
function showChangePasswordModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
            <h2>Change Password</h2>
            <form class="modal-form" onsubmit="changePassword(event)">
                <div class="form-group">
                    <label>Current Password</label>
                    <input type="password" id="currentPassword" class="form-input" required>
                </div>
                <div class="form-group">
                    <label>New Password</label>
                    <input type="password" id="newPassword" class="form-input" required minlength="6">
                </div>
                <div class="form-group">
                    <label>Confirm New Password</label>
                    <input type="password" id="confirmNewPassword" class="form-input" required>
                </div>
                <div class="modal-actions">
                    <button type="submit" class="btn btn-primary">Change Password</button>
                    <button type="button" class="btn btn-outline" onclick="this.closest('.modal').remove()">Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Change password
function changePassword(event) {
    event.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;
    
    if (newPassword !== confirmPassword) {
        showToast('New passwords do not match', 'error');
        return;
    }
    
    if (newPassword.length < 6) {
        showToast('Password must be at least 6 characters long', 'error');
        return;
    }
    
    // Mock password change
    const submitBtn = event.target.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Changing...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        event.target.closest('.modal').remove();
        showToast('Password changed successfully!', 'success');
    }, 1500);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initProfile();
    
    // Update stats every 30 seconds
    setInterval(() => {
        loadUserStats();
        updateStatsDisplay();
    }, 30000);
});