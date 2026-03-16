# FocusFlow: The Ultimate Ambient Study Hub

A productivity web app that combines a customizable Pomodoro timer, task management, and ambient noise generation to help students focus better in distracting environments.

## Features

### 🍅 Pomodoro Timer
- **Customizable Sessions**: Set work duration, short breaks, and long breaks
- **Automatic Session Switching**: Seamlessly transitions between work and break periods
- **Visual Progress Display**: Large, easy-to-read timer display
- **Session Tracking**: Counts completed work sessions
- **Keyboard Shortcuts**: Space to start/pause, Ctrl+R to reset

### ✅ Task Management
- **Add/Complete/Delete Tasks**: Simple task management interface
- **Task Filtering**: View all, active, or completed tasks
- **Persistent Storage**: Tasks saved automatically in local storage
- **Task Statistics**: Track completed tasks

### 🎵 Ambient Sounds
- **Multiple Sound Options**:
  - Rain 🌧️
  - Cafe ☕
  - Lo-fi 🎵
  - Forest 🌲
  - Ocean 🌊
- **Volume Control**: Adjustable volume slider
- **Web Audio API**: Generated sounds using Web Audio API
- **Sound Memory**: Remembers your last sound choice

### 📊 Progress Tracking
- **Sessions Completed**: Track how many Pomodoro sessions you've finished
- **Tasks Completed**: Monitor your productivity
- **Total Focus Time**: See cumulative focus time across sessions
- **Daily Statistics**: All stats reset daily

### 🎨 Modern UI/UX
- **Dark Theme**: Easy on the eyes during long study sessions
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Smooth Animations**: Subtle transitions and hover effects
- **Focus Mode**: Press Ctrl+F to enter distraction-free mode
- **Accessibility**: Semantic HTML and keyboard navigation

## Technology Stack

- **HTML5**: Semantic markup structure
- **CSS3**: Modern styling with CSS Grid and Flexbox
- **Vanilla JavaScript**: No dependencies, pure JavaScript implementation
- **Web Audio API**: For generating ambient sounds
- **Local Storage**: For persistent data storage

## Getting Started

1. **Download or Clone** the project files
2. **Open `index.html`** in your web browser
3. **Grant Notification Permissions** for timer completion alerts
4. **Start Studying!**

## Usage Guide

### Timer Controls
1. **Set Durations**: Adjust work, break, and long break durations
2. **Start Timer**: Click "Start" or press Space
3. **Work Session**: Focus on your tasks
4. **Break Time**: Take a short break when timer completes
5. **Long Break**: Every 4 sessions, enjoy a longer break

### Task Management
1. **Add Tasks**: Type a task and press Enter or click "Add"
2. **Complete Tasks**: Check the checkbox when done
3. **Filter Tasks**: Use "All", "Active", or "Completed" filters
4. **Delete Tasks**: Remove tasks you no longer need

### Ambient Sounds
1. **Choose Sound**: Click any sound option to start
2. **Adjust Volume**: Use the volume slider
3. **Turn Off**: Select "None" to stop sounds

### Keyboard Shortcuts
- **Space**: Start/Pause timer
- **Ctrl+R**: Reset timer
- **Ctrl+F**: Toggle focus mode
- **Enter**: Add task (when input is focused)

## Browser Support

FocusFlow works on all modern browsers that support:
- Web Audio API
- Local Storage
- CSS Grid
- ES6 JavaScript

Recommended browsers:
- Chrome 66+
- Firefox 60+
- Safari 12+
- Edge 79+

## Data Storage

All data is stored locally in your browser:
- Tasks and completion status
- Timer settings (durations)
- Sound preferences
- Daily statistics

**Note**: Data is stored per browser and will be cleared if you clear browser data.

## Privacy

FocusFlow is completely client-side and does not:
- Collect any personal data
- Send data to external servers
- Use cookies or tracking
- Require internet connection (except for loading the app)

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve FocusFlow!

## License

This project is open source and available under the MIT License.
