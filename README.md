# Personal Productivity Tracker

A modern, responsive web application for personal productivity management built with vanilla HTML, CSS, and JavaScript.

## 📁 Project Structure

```
/
├── index.html                 # Landing page (entry point)
├── dashboard.html            # Main dashboard
├── tasks.html               # Task management
├── calendar.html            # Calendar view
├── notes.html              # Notes/Journal
├── subscription.html       # Subscription plans
├── profile.html            # User profile settings
├── package.json            # Project configuration
├── README.md              # This file
│
├── styles/                 # All CSS files
│   ├── main.css           # Global styles, variables, components
│   ├── landing.css        # Landing page specific styles
│   ├── dashboard.css      # Dashboard specific styles
│   ├── tasks.css          # Task management styles
│   ├── calendar.css       # Calendar view styles
│   ├── notes.css          # Notes/Journal styles
│   ├── subscription.css   # Subscription page styles
│   └── profile.css        # Profile page styles
│
└── js/                    # All JavaScript files
    ├── main.js           # Global utilities, navigation, storage
    ├── landing.js        # Landing page functionality
    ├── dashboard.js      # Dashboard functionality
    ├── tasks.js          # Task management logic
    ├── calendar.js       # Calendar functionality
    ├── notes.js          # Notes/Journal logic
    ├── subscription.js   # Subscription page logic
    └── profile.js        # Profile management
```

## 🚀 Features

### Landing Page (`index.html`)
- Hero section with compelling call-to-action
- Feature showcase with animations
- Mock authentication modals
- Responsive design

### Dashboard (`dashboard.html`)
- Statistics overview cards
- Weekly progress chart
- Today's tasks preview
- Quick notes functionality
- Sidebar navigation

### Task Management (`tasks.html`)
- Add, edit, delete tasks
- Task categories (Work, Study, Personal)
- Filter by status and category
- Local storage persistence
- Drag and drop (future enhancement)

### Calendar View (`calendar.html`)
- Monthly calendar display
- Task visualization on dates
- Date selection and navigation
- Keyboard navigation support

### Notes/Journal (`notes.html`)
- Rich text editing
- Auto-save functionality
- Note organization and search
- Export capabilities

### Subscription (`subscription.html`)
- Three-tier pricing (Free, Pro, Premium)
- Feature comparison
- Mock upgrade process
- FAQ section

### Profile (`profile.html`)
- User information management
- Preferences and settings
- Statistics display
- Account management options

## 🛠️ Technical Details

### CSS Architecture
- **main.css**: Contains CSS variables, reset, global components, and utilities
- **Page-specific CSS**: Individual stylesheets for each page
- **Responsive Design**: Mobile-first approach with breakpoints at 768px and 480px
- **Design System**: Consistent color palette, spacing (8px grid), and typography

### JavaScript Architecture
- **main.js**: Global utilities, navigation, local storage helpers, modal system
- **Page-specific JS**: Individual scripts for each page's functionality
- **Data Management**: Local storage for persistence until backend integration
- **Event Handling**: Modern event listeners and keyboard shortcuts

### Color System
- Primary: Blue (#3B82F6)
- Secondary: Green (#10B981)
- Accent: Orange (#F97316)
- Neutrals: Gray scale from #F9FAFB to #111827

### Typography
- Font: Inter (Google Fonts)
- Hierarchy: H1 (2.25rem) to H6 (1rem)
- Line heights: 150% for body, 120% for headings

## 📱 Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🔧 Development

### Getting Started
1. Open `index.html` in a web browser
2. Or use a local server: `npm run dev`

### Local Storage Keys
- `tasks`: Task data array
- `notes`: Notes data array
- `currentUser`: User session data
- `userPreferences`: User settings

## 🎯 Future Enhancements
- Backend API integration
- User authentication
- Real-time synchronization
- Advanced analytics
- Team collaboration features
- Mobile app (PWA)

## 📄 License
MIT License - feel free to use this project as a foundation for your own productivity app.