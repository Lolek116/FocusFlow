// FocusFlow - The Ultimate Ambient Study Hub
class FocusFlow {
    constructor() {
        this.timer = {
            minutes: 25,
            seconds: 0,
            isRunning: false,
            isPaused: false,
            interval: null,
            sessionType: 'work', // 'work', 'break', 'longBreak'
            sessionsCompleted: 0,
            totalFocusTime: 0
        };

        this.tasks = [];
        this.currentFilter = 'all';
        this.currentSound = 'none';
        this.volume = 50;
        this.audioContext = null;
        this.oscillator = null;
        this.gainNode = null;

        this.settings = {
            workDuration: 25,
            breakDuration: 5,
            longBreakDuration: 15
        };

        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.setupEventListeners();
        this.updateTimerDisplay();
        this.renderTasks();
        this.updateStats();
        this.initAudioContext();
    }

    // Local Storage Management
    loadFromLocalStorage() {
        const savedTasks = localStorage.getItem('focusflow_tasks');
        const savedSettings = localStorage.getItem('focusflow_settings');
        const savedStats = localStorage.getItem('focusflow_stats');
        const savedSound = localStorage.getItem('focusflow_sound');
        const savedVolume = localStorage.getItem('focusflow_volume');

        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }

        if (savedSettings) {
            this.settings = JSON.parse(savedSettings);
            document.getElementById('workDuration').value = this.settings.workDuration;
            document.getElementById('breakDuration').value = this.settings.breakDuration;
            document.getElementById('longBreakDuration').value = this.settings.longBreakDuration;
        }

        if (savedStats) {
            const stats = JSON.parse(savedStats);
            this.timer.sessionsCompleted = stats.sessionsCompleted || 0;
            this.timer.totalFocusTime = stats.totalFocusTime || 0;
        }

        if (savedSound) {
            this.currentSound = savedSound;
            this.updateSoundButtons();
        }

