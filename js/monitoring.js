// Patient Monitoring Module
import { ref, get, onValue } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

let database;
let monitoringListener;

export function initializeMonitoringModule(firebaseDatabase) {
    database = firebaseDatabase;
}

// Open Password Modal
export function openPasswordModal() {
    const credentialsError = document.getElementById('credentialsError');
    const credentialsPasswordInput = document.getElementById('credentialsPassword');
    const passwordModal = document.getElementById('passwordModal');
    
    credentialsError.textContent = '';
    credentialsPasswordInput.value = '';
    passwordModal.classList.add('active');
    credentialsPasswordInput.focus();
}

// Verify Patient Password
export function verifyPatientPassword() {
    const credentialsPasswordInput = document.getElementById('credentialsPassword');
    const credentialsError = document.getElementById('credentialsError');
    const passwordModal = document.getElementById('passwordModal');
    
    const password = credentialsPasswordInput.value;
    credentialsError.textContent = '';

    if (!password) {
        credentialsError.textContent = 'Please enter password';
        return;
    }

    if (password.toUpperCase() === 'SASI') {
        passwordModal.classList.remove('active');
        
        // Import patients module to show patient credentials section
        import('./patients.js').then(module => {
            module.showPatientCredentialsSection();
        });
    } else {
        credentialsError.textContent = 'Invalid password. Please try again. (Hint: Case-insensitive)';
        credentialsPasswordInput.value = '';
        credentialsPasswordInput.focus();
    }
}

// Open Monitoring Modal with Real-time ESP32 Data
export async function openMonitoringModal(patientId) {
    // Import patients module to get patient data
    const patientsModule = await import('./patients.js');
    const patient = patientsModule.getPatientById(patientId);
    
    if (patient) {
        const patientMonitoringModal = document.getElementById('patientMonitoringModal');
        document.getElementById('monitoringPatientName').textContent = `Patient Monitoring - ${patient.infantName}`;
        
        // Fetch real-time sensor readings from Firebase
        await fetchRealTimeSensorData();
        
        patientMonitoringModal.classList.add('active');
    }
}

// Fetch sensor data from Firebase
export async function fetchRealTimeSensorData() {
    try {
        const sensorsRef = ref(database, 'sensorReadings');
        const snapshot = await get(sensorsRef);
        
        if (snapshot.exists()) {
            const data = snapshot.val();
            
            // Update humidity
            const humidity = data.humidity !== undefined ? data.humidity : 65;
            const humidityValue = document.getElementById('humidityValue');
            if (humidityValue) humidityValue.textContent = humidity.toString();
            
            // Update temperature
            const temperature = data.temperature !== undefined ? data.temperature : 36.8;
            const temperatureValue = document.getElementById('temperatureValue');
            if (temperatureValue) temperatureValue.textContent = temperature.toString();
            
            // Update oxygen/SPO2
            const oxygen = data.oxygen !== undefined ? data.oxygen : 98;
            const oxygenValue = document.getElementById('oxygenValue');
            if (oxygenValue) oxygenValue.textContent = oxygen.toString();
            
            // Update facial expression
            const expression = data.facialExpression || 'neutral';
            updateFacialExpression(expression);
            
            // Check for critical values
            checkCriticalValues(temperature, humidity, oxygen);
            
            console.log('Sensor data updated:', data);
        } else {
            console.log('No sensor data found, using defaults');
            document.getElementById('humidityValue').textContent = '65';
            document.getElementById('temperatureValue').textContent = '36.8';
            document.getElementById('oxygenValue').textContent = '98';
            updateFacialExpression('neutral');
        }
    } catch (error) {
        console.error('Error fetching sensor data:', error);
        // Fallback to simulated data
        const humidity = Math.floor(Math.random() * (75 - 55) + 55);
        const temperature = (36 + Math.random() * 1.5).toFixed(1);
        const oxygen = Math.floor(Math.random() * (100 - 93) + 93);
        
        document.getElementById('humidityValue').textContent = `${humidity}%`;
        document.getElementById('temperatureValue').textContent = `${temperature}°C`;
        document.getElementById('oxygenValue').textContent = `${oxygen}%`;
        updateFacialExpression('neutral');
    }
}

