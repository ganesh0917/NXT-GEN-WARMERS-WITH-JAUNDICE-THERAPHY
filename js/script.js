// Patient data
const patientsData = [
    { id: 1, name: 'Arjun Singh', age: 3, issues: 'Jaundice, Low Birth Weight' },
    { id: 2, name: 'Ananya Sharma', age: 5, issues: 'Respiratory Issues' },
    { id: 3, name: 'Rohan Patel', age: 2, issues: 'Jaundice' },
    { id: 4, name: 'Priya Kapoor', age: 7, issues: 'Low Birth Weight, Feeding Issues' },
    { id: 5, name: 'Vikram Kumar', age: 4, issues: 'Infection Risk' },
    { id: 6, name: 'Kavya Verma', age: 6, issues: 'Jaundice, Phototherapy' },
    { id: 7, name: 'Aditya Nair', age: 1, issues: 'Critical - Respiratory Support' },
    { id: 8, name: 'Divya Rao', age: 8, issues: 'Low Blood Sugar' },
    { id: 9, name: 'Nikhil Gupta', age: 3, issues: 'Jaundice, Bilirubin Levels High' },
    { id: 10, name: 'Sadhvi Joshi', age: 5, issues: 'Low Birth Weight, Monitoring' }
];

// Patient Credentials Data
const patientCredentialsData = [
    { id: 1, infantName: 'Arjun Singh', daysSinceBorn: 3, conditions: 'Jaundice, Low Birth Weight', parameters: 'Temp: 36.5°C, O2: 98%, Humidity: 65%' },
    { id: 2, infantName: 'Ananya Sharma', daysSinceBorn: 5, conditions: 'Respiratory Issues', parameters: 'Temp: 36.8°C, O2: 95%, Humidity: 68%' },
    { id: 3, infantName: 'Rohan Patel', daysSinceBorn: 2, conditions: 'Jaundice', parameters: 'Temp: 36.2°C, O2: 99%, Humidity: 62%' },
    { id: 4, infantName: 'Priya Kapoor', daysSinceBorn: 7, conditions: 'Low Birth Weight, Feeding Issues', parameters: 'Temp: 36.7°C, O2: 97%, Humidity: 64%' },
    { id: 5, infantName: 'Vikram Kumar', daysSinceBorn: 4, conditions: 'Infection Risk', parameters: 'Temp: 36.9°C, O2: 98%, Humidity: 66%' },
    { id: 6, infantName: 'Kavya Verma', daysSinceBorn: 6, conditions: 'Jaundice, Phototherapy', parameters: 'Temp: 36.6°C, O2: 99%, Humidity: 63%' },
    { id: 7, infantName: 'Aditya Nair', daysSinceBorn: 1, conditions: 'Critical - Respiratory Support', parameters: 'Temp: 37.0°C, O2: 94%, Humidity: 70%' },
    { id: 8, infantName: 'Divya Rao', daysSinceBorn: 8, conditions: 'Low Blood Sugar', parameters: 'Temp: 36.4°C, O2: 98%, Humidity: 65%' },
    { id: 9, infantName: 'Nikhil Gupta', daysSinceBorn: 3, conditions: 'Jaundice, Bilirubin Levels High', parameters: 'Temp: 36.8°C, O2: 96%, Humidity: 67%' },
    { id: 10, infantName: 'Sadhvi Joshi', daysSinceBorn: 5, conditions: 'Low Birth Weight, Monitoring', parameters: 'Temp: 36.5°C, O2: 99%, Humidity: 64%' }
];

// Sensor readings data (simulating STM32 data coming from ESP32)
const sensorReadings = {
    humidity: 65,
    temperature: 36.8,
    oxygen: 98
};

// DOM Elements
const loginForm = document.getElementById('loginForm');
const passwordInput = document.getElementById('password');
const usernameInput = document.getElementById('username');
const errorMessage = document.getElementById('errorMessage');
const loginPage = document.getElementById('loginPage');
const dashboardPage = document.getElementById('dashboardPage');
const sidebarBtns = document.querySelectorAll('.sidebar-btn');
const contentSections = document.querySelectorAll('.content-section');
const logoutBtns = document.querySelectorAll('#logoutBtn, .logout-btn');
const forgotBtn = document.querySelector('.forgot-btn');
const feedbackSubmitBtn = document.querySelector('.submit-btn');
const patientsTableBody = document.getElementById('patientsTableBody');
const patientCredentialsBtn = document.getElementById('patientCredentialsBtn');
const passwordModal = document.getElementById('passwordModal');
const patientMonitoringModal = document.getElementById('patientMonitoringModal');
const credentialsPasswordInput = document.getElementById('credentialsPassword');
const credentialsError = document.getElementById('credentialsError');
const patientCredentialsTableBody = document.getElementById('patientCredentialsTableBody');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Firebase to initialize
    waitForFirebase(() => {
        console.log('Firebase is ready, initializing app...');
        populatePatientsTable();
        setupEventListeners();
        loadDataFromFirebase();
    });
});

