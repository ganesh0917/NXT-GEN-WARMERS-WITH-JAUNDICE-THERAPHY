# ESP32 Firebase Integration Guide for CURAGENX

## Overview
This guide will help you connect your ESP32 microcontroller to Firebase Realtime Database to send sensor data (temperature, humidity, oxygen levels) and receive commands from the CURAGENX web application.

## Prerequisites
- ESP32 development board
- Arduino IDE installed
- USB cable for ESP32 programming
- WiFi network access
- Firebase project already created (done ✅)

## Step 1: Install Required Arduino Libraries

Open Arduino IDE and go to **Sketch → Include Library → Manage Libraries**, then install:

1. **Firebase Arduino Library by mobizt**
   - Search: `Firebase Arduino Client Library for ESP32`
   - Install version 4.3.9 or later

2. **DHT Sensor Library** (for temperature/humidity)
   - Search: `DHT sensor library`
   - Install by Adafruit

3. **Adafruit Unified Sensor** (dependency for DHT)
   - Search: `Adafruit Unified Sensor`
   - Install by Adafruit

## Step 2: Configure Your WiFi & Firebase Credentials

You already have these credentials. Keep them safe and add them to your ESP32 code:

**Firebase Config:**
```
API Key: AIzaSyBdHRc1vEwzRV9nnQJDLRqkWiBdRgO3flo
Auth Domain: neonantal.firebaseapp.com
Database URL: https://neonantal-default-rtdb.firebaseio.com
Project ID: neonantal
```

## Step 3: Hardware Connections for Sensors

### Temperature & Humidity Sensor (DHT22/DHT11)
```
DHT22 Pin Connections:
- VCC → ESP32 3.3V or 5V
- GND → ESP32 GND
- DATA → ESP32 GPIO 4 (or any GPIO pin)
- NC (Not Connected)

Note: Add a 10kΩ pull-up resistor between DATA and VCC
```

### Oxygen Sensor (Analog)
```
Oxygen Sensor Connections:
- VCC → ESP32 3.3V or 5V
- GND → ESP32 GND
- Signal → ESP32 GPIO 32 (ADC pin)
```

### Optional: Webcam Module
```
ESP32-CAM connections already built-in
- Uses internal I2C for camera
- Provides video stream at: http://[ESP32_IP]/stream
```

## Step 4: Upload Code to ESP32

1. Connect ESP32 to your computer via USB
2. In Arduino IDE: **Tools → Board → esp32 → ESP32 Dev Module**
3. Select the correct COM port: **Tools → Port → COM[X]**
4. Copy the code from `ESP32_SENSOR_CODE.ino` into Arduino IDE
5. Update WiFi credentials and Firebase API Key
6. Click **Upload** button
7. Monitor with **Tools → Serial Monitor** (set to 115200 baud)

## Step 5: Database Structure in Firebase

The ESP32 will create this structure in Firebase Realtime Database:

```
neonantal-default-rtdb/
├── sensorReadings/
│   ├── humidity: 65
│   ├── temperature: 36.8
│   ├── oxygen: 98
│   ├── timestamp: "2026-01-22T10:30:00Z"
│   └── deviceId: "ESP32_001"
├── patientCredentials/
│   ├── infant_id/
│   │   ├── infantName
│   │   ├── daysSinceBorn
│   │   ├── conditions
│   │   └── parameters
├── feedback/
│   ├── timestamp/
│   │   ├── type
│   │   ├── text
│   │   └── user
```

## Step 6: Enable Realtime Database Rules

In Firebase Console:
1. Go to **Realtime Database → Rules**
2. Update rules to allow sensor data writes:

```json
{
  "rules": {
    "sensorReadings": {
      ".read": true,
      ".write": true
    },
    "patientCredentials": {
      ".read": true,
      ".write": "auth != null"
    },
    "feedback": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

3. Click **Publish**

## Step 7: Test the Connection

1. **Serial Monitor Check:**
   - Open Arduino IDE Serial Monitor (115200 baud)
   - You should see:
     ```
     WiFi Connecting...
     WiFi Connected!
     Firebase Connecting...
     Firebase Connected!
     Sensor data updating...
     ```

2. **Firebase Console Check:**
   - Go to Firebase Console → Realtime Database
   - You should see `sensorReadings` updating every 5 seconds

3. **Web App Check:**
   - Open CURAGENX web application
   - Go to **Patient Credentials → View/Monitor**
   - Check if sensor values update in real-time

## Step 8: Troubleshooting

| Problem | Solution |
|---------|----------|
| WiFi not connecting | Check SSID and password, ensure 2.4GHz network |
| Firebase connection fails | Verify API Key and Database URL, check firewall |
| No sensor data | Check DHT sensor connections, verify GPIO pins |
| Serial Monitor shows garbage | Set baud rate to 115200 |
| Can't upload to ESP32 | Try different USB cable, hold BOOT button during upload |

## Step 9: Multiple Patient Monitoring

To monitor multiple patients with different ESP32 devices:

1. Each ESP32 gets a unique device ID: `ESP32_001`, `ESP32_002`, etc.
2. Update database structure to:
   ```
   neonantal-default-rtdb/
   └── incubators/
       ├── ESP32_001/
       │   ├── patientId: 1
       │   ├── sensorReadings/
       │   │   ├── temperature
       │   │   ├── humidity
       │   │   └── oxygen
       └── ESP32_002/
           ├── patientId: 2
           └── sensorReadings/
   ```

3. Update Firebase rules accordingly

## Step 10: Production Deployment

- Secure your WiFi with strong password
- Use Firebase Authentication for sensitive operations
- Add rate limiting in Firebase rules
- Monitor API usage in Firebase Console
- Consider using Firebase Realtime Database backups

## Support

For issues:
1. Check [Firebase Arduino Documentation](https://github.com/mobizt/Firebase-ESP32)
2. Review ESP32 GPIO pinout documentation
3. Verify sensor datasheets
4. Check Arduino IDE Debug messages

---

**Next Steps:**
- Implement multiple patient monitoring
- Add alert system for critical readings
- Set up data logging to Firebase Storage
- Create mobile app for remote monitoring
