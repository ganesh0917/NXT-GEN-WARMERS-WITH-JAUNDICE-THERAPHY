# ESP32 Quick Start - 5 Steps to Connect

## Step 1: Install Arduino IDE Tools
1. Download Arduino IDE from https://www.arduino.cc/en/software
2. Open Arduino IDE → Preferences
3. Add Board Manager URL: `https://dl.espressif.com/dl/package_esp32_index.json`
4. Go to **Tools → Board Manager**
5. Search and install **"esp32" by Espressif Systems**

## Step 2: Install Libraries
In Arduino IDE → **Sketch → Include Library → Manage Libraries**, search and install:
- `Firebase Arduino Client Library for ESP32` (by mobizt)
- `DHT sensor library` (by Adafruit)  
- `Adafruit Unified Sensor` (by Adafruit)

## Step 3: Update Your Code
1. Open `ESP32_SENSOR_CODE.ino` in Arduino IDE
2. **Line 21-22**: Update WiFi credentials:
   ```cpp
   const char* WIFI_SSID = "YOUR_WIFI_NAME";
   const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
   ```
3. **Line 30**: Change Device ID if needed (leave default for first device):
   ```cpp
   const char* DEVICE_ID = "ESP32_001";
   ```
4. Keep Firebase credentials as-is (already configured for your project)

## Step 4: Connect Hardware
**DHT22 Sensor (Temperature & Humidity):**
- VCC → 5V
- GND → GND
- DATA → GPIO 4
- Add 10kΩ resistor between DATA and VCC

**Oxygen Sensor (Analog):**
- VCC → 3.3V
- GND → GND
- Signal → GPIO 32

## Step 5: Upload & Test
1. Connect ESP32 via USB
2. **Tools → Board → ESP32 Dev Module**
3. **Tools → Port → Select COM port**
4. Click **Upload** button
5. Open **Tools → Serial Monitor** (set to 115200 baud)
6. Watch for:
   ```
   WiFi Connecting...
   ✓ WiFi Connected!
   ✓ Firebase Connected!
   ========== Sensor Update ==========
   ```

## Verify Connection
- **Web App**: Open CURAGENX → Patient Credentials → Click View
- **Firebase Console**: Check Dashboard → Realtime Database
- **Should see**: Live updates every 5 seconds

## Troubleshooting

| Issue | Fix |
|-------|-----|
| WiFi fails | Check WiFi name/password, ensure 2.4GHz network |
| Firebase error | Verify Firebase API key in code |
| No sensor data | Check GPIO pin connections |
| Serial shows garbage | Change baud to 115200 in Serial Monitor |
| Can't upload | Try different USB cable or hold BOOT button |

## What Happens Now?
- ESP32 reads sensor values every 5 seconds
- Sends data to Firebase Realtime Database
- Web app receives live updates in real-time
- Doctor sees patient vital signs in CURAGENX dashboard

## Next: Multiple Patients
To monitor multiple patients:
1. For each ESP32, change `DEVICE_ID` and `PATIENT_ID` in code
2. Change `WIFI_SSID` if using different networks
3. Each device will update separate data in Firebase

---

**Files Provided:**
- `ESP32_SENSOR_CODE.ino` - Complete Arduino code (ready to upload)
- `ESP32_SETUP_GUIDE.md` - Detailed technical documentation
- Updated web app - Now displays real-time sensor data

**Your Firebase Project:**
- ✅ Database: `neonantal-default-rtdb`
- ✅ API Key: Configured
- ✅ Ready for ESP32 connection
