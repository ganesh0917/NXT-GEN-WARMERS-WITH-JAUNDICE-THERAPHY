// Authentication Module
import { signInWithEmailAndPassword, signOut, signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { ref, set } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

let auth, database;

// Initialize auth module with Firebase instances
export function initializeAuthModule(firebaseAuth, firebaseDatabase) {
    auth = firebaseAuth;
    database = firebaseDatabase;
}

// Switch tabs in login/signup
export function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    const tabContent = document.getElementById(tabName);
    if (tabContent) {
        tabContent.classList.add('active');
    }
    
    // Mark button as active
    const tabBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (tabBtn) {
        tabBtn.classList.add('active');
    }
}

// Handle Login
export async function handleLogin(e) {
    e.preventDefault();
    console.log('Login form submitted');

    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('errorMessage');
    const loginPage = document.getElementById('loginPage');
    const dashboardPage = document.getElementById('dashboardPage');
    const loginForm = document.getElementById('loginForm');

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    console.log('Username:', username);
    console.log('Password entered:', password.length, 'characters');

    // Clear error message
    errorMessage.textContent = '';

    // Validate inputs
    if (!username || !password) {
        errorMessage.textContent = 'Please enter both username and password';
        console.log('Validation failed: empty username or password');
        return;
    }

    try {
        // Create email format from username
        const email = `${username}@neonantal.com`;
        
        // Attempt Firebase authentication
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        // Login successful
        console.log('Firebase login successful');
        loginPage.classList.remove('active');
        dashboardPage.classList.add('active');
        
        // Store user session
        sessionStorage.setItem('loggedInUser', username);
        
        // Reset form
        loginForm.reset();
        errorMessage.textContent = '';
        
        console.log('Firebase login successful:', userCredential.user.email);
    } catch (firebaseError) {
        // Firebase authentication failed, fall back to local password check
        console.warn('Firebase authentication error:', firebaseError.message);
        console.log('Attempting local authentication with password:', password.toUpperCase());
        
        // Local fallback authentication (case-insensitive)
        if (password.toUpperCase() === 'SASI') {
            // Login successful with fallback
            console.log('Local authentication successful!');
            loginPage.classList.remove('active');
            dashboardPage.classList.add('active');
            
            console.log('LoginPage active?', loginPage.classList.contains('active'));
            console.log('DashboardPage active?', dashboardPage.classList.contains('active'));
            
            // Store user session
            sessionStorage.setItem('loggedInUser', username);
            
            // Reset form
            loginForm.reset();
            errorMessage.textContent = '';
            
            console.log('Local authentication successful');
        } else {
            // Invalid password
            console.log('Invalid password entered');
            errorMessage.textContent = 'Invalid Password. Please try again. (Hint: Password is case-insensitive)';
            passwordInput.value = '';
            passwordInput.focus();
        }
    }
}

// Handle Sign Up
export async function handleSignUp(e) {
    e.preventDefault();

    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    const signupErrorMessage = document.getElementById('signupErrorMessage');

    // Clear error message
    signupErrorMessage.textContent = '';

    // Validate inputs
    if (!email || !password || !confirmPassword) {
        signupErrorMessage.textContent = 'Please fill in all fields';
        return;
    }

    if (password !== confirmPassword) {
        signupErrorMessage.textContent = 'Passwords do not match';
        return;
    }

    if (password.length < 6) {
        signupErrorMessage.textContent = 'Password must be at least 6 characters';
        return;
    }

    try {
        // Create user with Firebase
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Store user data in Firebase
        const userId = userCredential.user.uid;
        await set(ref(database, 'users/' + userId), {
            email: email,
            createdAt: new Date().toISOString()
        });

        signupErrorMessage.style.color = '#2ecc71';
        signupErrorMessage.textContent = 'Account created successfully! Please login.';
        
        // Reset form
        document.getElementById('signupForm').reset();
        
        // Switch to login tab after 2 seconds
        setTimeout(() => {
            switchTab('login-tab');
        }, 2000);

        console.log('User registered successfully:', email);
    } catch (error) {
        signupErrorMessage.textContent = error.message || 'Sign up failed. Please try again.';
        console.error('Sign-up error:', error);
    }
}

// Handle Google Sign-In
export async function handleGoogleSignIn() {
    try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        const loginPage = document.getElementById('loginPage');
        const dashboardPage = document.getElementById('dashboardPage');
        
        // Display Gmail ID
        const userEmailElement = document.getElementById('userEmail');
        if (userEmailElement) {
            userEmailElement.textContent = `Signed in as: ${user.email}`;
        }
        
        // Store user session
        sessionStorage.setItem('loggedInUser', user.email);
        sessionStorage.setItem('userDisplayName', user.displayName || '');
        
        // Switch to dashboard
        loginPage.classList.remove('active');
        dashboardPage.classList.add('active');
        
        // Show logout button
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.style.display = 'block';
        }
        
        console.log('Google Sign-In successful:', user.email);
    } catch (error) {
        console.error('Google Sign-In error:', error);
        document.getElementById('errorMessage').textContent = 'Google Sign-In failed. Please try again.';
    }
}

// Handle Logout
export async function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        try {
            // Firebase logout
            await signOut(auth);
            console.log('Firebase logout successful');
        } catch (error) {
            console.warn('Firebase logout error:', error.message);
        }
        
        const loginPage = document.getElementById('loginPage');
        const dashboardPage = document.getElementById('dashboardPage');
        const sidebarBtns = document.querySelectorAll('.sidebar-btn');
        const contentSections = document.querySelectorAll('.content-section');
        const loginForm = document.getElementById('loginForm');
        const errorMessage = document.getElementById('errorMessage');
        
        // Clear session
        sessionStorage.removeItem('loggedInUser');
        sessionStorage.removeItem('userDisplayName');

        // Reset user email display
        const userEmailElement = document.getElementById('userEmail');
        if (userEmailElement) {
            userEmailElement.textContent = 'Not logged in';
        }

        // Hide logout button
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.style.display = 'none';
        }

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
export function handleForgotPassword() {
    alert('Password reset link has been sent to your registered email address.\n\nHint: The password is "SASI" (case-insensitive)');
}

// Check authentication state
export function checkAuthState() {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            console.log('User authenticated:', user.email);
        } else {
            console.log('No user authenticated');
        }
    });
}
