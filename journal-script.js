// Journal & Tracker JavaScript

// Global variables
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let journalEntries = JSON.parse(localStorage.getItem('menopauseJournalEntries')) || [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeJournal();
    initializeCalendar();
    initializeTabs();
    initializeForm();
    displayCurrentDate();
});

// Display current date
function displayCurrentDate() {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = today.toLocaleDateString('en-US', options);
}

// Initialize Journal
function initializeJournal() {
    // Load today's entry if exists
    const today = getTodayString();
    const todayEntry = journalEntries.find(entry => entry.date === today);
    
    if (todayEntry) {
        populateForm(todayEntry);
    }
}

// Get today's date as string
function getTodayString() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

// Populate form with existing entry
function populateForm(entry) {
    // Symptoms
    document.querySelector('[data-symptom="hotFlashes"]').value = entry.symptoms?.hotFlashes || 0;
    document.querySelector('[data-symptom="nightSweats"]').value = entry.symptoms?.nightSweats || 0;
    document.querySelector('[data-symptom="vaginalDryness"]').value = entry.symptoms?.vaginalDryness || 0;
    document.querySelector('[data-symptom="jointPain"]').value = entry.symptoms?.jointPain || 0;
    document.querySelector('[data-symptom="headaches"]').value = entry.symptoms?.headaches || 0;
    document.querySelector('[data-symptom="fatigue"]').value = entry.symptoms?.fatigue || 0;
    
    // Update rating displays
    updateAllRatingDisplays();
    
    // Sleep
    document.getElementById('hoursSlept').value = entry.sleep?.hoursSlept || 7;
    document.getElementById('sleepQuality').value = entry.sleep?.sleepQuality || 3;
    document.getElementById('nightAwakenings').value = entry.sleep?.nightAwakenings || 0;
    document.getElementById('wokeFromHotFlash').checked = entry.sleep?.wokeFromHotFlash || false;
    
    // Mood
    document.getElementById('moodRating').value = entry.mood?.rating || 4;
    updateMoodSelection(entry.mood?.rating || 4);
    document.getElementById('feltAnxious').checked = entry.mood?.feltAnxious || false;
    document.getElementById('feltIrritable').checked = entry.mood?.feltIrritable || false;
    document.getElementById('feltSad').checked = entry.mood?.feltSad || false;
    document.getElementById('feltBrainFog').checked = entry.mood?.feltBrainFog || false;
    
    // Lifestyle
    document.getElementById('exerciseMinutes').value = entry.lifestyle?.exerciseMinutes || 0;
    document.getElementById('exerciseType').value = entry.lifestyle?.exerciseType || '';
    document.getElementById('waterIntake').value = entry.lifestyle?.waterIntake || 0;
    document.getElementById('caffeineIntake').value = entry.lifestyle?.caffeineIntake || 0;
    document.getElementById('alcoholIntake').value = entry.lifestyle?.alcoholIntake || 0;
    
    // Triggers
    document.getElementById('stressTrigger').checked = entry.triggers?.stress || false;
    document.getElementById('spicyFoodTrigger').checked = entry.triggers?.spicyFood || false;
    document.getElementById('hotWeatherTrigger').checked = entry.triggers?.hotWeather || false;
    document.getElementById('alcoholTrigger').checked = entry.triggers?.alcohol || false;
    document.getElementById('caffeineTrigger').checked = entry.triggers?.caffeine || false;
    document.getElementById('tightClothingTrigger').checked = entry.triggers?.tightClothing || false;
    
    // Medications
    document.getElementById('tookHRT').checked = entry.medications?.tookHRT || false;
    document.getElementById('tookSupplements').checked = entry.medications?.tookSupplements || false;
    document.getElementById('medications').value = entry.medications?.other || '';
    
    // Journal
    document.getElementById('journalEntry').value = entry.journal?.entry || '';
    document.getElementById('gratitude').value = entry.journal?.gratitude || '';
}

