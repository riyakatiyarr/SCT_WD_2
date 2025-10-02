class Stopwatch {
    constructor() {
        // DOM elements
        this.timeDisplay = document.getElementById('timeDisplay');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapContainer = document.getElementById('lapContainer');
        this.noLaps = document.getElementById('noLaps');

        // State variables
        this.isRunning = false;
        this.isPaused = false;
        this.startTime = null;
        this.pausedTime = 0;
        this.elapsedTime = 0;
        this.lapTimes = [];
        this.intervalId = null;

        // Bind event listeners
        this.bindEvents();
        
        // Initialize display
        this.updateDisplay();
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pauseResume());
        this.lapBtn.addEventListener('click', () => this.recordLap());
        this.resetBtn.addEventListener('click', () => this.reset());
    }

    start() {
        this.isRunning = true;
        this.isPaused = false;
        this.startTime = performance.now() - this.pausedTime;
        
        // Update button states
        this.startBtn.classList.add('hidden');
        this.pauseBtn.classList.remove('hidden');
        this.pauseBtn.textContent = 'PAUSE';
        this.lapBtn.disabled = false;

        // Start the timer interval
        this.intervalId = setInterval(() => this.updateTimer(), 10);
    }

    pauseResume() {
        if (this.isPaused) {
            // Resume
            this.isPaused = false;
            this.startTime = performance.now() - this.elapsedTime;
            this.pauseBtn.textContent = 'PAUSE';
            this.lapBtn.disabled = false;
            
            // Restart the timer interval
            this.intervalId = setInterval(() => this.updateTimer(), 10);
        } else {
            // Pause
            this.isPaused = true;
            this.pausedTime = this.elapsedTime;
            this.pauseBtn.textContent = 'RESUME';
            this.lapBtn.disabled = true;
            
            // Clear the timer interval
            clearInterval(this.intervalId);
        }
    }

    recordLap() {
        if (!this.isRunning || this.isPaused) return;

        const currentTime = this.elapsedTime;
        const lapNumber = this.lapTimes.length + 1;
        const lastLapTime = this.lapTimes.length > 0 ? this.lapTimes[this.lapTimes.length - 1].time : 0;
        const splitTime = currentTime - lastLapTime;

        const lapData = {
            number: lapNumber,
            time: currentTime,
            split: splitTime
        };

        this.lapTimes.push(lapData);
        this.updateLapDisplay();
    }

    reset() {
        // Clear timer
        clearInterval(this.intervalId);
        
        // Reset state
        this.isRunning = false;
        this.isPaused = false;
        this.startTime = null;
        this.pausedTime = 0;
        this.elapsedTime = 0;
        this.lapTimes = [];

        // Reset button states
        this.startBtn.classList.remove('hidden');
        this.pauseBtn.classList.add('hidden');
        this.pauseBtn.textContent = 'PAUSE';
        this.lapBtn.disabled = true;

        // Reset displays
        this.updateDisplay();
        this.updateLapDisplay();
    }

    updateTimer() {
        if (!this.isRunning || this.isPaused) return;
        
        this.elapsedTime = performance.now() - this.startTime;
        this.updateDisplay();
    }

    updateDisplay() {
        const formattedTime = this.formatTime(this.elapsedTime);
        this.timeDisplay.textContent = formattedTime;
    }

    formatTime(milliseconds) {
        const totalMs = Math.floor(milliseconds);
        const minutes = Math.floor(totalMs / 60000);
        const seconds = Math.floor((totalMs % 60000) / 1000);
        const ms = Math.floor((totalMs % 1000) / 10); // Two decimal places for milliseconds

        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${ms.toString().padStart(2, '0')}`;
    }

    updateLapDisplay() {
        // Clear existing lap items except "no laps" message
        const existingLaps = this.lapContainer.querySelectorAll('.lap-item');
        existingLaps.forEach(lap => lap.remove());

        if (this.lapTimes.length === 0) {
            this.noLaps.classList.remove('hidden');
            return;
        }

        // Hide "no laps" message
        this.noLaps.classList.add('hidden');

        // Create lap items in reverse order (newest first)
        const reversedLaps = [...this.lapTimes].reverse();
        
        reversedLaps.forEach(lap => {
            const lapItem = document.createElement('div');
            lapItem.className = 'lap-item';

            const lapNumber = document.createElement('span');
            lapNumber.className = 'lap-number';
            lapNumber.textContent = `Lap ${lap.number}`;

            const lapTime = document.createElement('span');
            lapTime.className = 'lap-time';
            lapTime.textContent = this.formatTime(lap.time);

            const lapSplit = document.createElement('span');
            lapSplit.className = 'lap-split';
            lapSplit.textContent = `+${this.formatTime(lap.split)}`;

            lapItem.appendChild(lapNumber);
            lapItem.appendChild(lapTime);
            lapItem.appendChild(lapSplit);

            // Insert after the "no laps" message
            this.lapContainer.insertBefore(lapItem, this.noLaps.nextSibling);
        });
    }
}

// Initialize the stopwatch when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new Stopwatch();
});