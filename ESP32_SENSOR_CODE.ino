/*
 * CURAGENX - ESP32 Firebase Sensor Integration
 * Connects ESP32 to Firebase Realtime Database to send real-time sensor data
 * Supports: DHT22 Temperature/Humidity, Analog Oxygen Sensor
 * 
 * Setup:
 * 1. Install Firebase Arduino Library: "Firebase Arduino Client Library for ESP32"
 * 2. Install DHT Library: "DHT sensor library by Adafruit"
 * 3. Update WiFi credentials and Firebase credentials below
 * 4. Connect sensors to ESP32 as per diagram
 * 5. Upload and monitor Serial output
 */

#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <DHT.h>
#include <time.h>

// ============================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================

// WiFi Credentials
const char* WIFI_SSID = "YOUR_WIFI_SSID";           // Change this
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";   // Change this

// Firebase Credentials
#define API_KEY "AIzaSyBdHRc1vEwzRV9nnQJDLRqkWiBdRgO3flo"
#define DATABASE_URL "https://neonantal-default-rtdb.firebaseio.com"

// Device Configuration
const char* DEVICE_ID = "ESP32_001";        // Unique identifier for this device
const int PATIENT_ID = 1;                   // Patient ID this incubator is assigned to

// Sensor Pin Configuration
#define DHT_PIN 4                            // GPIO4 for DHT sensor
#define DHT_TYPE DHT22                       // DHT22 (AM2302) sensor type
#define OXYGEN_SENSOR_PIN 32                 // GPIO32 (ADC0) for oxygen sensor

// Update Interval (milliseconds)
const unsigned long SENSOR_UPDATE_INTERVAL = 5000;  // Update every 5 seconds

// ============================================
// Global Objects
// ============================================

DHT dht(DHT_PIN, DHT_TYPE);
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;
unsigned long lastSensorUpdate = 0;
bool firebaseConnected = false;

// ============================================
// SETUP
// ============================================

void setup() {
    Serial.begin(115200);
    delay(1000);
    
    Serial.println("\n\n========================================");
    Serial.println("CURAGENX - ESP32 Firebase Integration");
    Serial.println("========================================");
    Serial.print("Device ID: ");
    Serial.println(DEVICE_ID);
    Serial.print("Patient ID: ");
    Serial.println(PATIENT_ID);
    
    // Initialize DHT sensor
    Serial.println("\nInitializing DHT sensor...");
    dht.begin();
    delay(1000);
    
    // Connect to WiFi
    connectToWiFi();
    
    // Setup Firebase
    setupFirebase();
}

// ============================================
// MAIN LOOP
// ============================================

void loop() {
    // Reconnect Firebase if disconnected
    if (!Firebase.isTokenExpired() && firebaseConnected) {
        Firebase.ready();
    } else if (!firebaseConnected) {
        reconnectFirebase();
    }
    
    // Update sensor readings at interval
    if (millis() - lastSensorUpdate >= SENSOR_UPDATE_INTERVAL) {
        lastSensorUpdate = millis();
        updateSensorReadings();
    }
    
    delay(100);
}

// ============================================
// WiFi Connection
// ============================================

void connectToWiFi() {
    Serial.println("\nConnecting to WiFi...");
    Serial.print("SSID: ");
    Serial.println(WIFI_SSID);
    
    WiFi.mode(WIFI_STA);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    
    int attempts = 0;
    int maxAttempts = 20;
    
    while (WiFi.status() != WL_CONNECTED && attempts < maxAttempts) {
        delay(500);
        Serial.print(".");
        attempts++;
    }
    
    if (WiFi.status() == WL_CONNECTED) {
        Serial.println("\n✓ WiFi Connected!");
        Serial.print("IP Address: ");
        Serial.println(WiFi.localIP());
    } else {
        Serial.println("\n✗ WiFi Connection Failed!");
        Serial.println("Please check your credentials and WiFi network");
    }
}

