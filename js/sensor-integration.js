// Real-time Sensor Data Integration with Firebase and STM32/ESP32
// This module handles live sensor data from STM32 via ESP32

/**
 * Initialize Real-time Sensor Monitoring for a Patient
 */
function initializeSensorMonitoring(patientId) {
    console.log(`Initializing sensor monitoring for patient: ${patientId}`);
    
    // Listen to real-time sensor data from Firebase
    listenToSensorData(patientId, (sensorData) => {
        updateSensorDisplay(sensorData);
        
        // Check for critical thresholds
        checkCriticalThresholds(sensorData);
    });
}

/**
 * Update Sensor Display in UI
 */
function updateSensorDisplay(data) {
    if (data) {
        // Update Humidity
        if (data.humidity !== undefined) {
            const humidityEl = document.getElementById('humidityValue');
            if (humidityEl) {
                humidityEl.textContent = `${data.humidity}%`;
            }
        }
        
        // Update Temperature
        if (data.temperature !== undefined) {
            const tempEl = document.getElementById('temperatureValue');
            if (tempEl) {
                tempEl.textContent = `${data.temperature}°C`;
                // Add color coding based on temperature
                updateTemperatureStatus(data.temperature);
            }
        }
        
        // Update Oxygen Level
        if (data.oxygen !== undefined) {
            const oxygenEl = document.getElementById('oxygenValue');
            if (oxygenEl) {
                oxygenEl.textContent = `${data.oxygen}%`;
                // Add color coding based on oxygen
                updateOxygenStatus(data.oxygen);
            }
        }
        
        // Update Last Update Time
        const lastUpdateEl = document.getElementById('lastUpdate');
        if (lastUpdateEl) {
            lastUpdateEl.textContent = new Date().toLocaleTimeString();
        }
    }
}

/**
 * Update Temperature Status (Color coding)
 */
function updateTemperatureStatus(temp) {
    const tempCard = document.querySelector('.sensor-icon.temperature').parentElement;
    if (!tempCard) return;
    
    // Normal: 36-37.5°C
    if (temp >= 36 && temp <= 37.5) {
        tempCard.style.borderLeftColor = '#2ecc71';
    }
    // High: > 37.5°C
    else if (temp > 37.5) {
        tempCard.style.borderLeftColor = '#e74c3c';
        showAlert(`⚠️ High Temperature Alert: ${temp}°C`);
    }
    // Low: < 36°C
    else if (temp < 36) {
        tempCard.style.borderLeftColor = '#f39c12';
        showAlert(`⚠️ Low Temperature Alert: ${temp}°C`);
    }
}

/**
 * Update Oxygen Status (Color coding)
 */
function updateOxygenStatus(oxygen) {
    const oxygenCard = document.querySelector('.sensor-icon.oxygen').parentElement;
    if (!oxygenCard) return;
    
    // Normal: > 95%
    if (oxygen > 95) {
        oxygenCard.style.borderLeftColor = '#2ecc71';
    }
    // Low: 90-95%
    else if (oxygen >= 90 && oxygen <= 95) {
        oxygenCard.style.borderLeftColor = '#f39c12';
        showAlert(`⚠️ Low Oxygen Alert: ${oxygen}%`);
    }
    // Critical: < 90%
    else if (oxygen < 90) {
        oxygenCard.style.borderLeftColor = '#e74c3c';
        showAlert(`🚨 Critical Oxygen Level: ${oxygen}%`);
    }
}

/**
 * Check for Critical Thresholds
 */
function checkCriticalThresholds(data) {
    const alerts = [];
    
    if (data.temperature > 38 || data.temperature < 35.5) {
        alerts.push('Critical Temperature');
    }
    
    if (data.oxygen < 90) {
        alerts.push('Critical Oxygen Level');
    }
    
    if (data.humidity > 80 || data.humidity < 40) {
        alerts.push('Abnormal Humidity Level');
    }
    
    if (alerts.length > 0) {
        notifyCriticalAlert(alerts);
    }
}

/**
 * Show Alert Notification
 */
function showAlert(message) {
    console.warn(message);
    // In production, integrate with notification system
}

/**
 * Notify Critical Alert
 */
function notifyCriticalAlert(alerts) {
    console.error('🚨 Critical Alert:', alerts);
    
    // Play alert sound (optional)
    playAlertSound();
    
    // Store alert in Firebase
    const alertData = {
        alerts: alerts,
        timestamp: new Date().toISOString(),
        severity: 'critical'
    };
    console.log('Alert logged:', alertData);
}