        if (savedVolume) {
            this.volume = parseInt(savedVolume);
            document.getElementById('volumeSlider').value = this.volume;
            document.getElementById('volumeValue').textContent = `${this.volume}%`;
        }
    }

    saveToLocalStorage() {
        localStorage.setItem('focusflow_tasks', JSON.stringify(this.tasks));
        localStorage.setItem('focusflow_settings', JSON.stringify(this.settings));
        localStorage.setItem('focusflow_sound', this.currentSound);
        localStorage.setItem('focusflow_volume', this.volume.toString());
        
        const stats = {
            sessionsCompleted: this.timer.sessionsCompleted,
            totalFocusTime: this.timer.totalFocusTime
        };
        localStorage.setItem('focusflow_stats', JSON.stringify(stats));
    }

    // Event Listeners
    setupEventListeners() {
        // Timer controls
        document.getElementById('startBtn').addEventListener('click', () => this.startTimer());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseTimer());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetTimer());

        // Timer settings
        document.getElementById('workDuration').addEventListener('change', (e) => {
            this.settings.workDuration = parseInt(e.target.value);
            if (this.timer.sessionType === 'work' && !this.timer.isRunning) {
                this.timer.minutes = this.settings.workDuration;
                this.timer.seconds = 0;
                this.updateTimerDisplay();
            }
            this.saveToLocalStorage();
        });

        document.getElementById('breakDuration').addEventListener('change', (e) => {
            this.settings.breakDuration = parseInt(e.target.value);
            if (this.timer.sessionType === 'break' && !this.timer.isRunning) {
                this.timer.minutes = this.settings.breakDuration;
                this.timer.seconds = 0;
                this.updateTimerDisplay();
            }
            this.saveToLocalStorage();
        });

        document.getElementById('longBreakDuration').addEventListener('change', (e) => {
            this.settings.longBreakDuration = parseInt(e.target.value);
            if (this.timer.sessionType === 'longBreak' && !this.timer.isRunning) {
                this.timer.minutes = this.settings.longBreakDuration;
                this.timer.seconds = 0;
                this.updateTimerDisplay();
            }
            this.saveToLocalStorage();
        });

        // Task management
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        // Task filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.renderTasks();
            });
        });

        // Sound controls
        document.getElementById('volumeSlider').addEventListener('input', (e) => {
            this.volume = parseInt(e.target.value);
            document.getElementById('volumeValue').textContent = `${this.volume}%`;
            this.updateVolume();
            this.saveToLocalStorage();
        });

        document.querySelectorAll('.sound-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const sound = e.currentTarget.dataset.sound;
                this.setAmbientSound(sound);
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
                e.preventDefault();
                if (this.timer.isRunning) {
                    this.pauseTimer();
                } else {
                    this.startTimer();
                }
            }
            if (e.code === 'KeyR' && e.ctrlKey) {
                e.preventDefault();
                this.resetTimer();
            }
            if (e.code === 'KeyF' && e.ctrlKey) {
                e.preventDefault();
                this.toggleFocusMode();
            }
        });
    }

    // Timer Methods
    startTimer() {
        if (!this.timer.isRunning) {
            this.timer.isRunning = true;
            this.timer.isPaused = false;
            document.getElementById('startBtn').textContent = 'Running';
            document.getElementById('startBtn').disabled = true;
            document.getElementById('pauseBtn').disabled = false;

            this.timer.interval = setInterval(() => this.tick(), 1000);
        }
    }

    pauseTimer() {
        if (this.timer.isRunning) {
            this.timer.isRunning = false;
            this.timer.isPaused = true;
            clearInterval(this.timer.interval);
            document.getElementById('startBtn').textContent = 'Resume';
            document.getElementById('startBtn').disabled = false;
            document.getElementById('pauseBtn').disabled = true;
        }
    }

    resetTimer() {
        clearInterval(this.timer.interval);
        this.timer.isRunning = false;
        this.timer.isPaused = false;
        
        if (this.timer.sessionType === 'work') {
            this.timer.minutes = this.settings.workDuration;
        } else if (this.timer.sessionType === 'break') {
            this.timer.minutes = this.settings.breakDuration;
        } else {
            this.timer.minutes = this.settings.longBreakDuration;
        }
        
        this.timer.seconds = 0;
        this.updateTimerDisplay();
        
        document.getElementById('startBtn').textContent = 'Start';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
    }

    tick() {
        if (this.timer.seconds === 0) {
            if (this.timer.minutes === 0) {
                this.timerComplete();
                return;
            }
            this.timer.minutes--;
            this.timer.seconds = 59;
        } else {
            this.timer.seconds--;
        }

        if (this.timer.sessionType === 'work') {
            this.timer.totalFocusTime++;
        }

        this.updateTimerDisplay();
        this.updateStats();
        this.saveToLocalStorage();
    }

    timerComplete() {
        clearInterval(this.timer.interval);
        this.timer.isRunning = false;
        
        // Play notification sound
        this.playNotificationSound();
        
        if (this.timer.sessionType === 'work') {
            this.timer.sessionsCompleted++;
            
            // Check if it's time for a long break (every 4 sessions)
            if ((this.timer.sessionsCompleted + 1) % 4 === 0) {
                this.timer.sessionType = 'longBreak';
                this.timer.minutes = this.settings.longBreakDuration;
                document.getElementById('sessionType').textContent = 'Long Break';
            } else {
                this.timer.sessionType = 'break';
                this.timer.minutes = this.settings.breakDuration;
                document.getElementById('sessionType').textContent = 'Break';
            }
        } else {
            this.timer.sessionType = 'work';
            this.timer.minutes = this.settings.workDuration;
            document.getElementById('sessionType').textContent = 'Work Session';
        }
        
        this.timer.seconds = 0;
        this.updateTimerDisplay();
        this.updateStats();
        this.saveToLocalStorage();
        
        document.getElementById('startBtn').textContent = 'Start';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        
        // Show notification
        this.showNotification();
    }

    updateTimerDisplay() {
        const display = `${String(this.timer.minutes).padStart(2, '0')}:${String(this.timer.seconds).padStart(2, '0')}`;
        document.getElementById('timerDisplay').textContent = display;
        
        const sessionTypeText = {
            'work': 'Work Session',
            'break': 'Break',
            'longBreak': 'Long Break'
        };
        document.getElementById('sessionType').textContent = sessionTypeText[this.timer.sessionType];
    }

    // Task Management
    addTask() {
        const input = document.getElementById('taskInput');
        const taskText = input.value.trim();
        
        if (taskText === '') return;
        
        const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.unshift(task);
        input.value = '';
        this.renderTasks();
        this.saveToLocalStorage();
        this.updateStats();
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.renderTasks();
            this.saveToLocalStorage();
            this.updateStats();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.renderTasks();
        this.saveToLocalStorage();
        this.updateStats();
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        const filteredTasks = this.getFilteredTasks();
        
        taskList.innerHTML = '';
        
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                       onchange="focusFlow.toggleTask(${task.id})">
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <button class="task-delete" onclick="focusFlow.deleteTask(${task.id})">Delete</button>
            `;
            taskList.appendChild(li);
        });
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(t => !t.completed);
            case 'completed':
                return this.tasks.filter(t => t.completed);
            default:
                return this.tasks;
        }
    }

    // Audio Methods
    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.error('Web Audio API not supported:', e);
        }
    }

    setAmbientSound(sound) {
        this.currentSound = sound;
        this.updateSoundButtons();
        this.saveToLocalStorage();
        
        if (sound === 'none') {
            this.stopAmbientSound();
        } else {
            this.playAmbientSound(sound);
        }
    }

    playAmbientSound(sound) {
        this.stopAmbientSound();
        
        if (!this.audioContext) {
            this.initAudioContext();
        }
        
        if (!this.audioContext) return;
        
        switch (sound) {
            case 'rain':
                this.createRainSound();
                break;
            case 'cafe':
                this.createCafeSound();
                break;
            case 'lofi':
                this.createLofiSound();
                break;
            case 'forest':
                this.createForestSound();
                break;
            case 'ocean':
                this.createOceanSound();
                break;
        }
    }

    createRainSound() {
        const bufferSize = 2 * this.audioContext.sampleRate;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        this.whiteNoise = this.audioContext.createBufferSource();
        this.whiteNoise.buffer = noiseBuffer;
        this.whiteNoise.loop = true;
        
        this.gainNode = this.audioContext.createGain();
        this.gainNode.gain.value = this.volume / 100 * 0.1;
        
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        
        this.whiteNoise.connect(filter);
        filter.connect(this.gainNode);
        this.gainNode.connect(this.audioContext.destination);
        this.whiteNoise.start();
    }

    createCafeSound() {
        this.createBrownNoise();
    }

    createLofiSound() {
        this.oscillator = this.audioContext.createOscillator();
        this.gainNode = this.audioContext.createGain();
        
        this.oscillator.type = 'sine';
        this.oscillator.frequency.value = 110;
        
        this.gainNode.gain.value = this.volume / 100 * 0.05;
        
        this.oscillator.connect(this.gainNode);
        this.gainNode.connect(this.audioContext.destination);
        this.oscillator.start();
    }

    createForestSound() {
        this.createPinkNoise();
    }

    createOceanSound() {
        this.createBrownNoise();
    }

    createBrownNoise() {
        const bufferSize = 2 * this.audioContext.sampleRate;
        const brownNoise = this.audioContext.createScriptProcessor(bufferSize, 1, 1);
        
        let lastOut = 0.0;
        brownNoise.onaudioprocess = (e) => {
            const output = e.outputBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 3.5;
            }
        };
        
        this.gainNode = this.audioContext.createGain();
        this.gainNode.gain.value = this.volume / 100 * 0.1;
        
        brownNoise.connect(this.gainNode);
        this.gainNode.connect(this.audioContext.destination);
        this.brownNoise = brownNoise;
    }

    createPinkNoise() {
        const bufferSize = 2 * this.audioContext.sampleRate;
        const pinkNoise = this.audioContext.createScriptProcessor(bufferSize, 1, 1);
        
        let b0, b1, b2, b3, b4, b5, b6;
        b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
        
        pinkNoise.onaudioprocess = (e) => {
            const output = e.outputBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.99886 * b0 + white * 0.0555179;
                b1 = 0.99332 * b1 + white * 0.0750759;
                b2 = 0.96900 * b2 + white * 0.1538520;
                b3 = 0.86650 * b3 + white * 0.3104856;
                b4 = 0.55000 * b4 + white * 0.5329522;
                b5 = -0.7616 * b5 - white * 0.0168980;
                output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
                b6 = white * 0.115926;
            }
        };
        
        this.gainNode = this.audioContext.createGain();
        this.gainNode.gain.value = this.volume / 100 * 0.1;
        
        pinkNoise.connect(this.gainNode);
        this.gainNode.connect(this.audioContext.destination);
        this.pinkNoise = pinkNoise;
    }

    stopAmbientSound() {
        if (this.oscillator) {
            this.oscillator.stop();
            this.oscillator.disconnect();
            this.oscillator = null;
        }
        
        if (this.whiteNoise) {
            this.whiteNoise.stop();
            this.whiteNoise.disconnect();
            this.whiteNoise = null;
        }
        
        if (this.brownNoise) {
            this.brownNoise.disconnect();
            this.brownNoise = null;
        }
        
        if (this.pinkNoise) {
            this.pinkNoise.disconnect();
            this.pinkNoise = null;
        }
        
        if (this.gainNode) {
            this.gainNode.disconnect();
            this.gainNode = null;
        }
    }

    updateVolume() {
        if (this.gainNode) {
            const baseVolume = this.currentSound === 'lofi' ? 0.05 : 0.1;
            this.gainNode.gain.value = this.volume / 100 * baseVolume;
        }
    }

    updateSoundButtons() {
        document.querySelectorAll('.sound-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.sound === this.currentSound);
        });
    }

    playNotificationSound() {
        if (!this.audioContext) {
            this.initAudioContext();
        }
        
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }

    // Statistics
    updateStats() {
        const tasksCompleted = this.tasks.filter(t => t.completed).length;
        const totalFocusMinutes = Math.floor(this.timer.totalFocusTime / 60);
        const focusHours = Math.floor(totalFocusMinutes / 60);
        const focusMinutes = totalFocusMinutes % 60;
        
        let focusTimeText = '';
        if (focusHours > 0) {
            focusTimeText = `${focusHours}h ${focusMinutes}m`;
        } else {
            focusTimeText = `${totalFocusMinutes} min`;
        }
        
        document.getElementById('sessionsCompleted').textContent = this.timer.sessionsCompleted;
        document.getElementById('tasksCompleted').textContent = tasksCompleted;
        document.getElementById('totalFocusTime').textContent = focusTimeText;
    }

    // UI Helpers
    showNotification() {
        const message = this.timer.sessionType === 'work' 
            ? 'Break time! Take a rest.' 
            : 'Time to get back to work!';
        
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('FocusFlow', {
                body: message,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⏰</text></svg>'
            });
        } else {
            // Fallback to browser notification
            const notification = document.createElement('div');
            notification.className = 'notification fade-in';
            notification.textContent = message;
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--primary-color);
                color: white;
                padding: 1rem 1.5rem;
                border-radius: var(--radius-md);
                box-shadow: var(--shadow-lg);
                z-index: 1000;
                max-width: 300px;
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.remove();
            }, 5000);
        }
    }

    toggleFocusMode() {
        document.body.classList.toggle('focus-mode');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// Initialize the app
const focusFlow = new FocusFlow();
