/* ==========================================================================
   WIRING SHEETS  ·  what the "Wiring" button on each activity card shows
   ==========================================================================

   There is one list per board, because the same activity uses different pins
   on an ESP32 (GPIO 25) and on an Arduino Nano (D2, A0):
     window.COGGY_WIRING       ESP32 / Coggy
     window.COGGY_WIRING_NANO  Arduino Nano

   One block per activity code. Each row in `pins` is one wire:
     part  : the component, as students know it          'Red LED'
     lead  : (optional) the pin name printed on the part  'TRIG', 'SDA', 'OUT'
     pin   : the board pin it goes to                     'GPIO 25' · 'D7' · 'A0' · '5V' · 'GND'
     kind  : colour + icon for the row, one of
             input · analog · output · pwm · i2c · motor · power · ground · wireless · setup
   `note` (optional) shows as a tip under the list.
   `none` (optional) replaces the list with a message, e.g. 'Only motors — nothing to wire.'

   To add a sensor, copy a row. To remove one, delete the line.
   To add an activity, copy a whole block and change the code.
   An activity with no block shows a friendly "no wiring sheet yet" message.

   FIRMWARE FIRST: if the activity's firmware was built with CoggyWiring.h, the
   flasher reads the wiring straight out of the .bin / .hex and ignores the
   block here. These lists are only the fallback for builds without a label.

   COGGY_WIRING_DRAFT = true shows a "draft pins" badge on every sheet.
   ========================================================================== */
window.COGGY_WIRING_DRAFT = false;

