const courses = [];
let courseIdCounter = 0;

const gradeMap = {
    'A+': { points: 4.0, label: 'A+' },
    'A': { points: 3.7, label: 'A' },
    'B+': { points: 3.3, label: 'B+' },
    'B': { points: 3.0, label: 'B' },
    'C+': { points: 2.7, label: 'C+' },
    'C': { points: 2.3, label: 'C' },
    'D': { points: 2.0, label: 'D' },
    'F': { points: 0.0, label: 'F' }
};

const gradePointsToLabel = {
    '4.0': 'A+',
    '3.7': 'A',
    '3.3': 'B+',
    '3.0': 'B',
    '2.7': 'C+',
    '2.3': 'C',
    '2.0': 'D',
    '0.0': 'F'
};

const courseForm = document.getElementById('courseForm');
const coursesBody = document.getElementById('coursesBody');
const calculateBtn = document.getElementById('calculateBtn');
const resetBtn = document.getElementById('resetBtn');
const resultSection = document.getElementById('resultSection');
const errorMessage = document.getElementById('errorMessage');
const themeToggle = document.getElementById('themeToggle');
const printBtn = document.getElementById('printBtn');
const exportBtn = document.getElementById('exportBtn');
const courseCount = document.getElementById('courseCount');

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.className = 'bi bi-sun-fill';
    } else {
        icon.className = 'bi bi-moon-fill';
    }
}

themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

courseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    hideError();

    const courseName = document.getElementById('courseName').value.trim();
    const creditHours = parseFloat(document.getElementById('creditHours').value);
    const gradePoints = parseFloat(document.getElementById('grade').value);

    if (!courseName) {
        showError('Please enter a course name.');
        return;
    }

    if (!creditHours || creditHours <= 0) {
        showError('Credit hours must be a positive number.');
        return;
    }

    if (isNaN(gradePoints)) {
        showError('Please select a valid grade.');
        return;
    }

    const gradeLabel = gradePointsToLabel[gradePoints.toFixed(1)];

    const course = {
        id: courseIdCounter++,
        name: courseName,
        credits: creditHours,
        gradePoints: gradePoints,
        gradeLabel: gradeLabel
    };

    courses.push(course);
    addCourseToTable(course);
    courseForm.reset();
    updateCourseCount();
    enableCalculateButton();
    hideResultSection();
});

function addCourseToTable(course) {
    const noCoursesRow = coursesBody.querySelector('.no-courses');
    if (noCoursesRow) {
        noCoursesRow.remove();
    }

    const row = document.createElement('tr');
    row.setAttribute('data-course-id', course.id);
    row.innerHTML = `
        <td>${course.name}</td>
        <td>${course.credits}</td>
        <td>${course.gradeLabel} (${course.gradePoints.toFixed(1)})</td>
        <td>${(course.credits * course.gradePoints).toFixed(2)}</td>
        <td>
            <button class="btn-remove" onclick="removeCourse(${course.id})">
                <i class="bi bi-trash me-1"></i>Remove
            </button>
        </td>
    `;
    coursesBody.appendChild(row);
}

function removeCourse(courseId) {
    const index = courses.findIndex(c => c.id === courseId);
    if (index > -1) {
        courses.splice(index, 1);
        const row = coursesBody.querySelector(`tr[data-course-id="${courseId}"]`);
        if (row) {
            row.remove();
        }
        updateCourseCount();
        
        if (courses.length === 0) {
            coursesBody.innerHTML = `
                <tr class="no-courses">
                    <td colspan="5" class="text-center text-muted">
                        No courses added yet. Add your first course above!
                    </td>
                </tr>
            `;
            disableCalculateButton();
            hideResultSection();
        }
    }
}

function updateCourseCount() {
    courseCount.textContent = `${courses.length} Course${courses.length !== 1 ? 's' : ''}`;
}

function enableCalculateButton() {
    if (courses.length > 0) {
        calculateBtn.disabled = false;
    }
}

function disableCalculateButton() {
    calculateBtn.disabled = true;
}

calculateBtn.addEventListener('click', () => {
    if (courses.length === 0) {
        showError('Please add at least one course before calculating CGPA.');
        return;
    }

    hideError();
    calculateCGPA();
});

function calculateCGPA() {
    let totalCredits = 0;
    let totalWeightedGradePoints = 0;

    courses.forEach(course => {
        totalCredits += course.credits;
        totalWeightedGradePoints += (course.credits * course.gradePoints);
    });

    const cgpa = totalWeightedGradePoints / totalCredits;

    document.getElementById('totalCredits').textContent = totalCredits.toFixed(1);
    document.getElementById('totalGradePoints').textContent = totalWeightedGradePoints.toFixed(2);
    document.getElementById('cgpaResult').textContent = cgpa.toFixed(2);

    showResultSection();
}

function showResultSection() {
    resultSection.classList.remove('d-none');
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideResultSection() {
    resultSection.classList.add('d-none');
}

resetBtn.addEventListener('click', () => {
    if (courses.length === 0 && resultSection.classList.contains('d-none')) {
        return;
    }

    if (confirm('Are you sure you want to reset all courses and results?')) {
        courses.length = 0;
        courseIdCounter = 0;
        coursesBody.innerHTML = `
            <tr class="no-courses">
                <td colspan="5" class="text-center text-muted">
                    No courses added yet. Add your first course above!
                </td>
            </tr>
        `;
        hideResultSection();
        disableCalculateButton();
        hideError();
        courseForm.reset();
        updateCourseCount();
    }
});

printBtn.addEventListener('click', () => {
    window.print();
});

exportBtn.addEventListener('click', () => {
    let exportText = 'CGPA CALCULATOR - RESULTS\n';
    exportText += '='.repeat(50) + '\n\n';
    exportText += 'COURSE DETAILS:\n';
    exportText += '-'.repeat(50) + '\n';
    
    courses.forEach((course, index) => {
        exportText += `${index + 1}. ${course.name}\n`;
        exportText += `   Credit Hours: ${course.credits}\n`;
        exportText += `   Grade: ${course.gradeLabel} (${course.gradePoints.toFixed(1)})\n`;
        exportText += `   Grade Points: ${(course.credits * course.gradePoints).toFixed(2)}\n\n`;
    });
    
    exportText += '='.repeat(50) + '\n';
    exportText += 'SUMMARY:\n';
    exportText += '-'.repeat(50) + '\n';
    exportText += `Total Credit Hours: ${document.getElementById('totalCredits').textContent}\n`;
    exportText += `Total Grade Points: ${document.getElementById('totalGradePoints').textContent}\n`;
    exportText += `Final CGPA: ${document.getElementById('cgpaResult').textContent}\n`;
    exportText += '='.repeat(50) + '\n';
    exportText += `Generated on: ${new Date().toLocaleString()}\n`;

    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CGPA_Results_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
});

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('d-none');
    errorMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideError() {
    errorMessage.classList.add('d-none');
}

initTheme();
