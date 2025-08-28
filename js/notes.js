// Notes page JavaScript

let notesData = {
    notes: [],
    currentNoteId: null,
    autoSaveTimer: null
};

// Initialize notes page
function initNotes() {
    loadNotes();
    renderNotesList();
    setupAutoSave();
    
    // Check if there's a selected note from session storage
    const selectedNoteId = sessionStorage.getItem('selectedNoteId');
    if (selectedNoteId) {
        selectNote(selectedNoteId);
        sessionStorage.removeItem('selectedNoteId');
    } else if (notesData.notes.length > 0) {
        selectNote(notesData.notes[0].id);
    } else {
        showEmptyEditor();
    }
}

// Load notes from localStorage
function loadNotes() {
    notesData.notes = getFromStorage('notes', []);
}

// Save notes to localStorage
function saveNotes() {
    saveToStorage('notes', notesData.notes);
}

// Create new note
function createNewNote() {
    const newNote = {
        id: generateId(),
        title: 'Untitled Note',
        content: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    notesData.notes.unshift(newNote);
    saveNotes();
    renderNotesList();
    selectNote(newNote.id);
    
    // Focus on title input
    const titleInput = document.getElementById('noteTitle');
    if (titleInput) {
        titleInput.select();
    }
    
    showToast('New note created!', 'success');
}

// Select note
function selectNote(noteId) {
    const note = notesData.notes.find(n => n.id === noteId);
    if (!note) return;
    
    notesData.currentNoteId = noteId;
    
    // Update note list selection
    document.querySelectorAll('.note-list-item').forEach(item => {
        item.classList.remove('active');
    });
    const selectedItem = document.querySelector(`[data-note-id="${noteId}"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }
    
    // Load note into editor
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteContent').value = note.content;
    
    // Show delete button
    document.getElementById('deleteBtn').style.display = 'block';
    
    // Update word count
    updateWordCount();
    
    // Update save status
    updateSaveStatus('All changes saved');
}

// Save current note
function saveCurrentNote() {
    if (!notesData.currentNoteId) return;
    
    const note = notesData.notes.find(n => n.id === notesData.currentNoteId);
    if (!note) return;
    
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value;
    
    // Update note
    note.title = title || 'Untitled Note';
    note.content = content;
    note.updatedAt = new Date().toISOString();
    
    saveNotes();
    renderNotesList();
    
    // Maintain selection
    const selectedItem = document.querySelector(`[data-note-id="${notesData.currentNoteId}"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }
    
    updateSaveStatus('Saved');
    showToast('Note saved!', 'success');
}

// Delete current note
function deleteCurrentNote() {
    if (!notesData.currentNoteId) return;
    
    const note = notesData.notes.find(n => n.id === notesData.currentNoteId);
    if (!note) return;
    
    if (!confirm(`Are you sure you want to delete "${note.title}"?`)) {
        return;
    }
    
    // Remove note
    notesData.notes = notesData.notes.filter(n => n.id !== notesData.currentNoteId);
    saveNotes();
    renderNotesList();
    
    // Select another note or show empty editor
    if (notesData.notes.length > 0) {
        selectNote(notesData.notes[0].id);
    } else {
        showEmptyEditor();
    }
    
    showToast('Note deleted!', 'success');
}

// Render notes list
function renderNotesList() {
    const notesList = document.getElementById('notesList');
    if (!notesList) return;
    
    if (notesData.notes.length === 0) {
        notesList.innerHTML = `
            <div class="empty-notes">
                <div class="empty-notes-icon">📝</div>
                <p>No notes yet. Create your first note!</p>
            </div>
        `;
        return;
    }
    
    notesList.innerHTML = notesData.notes.map(note => {
        const preview = note.content.length > 100 ? 
            note.content.substring(0, 100) + '...' : 
            note.content;
            
        return `
            <div class="note-list-item" data-note-id="${note.id}" onclick="selectNote('${note.id}')">
                <div class="note-list-title">${note.title}</div>
                <div class="note-list-preview">${preview || 'No content'}</div>
                <div class="note-list-date">${formatDate(new Date(note.updatedAt))}</div>
            </div>
        `;
    }).join('');
}

// Show empty editor
function showEmptyEditor() {
    notesData.currentNoteId = null;
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
    document.getElementById('deleteBtn').style.display = 'none';
    updateWordCount();
    updateSaveStatus('');
}

// Setup auto-save
function setupAutoSave() {
    const titleInput = document.getElementById('noteTitle');
    const contentTextarea = document.getElementById('noteContent');
    
    if (titleInput) {
        titleInput.addEventListener('input', handleNoteChange);
    }
    
    if (contentTextarea) {
        contentTextarea.addEventListener('input', handleNoteChange);
    }
}

// Handle note changes
function handleNoteChange() {
    if (!notesData.currentNoteId) return;
    
    updateWordCount();
    updateSaveStatus('Saving...', 'saving');
    
    // Clear existing timer
    if (notesData.autoSaveTimer) {
        clearTimeout(notesData.autoSaveTimer);
    }
    
    // Set new timer for auto-save
    notesData.autoSaveTimer = setTimeout(() => {
        autoSaveNote();
    }, 1000); // Auto-save after 1 second of inactivity
}

// Auto-save note
function autoSaveNote() {
    if (!notesData.currentNoteId) return;
    
    const note = notesData.notes.find(n => n.id === notesData.currentNoteId);
    if (!note) return;
    
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value;
    
    // Check if there are actual changes
    if (note.title === (title || 'Untitled Note') && note.content === content) {
        updateSaveStatus('All changes saved');
        return;
    }
    
    // Update note
    note.title = title || 'Untitled Note';
    note.content = content;
    note.updatedAt = new Date().toISOString();
    
    saveNotes();
    renderNotesList();
    
    // Maintain selection
    const selectedItem = document.querySelector(`[data-note-id="${notesData.currentNoteId}"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }
    
    updateSaveStatus('All changes saved');
    showAutoSaveIndicator();
}

// Update word count
function updateWordCount() {
    const content = document.getElementById('noteContent').value;
    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
    const charCount = content.length;
    
    document.getElementById('wordCount').textContent = `${wordCount} words, ${charCount} characters`;
}

// Update save status
function updateSaveStatus(message, type = 'success') {
    const saveStatus = document.getElementById('saveStatus');
    if (saveStatus) {
        saveStatus.textContent = message;
        saveStatus.className = `save-status ${type}`;
    }
}

// Show auto-save indicator
function showAutoSaveIndicator() {
    // Create or get existing indicator
    let indicator = document.querySelector('.auto-save-indicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.className = 'auto-save-indicator';
        document.body.appendChild(indicator);
    }
    
    indicator.textContent = 'Auto-saved';
    indicator.classList.add('show');
    
    // Hide after 2 seconds
    setTimeout(() => {
        indicator.classList.remove('show');
    }, 2000);
}

// Search notes
function searchNotes(query) {
    if (!query.trim()) {
        renderNotesList();
        return;
    }
    
    const filteredNotes = notesData.notes.filter(note =>
        note.title.toLowerCase().includes(query.toLowerCase()) ||
        note.content.toLowerCase().includes(query.toLowerCase())
    );
    
    const notesList = document.getElementById('notesList');
    if (filteredNotes.length === 0) {
        notesList.innerHTML = `
            <div class="empty-notes">
                <div class="empty-notes-icon">🔍</div>
                <p>No notes found matching "${query}"</p>
            </div>
        `;
        return;
    }
    
    notesList.innerHTML = filteredNotes.map(note => {
        const preview = note.content.length > 100 ? 
            note.content.substring(0, 100) + '...' : 
            note.content;
            
        return `
            <div class="note-list-item" data-note-id="${note.id}" onclick="selectNote('${note.id}')">
                <div class="note-list-title">${note.title}</div>
                <div class="note-list-preview">${preview || 'No content'}</div>
                <div class="note-list-date">${formatDate(new Date(note.updatedAt))}</div>
            </div>
        `;
    }).join('');
}

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Ctrl/Cmd + N for new note
    if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
        event.preventDefault();
        createNewNote();
    }
    
    // Ctrl/Cmd + S for save
    if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        saveCurrentNote();
    }
    
    // Ctrl/Cmd + D for delete
    if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
        event.preventDefault();
        deleteCurrentNote();
    }
    
    // Escape to clear selection
    if (event.key === 'Escape') {
        document.getElementById('noteContent').blur();
        document.getElementById('noteTitle').blur();
    }
});

// Export note as text file
function exportNote() {
    if (!notesData.currentNoteId) {
        showToast('No note selected to export', 'warning');
        return;
    }
    
    const note = notesData.notes.find(n => n.id === notesData.currentNoteId);
    if (!note) return;
    
    const content = `${note.title}\n\n${note.content}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${note.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    link.click();
    
    URL.revokeObjectURL(url);
    showToast('Note exported!', 'success');
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initNotes();
});