// Initialize Tabs
function initializeTabs() {
    const tabs = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.dataset.tab;
            
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab
            tab.classList.add('active');
            document.getElementById(`${targetTab}-tab`).classList.add('active');
        });
    });
    
    // Period selector for analytics
    const periodBtns = document.querySelectorAll('.period-btn');
    periodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            periodBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateAnalytics(btn.dataset.period);
        });
    });
}

// Initialize Form
function initializeForm() {
    // Symptom sliders
    const sliders = document.querySelectorAll('.symptom-slider');
    sliders.forEach(slider => {
        slider.addEventListener('input', (e) => {
            const ratingDisplay = e.target.parentElement.querySelector('.rating-value');
            ratingDisplay.textContent = e.target.value;
            
            // Update color based on severity
            const value = parseInt(e.target.value);
            if (value <= 3) {
                ratingDisplay.style.backgroundColor = '#4CAF50';
            } else if (value <= 6) {
                ratingDisplay.style.backgroundColor = '#FFEB3B';
            } else {
                ratingDisplay.style.backgroundColor = '#f44336';
            }
        });
    });
    
    // Mood buttons
    const moodBtns = document.querySelectorAll('.mood-btn');
    moodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const moodRating = btn.dataset.mood;
            document.getElementById('moodRating').value = moodRating;
            updateMoodSelection(moodRating);
        });
    });
    
    // Form submission
    const form = document.getElementById('dailyJournalForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
    
    // Clear form button
    const clearBtn = document.getElementById('clearForm');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearForm);
    }
}

// Update mood selection visually
function updateMoodSelection(moodRating) {
    const moodBtns = document.querySelectorAll('.mood-btn');
    moodBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mood === moodRating) {
            btn.classList.add('active');
        }
    });
}

// Update all rating displays
function updateAllRatingDisplays() {
    const sliders = document.querySelectorAll('.symptom-slider');
    sliders.forEach(slider => {
        const ratingDisplay = slider.parentElement.querySelector('.rating-value');
        const value = parseInt(slider.value);
        ratingDisplay.textContent = value;
        
        if (value <= 3) {
            ratingDisplay.style.backgroundColor = '#4CAF50';
        } else if (value <= 6) {
            ratingDisplay.style.backgroundColor = '#FFEB3B';
        } else {
            ratingDisplay.style.backgroundColor = '#f44336';
        }
    });
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const entry = {
        date: getTodayString(),
        timestamp: new Date().toISOString(),
        symptoms: {
            hotFlashes: parseInt(document.querySelector('[data-symptom="hotFlashes"]').value),
            nightSweats: parseInt(document.querySelector('[data-symptom="nightSweats"]').value),
            vaginalDryness: parseInt(document.querySelector('[data-symptom="vaginalDryness"]').value),
            jointPain: parseInt(document.querySelector('[data-symptom="jointPain"]').value),
            headaches: parseInt(document.querySelector('[data-symptom="headaches"]').value),
            fatigue: parseInt(document.querySelector('[data-symptom="fatigue"]').value)
        },
        sleep: {
            hoursSlept: parseFloat(document.getElementById('hoursSlept').value),
            sleepQuality: parseInt(document.getElementById('sleepQuality').value),
            nightAwakenings: parseInt(document.getElementById('nightAwakenings').value),
            wokeFromHotFlash: document.getElementById('wokeFromHotFlash').checked
        },
        mood: {
            rating: parseInt(document.getElementById('moodRating').value),
            feltAnxious: document.getElementById('feltAnxious').checked,
            feltIrritable: document.getElementById('feltIrritable').checked,
            feltSad: document.getElementById('feltSad').checked,
            feltBrainFog: document.getElementById('feltBrainFog').checked
        },
        lifestyle: {
            exerciseMinutes: parseInt(document.getElementById('exerciseMinutes').value),
            exerciseType: document.getElementById('exerciseType').value,
            waterIntake: parseInt(document.getElementById('waterIntake').value),
            caffeineIntake: parseInt(document.getElementById('caffeineIntake').value),
            alcoholIntake: parseInt(document.getElementById('alcoholIntake').value)
        },
        triggers: {
            stress: document.getElementById('stressTrigger').checked,
            spicyFood: document.getElementById('spicyFoodTrigger').checked,
            hotWeather: document.getElementById('hotWeatherTrigger').checked,
            alcohol: document.getElementById('alcoholTrigger').checked,
            caffeine: document.getElementById('caffeineTrigger').checked,
            tightClothing: document.getElementById('tightClothingTrigger').checked
        },
        medications: {
            tookHRT: document.getElementById('tookHRT').checked,
            tookSupplements: document.getElementById('tookSupplements').checked,
            other: document.getElementById('medications').value
        },
        journal: {
            entry: document.getElementById('journalEntry').value,
            gratitude: document.getElementById('gratitude').value
        }
    };
    
    // Calculate overall day rating
    entry.dayRating = calculateDayRating(entry);
    
    // Save to localStorage
    saveEntry(entry);
    
    // Show success message
    showNotification('Journal entry saved successfully!', 'success');
    
    // Refresh calendar
    renderCalendar();
    
    // Update analytics
    updateAnalytics(7);
}

