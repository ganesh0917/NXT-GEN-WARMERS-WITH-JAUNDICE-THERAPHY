// Firebase Configuration and Initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { getDatabase, ref, get, set } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-analytics.js";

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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);
const analytics = getAnalytics(app);

// Authentication Functions
export async function loginWithFirebase(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log("Login successful:", userCredential.user);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Login error:", error.message);
        return { success: false, error: error.message };
    }
}

export async function logoutFromFirebase() {
    try {
        await signOut(auth);
        console.log("Logout successful");
        return { success: true };
    } catch (error) {
        console.error("Logout error:", error.message);
        return { success: false, error: error.message };
    }
}

// Database Functions - Patients
export async function getPatientsData() {
    try {
        const dbRef = ref(database, "patients");
        const snapshot = await get(dbRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        console.log("No patients data found");
        return [];
    } catch (error) {
        console.error("Error fetching patients:", error);
        return [];
    }
}

export async function getPatientCredentialsData() {
    try {
        const dbRef = ref(database, "patientCredentials");
        const snapshot = await get(dbRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        console.log("No patient credentials found");
        return [];
    } catch (error) {
        console.error("Error fetching patient credentials:", error);
        return [];
    }
}

export async function getSensorReadings() {
    try {
        const dbRef = ref(database, "sensorReadings");
        const snapshot = await get(dbRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return { humidity: 65, temperature: 36.8, oxygen: 98 };
    } catch (error) {
        console.error("Error fetching sensor readings:", error);
        return { humidity: 65, temperature: 36.8, oxygen: 98 };
    }
}

// Save feedback to Firebase
export async function saveFeedback(feedbackData) {
    try {
        const feedbackRef = ref(database, "feedback/" + new Date().getTime());
        await set(feedbackRef, {
            ...feedbackData,
            timestamp: new Date().toISOString()
        });
        return { success: true };
    } catch (error) {
        console.error("Error saving feedback:", error);
        return { success: false, error: error.message };
    }
}

// Export Firebase instances for direct use if needed
export { auth, database, app };
