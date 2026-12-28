/* ==========================================================================
   THE CATALOGUE  ·  every activity on the shelf lives in this file
   ==========================================================================

   HOW TO ADD AN ACTIVITY  (copy · paste · change)
   1. Find the class (grade) it belongs to below.
   2. Copy the TEMPLATE block just under this note, paste it inside that
      class's  activities: [ ... ]  list, and change the values.
   3. Upload its firmware to the folder the flasher expects (see below), or
      leave "soon: true" in until the firmware is ready.
   That's all. No file paths to type, no JSON to keep valid: trailing commas
   and comments are fine here.

   WHERE THE FIRMWARE GOES  (worked out for you from grade + code + board)
     ESP32 (Coggy) : firmware/esp32/grade-03/CS-G03-A01/T1/firmware.bin
     Arduino Nano  : firmware/arduino-nano/grade-03/CS-G03-A01/T1/firmware.hex
     T1 … T15 are the tables (see TABLES in js/settings.js).
     Universal code reads only the T1 folder; table wise code reads one per table.
     Run  python3 scaffold.py  to create every missing folder.

   EVERY FIELD
     code        "CS-G03-A01"  shown on the card, and the firmware folder name
     name        short title on the card
     category    "Mechatronics" | "IoT/Automation" | "AI" | "Educator Resources"
     codeType    "universal" = one program for every table (reads T1 only)
                 "table"     = each table has its own program (T1 … T15)
     version     any text, shown as v1.0.0
     description one or two sentences
     components  list of what the students need
     boards      OPTIONAL. Which boards this activity has firmware for.
                 Leave it out = every board in js/settings.js.
                 ["esp32"] = ESP32 only (e.g. anything that needs Wi-Fi).
                 ["nano"]  = Arduino Nano only.
     names       OPTIONAL. A different name on one board, e.g.
                   names: { nano: "Robot Arm Basics" },
                 The board without an entry uses  name.
     descriptions OPTIONAL. Same idea for the description:
                   descriptions: { nano: "..." },
     esp32 / nano OPTIONAL. false hides just this one activity on that board:
                   nano: false,
                 (Whole modules, like AI on the Nano, are switched off in
                 js/settings.js under BOARDS -> modules.)
     icon        OPTIONAL. The card picks an icon from the name by itself.
                 To choose one yourself:  icon: "robot",  (names are listed
                 in js/activity-icons.js)
     soon        OPTIONAL. true = greyed-out "placeholder" card, cannot flash.
     wifiDetails OPTIONAL. true shows a "Wi-Fi credentials" button (ESP32 only,
                 table wise activities only) with ssid / password / ip below.
                 Write {table} inside ssid and it becomes the table name in
                 capitals: "Home_MS_{table}" -> Home_MS_PI on T1 (Pi).
                 Anything typed here is readable by anyone who opens the site.
     parts       ADVANCED, OPTIONAL. Only if a build is NOT one merged file at
                 0x0, e.g.  parts: { esp32: [ { file: "/firmware/esp32/…/{table}/app.bin", offset: "0x10000" } ] }

   ---------------------------------------------------------------- TEMPLATE
      {
        code: "CS-G03-A06",
        name: "My New Activity",
        category: "Mechatronics",
        codeType: "universal",
        version: "1.0.0",
        description: "What the students build, in one line.",
        components: ["CognoSpace Mechatronics Kit"],
        // names: { nano: "Name on the Nano" },  // remove the // if the Nano name differs
        // nano: false,                // remove the // to hide it on the Nano
        // boards: ["esp32"],          // remove the // to limit it to one board
        // soon: true,                 // remove the // while firmware is missing
      },
   ------------------------------------------------------------------------- */

