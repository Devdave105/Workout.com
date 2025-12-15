let workouts = [];
let editingId = null;

const categoryImages = {
    'Chest': 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80',
    'Back': 'https://images.unsplash.com/photo-1605296867424-35fc25c9212a?w=800&q=80',
    'Legs': 'https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=800&q=80',
    'Arms': 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&q=80',
    'Shoulders': 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=80',
    'Cardio': 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&q=80',
    'Core': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80'
};

document.addEventListener('DOMContentLoaded', function() {
    loadWorkouts();
    setTodayDate();
    attachEventListeners();
    updateStats();
    renderWorkouts();
});

function loadWorkouts() {
    const saved = localStorage.getItem('workouts');
    if (saved) {
        workouts = JSON.parse(saved);
    }
}

function saveWorkouts() {
    localStorage.setItem('workouts', JSON.stringify(workouts));
}

function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('workoutDate').value = today;
}

function attachEventListeners() {
    document.getElementById('workoutForm').addEventListener('submit', handleSubmit);
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('filterCategory').addEventListener('change', handleFilter);
    document.getElementById('clearAll').addEventListener('click', handleClearAll);
    document.getElementById('hamburger').addEventListener('click', toggleMenu);
    document.getElementById('exportBtn').addEventListener('click', exportData);
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                toggleMenu();
            }
        });
    });
}

function toggleMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
}

function handleSubmit(e) {
    e.preventDefault();

    const workout = {
        id: editingId || Date.now(),
        exerciseName: document.getElementById('exerciseName').value,
        category: document.getElementById('category').value,
        sets: parseInt(document.getElementById('sets').value),
        reps: parseInt(document.getElementById('reps').value),
        weight: parseFloat(document.getElementById('weight').value) || 0,
        date: document.getElementById('workoutDate').value,
        notes: document.getElementById('notes').value
    };

    if (editingId) {
        const index = workouts.findIndex(w => w.id === editingId);
        workouts[index] = workout;
        editingId = null;
        document.getElementById('btnText').textContent = 'Add Workout';
    } else {
        workouts.unshift(workout);
    }

    saveWorkouts();
    updateStats();
    renderWorkouts();
    document.getElementById('workoutForm').reset();
    setTodayDate();
}

function renderWorkouts(filteredWorkouts) {
    const workoutsList = document.getElementById('workoutsList');
    const toRender = filteredWorkouts || workouts;

    if (toRender.length === 0) {
        workoutsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                    </svg>
                </div>
                <p>No workouts found. Start tracking your progress!</p>
            </div>`;
        return;
    }

    workoutsList.innerHTML = toRender.map(workout => {
        const categoryImage = categoryImages[workout.category] || categoryImages['Chest'];
        const totalVolume = (workout.sets * workout.reps * workout.weight).toFixed(1);
        
        return `
        <div class="workout-card">
            <div class="workout-image">
                <img src="${categoryImage}" alt="${workout.category}" loading="lazy">
                <div class="workout-image-overlay"></div>
            </div>
            <div class="workout-info">
                <div class="workout-header">
                    <div class="workout-name">${workout.exerciseName}</div>
                    <span class="category-badge">${workout.category}</span>
                </div>
                <div class="workout-details">
                    <div class="detail-item">
                        <span class="detail-label">Sets</span>
                        <span class="detail-value">${workout.sets}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Reps</span>
                        <span class="detail-value">${workout.reps}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Weight</span>
                        <span class="detail-value">${workout.weight} kg</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Volume</span>
                        <span class="detail-value">${totalVolume} kg</span>
                    </div>
                </div>
                <div class="workout-date">${formatDate(workout.date)}</div>
                ${workout.notes ? `<div class="workout-notes">${workout.notes}</div>` : ''}
            </div>
            <div class="workout-actions">
                <button class="action-btn edit-btn" onclick="editWorkout(${workout.id})">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteWorkout(${workout.id})">Delete</button>
            </div>
        </div>
    `}).join('');
}

function editWorkout(id) {
    const workout = workouts.find(w => w.id === id);
    if (!workout) return;

    document.getElementById('exerciseName').value = workout.exerciseName;
    document.getElementById('category').value = workout.category;
    document.getElementById('sets').value = workout.sets;
    document.getElementById('reps').value = workout.reps;
    document.getElementById('weight').value = workout.weight;
    document.getElementById('workoutDate').value = workout.date;
    document.getElementById('notes').value = workout.notes || '';

    editingId = id;
    document.getElementById('btnText').textContent = 'Update Workout';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteWorkout(id) {
    if (!confirm('Are you sure you want to delete this workout?')) return;

    workouts = workouts.filter(w => w.id !== id);
    saveWorkouts();
    updateStats();
    renderWorkouts();
}

function handleClearAll() {
    if (!confirm('Are you sure you want to delete all workouts? This action cannot be undone.')) return;

    workouts = [];
    saveWorkouts();
    updateStats();
    renderWorkouts();
}

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filtered = workouts.filter(w => 
        w.exerciseName.toLowerCase().includes(searchTerm) ||
        w.category.toLowerCase().includes(searchTerm) ||
        (w.notes && w.notes.toLowerCase().includes(searchTerm))
    );
    renderWorkouts(filtered);
}

function handleFilter(e) {
    const category = e.target.value;
    if (category === 'all') {
        renderWorkouts();
    } else {
        const filtered = workouts.filter(w => w.category === category);
        renderWorkouts(filtered);
    }
}

function updateStats() {
    document.getElementById('totalWorkouts').textContent = workouts.length;
    
    const totalExercises = workouts.reduce((sum, w) => sum + (w.sets * w.reps), 0);
    document.getElementById('totalExercises').textContent = totalExercises;

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const thisWeek = workouts.filter(w => new Date(w.date) >= oneWeekAgo).length;
    document.getElementById('thisWeek').textContent = thisWeek;

    const totalVolume = workouts.reduce((sum, w) => sum + (w.sets * w.reps * w.weight), 0);
    document.getElementById('totalVolume').textContent = totalVolume.toFixed(0);

    const streak = calculateStreak();
    document.getElementById('streak').textContent = streak;
}

function calculateStreak() {
    if (workouts.length === 0) return 0;
    
    const sortedDates = [...new Set(workouts.map(w => w.date))].sort().reverse();
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    let currentDate = new Date(today);
    
    for (let date of sortedDates) {
        const workoutDate = new Date(date);
        const diffDays = Math.floor((currentDate - workoutDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === streak) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else if (diffDays > streak) {
            break;
        }
    }
    
    return streak;
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function exportData() {
    if (workouts.length === 0) {
        alert('No workouts to export!');
        return;
    }

    const csvContent = convertToCSV(workouts);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'workout-log-' + new Date().toISOString().split('T')[0] + '.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function convertToCSV(data) {
    const headers = ['Date', 'Exercise', 'Category', 'Sets', 'Reps', 'Weight (kg)', 'Volume (kg)', 'Notes'];
    const rows = data.map(w => [
        w.date,
        w.exerciseName,
        w.category,
        w.sets,
        w.reps,
        w.weight,
        (w.sets * w.reps * w.weight).toFixed(1),
        w.notes || ''
    ]);
    
    const csvRows = [headers, ...rows].map(row => 
        row.map(cell => '"' + cell + '"').join(',')
    );
    
    return csvRows.join('\n');
}