/**
 * Play Alert Sound
 */
function playAlertSound() {
    // Create a simple beep sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        console.log('Alert sound not available');
    }
}

/**
 * Simulate STM32 Sensor Data (for testing without hardware)
 */
function simulateSensorData() {
    const sensorData = {
        humidity: Math.floor(Math.random() * (75 - 55) + 55),
        temperature: (36 + Math.random() * 1.5).toFixed(1),
        oxygen: Math.floor(Math.random() * (100 - 93) + 93),
        timestamp: new Date().toISOString()
    };
    return sensorData;
}

/**
 * Generate Sensor Data Report
 */
async function generateSensorReport(patientId, startDate, endDate) {
    try {
        const data = await exportSensorData(patientId, startDate, endDate);
        
        if (Object.keys(data).length === 0) {
            console.log('No sensor data available for the specified period');
            return null;
        }
        
        // Calculate statistics
        const temperatures = Object.values(data).map(d => parseFloat(d.temperature));
        const oxygens = Object.values(data).map(d => parseInt(d.oxygen));
        const humidities = Object.values(data).map(d => parseInt(d.humidity));
        
        const report = {
            patientId: patientId,
            period: { start: startDate, end: endDate },
            temperature: {
                avg: (temperatures.reduce((a, b) => a + b, 0) / temperatures.length).toFixed(2),
                min: Math.min(...temperatures),
                max: Math.max(...temperatures)
            },
            oxygen: {
                avg: Math.round(oxygens.reduce((a, b) => a + b, 0) / oxygens.length),
                min: Math.min(...oxygens),
                max: Math.max(...oxygens)
            },
            humidity: {
                avg: Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length),
                min: Math.min(...humidities),
                max: Math.max(...humidities)
            },
            totalReadings: Object.keys(data).length,
            generatedAt: new Date().toISOString()
        };
        
        console.log('Sensor Report Generated:', report);
        return report;
    } catch (error) {
        console.error('Error generating sensor report:', error);
        return null;
    }
}

/**
 * Connect to ESP32 Webcam Stream
 */
function connectToESP32Webcam(esp32IpAddress) {
    const videoContainer = document.querySelector('.video-placeholder');
    if (!videoContainer) return;
    
    // Replace the placeholder with actual stream
    const streamUrl = `http://${esp32IpAddress}:81/stream`;
    
    const img = document.createElement('img');
    img.src = streamUrl;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.onerror = () => {
        console.error('Failed to connect to ESP32 webcam');
        videoContainer.innerHTML = '<p>Unable to connect to ESP32 webcam</p>';
    };
    
    videoContainer.innerHTML = '';
    videoContainer.appendChild(img);
    
    console.log(`Connected to ESP32 webcam at ${streamUrl}`);
}

/**
 * Export Sensor Data as CSV
 */
function exportSensorDataAsCSV(reportData) {
    if (!reportData) return;
    
    let csv = 'Sensor Report\n';
    csv += `Patient ID,${reportData.patientId}\n`;
    csv += `Period,${reportData.period.start} to ${reportData.period.end}\n`;
    csv += `Generated At,${reportData.generatedAt}\n\n`;
    
    csv += 'Temperature Statistics\n';
    csv += `Average,${reportData.temperature.avg}°C\n`;
    csv += `Minimum,${reportData.temperature.min}°C\n`;
    csv += `Maximum,${reportData.temperature.max}°C\n\n`;
    
    csv += 'Oxygen Level Statistics\n';
    csv += `Average,${reportData.oxygen.avg}%\n`;
    csv += `Minimum,${reportData.oxygen.min}%\n`;
    csv += `Maximum,${reportData.oxygen.max}%\n\n`;
    
    csv += 'Humidity Statistics\n';
    csv += `Average,${reportData.humidity.avg}%\n`;
    csv += `Minimum,${reportData.humidity.min}%\n`;
    csv += `Maximum,${reportData.humidity.max}%\n\n`;
    
    csv += `Total Readings,${reportData.totalReadings}\n`;
    
    // Download CSV
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', `sensor_report_${reportData.patientId}_${Date.now()}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    
    console.log('Sensor data exported as CSV');
}

console.log('Sensor integration module loaded successfully!');