// Wait for Firebase to be initialized
function waitForFirebase(callback) {
    if (typeof firebase !== 'undefined' && firebase.apps.length > 0) {
        callback();
    } else {
        setTimeout(() => waitForFirebase(callback), 100);
    }
}

// Setup Event Listeners
function setupEventListeners() {
    loginForm.addEventListener('submit', handleLogin);
    
    sidebarBtns.forEach(btn => {
        btn.addEventListener('click', handleSidebarClick);
    });

    logoutBtns.forEach(btn => {
        btn.addEventListener('click', handleLogout);
    });

    forgotBtn.addEventListener('click', handleForgotPassword);
    
    if (feedbackSubmitBtn) {
        feedbackSubmitBtn.addEventListener('click', handleFeedbackSubmit);
    }

    // Patient Credentials Button
    if (patientCredentialsBtn) {
        patientCredentialsBtn.addEventListener('click', openPasswordModal);
    }

    // Modal close buttons
    const modalCloseButtons = document.querySelectorAll('.modal-close');
    modalCloseButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            modal.classList.remove('active');
        });
    });

    // Modal cancel buttons
    const cancelButtons = document.querySelectorAll('.modal-btn.cancel-btn');
    cancelButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            modal.classList.remove('active');
        });
    });

    // Password Modal Submit
    const passwordModalSubmitBtn = passwordModal.querySelector('.modal-btn.submit-btn');
    if (passwordModalSubmitBtn) {
        passwordModalSubmitBtn.addEventListener('click', verifyPatientPassword);
    }

    // Close modal on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// Handle Login
function handleLogin(e) {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    // Clear error message
    errorMessage.textContent = '';

    // Validate inputs
    if (!username || !password) {
        errorMessage.textContent = 'Please enter both username and password';
        return;
    }

    // Check password
    if (password === 'SASI') {
        // Login successful
        loginPage.classList.remove('active');
        dashboardPage.classList.add('active');
        
        // Store user session
        sessionStorage.setItem('loggedInUser', username);
        
        // Reset form
        loginForm.reset();
        errorMessage.textContent = '';
    } else {
        // Invalid password
        errorMessage.textContent = 'Invalid Password. Please try again.';
        passwordInput.value = '';
        passwordInput.focus();
    }
}

// Handle Sidebar Click
function handleSidebarClick(e) {
    const btn = e.currentTarget;
    const section = btn.getAttribute('data-section');

    // Remove active class from all buttons and sections
    sidebarBtns.forEach(b => b.classList.remove('active'));
    contentSections.forEach(s => s.classList.remove('active'));

    // Add active class to clicked button
    btn.classList.add('active');

    // Show corresponding section
    if (section === 'logout') {
        handleLogout();
        return;
    }

    const sectionMap = {
        'profile': 'profileSection',
        'hospital': 'hospitalSection',
        'feedback': 'feedbackSection',
        'achievements': 'achievementsSection',
        'patients': 'patientSection'
    };

    const sectionId = sectionMap[section];
    if (sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
        }
    }
}

// Handle Logout
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session
        sessionStorage.removeItem('loggedInUser');

        // Switch pages
        dashboardPage.classList.remove('active');
        loginPage.classList.add('active');

        // Reset sidebar
        sidebarBtns.forEach(btn => btn.classList.remove('active'));
        contentSections.forEach(section => section.classList.remove('active'));

        // Show profile section as default
        document.getElementById('profileSection').classList.add('active');
        document.querySelector('[data-section="profile"]').classList.add('active');

        // Reset form
        loginForm.reset();
        errorMessage.textContent = '';
    }
}

// Handle Forgot Password
function handleForgotPassword() {
    alert('Password reset link has been sent to your registered email address.\n\nHint: The password is "SASI"');
}

// Populate Patients Table
function populatePatientsTable() {
    patientsTableBody.innerHTML = '';

    patientsData.forEach((patient, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${patient.name}</td>
            <td>${patient.age}</td>
            <td>${patient.issues}</td>
            <td>
                <button class="action-btn" onclick="viewPatientDetails(${patient.id})">View</button>
            </td>
        `;
        patientsTableBody.appendChild(row);
    });
}

// Populate Patient Credentials Table
function populatePatientCredentialsTable() {
    patientCredentialsTableBody.innerHTML = '';

    patientCredentialsData.forEach((patient, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${patient.infantName}</td>
            <td>${patient.daysSinceBorn}</td>
            <td>${patient.conditions}</td>
            <td>${patient.parameters}</td>
            <td>
                <button class="action-btn" onclick="openMonitoringModal(${patient.id})">View</button>
            </td>
        `;
        patientCredentialsTableBody.appendChild(row);
    });
}