window.COGGY_CATALOGUE = {
  org: "CognoSpace",
  grades: [

    /* ======================== Class 3 ======================== */
    {
      grade: 3,
      title: "Mechatronics",
      color: "#E2683C",           // the class colour on the shelf
      activities: [
        {
          code: "CS-G03-A01",
          name: "Traffic Signals",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Red, amber and green LEDs cycle on a timed loop the way a real junction does.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G03-A02",
          name: "Music LEDs",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "LEDs flash in time with a melody played on the buzzer.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G03-A03",
          name: "Digital Dice",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A button press rolls a random number from one to six and shows it on the display.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G03-A04",
          name: "2 Way Switch",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Two switches control one lamp from either end, like a staircase light.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G03-A05",
          name: "Door Bell",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A push button plays a chime on the buzzer and lights an indicator.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G03-AI01",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G03-AI02",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G03-AI03",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G03-AI04",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G03-AI05",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
      ],
    },

    /* ======================== Class 4 ======================== */
    {
      grade: 4,
      title: "Mechatronics",
      color: "#E09A22",           // the class colour on the shelf
      activities: [
        {
          code: "CS-G04-A01",
          name: "Timer & Stopwatch",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Start, stop and reset a stopwatch from two buttons, with the count on the OLED.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G04-A02",
          name: "Digital Measuring Tape",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "An ultrasonic sensor reads distance and shows it in centimetres.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G04-A03",
          name: "Rain Detection",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A rain sensor sounds an alert the moment water lands on the board.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G04-A04",
          name: "Cognojump Game",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A reaction game on the OLED — press the button to jump the obstacle.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G04-A05",
          name: "Weather Station",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Temperature and humidity from a DHT sensor, updated on screen every two seconds.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G04-AI01",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G04-AI02",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G04-AI03",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G04-AI04",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G04-AI05",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
      ],
    },

    /* ======================== Class 5 ======================== */
    {
      grade: 5,
      title: "Mechatronics",
      color: "#5DA33E",           // the class colour on the shelf
      activities: [
        {
          code: "CS-G05-A01",
          name: "Automatic Gate",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "An IR sensor spots a vehicle and a servo swings the gate open, then closes it again.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G05-A02",
          name: "Soil Moisture Test",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Reads a soil probe and shows dry, damp or wet with a percentage.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G05-A03",
          name: "Motor Speed Control",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A potentiometer sets motor speed through PWM, with the duty cycle on screen.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G05-A04",
          name: "Calculator using OLED",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A keypad calculator that does the four basic operations on the OLED.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G05-A05",
          name: "Smart Fan",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "Fan speed follows room temperature, stepping up as the room warms.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
        },
        {
          code: "CS-G05-AI01",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G05-AI02",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G05-AI03",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G05-AI04",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G05-AI05",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
      ],
    },

    /* ======================== Class 6 ======================== */
    {
      grade: 6,
      title: "Mechatronics & AI",
      color: "#22A183",           // the class colour on the shelf
      activities: [
        {
          code: "CS-G06-A01",
          name: "Automatic Rain Hanger",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A rain sensor pulls the clothesline under cover and rolls it back out when dry.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G06-A02",
          name: "Secure Home",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A keypad code arms a PIR alarm that sounds when someone walks in.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G06-A03",
          name: "Smart Light",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "The lamp comes on only when there is motion and the room is already dark.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G06-A04",
          name: "Wireless Notice Board",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "Send a message from a phone and it appears on the display.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
        },
        {
          code: "CS-G06-A05",
          name: "Visitor Counter",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A pair of IR beams counts people in and out and keeps a running total.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G06-AI01",
          name: "Introduction to AI",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "1.0.0",
          description: "Match the right dataset to the application",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Intro_to_AI_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G06-AI02",
          name: "Introduction to Data and Visualization",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "1.0.0",
          description: "Understanding data collection and visualization using a simple quiz game",
          components: [],
          wifiDetails: true,
          ssid: "DataViz-Quiz_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G06-AI03",
          name: "How Instagram uses AI",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Lets explore how Instagram uses AI by connecting social by cognospace",
          components: [],
          wifiDetails: true,
          ssid: "ConnectSocial_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G06-AI04",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G06-AI05",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
      ],
    },

    /* ======================== Class 7 ======================== */
    {
      grade: 7,
      title: "Mechatronics & AI",
      color: "#2E8BC0",           // the class colour on the shelf
      activities: [
        {
          code: "CS-G07-A01",
          name: "Smart Watering System",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "Soil moisture drives a pump, watering only when the reading drops below a set point.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
        },
        {
          code: "CS-G07-A02",
          name: "Automatic Railway Gate",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "IR sensors detect an approaching train and close the crossing gate in time.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G07-A03",
          name: "Morse Code Flasher",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "Type a word over serial and it blinks out in Morse on an LED and buzzer.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "MorseCode_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G07-A04",
          name: "Smart Parking System",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "IR sensors in each bay report free and occupied slots on the display.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G07-A05",
          name: "ADAS Car",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Ultrasonic sensing warns of obstacles and brakes the car automatically.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G07-AI01",
          name: "Structured vs Unstructured Data",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "1.0.0",
          description: "Understanding structured and unstructured data, by collecting sensor data and feeding it to a chatbot.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "ST_vs_UST_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G07-AI02",
          name: "Supervised vs Unsupervised Machine Learning",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "1.0.0",
          description: "Understanding supervised and unsupervised learning by agriAI lab with coggy and sensors",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G07-AI03",
          name: "How Weather.com Forecasts Weather?",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "1.0.0",
          description: "Understanding how Weather.com uses AI to forecast weather patterns using Coggy and sensors",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Weather_AI_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G07-AI04",
          name: "How Amazon Uses Data for Sales Forecast?",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "How amazon uses AI to forecast sales using Coggy and and AP mode",
          components: [],
          wifiDetails: true,
          ssid: "AMAZON_AI_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G07-AI05",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
      ],
    },

    /* ======================== Class 8 ======================== */
    {
      grade: 8,
      title: "Robotics & IoT/Automation, AI",
      color: "#4C6ED6",           // the class colour on the shelf
      activities: [
        {
          code: "CS-G08-A01",
          name: "Basics of Robotics",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Drive forward, reverse and turn through a motor driver — the foundation every later robot builds on.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G08-A02",
          name: "Gripper",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "A servo gripper opens and closes on command, with a grip-strength limit.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Gripper_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G08-A03",
          name: "Human Following Robot",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Ultrasonic and IR sensors keep the robot a fixed distance behind a person.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G08-A04",
          name: "Bluetooth Controlled Robot",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "Drive the robot from a phone app over the ESP32's Bluetooth.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
        },
        {
          code: "CS-G08-A05",
          name: "Perseverance Rover - Bluetooth",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "A six-wheel rover with a servo arm, driven from a phone over Bluetooth.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
        },
        {
          code: "CS-G08-A06",
          name: "Introduction to Automation/IoT",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "Joins the classroom Wi-Fi, prints its IP and blinks an LED from a browser.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Intro_IoT_AUT_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G08-A07",
          name: "Home Automation",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "Switch appliances on a relay board from a web page on the local network.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Home_Automation_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G08-A08",
          name: "Automatic Street Lights",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "An LDR switches the lamp at dusk and the state is reported online.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Automatic_Street_Lights_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G08-A09",
          name: "Sensor Integration to Thingspeak",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "Pushes sensor readings to a ThingSpeak channel every fifteen seconds.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Sensor_TS_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G08-A10",
          name: "Weather Monitoring using Webserver",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "The ESP32 hosts a live page showing temperature, humidity and a short history.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "WeatherStation_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G08-AI01",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G08-AI02",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G08-AI03",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G08-AI04",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G08-AI05",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
      ],
    },

    /* ======================== Class 9 ======================== */
    {
      grade: 9,
      title: "Advanced Robotics & IoT/Automation, AI",
      color: "#8A5CD4",           // the class colour on the shelf
      activities: [
        {
          code: "CS-G09-A01",
          name: "Basics of Robotics",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "Motor driver control, speed ramps and turning geometry, ready for the projects that follow.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G09-A02",
          name: "Obstacle Avoiding Robot",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "A scanning ultrasonic head finds a clear path and steers around obstacles.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G09-A03",
          name: "Edge Avoiding Robot",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "universal",
          version: "1.0.0",
          description: "IR sensors watch for a table edge and reverse before the robot falls.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-G09-A04",
          name: "Robotic Arm",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "A four-servo arm moves through saved positions and can be taught new ones.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Robotic_Arm_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G09-A05",
          name: "Perseverance Rover - Wifi",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Mechatronics",
          codeType: "table",
          version: "1.0.0",
          description: "The rover drives over Wi-Fi from a browser, with live telemetry on the page.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Perseverance-Rover_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G09-A06",
          name: "Introduction to Automation/IoT",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "Wi-Fi setup, a first web request and an LED controlled from the browser.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Automation_Lab_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G09-A07",
          name: "Home Monitoring using Webserver",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "Hosts a dashboard showing motion, temperature and door state in one page.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Home_MS_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G09-A08",
          name: "Weather Station using Thingspeak",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "Logs readings to ThingSpeak and charts them over days rather than seconds.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Weather_ST_TS_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G09-A09",
          name: "Smart Agriculture Monitoring",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "Soil, light and humidity are logged online and a pump runs on a threshold.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "Smart_Agri_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G09-A10",
          name: "WiFi-Rover",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "IoT/Automation",
          codeType: "table",
          version: "1.0.0",
          description: "A rover controlled from any browser on the same network, no app needed.",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
          ssid: "WIFI_ROVER_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G09-AI01",
          name: "Data Preparation for AI/ML",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Understanding how to prepare data for AI/ML applications, including data cleaning, and feeding data to chatBOT",
          components: [],
          wifiDetails: true,
          ssid: "Data_AI-ML_{table}",
          password: "12345678",
          ip: "192.168.4.1",
        },
        {
          code: "CS-G09-AI02",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G09-AI03",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G09-AI04",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
        {
          code: "CS-G09-AI05",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "AI",
          codeType: "table",
          version: "0.0.0",
          description: "Placeholder — this AI activity has not been written yet.",
          components: [],
          soon: true,
        },
      ],
    },

    /* ======================== Educator Resources ======================== */
    {
      grade: "resources",
      label: "Educator Resources",
      short: "🚀",
      title: "Educator Resources",
      color: "#C2517F",           // the class colour on the shelf
      activities: [
        {
          code: "CS-ER-A01",
          name: "Mechatronics kit Testing",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Educator Resources",
          codeType: "universal",
          version: "3",
          description: "Connect Coggy over Bluetooth or a USB cable, pick your pins, and watch every sensor report back in real time.",
          components: ["CognoSpace Mechatronics Kit"],
        },
        {
          code: "CS-ER-A02",
          name: "CognoQuest 3.0",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Educator Resources",
          codeType: "universal",
          version: "3.0",
          description: "A Bluetooth robot car driven from the CognoQuest webpage. Teams set its name, keys, ultrasonic sensors and obstacle rules there, with no re-flashing.",
          components: ["CognoSpace Mechatronics Kit"],
          boards: ["esp32"],
        },
        {
          code: "CS-ER-A03",
          name: "Test",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Educator Resources",
          codeType: "universal",
          version: "1.0.0",
          description: "Test program for the Coggy-ESP32.",
          components: ["CognoSpace Mechatronics Kit"],
          boards: ["esp32"],
        },
        {
          code: "CS-ER-A04",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Educator Resources",
          codeType: "table",
          version: "1.0.0",
          description: "Coming soon",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
        },
        {
          code: "CS-ER-A05",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Educator Resources",
          codeType: "table",
          version: "1.0.0",
          description: "Coming soon",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
        },
        {
          code: "CS-ER-A06",
          name: "Coming soon",
          // names: { nano: "Name on the Nano" },   // remove the // and type the Nano name
          category: "Educator Resources",
          codeType: "table",
          version: "1.0.0",
          description: "Coming soon",
          components: ["CognoSpace Mechatronics Kit"],
          wifiDetails: true,
        },
      ],
    },
  ],
};
