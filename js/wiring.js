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
  /* Activities not listed here (the AI ones, Educator Resources) show a
     "no wiring sheet yet" message until you add a block for them. */
};

/* ----------------------------------------------------------- ARDUINO NANO
   Same format as above. Nano pin names: D2 … D13 (digital), A0 … A7 (analog),
   A4 = SDA and A5 = SCL for I²C displays, D3/D5/D6/D9/D10/D11 for PWM/servo.
   Copy the example below, remove the //, and change the code and pins.      */
window.COGGY_WIRING_NANO = {

  // 'CS-G03-A01': {
  //   pins: [
  //     { part: 'Red LED',         lead: '+',   pin: 'D7',  kind: 'output' },
  //     { part: 'Green LED',       lead: '+',   pin: 'D8',  kind: 'output' },
  //     { part: '4 Digit Display', lead: 'CLK', pin: 'D2',  kind: 'output' },
  //     { part: '4 Digit Display', lead: 'DIO', pin: 'D3',  kind: 'output' },
  //   ],
  // },

};