// View Patient Details
function viewPatientDetails(patientId) {
    const patient = patientsData.find(p => p.id === patientId);
    if (patient) {
        alert(`Patient Details:\n\nName: ${patient.name}\nAge: ${patient.age} days\nIssues: ${patient.issues}\n\nFull medical records and treatment details can be accessed from the system.`);
    }
}

// Handle Feedback Submit
function handleFeedbackSubmit() {
    const feedbackType = document.getElementById('feedbackType').value;
    const feedbackText = document.getElementById('feedbackText').value.trim();

    if (feedbackType === 'Select type...' || !feedbackText) {
        alert('Please select a feedback type and enter your feedback');
        return;
    }

    alert('Thank you for your feedback!\nYour feedback has been successfully submitted.');
    
    // Clear form
    document.getElementById('feedbackType').value = 'Select type...';
    document.getElementById('feedbackText').value = '';
}

// Open Password Modal
function openPasswordModal() {
    credentialsError.textContent = '';
    credentialsPasswordInput.value = '';
    passwordModal.classList.add('active');
    credentialsPasswordInput.focus();
}

// Verify Patient Password
function verifyPatientPassword() {
    const password = credentialsPasswordInput.value;
    credentialsError.textContent = '';

    if (!password) {
        credentialsError.textContent = 'Please enter password';
        return;
    }

    if (password === 'SASI') {
        passwordModal.classList.remove('active');
        
        // Show patient credentials section
        sidebarBtns.forEach(b => b.classList.remove('active'));
        contentSections.forEach(s => s.classList.remove('active'));
        
        document.getElementById('patientCredentialsSection').classList.add('active');
        populatePatientCredentialsTable();
    } else {
        credentialsError.textContent = 'Invalid password. Please try again.';
        credentialsPasswordInput.value = '';
        credentialsPasswordInput.focus();
    }
}

// Open Monitoring Modal
function openMonitoringModal(patientId) {
    const patient = patientCredentialsData.find(p => p.id === patientId);
    if (patient) {
        document.getElementById('monitoringPatientName').textContent = `Patient Monitoring - ${patient.infantName}`;
        
        // Initialize sensor monitoring with Firebase
        initializeSensorMonitoring(patientId);
        
        // For demonstration, also show simulated data
        const simulatedData = simulateSensorData();
        updateSensorDisplay(simulatedData);
        
        // In production, connect to actual ESP32 webcam
        // connectToESP32Webcam('192.168.1.100'); // Replace with actual ESP32 IP
        
        // Update last update time
        document.getElementById('lastUpdate').textContent = 'Just now';
        
        patientMonitoringModal.classList.add('active');
    }
}

// Show patient details on page load
window.addEventListener('load', () => {
    // Automatically show profile section and make it active
    const profileSection = document.getElementById('profileSection');
    const profileBtn = document.querySelector('[data-section="profile"]');
    
    if (profileSection && profileBtn) {
        profileSection.classList.add('active');
        profileBtn.classList.add('active');
    }
});

// Load data from Firebase
async function loadDataFromFirebase() {
    try {
        // Load all patients
        const allPatients = await getAllPatients();
        console.log('All patients from Firebase:', allPatients);
        
        // Load hospital details
        const hospitalData = await getHospitalDetails();
        console.log('Hospital details from Firebase:', hospitalData);
        
        // Update UI with Firebase data if available
        if (hospitalData) {
            updateHospitalUI(hospitalData);
        }
    } catch (error) {
        console.error('Error loading data from Firebase:', error);
    }
}

// Update Hospital UI with Firebase data
function updateHospitalUI(data) {
    if (data.name) {
        // Update hospital name in the UI
        const hospitalInfoRows = document.querySelectorAll('.hospital-info .info-row p');
        if (hospitalInfoRows.length > 0) {
            hospitalInfoRows[0].textContent = data.name;
        }
    }
}

// Save Feedback with Firebase
async function handleFeedbackSubmit() {
    const feedbackType = document.getElementById('feedbackType').value;
    const feedbackText = document.getElementById('feedbackText').value.trim();

    if (feedbackType === 'Select type...' || !feedbackText) {
        alert('Please select a feedback type and enter your feedback');
        return;
    }

    // Save to Firebase
    const feedbackData = {
        type: feedbackType,
        message: feedbackText,
        timestamp: new Date().toISOString(),
        doctor: sessionStorage.getItem('loggedInUser') || 'Unknown'
    };

    const success = await saveFeedback(feedbackData);
    
    if (success) {
        alert('Thank you for your feedback!\nYour feedback has been successfully submitted.');
    } else {
        alert('Error submitting feedback. Please try again.');
    }
    
    // Clear form
    document.getElementById('feedbackType').value = 'Select type...';
    document.getElementById('feedbackText').value = '';
}