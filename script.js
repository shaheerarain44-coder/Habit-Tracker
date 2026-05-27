const state = {
    habits: [],
    completions: {},
    currentWeekOffset: 0
};

// Get Monday of the week for any date
function getMonday(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const mon = new Date(d.setDate(diff));
    return mon;
}

// Format date to YYYY-MM-DD
function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Get 7 days starting from Monday of target week
function getWeekDays(offset) {
    const monday = getMonday(new Date());
    monday.setDate(monday.getDate() + (offset * 7));
    
    const days = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        days.push(d);
    }
    return days;
}

function calculateStreak(habitId) {
    let streak = 0;
    let d = new Date();
    const todayStr = formatDate(d);
    
    // If today not checked, start from yesterday
    if (!state.completions[habitId + '_' + todayStr]) {
        d.setDate(d.getDate() - 1);
    }
    
    while (true) {
        const str = formatDate(d);
        if (state.completions[habitId + '_' + str]) {
            streak++;
            d.setDate(d.getDate() - 1);
        } else {
            break;
        }
    }
    return streak;
}

function saveData() {
    localStorage.setItem('habits', JSON.stringify(state.habits));
    localStorage.setItem('completions', JSON.stringify(state.completions));
}

function loadData() {
    const h = localStorage.getItem('habits');
    const c = localStorage.getItem('completions');
    if (h) state.habits = JSON.parse(h);
    if (c) state.completions = JSON.parse(c);
}

function render() {
    const grid = document.getElementById('habitGrid');
    const weekLabel = document.getElementById('weekLabel');
    const emptyState = document.getElementById('emptyState');
    
    grid.innerHTML = '';
    
    const days = getWeekDays(state.currentWeekOffset);
    const todayStr = formatDate(new Date());
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    // Update week label
    const startStr = days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endStr = days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    weekLabel.textContent = startStr + ' - ' + endStr;
    
    // 1. Render Header Row
    const headerNames = ['Habit', ...dayNames, 'Streak', ''];
    
    headerNames.forEach((name, index) => {
        const cell = document.createElement('div');
        cell.className = 'grid-header';
        
        const isToday = index - 1 === days.findIndex(d => formatDate(d) === todayStr);
        
        if (index > 0 && index < 8) {
            // Check if this column is today
            const dayIndex = index - 1;
            if (formatDate(days[dayIndex]) === todayStr) {
                cell.classList.add('is-today');
            }
            
            cell.innerHTML = `<div>${name}</div><div>${days[dayIndex].getDate()}</div>`;
        } else {
            cell.textContent = name;
        }
        
        grid.appendChild(cell);
    });
    
    // 2. Handle Empty State
    if (state.habits.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        
        // 3. Render Habits
        state.habits.forEach(habit => {
            // Name
            const nameDiv = document.createElement('div');
            nameDiv.className = 'habit-name-cell';
            nameDiv.textContent = habit.name;
            grid.appendChild(nameDiv);
            
            // Checkboxes for 7 days
            days.forEach((day, i) => {
                const dateStr = formatDate(day);
                const cell = document.createElement('div');
                cell.className = 'checkbox-cell';
                
                if (dateStr === todayStr) {
                    cell.classList.add('is-today');
                }
                
                const key = habit.id + '_' + dateStr;
                const isChecked = state.completions[key];
                const isFuture = day > new Date();
                
                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.checked = !!isChecked;
                checkbox.disabled = isFuture;
                
                checkbox.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        state.completions[key] = true;
                    } else {
                        delete state.completions[key];
                    }
                    saveData();
                    render();
                });
                
                cell.appendChild(checkbox);
                grid.appendChild(cell);
            });
            
            // Streak
            const streak = calculateStreak(habit.id);
            const streakDiv = document.createElement('div');
            streakDiv.className = 'streak-cell';
            streakDiv.textContent = streak > 0 ? '🔥 ' + streak : '0';
            grid.appendChild(streakDiv);
            
            // Delete Button
            const delDiv = document.createElement('div');
            delDiv.className = 'actions-cell';
            const btn = document.createElement('button');
            btn.className = 'delete-btn';
            btn.innerHTML = '×';
            btn.onclick = () => {
                if (confirm('Delete "' + habit.name + '"?')) {
                    state.habits = state.habits.filter(h => h.id !== habit.id);
                    saveData();
                    render();
                }
            };
            delDiv.appendChild(btn);
            grid.appendChild(delDiv);
        });
    }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    
    // Add habit button
    document.getElementById('addHabitBtn').addEventListener('click', () => {
        const input = document.getElementById('newHabitInput');
        const name = input.value.trim();
        if (name) {
            state.habits.push({ id: Date.now().toString(), name });
            input.value = '';
            saveData();
            render();
        }
    });
    
    // Enter key to add
    document.getElementById('newHabitInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') document.getElementById('addHabitBtn').click();
    });
    
    // Navigation
    document.getElementById('prevWeekBtn').addEventListener('click', () => {
        state.currentWeekOffset--;
        render();
    });
    
    document.getElementById('nextWeekBtn').addEventListener('click', () => {
        state.currentWeekOffset++;
        render();
    });
    
    document.getElementById('todayBtn').addEventListener('click', () => {
        state.currentWeekOffset = 0;
        render();
    });
    
    render();
});