// ============================================
// Firebase Setup
// ============================================

void setupFirebase() {
    Serial.println("\nSetting up Firebase...");
    
    // Assign the api key
    config.api_key = API_KEY;
    
    // Assign the database URL
    config.database_url = DATABASE_URL;
    
    // Disable email/password authentication (we're using anonymous)
    config.allow_empty_auth = true;
    
    // Set the TCP read/write timeout
    fbdo.setResponseSize(2048);
    
    // Initialize Firebase
    Firebase.begin(&config, &auth);
    Firebase.reconnectWiFi(true);
    
    // Set timeout
    Firebase.setMaxRetry(fbdo, 3);
    
    // Give Firebase time to initialize
    delay(2000);
    
    // Test connection
    if (Firebase.ready()) {
        Serial.println("✓ Firebase Connected!");
        firebaseConnected = true;
    } else {
        Serial.println("✗ Firebase Connection Failed");
        Serial.println(fbdo.errorReason().c_str());
    }
}

// ============================================
// Firebase Reconnection
// ============================================

void reconnectFirebase() {
    if (WiFi.status() != WL_CONNECTED) {
        connectToWiFi();
        return;
    }
    
    Serial.println("Attempting Firebase reconnection...");
    Firebase.begin(&config, &auth);
    Firebase.reconnectWiFi(true);
    delay(2000);
    
    if (Firebase.ready()) {
        Serial.println("✓ Firebase Reconnected!");
        firebaseConnected = true;
    } else {
        Serial.println("✗ Firebase Reconnection Failed");
    }
}

// ============================================
// Sensor Reading & Firebase Update
// ============================================

void updateSensorReadings() {
    // Read DHT sensor
    float humidity = dht.readHumidity();
    float temperature = dht.readTemperature();
    
    // Read Oxygen sensor (ADC)
    int rawOxygenValue = analogRead(OXYGEN_SENSOR_PIN);
    float oxygenLevel = mapOxygenValue(rawOxygenValue);
    
    // Check for DHT reading errors
    if (isnan(humidity) || isnan(temperature)) {
        Serial.println("✗ DHT Sensor Error: Failed to read from DHT");
        humidity = 0;
        temperature = 0;
    }
    
    Serial.println("\n========== Sensor Update ==========");
    Serial.print("Temperature: ");
    Serial.print(temperature);
    Serial.println("°C");
    Serial.print("Humidity: ");
    Serial.print(humidity);
    Serial.println("%");
    Serial.print("Oxygen Level: ");
    Serial.print(oxygenLevel);
    Serial.println("%");
    Serial.print("Raw ADC Value: ");
    Serial.println(rawOxygenValue);
    
    // Send to Firebase
    sendToFirebase(temperature, humidity, oxygenLevel);
}

// ============================================
// Firebase Data Push
// ============================================

