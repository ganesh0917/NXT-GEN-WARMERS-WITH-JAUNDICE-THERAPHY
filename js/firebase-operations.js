// Firebase Database Operations
// This module handles all interactions with Firebase Realtime Database

/**
 * Save Patient Data to Firebase
 */
async function savePatientData(patientId, patientData) {
    try {
        await database.ref(`patients/${patientId}`).set(patientData);
        console.log('Patient data saved successfully:', patientId);
        return true;
    } catch (error) {
        console.error('Error saving patient data:', error);
        return false;
    }
}

/**
 * Get Patient Data from Firebase
 */
async function getPatientData(patientId) {
    try {
        const snapshot = await database.ref(`patients/${patientId}`).get();
        if (snapshot.exists()) {
            console.log('Patient data retrieved:', snapshot.val());
            return snapshot.val();
        } else {
            console.log('No data available');
            return null;
        }
    } catch (error) {
        console.error('Error fetching patient data:', error);
        return null;
    }
}

/**
 * Get All Patients from Firebase
 */
async function getAllPatients() {
    try {
        const snapshot = await database.ref('patients').get();
        if (snapshot.exists()) {
            console.log('All patients retrieved');
            return snapshot.val();
        } else {
            console.log('No patients available');
            return {};
        }
    } catch (error) {
        console.error('Error fetching all patients:', error);
        return {};
    }
}

/**
 * Real-time Listener for Sensor Data
 */
function listenToSensorData(patientId, callback) {
    database.ref(`sensorData/${patientId}`).on('value', (snapshot) => {
        if (snapshot.exists()) {
            console.log('Sensor data received:', snapshot.val());
            callback(snapshot.val());
        }
    });
}

/**
 * Save Sensor Reading to Firebase
 */
async function saveSensorReading(patientId, sensorData) {
    try {
        const timestamp = new Date().toISOString();
        await database.ref(`sensorData/${patientId}/${timestamp}`).set(sensorData);
        console.log('Sensor data saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving sensor data:', error);
        return false;
    }
}

/**
 * Save Doctor Profile to Firebase
 */
async function saveDoctorProfile(doctorId, doctorData) {
    try {
        await database.ref(`doctors/${doctorId}`).set(doctorData);
        console.log('Doctor profile saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving doctor profile:', error);
        return false;
    }
}

/**
 * Get Doctor Profile from Firebase
 */
async function getDoctorProfile(doctorId) {
    try {
        const snapshot = await database.ref(`doctors/${doctorId}`).get();
        if (snapshot.exists()) {
            console.log('Doctor profile retrieved:', snapshot.val());
            return snapshot.val();
        } else {
            console.log('Doctor profile not found');
            return null;
        }
    } catch (error) {
        console.error('Error fetching doctor profile:', error);
        return null;
    }
}

/**
 * Save Hospital Details to Firebase
 */
async function saveHospitalDetails(hospitalData) {
    try {
        await database.ref('hospital').set(hospitalData);
        console.log('Hospital details saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving hospital details:', error);
        return false;
    }
}

/**
 * Get Hospital Details from Firebase
 */
async function getHospitalDetails() {
    try {
        const snapshot = await database.ref('hospital').get();
        if (snapshot.exists()) {
            console.log('Hospital details retrieved:', snapshot.val());
            return snapshot.val();
        } else {
            console.log('Hospital details not found');
            return null;
        }
    } catch (error) {
        console.error('Error fetching hospital details:', error);
        return null;
    }
}

/**
 * Save Feedback to Firebase
 */
async function saveFeedback(feedbackData) {
    try {
        const timestamp = new Date().toISOString();
        await database.ref(`feedback/${timestamp}`).set(feedbackData);
        console.log('Feedback saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving feedback:', error);
        return false;
    }
}

/**
 * Save Achievement to Firebase
 */
async function saveAchievement(doctorId, achievementData) {
    try {
        const timestamp = new Date().toISOString();
        await database.ref(`achievements/${doctorId}/${timestamp}`).set(achievementData);
        console.log('Achievement saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving achievement:', error);
        return false;
    }
}

/**
 * Get All Achievements for a Doctor
 */
async function getDoctorAchievements(doctorId) {
    try {
        const snapshot = await database.ref(`achievements/${doctorId}`).get();
        if (snapshot.exists()) {
            console.log('Achievements retrieved:', snapshot.val());
            return snapshot.val();
        } else {
            console.log('No achievements found');
            return {};
        }
    } catch (error) {
        console.error('Error fetching achievements:', error);
        return {};
    }
}

/**
 * Update Patient Status
 */
async function updatePatientStatus(patientId, status) {
    try {
        await database.ref(`patients/${patientId}/status`).set(status);
        console.log('Patient status updated successfully');
        return true;
    } catch (error) {
        console.error('Error updating patient status:', error);
        return false;
    }
}

/**
 * Delete Patient Record
 */
async function deletePatientRecord(patientId) {
    try {
        await database.ref(`patients/${patientId}`).remove();
        console.log('Patient record deleted successfully');
        return true;
    } catch (error) {
        console.error('Error deleting patient record:', error);
        return false;
    }
}

/**
 * Real-time Listener for All Patients
 */
function listenToAllPatients(callback) {
    database.ref('patients').on('value', (snapshot) => {
        if (snapshot.exists()) {
            console.log('All patients real-time update:', snapshot.val());
            callback(snapshot.val());
        }
    });
}

/**
 * Query Patients by Medical Condition
 */
async function getPatientsByCondition(condition) {
    try {
        const snapshot = await database.ref('patients').get();
        if (snapshot.exists()) {
            const patients = snapshot.val();
            const filtered = Object.entries(patients).filter(([key, val]) => 
                val.conditions && val.conditions.includes(condition)
            );
            console.log('Patients with condition:', filtered);
            return Object.fromEntries(filtered);
        }
        return {};
    } catch (error) {
        console.error('Error querying patients:', error);
        return {};
    }
}

/**
 * Export all sensor readings for analysis
 */
async function exportSensorData(patientId, startDate, endDate) {
    try {
        const snapshot = await database.ref(`sensorData/${patientId}`).get();
        if (snapshot.exists()) {
            const data = snapshot.val();
            const filtered = Object.entries(data).filter(([timestamp]) => {
                const date = new Date(timestamp);
                return date >= new Date(startDate) && date <= new Date(endDate);
            });
            console.log('Sensor data exported:', filtered);
            return Object.fromEntries(filtered);
        }
        return {};
    } catch (error) {
        console.error('Error exporting sensor data:', error);
        return {};
    }
}

console.log('Firebase functions loaded successfully!');
