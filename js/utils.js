// Utility Functions Module
import { ref, get, onValue } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

let sensorReadings = {
    humidity: 65,
    temperature: 36.8,
    oxygen: 98
};

export function setSensorReadings(readings) {
    sensorReadings = readings;
}

export function getSensorReadings() {
    return sensorReadings;
}

// Fetch data from Firebase or use defaults
export async function initializeData(database) {
    let patientsData = [];
    let patientCredentialsData = [];
    
    try {
        // Fetch patients data
        const patientsRef = ref(database, 'patients');
        const patientsSnapshot = await get(patientsRef);
        if (patientsSnapshot.exists()) {
            patientsData = Object.values(patientsSnapshot.val());
        } else {
            patientsData = getDefaultPatientsData();
        }
    } catch (error) {
        console.error('Error fetching patients from Firebase:', error);
        patientsData = getDefaultPatientsData();
    }

    try {
        // Fetch patient credentials data
        const credentialsRef = ref(database, 'patientCredentials');
        const credentialsSnapshot = await get(credentialsRef);
        if (credentialsSnapshot.exists()) {
            patientCredentialsData = Object.values(credentialsSnapshot.val());
        } else {
            patientCredentialsData = getDefaultPatientCredentialsData();
        }
    } catch (error) {
        console.error('Error fetching patient credentials from Firebase:', error);
        patientCredentialsData = getDefaultPatientCredentialsData();
    }

    // Listen for real-time sensor updates
    try {
        const sensorsRef = ref(database, 'sensorReadings');
        onValue(sensorsRef, (snapshot) => {
            if (snapshot.exists()) {
                sensorReadings = snapshot.val();
            }
        });
    } catch (error) {
        console.error('Error setting up sensor listener:', error);
    }

    return {
        patientsData,
        patientCredentialsData,
        sensorReadings
    };
}

// Default patients data
export function getDefaultPatientsData() {
    return [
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
}

// Default patient credentials data
export function getDefaultPatientCredentialsData() {
    return [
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
}

// Hide/Show sections
export function showSection(sectionId) {
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    sidebarBtns.forEach(b => b.classList.remove('active'));
    contentSections.forEach(s => s.classList.remove('active'));
    
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }
}

// Format date/time
export function formatDateTime(date) {
    return new Date(date).toLocaleString();
}

// Get session user
export function getSessionUser() {
    return sessionStorage.getItem('loggedInUser');
}

// Set session user
export function setSessionUser(username) {
    sessionStorage.setItem('loggedInUser', username);
}

// Clear session
export function clearSession() {
    sessionStorage.clear();
}