// Calculate overall day rating (1-5)
function calculateDayRating(entry) {
    let score = 0;
    let count = 0;
    
    // Symptom average
    const symptomAvg = (
        entry.symptoms.hotFlashes +
        entry.symptoms.nightSweats +
        entry.symptoms.vaginalDryness +
        entry.symptoms.jointPain +
        entry.symptoms.headaches +
        entry.symptoms.fatigue
    ) / 6;
    
    score += symptomAvg;
    count++;
    
    // Sleep quality (1-5, already in range)
    score += entry.sleep.sleepQuality;
    count++;
    
    // Mood (1-5, already in range)
    score += entry.mood.rating;
    count++;
    
    // Convert to 1-5 scale
    const avg = score / count;
    return Math.round(avg);
}

// Save entry to localStorage
function saveEntry(entry) {
    const existingIndex = journalEntries.findIndex(e => e.date === entry.date);
    
    if (existingIndex >= 0) {
        journalEntries[existingIndex] = entry;
    } else {
        journalEntries.push(entry);
    }
    
    localStorage.setItem('menopauseJournalEntries', JSON.stringify(journalEntries));
}

// Clear form
function clearForm() {
    document.getElementById('dailyJournalForm').reset();
    updateAllRatingDisplays();
    updateMoodSelection(4);
}

// Calendar Functions
function initializeCalendar() {
    renderCalendar();
    
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    });
    
    document.getElementById('nextMonth').addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    });
}

function renderCalendar() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    document.getElementById('calendarMonth').textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    const calendarGrid = document.getElementById('calendarGrid');
    calendarGrid.innerHTML = '';
    
    // Add day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const header = document.createElement('div');
        header.className = 'calendar-day-header';
        header.textContent = day;
        calendarGrid.appendChild(header);
    });
    
    // Get first day of month and total days
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Get days in previous month for padding
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    // Add empty cells for previous month
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = daysInPrevMonth - i;
        calendarGrid.appendChild(day);
    }
    
    // Add days of current month
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        
        const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        
        // Check if today
        if (today.getDate() === day && 
            today.getMonth() === currentMonth && 
            today.getFullYear() === currentYear) {
            dayElement.classList.add('today');
        }
        
        // Check for journal entry
        const entry = journalEntries.find(e => e.date === dateString);
        if (entry) {
            const rating = entry.dayRating || 3;
            if (rating >= 4) {
                dayElement.classList.add('good-day');
            } else if (rating >= 3) {
                dayElement.classList.add('moderate-day');
            } else {
                dayElement.classList.add('difficult-day');
            }
        }
        
        // Add click handler
        dayElement.addEventListener('click', () => {
            if (entry) {
                populateForm(entry);
                document.querySelector('[data-tab="daily"]').click();
            }
        });
        
        calendarGrid.appendChild(dayElement);
    }
}