/* ------------------------------------------------------------------ ESP32 */
window.COGGY_WIRING = {

  /* ---------------- Class 3 ---------------- */
  'CS-G03-A01': {
    pins: [
      { part: '4 Digit Display', lead: 'CLK', pin: 'GPIO 17', kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'GPIO 16', kind: 'output' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
    ],
  },
  'CS-G03-A02': {
    pins: [
      { part: 'Push Button 1', lead: 'S', pin: 'GPIO 25', kind: 'input' },
      { part: 'Push Button 2', lead: 'S', pin: 'GPIO 33', kind: 'input' },
      { part: 'Push Button 3', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'LED 1', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'LED 2', lead: '+', pin: 'GPIO 18', kind: 'output' },
    ],
  },
  'CS-G03-A03': {
    pins: [
      { part: '4 Digit Display', lead: 'CLK', pin: 'GPIO 17', kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'GPIO 16', kind: 'output' },
      { part: 'Push Button', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'LED 1', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'LED 2', lead: '+', pin: 'GPIO 18', kind: 'output' },
    ],
  },
  'CS-G03-A04': {
    pins: [
      { part: 'Push Button 1', lead: 'S', pin: 'GPIO 33', kind: 'input' },
      { part: 'Push Button 2', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Motor 1', lead: 'Input 1', pin: 'GPIO 13', kind: 'motor' },
      { part: 'Motor 2', lead: 'Input 1', pin: 'GPIO 26', kind: 'motor' },
      { part: 'Motor 1', lead: 'Speed control', pin: 'GPIO 14', kind: 'pwm' },
      { part: 'Motor 2', lead: 'Speed control', pin: 'GPIO 27', kind: 'pwm' },
    ],
  },
  'CS-G03-A05': {
    pins: [
      { part: 'Push Button', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
    ],
  },

  /* ---------------- Class 4 ---------------- */
  'CS-G04-A01': {
    pins: [
      { part: '4 Digit Display', lead: 'CLK', pin: 'GPIO 17', kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'GPIO 16', kind: 'output' },
      { part: 'Decrease Button', lead: 'S', pin: 'GPIO 25', kind: 'input' },
      { part: 'OK Button', lead: 'S', pin: 'GPIO 33', kind: 'input' },
      { part: 'Increase Button', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'LED 1', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'LED 2', lead: '+', pin: 'GPIO 19', kind: 'output' },
    ],
  },
  'CS-G04-A02': {
    pins: [
      { part: 'Distance Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Distance Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
      { part: '4 Digit Display', lead: 'CLK', pin: 'GPIO 21', kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'GPIO 22', kind: 'output' },
    ],
  },
  'CS-G04-A03': {
    pins: [
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Rain Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
    ],
  },
  'CS-G04-A04': {
    pins: [
      { part: 'Push Button', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'LED 1', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'LED 2', lead: '+', pin: 'GPIO 18', kind: 'output' },
    ],
  },
  'CS-G04-A05': {
    pins: [
      { part: 'Temperature & Humidity Sensor', lead: 'DATA', pin: 'GPIO 15', kind: 'input' },
      { part: 'Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },

  /* ---------------- Class 5 ---------------- */
  'CS-G05-A01': {
    note: 'Power the servo from 5V, not 3V3 — it pulls too much current for the regulator.',
    pins: [
      { part: 'Distance Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Distance Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
      { part: 'Servo Motor', lead: 'SIG', pin: 'GPIO 15', kind: 'pwm' },
    ],
  },
  'CS-G05-A02': {
    pins: [
      { part: 'Soil Moisture Sensor', lead: 'AO', pin: 'GPIO 32', kind: 'analog' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G05-A03': {
    pins: [
      { part: 'OK Button', lead: 'S', pin: 'GPIO 33', kind: 'input' },
      { part: 'Stop Button', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G05-A04': {
    pins: [
      { part: 'Button 1', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Button 2', lead: 'S', pin: 'GPIO 33', kind: 'input' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G05-A05': {
    pins: [
      { part: 'Temperature & Humidity Sensor', lead: 'DATA', pin: 'GPIO 33', kind: 'input' },
    ],
  },

  /* ---------------- Class 6 ---------------- */
  'CS-G06-A01': {
    pins: [
      { part: 'Rain Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'Servo Motor', lead: 'SIG', pin: 'GPIO 33', kind: 'pwm' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G06-A02': {
    pins: [
      { part: 'Light Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'Distance Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Distance Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G06-A03': {
    pins: [
      { part: 'Light Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'LED', lead: '+', pin: 'GPIO 33', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G06-A04': {
    note: 'Bluetooth is built into the Coggy — pair from the phone app.',
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G06-A05': {
    pins: [
      { part: 'Entry Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'Exit Sensor', lead: 'OUT', pin: 'GPIO 33', kind: 'input' },
      { part: '4 Digit Display', lead: 'CLK', pin: 'GPIO 17', kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'GPIO 16', kind: 'output' },
    ],
  },

  /* ---------------- Class 7 ---------------- */
  'CS-G07-A01': {
    pins: [
      { part: 'Soil Moisture Sensor', lead: 'AO', pin: 'GPIO 33', kind: 'analog' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G07-A02': {
    pins: [
      { part: 'Start Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'End Sensor', lead: 'OUT', pin: 'GPIO 33', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'Servo Motor', lead: 'SIG', pin: 'GPIO 15', kind: 'pwm' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G07-A03': {
    pins: [
      { part: 'LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G07-A04': {
    pins: [
      { part: 'Entry Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'Exit Sensor', lead: 'OUT', pin: 'GPIO 33', kind: 'input' },
      { part: 'Servo Motor', lead: 'SIG', pin: 'GPIO 15', kind: 'pwm' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G07-A05': {
    pins: [
      { part: 'Distance Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Distance Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },

  /* ---------------- Class 8 ---------------- */
  'CS-G08-A01': {
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
      { part: 'Clutch Button', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Accelerator Button', lead: 'S', pin: 'GPIO 25', kind: 'input' },
      { part: 'Brake Button', lead: 'S', pin: 'GPIO 33', kind: 'input' },
    ],
  },
  'CS-G08-A02': {
    none: 'This activity has only motors — pin config not required.',
    pins: [],
  },
  'CS-G08-A03': {
    pins: [
      { part: 'Distance Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Distance Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
      { part: 'Left IR Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'Right IR Sensor', lead: 'OUT', pin: 'GPIO 33', kind: 'input' },
    ],
  },
  'CS-G08-A04': {
    note: 'No external component pins used — Bluetooth is built into the Coggy.',
    pins: [
      { part: 'Bluetooth', lead: 'Communication', pin: 'Built-in', kind: 'wireless' },
    ],
  },
  'CS-G08-A05': {
    note: 'No external component pins used — Bluetooth is built into the Coggy.',
    pins: [
      { part: 'Bluetooth', lead: 'Communication', pin: 'Built-in', kind: 'wireless' },
    ],
  },
  'CS-G08-A06': {
    note: 'Pick each part’s GPIO on the setup webpage, then wire it to that same pin.',
    pins: [
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'Setup page', kind: 'setup' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'Setup page', kind: 'setup' },
      { part: 'Rain Sensor', lead: 'OUT', pin: 'Setup page', kind: 'setup' },
      { part: 'Soil Moisture Sensor', lead: 'OUT', pin: 'Setup page', kind: 'setup' },
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'Setup page', kind: 'setup' },
      { part: 'LDR Sensor', lead: 'OUT', pin: 'Setup page', kind: 'setup' },
      { part: 'Red LED', lead: '+', pin: 'Setup page', kind: 'setup' },
      { part: 'Green LED', lead: '+', pin: 'Setup page', kind: 'setup' },
      { part: 'Buzzer', lead: '+', pin: 'Setup page', kind: 'setup' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G08-A07': {
    note: 'Motor-driver wiring is not part of this activity.',
    pins: [
      { part: 'LED 1', lead: '+', pin: 'GPIO 23', kind: 'output' },
      { part: 'LED 2', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G08-A08': {
    pins: [
      { part: 'LDR Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'LED', lead: '+', pin: 'GPIO 23', kind: 'output' },
    ],
  },
  'CS-G08-A09': {
    pins: [
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'GPIO 25', kind: 'input' },
      { part: 'Rain Sensor', lead: 'OUT', pin: 'GPIO 15', kind: 'input' },
      { part: 'Soil Moisture Sensor', lead: 'AO', pin: 'GPIO 32', kind: 'analog' },
      { part: 'LDR Sensor', lead: 'OUT', pin: 'GPIO 33', kind: 'input' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G08-A10': {
    pins: [
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'GPIO 32', kind: 'input' },
      { part: 'Rain Sensor', lead: 'OUT', pin: 'GPIO 33', kind: 'input' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },

  /* ---------------- Class 9 ---------------- */
  'CS-G09-A01': {
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
      { part: 'Clutch Button', lead: 'S', pin: 'GPIO 32', kind: 'input' },
      { part: 'Accelerator Button', lead: 'S', pin: 'GPIO 25', kind: 'input' },
      { part: 'Brake Button', lead: 'S', pin: 'GPIO 33', kind: 'input' },
    ],
  },
  'CS-G09-A02': {
    pins: [
      { part: 'Distance Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Distance Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
      { part: 'Red LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'Green LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G09-A03': {
    pins: [
      { part: 'Left IR Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'Right IR Sensor', lead: 'OUT', pin: 'GPIO 33', kind: 'input' },
    ],
  },
  'CS-G09-A04': {
    note: 'Motor-driver pins are not listed here.',
    pins: [
      { part: 'Servo Motor', lead: 'SIG', pin: 'GPIO 32', kind: 'pwm' },
    ],
  },
  'CS-G09-A05': {
    none: 'This activity has only motors — pin config not required.',
    pins: [],
  },
  'CS-G09-A06': {
    note: 'Pick each part’s GPIO on the setup webpage, then wire it to that same pin.',
    pins: [
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'Setup page', kind: 'setup' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'Setup page', kind: 'setup' },
      { part: 'Rain Sensor', lead: 'OUT', pin: 'Setup page', kind: 'setup' },
      { part: 'Soil Moisture Sensor', lead: 'OUT', pin: 'Setup page', kind: 'setup' },
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'Setup page', kind: 'setup' },
      { part: 'LDR Sensor', lead: 'OUT', pin: 'Setup page', kind: 'setup' },
      { part: 'Red LED', lead: '+', pin: 'Setup page', kind: 'setup' },
      { part: 'Green LED', lead: '+', pin: 'Setup page', kind: 'setup' },
      { part: 'Buzzer', lead: '+', pin: 'Setup page', kind: 'setup' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G09-A07': {
    pins: [
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'GPIO 15', kind: 'input' },
      { part: 'Soil Moisture Sensor', lead: 'DO', pin: 'GPIO 33', kind: 'input' },
      { part: 'Rain Sensor', lead: 'DO', pin: 'GPIO 25', kind: 'input' },
      { part: 'LDR Sensor', lead: 'DO', pin: 'GPIO 32', kind: 'input' },
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'LED 1', lead: '+', pin: 'GPIO 23', kind: 'output' },
      { part: 'LED 2', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G09-A08': {
    note: 'Pick the DHT11 and rain sensor pins on the setup webpage, then wire them to those pins.',
    pins: [
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'Setup page', kind: 'setup' },
      { part: 'Rain Sensor', lead: 'OUT', pin: 'Setup page', kind: 'setup' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G09-A09': {
    pins: [
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'GPIO 33', kind: 'input' },
      { part: 'Soil Moisture Sensor', lead: 'AO', pin: 'GPIO 32', kind: 'analog' },
      { part: 'Rain Sensor', lead: 'OUT', pin: 'GPIO 25', kind: 'input' },
      { part: 'IR Sensor', lead: 'OUT', pin: 'GPIO 15', kind: 'input' },
      { part: 'LED 1', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'LED 2', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'LED 3', lead: '+', pin: 'GPIO 12', kind: 'output' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Servo Motor', lead: 'SIG', pin: 'GPIO 23', kind: 'pwm' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G09-A10': {
    note: 'Motor-driver pins are not listed here.',
    pins: [
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'GPIO 25', kind: 'input' },
      { part: 'Soil Moisture Sensor', lead: 'DO', pin: 'GPIO 15', kind: 'input' },
      { part: 'Rain Sensor', lead: 'DO', pin: 'GPIO 32', kind: 'input' },
      { part: 'LDR Sensor', lead: 'DO', pin: 'GPIO 23', kind: 'input' },
      { part: 'LED', lead: '+', pin: 'GPIO 12', kind: 'output' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'pwm' },
      { part: 'Servo Motor', lead: 'SIG', pin: 'GPIO 33', kind: 'pwm' },
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
    ],
  },

  'CS-G06-AI01': {
    none: 'Nothing needs to be connected in this activity.',
    pins: [],
  },
  'CS-G06-AI03': {
    none: 'Nothing needs to be connected in this activity.',
    pins: [],
  },
  'CS-G07-AI04': {
    none: 'Nothing needs to be connected in this activity.',
    pins: [],
  },
  'CS-G06-AI02': {
    pins: [
      { part: 'Correct LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Wrong LED', lead: '+', pin: 'GPIO 19', kind: 'output' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'output' },
    ],
  },
  'CS-G07-AI01': {
    pins: [
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'GPIO 17', kind: 'output' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'GPIO 16', kind: 'input' },
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'GPIO 15', kind: 'input' },
      { part: 'Rain Sensor', lead: 'OUT', pin: 'GPIO 32', kind: 'input' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G07-AI02': {
    note: 'Motor-driver pins are not listed here.',
    pins: [
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'GPIO 15', kind: 'input' },
      { part: 'Rain Sensor', lead: 'DO', pin: 'GPIO 33', kind: 'input' },
      { part: 'Soil Moisture Sensor', lead: 'DO', pin: 'GPIO 32', kind: 'input' },
    ],
  },
  'CS-G07-AI03': {
    pins: [
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'GPIO 33', kind: 'input' },
      { part: 'Rain Sensor', lead: 'DO', pin: 'GPIO 32', kind: 'input' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
    ],
  },
  'CS-G09-AI01': {
    note: 'Pick the ultrasonic and DHT11 pins on the setup webpage, then wire them to those same pins.',
    pins: [
      { part: 'LED', lead: '+', pin: 'GPIO 18', kind: 'output' },
      { part: 'Buzzer', lead: '+', pin: 'GPIO 4', kind: 'output' },
      { part: 'OLED Display', lead: 'SDA', pin: 'GPIO 21', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'GPIO 22', kind: 'i2c' },
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'Setup page', kind: 'setup' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'Setup page', kind: 'setup' },
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'Setup page', kind: 'setup' },
    ],
  },
  /* ---------------- Educator Resources ---------------- */
  'CS-ER-A02': {   // CognoQuest 3.0, firmware aiv-2.2
    note: 'Motor pins are fixed; remove the ENA and ENB jumpers on the L298N. Pick the sensor and buzzer pins in the Code tab of the CognoQuest webpage, then wire to those same pins. TRIG and buzzer: GPIO 4, 5, 15, 16, 17, 18, 19, 21, 22, 23, 32 or 33. ECHO: the same, or 34, 35, 36, 39. Use each pin only once. ECHO sends 5V: put a 1k resistor between ECHO and the GPIO, and a 2k resistor from that GPIO to GND. If the board will not flash or start, unplug IN1 (GPIO 12), flash, then plug it back in.',
    pins: [
      { part: 'L298N Motor Driver', lead: 'ENA', pin: 'GPIO 13', kind: 'pwm' },
      { part: 'L298N Motor Driver', lead: 'IN1', pin: 'GPIO 12', kind: 'motor' },
      { part: 'L298N Motor Driver', lead: 'IN2', pin: 'GPIO 14', kind: 'motor' },
      { part: 'L298N Motor Driver', lead: 'ENB', pin: 'GPIO 25', kind: 'pwm' },
      { part: 'L298N Motor Driver', lead: 'IN3', pin: 'GPIO 27', kind: 'motor' },
      { part: 'L298N Motor Driver', lead: 'IN4', pin: 'GPIO 26', kind: 'motor' },
      { part: 'L298N Motor Driver', lead: 'GND', pin: 'GND', kind: 'ground' },
      { part: 'Front Ultrasonic Sensor (optional)', lead: 'TRIG', pin: 'Code tab', kind: 'setup' },
      { part: 'Front Ultrasonic Sensor (optional)', lead: 'ECHO', pin: 'Code tab', kind: 'setup' },
      { part: 'Left Ultrasonic Sensor (optional)', lead: 'TRIG', pin: 'Code tab', kind: 'setup' },
      { part: 'Left Ultrasonic Sensor (optional)', lead: 'ECHO', pin: 'Code tab', kind: 'setup' },
      { part: 'Right Ultrasonic Sensor (optional)', lead: 'TRIG', pin: 'Code tab', kind: 'setup' },
      { part: 'Right Ultrasonic Sensor (optional)', lead: 'ECHO', pin: 'Code tab', kind: 'setup' },
      { part: 'Back Ultrasonic Sensor (optional)', lead: 'TRIG', pin: 'Code tab', kind: 'setup' },
      { part: 'Back Ultrasonic Sensor (optional)', lead: 'ECHO', pin: 'Code tab', kind: 'setup' },
      { part: 'Ultrasonic Sensors', lead: 'VCC', pin: '5V', kind: 'power' },
      { part: 'Ultrasonic Sensors', lead: 'GND', pin: 'GND', kind: 'ground' },
      { part: 'Buzzer (optional)', lead: '+', pin: 'Code tab', kind: 'setup' },
      { part: 'Buzzer (optional)', lead: '-', pin: 'GND', kind: 'ground' },
      { part: 'Bluetooth', lead: 'Communication', pin: 'Built-in', kind: 'wireless' },
    ],
  },

  /* Activities not listed here show a
     "no wiring sheet yet" message until you add a block for them. */
};

/* ----------------------------------------------------------- ARDUINO NANO
   Same format as above. Nano pin names: D2 … D13 (digital), A0 … A7 (analog),
   A4 = SDA and A5 = SCL for I²C displays, D3/D5/D6/D9/D10/D11 for PWM/servo.
   Copy the example below, remove the //, and change the code and pins.      */
window.COGGY_WIRING_NANO = {

  /* Coggy-NANO PCB pin map (from the Grade 3 / Grade 4 wiring guides)
       Motor driver       D4 DIR1 · D5 SPEED1 (PWM) · D6 SPEED2 (PWM) · D7 DIR2
       Ultrasonic header  D8 / D12 : ultrasonic (TRIG 8, ECHO 12) or 4-digit display (CLK 8, DIO 12)
       I2C header         A4 (SDA) / A5 (SCL) : OLED, or the ultrasonic when the 4-digit display is also used
       LEDs on the PCB    Red D13 · Yellow D11 · Green D10  (no wiring needed)
       Buzzer             + to D9, - to GND
       Sensor pins        D2, D3, A0, A1, A3 : buttons and sensors
     Buttons use an external pull-down (pin reads HIGH when pressed).          */

  /* ---------------- Class 3 ---------------- */
  'CS-G03-A01': {   // G3_TrafficSignal_Nano
    pins: [
      { part: '4 Digit Display', lead: 'CLK', pin: 'D8',  kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'D12', kind: 'output' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Display on the ultrasonic header; VCC to 5V, GND to GND. The LEDs are on the PCB, no wiring needed. Red 45 s, yellow 5 s, green 60 s, yellow 5 s, with a countdown.',
  },
  'CS-G03-A02': {   // G3_MusicLEDs_Nano
    pins: [
      { part: 'Push Button 1', lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'Push Button 2', lead: 'OUT', pin: 'D3', kind: 'input' },
      { part: 'Push Button 3', lead: 'OUT', pin: 'A0', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Buttons use a pull-down. Buzzer - to GND. B1 Pac-Man, B2 Super Mario, B3 Happy Birthday, any two together Nokia, all three iPhone. The LEDs chase along with each note.',
  },
  'CS-G03-A03': {   // G3_DigitalDice_Nano
    pins: [
      { part: 'Push Button', lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: '4 Digit Display', lead: 'CLK', pin: 'D8',  kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'D12', kind: 'output' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Button uses a pull-down. Display on the ultrasonic header, VCC to 5V. Buzzer - to GND. The LEDs chase while rolling and all three blink with the result.',
  },
  'CS-G03-A04': {   // G3_2WaySwitch_Nano
    pins: [
      { part: 'Push Button 1', lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'Push Button 2', lead: 'OUT', pin: 'D3', kind: 'input' },
      { part: 'Motor 1 (M1)', lead: 'DIR1',   pin: 'D4', kind: 'motor' },
      { part: 'Motor 1 (M1)', lead: 'SPEED1', pin: 'D5', kind: 'pwm' },
      { part: 'Motor 2 (M2)', lead: 'DIR2',   pin: 'D7', kind: 'motor' },
      { part: 'Motor 2 (M2)', lead: 'SPEED2', pin: 'D6', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Plug the motors into M1 and M2 (the PCB motor driver). Swap a motor\'s wires if it spins backwards. Green = motor on, red = motor off, yellow flashes on each press.',
  },
  'CS-G03-A05': {   // G3_Doorbell_Nano
    pins: [
      { part: 'Push Button', lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Button uses a pull-down. Buzzer - to GND. Yellow = ready, red on "ding", green on "dong".',
  },

  /* ---------------- Class 4 ---------------- */
  'CS-G04-A01': {   // G4_TimerStopwatch_Nano
    pins: [
      { part: '4 Digit Display', lead: 'CLK', pin: 'D8',  kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'D12', kind: 'output' },
      { part: 'DEC Button', lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'OK Button',  lead: 'OUT', pin: 'D3', kind: 'input' },
      { part: 'INC Button', lead: 'OUT', pin: 'A0', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Buttons use a pull-down. Display on the ultrasonic header, VCC to 5V. Menu switches Stopwatch / Timer; OK selects, starts and stops; INC / DEC set the timer in seconds.',
  },
  'CS-G04-A02': {   // G4_DigitalMeasuringTape_Nano
    pins: [
      { part: '4 Digit Display', lead: 'CLK', pin: 'D8',  kind: 'output' },
      { part: '4 Digit Display', lead: 'DIO', pin: 'D12', kind: 'output' },
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'A4', kind: 'output' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'A5', kind: 'input' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Uses both, so the display takes the ultrasonic header and the ultrasonic moves to the I2C header (TRIG on SDA, ECHO on SCL). VCC to 5V. Red below 10 cm, yellow 10 to 30 cm, green above 30 cm.',
  },
  'CS-G04-A03': {   // G4_RainDetection_Nano
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Rain Sensor', lead: 'DO', pin: 'D2', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'OLED on the I2C header (address 0x3C). Rain sensor DO reads LOW when wet, AO not used; set sensitivity with its knob. Green = no rain, red and yellow flash when it rains.',
  },
  'CS-G04-A04': {   // G4_CognoJump_Nano
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Push Button', lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'OLED on the I2C header (address 0x3C). Button uses a pull-down on D2 (its interrupt pin). Press to choose a mode and to jump; the best score is saved.',
  },
  'CS-G04-A05': {   // G4_WeatherStation_Nano
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'D2', kind: 'input' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'OLED on the I2C header (address 0x3C); DHT11 VCC to 5V. Green below 28 C, yellow 28 to 34 C, red 35 C and above. All three on = sensor error.',
  },

  /* ---------------- Class 5 ---------------- */
  'CS-G05-A01': {   // G5_AutomaticGate_Nano
    pins: [
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'D8',  kind: 'output' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'D12', kind: 'input' },
      { part: 'Servo Motor', lead: 'Signal (orange)', pin: 'D3', kind: 'pwm' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Ultrasonic on the ultrasonic header, VCC to 5V. Servo red to 5V, brown to GND. The gate opens for 4 s when something comes within 5 cm. Red = closed, green = open, yellow blinks in the last second.',
  },
  'CS-G05-A02': {   // G5_SoilMoisture_Nano
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Soil Moisture Sensor', lead: 'DO', pin: 'D2', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'OLED on the I2C header (address 0x3C). Soil sensor DO reads LOW when wet, AO not used; set sensitivity with its knob. Green = moist, red = dry, yellow flashes with each warning beep.',
  },
  'CS-G05-A03': {   // G5_MotorSpeedControl_Nano
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'OK Button',   lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'STOP Button', lead: 'OUT', pin: 'D3', kind: 'input' },
      { part: 'Motor 1 (M1)', lead: 'DIR1',   pin: 'D4', kind: 'motor' },
      { part: 'Motor 1 (M1)', lead: 'SPEED1', pin: 'D5', kind: 'pwm' },
      { part: 'Motor 2 (M2)', lead: 'DIR2',   pin: 'D7', kind: 'motor' },
      { part: 'Motor 2 (M2)', lead: 'SPEED2', pin: 'D6', kind: 'pwm' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Buttons use a pull-down; motors on M1 / M2 (PCB motor driver). The gear cursor moves every 3 s, OK starts in that gear, STOP stops, R Gear runs in reverse. Green = forward, yellow = reverse, red = stopped.',
  },
  'CS-G05-A04': {   // G5_Calculator_Nano
    pins: [
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Button 1 (increase / change)',    lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'Button 2 (next / calc / reset)', lead: 'OUT', pin: 'D3', kind: 'input' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'OLED on the I2C header (address 0x3C); buttons use a pull-down. Pick NUM1, the operation and NUM2, then see the result. Yellow = entering a number, red = choosing the operation, green = result.',
  },
  'CS-G05-A05': {   // G5_SmartFan_Nano
    pins: [
      { part: 'HC-05 Bluetooth', lead: 'TXD', pin: 'RX (D0)', kind: 'wireless' },
      { part: 'HC-05 Bluetooth', lead: 'RXD', pin: 'TX (D1)', kind: 'wireless' },
      { part: 'DHT11 Sensor', lead: 'DATA', pin: 'D2', kind: 'input' },
      { part: 'Fan Motor (M1)', lead: 'DIR1',   pin: 'D4', kind: 'motor' },
      { part: 'Fan Motor (M1)', lead: 'SPEED1', pin: 'D5', kind: 'pwm' },
      { part: 'Fan Motor (M2)', lead: 'DIR2',   pin: 'D7', kind: 'motor' },
      { part: 'Fan Motor (M2)', lead: 'SPEED2', pin: 'D6', kind: 'pwm' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Unplug the HC-05 TXD and RXD while flashing. A 1k / 2k divider on RXD is recommended; pairing PIN 1234 or 0000. Use any Bluetooth serial app at 9600 baud: 16-40 sets the temperature, ON / OFF, AUTO, ? for status. Green = fan on, red = off, yellow = manual.',
  },

  /* ---------------- Class 7 ---------------- */
  'CS-G07-A01': {   // G7_SmartWaterPlant_Nano
    pins: [
      { part: 'HC-05 Bluetooth', lead: 'TXD', pin: 'RX (D0)', kind: 'wireless' },
      { part: 'HC-05 Bluetooth', lead: 'RXD', pin: 'TX (D1)', kind: 'wireless' },
      { part: 'Soil Moisture Sensor', lead: 'DO', pin: 'D2', kind: 'input' },
      { part: 'Water Pump (M1)', lead: 'DIR1',   pin: 'D4', kind: 'motor' },
      { part: 'Water Pump (M1)', lead: 'SPEED1', pin: 'D5', kind: 'pwm' },
      { part: 'Water Pump (M2)', lead: 'DIR2',   pin: 'D7', kind: 'motor' },
      { part: 'Water Pump (M2)', lead: 'SPEED2', pin: 'D6', kind: 'pwm' },
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Unplug the HC-05 TXD and RXD while flashing (1k / 2k divider on RXD recommended, PIN 1234 or 0000). Soil DO reads LOW when moist. Bluetooth app at 9600 baud: ON/P, OFF/S, AUTO/A, MANUAL/M or ?. Green = moist, red = dry, yellow = MANUAL.',
  },
  'CS-G07-A02': {   // G7_SmartRailwayGate_Nano
    pins: [
      { part: 'IR Start Sensor', lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'IR End Sensor',   lead: 'OUT', pin: 'D3', kind: 'input' },
      { part: 'Servo (gate)', lead: 'Signal', pin: 'A0', kind: 'pwm' },
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'IR sensors read LOW when a train is seen; servo and sensors VCC to 5V. The gate closes when either sensor sees a train and opens when both are clear. Green = no train; red and yellow flash with the buzzer.',
  },
  'CS-G07-A03': {   // G7_MorseTransmitter_Nano
    pins: [
      { part: 'HC-05 Bluetooth', lead: 'TXD', pin: 'RX (D0)', kind: 'wireless' },
      { part: 'HC-05 Bluetooth', lead: 'RXD', pin: 'TX (D1)', kind: 'wireless' },
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Unplug the HC-05 TXD and RXD while flashing (1k / 2k divider on RXD recommended, PIN 1234 or 0000). Type A-Z, 0-9 and spaces (up to 60) in a Bluetooth app at 9600 baud. Yellow = dot, red = dash, green = ready.',
  },
  'CS-G07-A04': {   // G7_SmartParking_Nano
    pins: [
      { part: 'IR Entry Sensor', lead: 'OUT', pin: 'D2', kind: 'input' },
      { part: 'IR Exit Sensor',  lead: 'OUT', pin: 'D3', kind: 'input' },
      { part: 'Servo (gate)', lead: 'Signal', pin: 'A0', kind: 'pwm' },
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'IR sensors read LOW when a car is seen; servo and sensors VCC to 5V. Counts cars in 6 slots; the gate opens for 3 s when a car enters and a slot is free. Green = slots free, red = full, yellow = gate open.',
  },
  'CS-G07-A05': {   // G7_ADASCar_Nano
    pins: [
      { part: 'Ultrasonic Sensor', lead: 'TRIG', pin: 'D8',  kind: 'output' },
      { part: 'Ultrasonic Sensor', lead: 'ECHO', pin: 'D12', kind: 'input' },
      { part: 'OLED Display', lead: 'SDA', pin: 'A4', kind: 'i2c' },
      { part: 'OLED Display', lead: 'SCL', pin: 'A5', kind: 'i2c' },
      { part: 'Motor (M1)', lead: 'DIR1',   pin: 'D4', kind: 'motor' },
      { part: 'Motor (M1)', lead: 'SPEED1', pin: 'D5', kind: 'pwm' },
      { part: 'Motor (M2)', lead: 'DIR2',   pin: 'D7', kind: 'motor' },
      { part: 'Motor (M2)', lead: 'SPEED2', pin: 'D6', kind: 'pwm' },
      { part: 'Buzzer', lead: '+', pin: 'D9', kind: 'pwm' },
      { part: 'Red LED (on PCB)',    pin: 'D13', kind: 'output' },
      { part: 'Yellow LED (on PCB)', pin: 'D11', kind: 'output' },
      { part: 'Green LED (on PCB)',  pin: 'D10', kind: 'output' },
    ],
    note: 'Ultrasonic on the ultrasonic header, OLED on the I2C header (0x3C), motors on M1 / M2. Full speed above 30 cm, 70% at 20-30 cm, 30% at 10-20 cm, stop below 10 cm. Green / yellow / red follow the distance; red and yellow flash below 10 cm.',
  },

  /* To add another activity, copy a block above and change the code and pins. */
};
