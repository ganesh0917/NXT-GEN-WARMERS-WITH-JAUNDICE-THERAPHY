# ESP32 Hardware Wiring Diagram for CURAGENX

## ESP32 Pinout Reference

```
ESP32 DEV BOARD PINOUT
(Top View)

GND  TX   RX   D1   D3   D2
GND  TX   RX   D1   D3   D2
5V   D35  D34  D39  D36  D4  <- GPIO 4 (DHT22 DATA)
EN   D32  D33  D25  D26  D27  <- GPIO 32 (OXYGEN SENSOR)

Left Side:          Right Side:
GND - Ground        GPIO 5
3V3 - 3.3V          GPIO 18
EN  - Enable        GPIO 23
SVN - SVDN          GPIO 19
D35 - GPIO 35 (ADC) GPIO 22
D34 - GPIO 34 (ADC) GPIO 21
D39 - GPIO 39 (ADC) GPIO 3 (RX)
D36 - GPIO 36 (ADC) GPIO 1 (TX)
D4  - GPIO 4        GPIO 2 (LED)
D2  - GPIO 2        GPIO 15
D15 - GPIO 15       D8 (FLASH)
D13 - GPIO 13       D7
D12 - GPIO 12       D6
D14 - GPIO 14       GND
GND - Ground        5V
VIN - Vin           3V3
```

## Circuit 1: DHT22 (Temperature & Humidity)

```
         10kΩ Resistor
         (Pull-up)
            |
DHT22   +---+---+
Pin1 ---| 1 | 2 |--- GPIO 4 (Data)
(VCC)   | 3   4 |--- GND
Pin2 ---+-------+
(GND)

DHT22 Connections:
- Pin 1 (VCC) → ESP32 5V (or 3.3V with voltage regulator)
- Pin 2 (Data) → ESP32 GPIO 4 + 10kΩ resistor to VCC
- Pin 3 (NC) → Not Connected
- Pin 4 (GND) → ESP32 GND

Resistor: 10kΩ pull-up from GPIO 4 to VCC
```

## Circuit 2: Analog Oxygen Sensor

```
Oxygen Sensor (Typical Analog)

Pin 1 (VCC)    → ESP32 3.3V
Pin 2 (GND)    → ESP32 GND
Pin 3 (Signal) → ESP32 GPIO 32 (ADC0)

Schematic:
         
Sensor VCC ←── 3.3V
   ↓
[Oxygen Sensor]
   ↓
Sensor GND ←── GND

   ↓ (Analog Out)
   
Sensor Signal → GPIO 32 (with capacitor optional)
                     ↓
                    GND

Note: Add 0.1µF capacitor between Signal and GND if noise is observed
```

## Complete Circuit Diagram

```
                    ESP32 DEV BOARD
                    ┌─────────────────┐
                    │                 │
          5V ┌──────┤ 5V              │
             │      │                 │
             │      │ 3V3 ────┐       │
             │      │         │       │
          GND ├──────┤ GND     │       │
             │      │         │       │
             │      └─────────┼───────┘
             │                │
        ┌────┴────┐          │
        │          │          │
      ┌─┴──┐   ┌──┴──┐       │
DHT22 │ 1  ├───┤GPIO4│       │
      │    │   └──────┘       │
      │ 4  ├─────────GND       │
      └────┘                   │
      (Pull-up)                │
      10kΩ Res                 │
        │                      │
        └──────────┬───────────┘
                   │
              ESP32 3.3V

              ┌─────────┐
    O2 Sensor │         │
              │ VCC ────┼──→ 3.3V
              │         │
              │ GND ────┼──→ GND
              │         │
              │ SIG ────┼──→ GPIO 32 (ADC)
              └─────────┘
```

## Power Supply Recommendations

```
Power Connections:
┌─────────────┐
│   5V Power  │
│   Supply    │
│   2A Min    │
└────────┬────┘
         │
         ├─→ ESP32 VIN
         │
         ├─→ DHT22 VCC (5V line)
         │
         └─→ GND (Common Ground)

Capacitors (optional but recommended):
- 100µF between ESP32 VIN and GND (power smoothing)
- 10µF between ESP32 3.3V and GND (regulation)
- 0.1µF between Oxygen Sensor Signal and GND (noise filtering)
```

## Pin Configuration in Code

```cpp
// Update these if using different pins:

#define DHT_PIN 4              // GPIO 4 for DHT22 Data
#define DHT_TYPE DHT22         // DHT22 sensor type

#define OXYGEN_SENSOR_PIN 32   // GPIO 32 (ADC0) for Oxygen Sensor

// Serial Communication (built-in):
// TX = GPIO 1
// RX = GPIO 3
```

## Alternative GPIO Pins

If GPIO 4 or GPIO 32 are already in use:

**For DHT22 (requires digital GPIO):**
- GPIO 5 ✓
- GPIO 13 ✓
- GPIO 14 ✓
- GPIO 15 ✓
- GPIO 18 ✓
- GPIO 19 ✓
- GPIO 21 ✓
- GPIO 22 ✓
- GPIO 23 ✓
- GPIO 25 ✓
- GPIO 26 ✓
- GPIO 27 ✓

**For Oxygen Sensor (requires ADC pin):**
- GPIO 32 (ADC0) - Primary
- GPIO 33 (ADC1) ✓
- GPIO 34 (ADC2) ✓
- GPIO 35 (ADC3) ✓
- GPIO 36 (ADC4) ✓
- GPIO 39 (ADC5) ✓

**Do NOT use:**
- GPIO 0 (Bootstrap)
- GPIO 2 (Debug/LED)
- GPIO 6, 7, 8, 11 (SPI Flash)
- GPIO 12, 15 (Boot strapping issues)

## Testing the Connection

```
1. Plug in ESP32 with USB
2. Open Serial Monitor (115200 baud)
3. You should see:
   
   Temperature: 36.5°C
   Humidity: 65%
   Oxygen Level: 98%
   ✓ Humidity sent to Firebase
   ✓ Temperature sent to Firebase
   ✓ Oxygen level sent to Firebase

4. Open Firebase Console
   Check Realtime Database → sensorReadings
   Values should update every 5 seconds

5. Open CURAGENX web app
   Patient Credentials → View Monitor
   Should see live sensor values updating
```

## Troubleshooting

| Symptom | Cause | Solution |
|---------|-------|----------|
| DHT not reading | Wrong pin or no pull-up resistor | Check GPIO 4 connection, add 10kΩ resistor |
| Oxygen always 0% | Wrong ADC pin or inverted signal | Check GPIO 32 connection, verify sensor polarity |
| Random values jumping | Noise in circuit | Add 0.1µF capacitor, shorten wires |
| ESP32 reboots | Insufficient power | Use 2A+ power supply, add 100µF capacitor |
| Can't upload code | USB/UART issue | Try different USB port, hold BOOT button |

## Sensor Specifications

**DHT22 (AM2302):**
- Temperature: -40 to 125°C, Accuracy ±0.5°C
- Humidity: 0-100%, Accuracy ±2-5%
- Voltage: 3.3-5.0V
- Update Rate: Every 2 seconds

**Analog Oxygen Sensor (typical medical grade):**
- Range: 0-100% O₂
- Output: 0-5V (analog)
- Accuracy: ±3%
- Response time: <15 seconds
- Voltage: 3.3-5.0V

---

**Need Help?**
1. Check wire connections match diagram exactly
2. Verify GPIO pins in code match physical connections
3. Test each component separately before connecting all
4. Monitor Serial output for error messages