// Set up real-time listener for sensor data
export function setupSensorDataListener(patientId) {
    try {
        const sensorsRef = ref(database, 'sensorReadings');
        const patientMonitoringModal = document.getElementById('patientMonitoringModal');
        
        monitoringListener = onValue(sensorsRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                
                // Only update if modal is still open
                if (patientMonitoringModal.classList.contains('active')) {
                    // Update humidity
                    const humidity = data.humidity || 65;
                    const humidityValue = document.getElementById('humidityValue');
                    if (humidityValue) humidityValue.textContent = humidity.toString();
                    
                    // Update temperature
                    const temperature = data.temperature || 36.8;
                    const temperatureValue = document.getElementById('temperatureValue');
                    if (temperatureValue) temperatureValue.textContent = temperature.toString();
                    
                    // Update oxygen
                    const oxygen = data.oxygen || 98;
                    const oxygenValue = document.getElementById('oxygenValue');
                    if (oxygenValue) oxygenValue.textContent = oxygen.toString();
                    
                    // Update facial expression
                    const expression = data.facialExpression || 'neutral';
                    updateFacialExpression(expression);
                    
                    // Check for critical values
                    checkCriticalValues(temperature, humidity, oxygen);
                }
            }
        });
    } catch (error) {
        console.error('Error setting up real-time listener:', error);
    }
}

// Update sensor display with color indication
export function updateSensorDisplay(elementId, value, unit, minNormal, maxNormal) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = `${value}${unit}`;
        
        // Add color indication based on normal range
        const parent = element.closest('.sensor-card');
        if (parent) {
            if (value < minNormal || value > maxNormal) {
                parent.style.borderColor = '#ff6b6b';  // Red for abnormal
                element.style.color = '#ff6b6b';
            } else if (value < minNormal + 1 || value > maxNormal - 1) {
                parent.style.borderColor = '#ffd43b';  // Yellow for warning
                element.style.color = '#ffd43b';
            } else {
                parent.style.borderColor = '#51cf66';  // Green for normal
                element.style.color = '#51cf66';
            }
        }
    }
}

// Update facial expression display
export function updateFacialExpression(expression) {
    const expressionMap = {
        calm: {
            icon: 'fa-face-smile',
            label: 'Calm',
            description: 'Baby appears comfortable and content. No signs of distress.',
            status: 'All Good',
            state: 'calm'
        },
        sleeping: {
            icon: 'fa-moon',
            label: 'Sleeping',
            description: 'Baby is asleep. Monitor for any signs of restlessness.',
            status: 'Resting',
            state: 'sleeping'
        },
        crying: {
            icon: 'fa-face-sad-tear',
            label: 'Crying',
            description: 'Baby is crying. Check for hunger, discomfort, or pain.',
            status: '⚠️ Needs Attention',
            state: 'crying'
        },
        pain: {
            icon: 'fa-face-grimace',
            label: 'In Pain',
            description: 'Baby shows signs of pain. Notify medical staff immediately.',
            status: '🚨 Alert Medical Staff',
            state: 'pain'
        },
        neutral: {
            icon: 'fa-face-meh',
            label: 'Neutral',
            description: 'Monitoring baby\'s facial expression for signs of discomfort or distress.',
            status: 'No Action Required',
            state: 'neutral'
        }
    };

    // Normalize aliases to canonical keys
    const aliasMap = { comfortable: 'calm', distressed: 'crying' };
    const key = aliasMap[(expression || 'neutral').toLowerCase()] || (expression || 'neutral').toLowerCase();
    const config = expressionMap[key] || expressionMap.neutral;

    const iconEl = document.getElementById('expressionIcon');
    const wrapperEl = document.getElementById('expressionIconWrapper');
    const labelEl = document.getElementById('expressionLabel');
    const descEl = document.getElementById('expressionDescription');
    const badgeEl = document.getElementById('expressionBadge');
    const statusEl = document.getElementById('expressionStatusText');

    if (iconEl) {
        iconEl.className = `fas ${config.icon}`;
    }
    if (wrapperEl) {
        wrapperEl.className = `expression-icon-wrapper ${config.state}`;
    }
    if (labelEl) {
        labelEl.textContent = config.label;
    }
    if (descEl) {
        descEl.textContent = config.description;
    }
    if (badgeEl) {
        badgeEl.className = `expression-status-badge ${config.state}`;
    }
    if (statusEl) {
        statusEl.textContent = config.status;
    }
}

// Check for critical values and alert
export function checkCriticalValues(temperature, humidity, oxygen) {
    const alerts = [];
    
    if (temperature < 36.0 || temperature > 38.0) {
        alerts.push(`⚠️ Critical Temperature: ${temperature}°C`);
    }
    
    if (humidity < 40 || humidity > 90) {
        alerts.push(`⚠️ Critical Humidity: ${humidity}%`);
    }
    
    if (oxygen < 90) {
        alerts.push(`⚠️ Critical Oxygen Level: ${oxygen}%`);
    }
    
    if (alerts.length > 0) {
        console.warn('CRITICAL SENSOR VALUES:', alerts);
    }
}

// Clean up monitoring listener
export function cleanupMonitoringListener() {
    if (monitoringListener) {
        monitoringListener();
        monitoringListener = null;
    }
}
