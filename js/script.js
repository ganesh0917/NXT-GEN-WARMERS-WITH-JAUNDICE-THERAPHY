// Main Script - CURAGENX Hospital Management System
// Coordinates all modules and initializes the application

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

console.log('Starting module imports...');

// Import all modules
import * as auth from './auth.js';
import * as profile from './profile.js';
import * as hospital from './hospital.js';
import * as feedback from './feedback.js';
import * as achievements from './achievements.js';
import * as patients from './patients.js';
import * as monitoring from './monitoring.js';
import * as utils from './utils.js';

console.log('All modules imported successfully');

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyBdHRc1vEwzRV9nnQJDLRqkWiBdRgO3flo",
    authDomain: "neonantal.firebaseapp.com",
    databaseURL: "https://neonantal-default-rtdb.firebaseio.com",
    projectId: "neonantal",
    storageBucket: "neonantal.firebasestorage.app",
    messagingSenderId: "41049372827",
    appId: "1:41049372827:web:0196dcfa7d50fc7c10ee3e",
    measurementId: "G-2F2RC5RY01"
};

const app = initializeApp(firebaseConfig);
const firebaseAuth = getAuth(app);
const firebaseDatabase = getDatabase(app);

console.log('Firebase initialized');

// Initialize all modules with Firebase instances
auth.initializeAuthModule(firebaseAuth, firebaseDatabase);
feedback.initializeFeedbackModule(firebaseDatabase);
monitoring.initializeMonitoringModule(firebaseDatabase);

console.log('Modules initialized with Firebase');

// DOM Elements
// DOM Elements - will be populated in DOMContentLoaded
let loginForm;
let forgotBtn;
let patientCredentialsBtn;
let sidebarBtns;
let passwordModal;

// Initialize application
document.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('CURAGENX Application Starting...');
        console.log('Document ready, DOM fully loaded');
        
        // Query DOM elements after page load
        loginForm = document.getElementById('loginForm');
        forgotBtn = document.querySelector('.forgot-btn');
        patientCredentialsBtn = document.getElementById('patientCredentialsBtn');
        sidebarBtns = document.querySelectorAll('.sidebar-btn');
        passwordModal = document.getElementById('passwordModal');
        
        console.log('DOM elements queried');
        console.log('loginForm:', loginForm ? 'found' : 'NOT FOUND');
        console.log('sidebarBtns count:', sidebarBtns.length);
        
        // Verify pages exist
        const loginPage = document.getElementById('loginPage');
        const dashboardPage = document.getElementById('dashboardPage');
        console.log('loginPage:', loginPage ? 'found' : 'NOT FOUND');
        console.log('dashboardPage:', dashboardPage ? 'found' : 'NOT FOUND');
        
        // Initialize data
        console.log('Initializing data from Firebase...');
        const data = await utils.initializeData(firebaseDatabase);
        console.log('Data received:', { patients: data.patientsData.length, credentials: data.patientCredentialsData.length });
        
        patients.setPatientsData(data.patientsData);
        patients.setPatientCredentialsData(data.patientCredentialsData);
        
        console.log('Data initialized');
        
        // Initialize all modules
        profile.initializeProfileModule();
        hospital.initializeHospitalModule();
        achievements.initializeAchievementsModule();
        patients.initializePatientsModule();
        
        // Populate initial data
        patients.populatePatientsTable();
        console.log('Patients table populated');
        
        // Setup event listeners
        setupEventListeners();
        
        console.log('Event listeners setup complete');
        
        // Check authentication
        auth.checkAuthState();
        
        console.log('CURAGENX Application Ready - All systems initialized');
    } catch (error) {
        console.error('CRITICAL ERROR during initialization:', error);
        console.error('Stack trace:', error.stack);
    }
});

// Setup all event listeners
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabName = e.currentTarget.getAttribute('data-tab');
            auth.switchTab(tabName);
        });
    });

    // Login form
    if (loginForm) {
        console.log('Login form found, attaching submit handler');
        loginForm.addEventListener('submit', auth.handleLogin);
    } else {
        console.error('Login form NOT found!');
    }
    
    // Sign-up form
    const signupForm = document.getElementById('signupForm');
    console.log('Signup form element:', signupForm);
    if (signupForm) {
        console.log('Adding submit handler to signup form');
        signupForm.addEventListener('submit', auth.handleSignUp);
    } else {
        console.error('SIGNUP FORM NOT FOUND!');
    }
    
    // Also add click handler directly to signup button as backup
    const signupBtn = document.querySelector('.signup-btn');
    console.log('Signup button element:', signupBtn);
    if (signupBtn) {
        console.log('Adding click handler to signup button');
        signupBtn.addEventListener('click', (e) => {
            console.log('Signup button clicked!');
            // Let form submit naturally
        });
    }
    
    // Google Sign-In Button
    const googleSignInBtn = document.getElementById('googleSignInBtn');
    if (googleSignInBtn) {
        googleSignInBtn.addEventListener('click', auth.handleGoogleSignIn);
    }
    
    // Sidebar buttons
    sidebarBtns.forEach(btn => {
        btn.addEventListener('click', handleSidebarClick);
    });

    // Logout buttons
    const logoutBtns = document.querySelectorAll('#logoutBtn, .logout-btn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', auth.handleLogout);
    });

    // Forgot Password button
    if (forgotBtn) {
        forgotBtn.addEventListener('click', auth.handleForgotPassword);
    }
    
    // Feedback submit button
    const feedbackSubmitBtn = document.querySelector('.feedback-form .submit-btn');
    if (feedbackSubmitBtn) {
        feedbackSubmitBtn.addEventListener('click', feedback.handleFeedbackSubmit);
    }

    // Patient Credentials Button
    if (patientCredentialsBtn) {
        patientCredentialsBtn.addEventListener('click', monitoring.openPasswordModal);
    }

    // Modal close buttons
    const modalCloseButtons = document.querySelectorAll('.modal-close');
    modalCloseButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Modal cancel buttons
    const cancelButtons = document.querySelectorAll('.modal-btn.cancel-btn');
    cancelButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Password Modal Submit
    const passwordModalSubmitBtn = passwordModal.querySelector('.modal-btn.submit-btn');
    if (passwordModalSubmitBtn) {
        passwordModalSubmitBtn.addEventListener('click', monitoring.verifyPatientPassword);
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

// Handle Sidebar Navigation
function handleSidebarClick(e) {
    const btn = e.currentTarget;
    const section = btn.getAttribute('data-section');

    if (section === 'logout') {
        auth.handleLogout();
        return;
    }

    const sectionMap = {
        'profile': () => profile.showProfileSection(),
        'hospital': () => hospital.showHospitalSection(),
        'feedback': () => feedback.showFeedbackSection(),
        'achievements': () => achievements.showAchievementsSection(),
        'patients': () => patients.showPatientDetailsSection()
    };

    if (sectionMap[section]) {
        sectionMap[section]();
    }
}

// Global functions for inline onclick handlers
window.viewPatientDetails = (patientId) => {
    patients.viewPatientDetails(patientId);
};

window.openMonitoringModal = async (patientId) => {
    await monitoring.openMonitoringModal(patientId);
};

// Initialize Firebase logging
console.log('Firebase initialized successfully');
console.log('Database URL:', firebaseDatabase.app.options.databaseURL);
console.log('Project ID:', firebaseDatabase.app.options.projectId);