// Analytics Functions
function updateAnalytics(period) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - period);
    
    const filteredEntries = journalEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= startDate && entryDate <= endDate;
    });
    
    if (filteredEntries.length === 0) {
        return;
    }
    
    // Update symptom averages
    updateSymptomChart(filteredEntries);
    
    // Update sleep stats
    updateSleepStats(filteredEntries);
    
    // Update mood trend
    updateMoodTrend(filteredEntries);
    
    // Update triggers
    updateTriggerAnalysis(filteredEntries);
}

function updateSymptomChart(entries) {
    const symptoms = ['hotFlashes', 'nightSweats', 'vaginalDryness', 'jointPain', 'headaches', 'fatigue'];
    const chartContainer = document.querySelector('.sample-chart');
    
    chartContainer.innerHTML = '';
    
    symptoms.forEach(symptom => {
        const avg = entries.reduce((sum, e) => sum + (e.symptoms?.[symptom] || 0), 0) / entries.length;
        
        const barContainer = document.createElement('div');
        barContainer.className = 'bar-container';
        
        const label = document.createElement('span');
        label.textContent = formatSymptomName(symptom);
        
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${avg * 10}%`;
        
        barContainer.appendChild(label);
        barContainer.appendChild(bar);
        chartContainer.appendChild(barContainer);
    });
}

function formatSymptomName(symptom) {
    const names = {
        hotFlashes: 'Hot Flashes',
        nightSweats: 'Night Sweats',
        vaginalDryness: 'Vaginal Dryness',
        jointPain: 'Joint Pain',
        headaches: 'Headaches',
        fatigue: 'Fatigue'
    };
    return names[symptom] || symptom;
}

function updateSleepStats(entries) {
    const avgSleep = entries.reduce((sum, e) => sum + (e.sleep?.hoursSlept || 0), 0) / entries.length;
    const avgQuality = entries.reduce((sum, e) => sum + (e.sleep?.sleepQuality || 0), 0) / entries.length;
    const avgAwakenings = entries.reduce((sum, e) => sum + (e.sleep?.nightAwakenings || 0), 0) / entries.length;
    
    document.getElementById('avgSleep').textContent = avgSleep.toFixed(1);
    document.getElementById('avgSleepQuality').textContent = avgQuality.toFixed(1);
    document.getElementById('avgNightAwakenings').textContent = avgAwakenings.toFixed(1);
}

function updateMoodTrend(entries) {
    if (entries.length < 2) {
        return;
    }
    
    const recent = entries.slice(-7);
    const avgMood = recent.reduce((sum, e) => sum + (e.mood?.rating || 3), 0) / recent.length;
    
    const moodTexts = ['Very Bad', 'Bad', 'Fair', 'Good', 'Excellent'];
    document.querySelector('.trend-detail').textContent = `Most common mood: ${moodTexts[Math.round(avgMood) - 1]}`;
    
    // Simple trend calculation
    const firstHalf = recent.slice(0, Math.floor(recent.length / 2));
    const secondHalf = recent.slice(Math.floor(recent.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, e) => sum + (e.mood?.rating || 3), 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, e) => sum + (e.mood?.rating || 3), 0) / secondHalf.length;
    
    const trendElement = document.querySelector('.trend-indicator');
    const arrowElement = document.querySelector('.trend-arrow');
    const textElement = document.querySelector('.trend-text');
    
    if (secondAvg > firstAvg + 0.5) {
        arrowElement.textContent = '↑';
        textElement.textContent = 'Improving';
    } else if (secondAvg < firstAvg - 0.5) {
        arrowElement.textContent = '↓';
        textElement.textContent = 'Declining';
    } else {
        arrowElement.textContent = '→';
        textElement.textContent = 'Stable';
    }
}

function updateTriggerAnalysis(entries) {
    const triggers = ['stress', 'spicyFood', 'hotWeather', 'alcohol', 'caffeine', 'tightClothing'];
    const triggerList = document.querySelector('.triggers-list');
    
    triggerList.innerHTML = '';
    
    triggers.forEach(trigger => {
        const count = entries.filter(e => e.triggers?.[trigger]).length;
        const percent = Math.round((count / entries.length) * 100);
        
        if (percent > 0) {
            const triggerStat = document.createElement('div');
            triggerStat.className = 'trigger-stat';
            
            const name = document.createElement('span');
            name.className = 'trigger-name';
            name.textContent = formatTriggerName(trigger);
            
            const bar = document.createElement('div');
            bar.className = 'trigger-bar';
            bar.style.width = `${percent}%`;
            
            const percentText = document.createElement('span');
            percentText.className = 'trigger-percent';
            percentText.textContent = `${percent}%`;
            
            triggerStat.appendChild(name);
            triggerStat.appendChild(bar);
            triggerStat.appendChild(percentText);
            triggerList.appendChild(triggerStat);
        }
    });
}

function formatTriggerName(trigger) {
    const names = {
        stress: 'Stress',
        spicyFood: 'Spicy Food',
        hotWeather: 'Hot Weather',
        alcohol: 'Alcohol',
        caffeine: 'Caffeine',
        tightClothing: 'Tight Clothing'
    };
    return names[trigger] || trigger;
}

// Export Functions
function setDateRange(range) {
    const today = new Date();
    
    if (range === 'week') {
        today.setDate(today.getDate() - 7);
        document.getElementById('exportEndDate').value = getTodayString();
        document.getElementById('exportStartDate').value = today.toISOString().split('T')[0];
    } else if (range === 'month') {
        today.setDate(today.getDate() - 30);
        document.getElementById('exportEndDate').value = getTodayString();
        document.getElementById('exportStartDate').value = today.toISOString().split('T')[0];
    } else if (range === 'all') {
        document.getElementById('exportStartDate').value = journalEntries[0]?.date || '';
        document.getElementById('exportEndDate').value = getTodayString();
    }
}

function generateReport() {
    showNotification('Generating report... (Demo mode)', 'info');
    // In production, this would generate a formatted PDF report
}

function exportPDF() {
    showNotification('Preparing PDF download... (Demo mode)', 'info');
    // In production, this would use jsPDF or similar library
}

function exportCSV() {
    if (journalEntries.length === 0) {
        showNotification('No data to export', 'error');
        return;
    }
    
    // Create CSV content
    const headers = ['Date', 'Hot Flashes', 'Night Sweats', 'Sleep Hours', 'Sleep Quality', 'Mood Rating', 'Exercise Minutes', 'Triggers'];
    const rows = journalEntries.map(entry => [
        entry.date,
        entry.symptoms.hotFlashes,
        entry.symptoms.nightSweats,
        entry.sleep.hoursSlept,
        entry.sleep.sleepQuality,
        entry.mood.rating,
        entry.lifestyle.exerciseMinutes,
        Object.entries(entry.triggers).filter(([k, v]) => v).map(([k]) => k).join('; ')
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'menopause-journal.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    
    showNotification('CSV downloaded successfully!', 'success');
}

function printDoctorSummary() {
    window.print();
}

// Notification function (reusing from main script)
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        max-width: 400px;
        ${type === 'success' ? 'background-color: #4CAF50; color: white;' : ''}
        ${type === 'error' ? 'background-color: #f44336; color: white;' : ''}
        ${type === 'info' ? 'background-color: #2196F3; color: white;' : ''}
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);