void sendToFirebase(float temp, float humidity, float oxygen) {
    if (!Firebase.ready()) {
        Serial.println("✗ Firebase not ready");
        return;
    }
    
    // Prepare path
    String path = "/sensorReadings/";
    
    // Get current timestamp
    time_t now = time(nullptr);
    struct tm* timeinfo = localtime(&now);
    char timestamp[30];
    strftime(timestamp, sizeof(timestamp), "%Y-%m-%dT%H:%M:%SZ", timeinfo);
    
    // Update each sensor value
    // Temperature
    if (Firebase.setFloat(fbdo, path + "temperature", temp)) {
        Serial.println("✓ Temperature sent to Firebase");
    } else {
        Serial.print("✗ Temperature error: ");
        Serial.println(fbdo.errorReason().c_str());
    }
    
    // Humidity
    if (Firebase.setFloat(fbdo, path + "humidity", humidity)) {
        Serial.println("✓ Humidity sent to Firebase");
    } else {
        Serial.print("✗ Humidity error: ");
        Serial.println(fbdo.errorReason().c_str());
    }
    
    // Oxygen Level
    if (Firebase.setFloat(fbdo, path + "oxygen", oxygen)) {
        Serial.println("✓ Oxygen level sent to Firebase");
    } else {
        Serial.print("✗ Oxygen error: ");
        Serial.println(fbdo.errorReason().c_str());
    }
    
    // Device ID
    if (Firebase.setString(fbdo, path + "deviceId", DEVICE_ID)) {
        Serial.println("✓ Device ID sent to Firebase");
    } else {
        Serial.print("✗ Device ID error: ");
        Serial.println(fbdo.errorReason().c_str());
    }
    
    // Patient ID
    if (Firebase.setInt(fbdo, path + "patientId", PATIENT_ID)) {
        Serial.println("✓ Patient ID sent to Firebase");
    } else {
        Serial.print("✗ Patient ID error: ");
        Serial.println(fbdo.errorReason().c_str());
    }
    
    // Timestamp
    if (Firebase.setString(fbdo, path + "timestamp", timestamp)) {
        Serial.println("✓ Timestamp sent to Firebase");
    } else {
        Serial.print("✗ Timestamp error: ");
        Serial.println(fbdo.errorReason().c_str());
    }
}

// ============================================
// Oxygen Sensor Value Mapping
// ============================================

float mapOxygenValue(int rawValue) {
    /*
     * Map ADC value (0-4095 for ESP32) to Oxygen percentage (0-100%)
     * Adjust these values based on your specific oxygen sensor:
     * 
     * For typical analog O2 sensors:
     * 0V (ADC 0) = 0% O2
     * 3.3V (ADC 4095) = 100% O2
     * 
     * For medical-grade sensors, calibration may differ.
     * Typical range: 90-100% for healthy infants
     */
    
    float voltage = (rawValue / 4095.0) * 3.3;
    float percentage = (voltage / 3.3) * 100.0;
    
    // Clamp between 0 and 100
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    
    return percentage;
}

// ============================================
// Error Handling & Monitoring
// ============================================

void printWiFiStatus() {
    Serial.print("WiFi Status: ");
    switch (WiFi.status()) {
        case WL_CONNECTED:
            Serial.println("Connected");
            break;
        case WL_CONNECT_FAILED:
            Serial.println("Connection Failed");
            break;
        case WL_DISCONNECTED:
            Serial.println("Disconnected");
            break;
        default:
            Serial.println("Other");
    }
}

// Optional: Request data from Firebase
void readDataFromFirebase() {
    if (!Firebase.ready()) {
        return;
    }
    
    if (Firebase.getJSON(fbdo, "/sensorReadings")) {
        Serial.println("Data from Firebase:");
        Serial.println(fbdo.to<FirebaseJson>().raw());
    }
}

/*
 * NOTES:
 * 
 * 1. WiFi Credentials: Update WIFI_SSID and WIFI_PASSWORD with your network
 * 
 * 2. Sensor Calibration:
 *    - DHT22: Generally accurate without calibration
 *    - Oxygen Sensor: May need calibration for accuracy
 * 
 * 3. Data Rate: Currently sends data every 5 seconds
 *    Adjust SENSOR_UPDATE_INTERVAL as needed (in milliseconds)
 * 
 * 4. Multiple Devices:
 *    - Change DEVICE_ID for each ESP32
 *    - Change PATIENT_ID to assign to correct patient
 * 
 * 5. Firebase Rules:
 *    Make sure Firebase Realtime Database rules allow writes to /sensorReadings
 * 
 * 6. Power Supply:
 *    - Use stable 5V power supply for ESP32
 *    - Add 100µF capacitor near ESP32 for stability
 * 
 * 7. Debugging:
 *    - Open Serial Monitor at 115200 baud
 *    - Watch for connection messages
 *    - Check Firebase Console for data updates
 */
