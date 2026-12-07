/* ==========================================================================
   SETTINGS  ·  the things you are most likely to change, all in one place
   ==========================================================================
   1. BOARDS         the boards the flasher can program (ESP32, Arduino Nano)
   2. TABLES         the lab benches
   3. ANNOUNCEMENTS  the scrolling "What's new" bar on the Flasher page
   4. SPARKY         the help chat in the corner
   Activities live in js/catalogue.js. Wiring sheets live in js/wiring.js.
   ========================================================================== */


/* --------------------------------------------------------------------------
   1. BOARDS
   One block per board. The picker on the right of the Flasher page is built
   from this list, in this order. The first one is the default.

     id        short key, used in the catalogue's  boards: ["esp32"]
     label     name on the picker
     sub       small line under the name
     short     what the page calls the board in sentences ("Connect a Coggy")
     model     shown under the selected activity
     folder    the folder under firmware/  — do not change once builds exist
     ext       the firmware file name ending:  firmware.bin  /  firmware.hex
     flasher   "esptool" (ESP32 family) or "stk500" (Arduino Nano / Uno / Pro Mini
               with the normal Arduino bootloader). Nothing else is supported.
     offset    ESP32 only: where a merged firmware.bin is written (0x0)
     bootBauds stk500 only: bootloader speeds to try, in order.
               115200 = "ATmega328P" (new bootloader), 57600 = "Old Bootloader".
     maxBytes  stk500 only: biggest program that fits beside the bootloader
     wifi      false hides the Wi-Fi credentials button for this board
     usbVendors USB adapter IDs shown in the port picker (hold Shift to see all)
     color     accent colour of the picker card
     codeType  OPTIONAL. 'universal' = every activity on this board uses ONE
               program for all tables (read from the T1 folder), whatever the
               catalogue says. Leave it out to use each activity's codeType.
     modules   which modules (catalogue "category") this board shows.
               true = shown, false = hidden for this board.
               A module not listed here is shown.
   -------------------------------------------------------------------------- */
window.COGGY_BOARDS = [
  {
    id: 'esp32',
    label: 'ESP32',
    sub: 'Coggy-ESP32 · DevKit V1',
    short: 'Coggy',
    model: 'ESP32 Dev Module',
    folder: 'esp32',
    ext: 'bin',
    flasher: 'esptool',
    offset: '0x0',
    wifi: true,
    usbVendors: [0x1a86, 0x10c4, 0x0403, 0x303a],   // CH340 · CP210x · FTDI · Espressif USB
    color: '#F5821E',
    modules: {
      'Mechatronics':       true,
      'IoT/Automation':     true,
      'AI':                 true,
      'Educator Resources': true,
    },
  },
  {
    id: 'nano',
    label: 'Arduino Nano',
    sub: 'Coggy-NANO · ATmega328P',
    short: 'Nano',
    model: 'Arduino Nano (ATmega328P)',
    folder: 'arduino-nano',
    ext: 'hex',
    flasher: 'stk500',
    bootBauds: [115200, 57600],
    maxBytes: 30720,
    wifi: false,
    usbVendors: [0x1a86, 0x0403, 0x2341, 0x10c4],   // CH340 · FTDI · Arduino · CP210x
    color: '#0E9AA7',
    codeType: 'universal',   // Nano activities have no table wise code: one program for every table
    modules: {
      'Mechatronics':       true,
      'IoT/Automation':     false,   // no Automation code for the Nano
      'AI':                 false,   // no AI code for the Nano
      'Educator Resources': true,
    },
  },
];

/* Where every build lives. {board} {grade} {code} {table} {ext} are filled in
   by the flasher. Change it only if you move the whole firmware folder.      */
window.COGGY_FIRMWARE_PATH = '/firmware/{board}/{grade}/{code}/{table}/firmware.{ext}';


/* --------------------------------------------------------------------------
   2. TABLES — the lab benches
   `id` is the folder name on disk. Do NOT change it once firmware is built.
   `name` is what the room calls the bench. Rename freely.
   Delete a row to retire a table; add one (with a matching folder) to grow.
   Universal code is always read from the FIRST table's folder (T1).
   -------------------------------------------------------------------------- */
window.COGGY_TABLES = [
  { id: 'T1',  name: 'Pi'        },
  { id: 'T2',  name: 'Newton'    },
  { id: 'T3',  name: 'Kalam'     },
  { id: 'T4',  name: 'Euler'     },
  { id: 'T5',  name: 'Einstein'  },
  { id: 'T6',  name: 'Hawking'   },
  { id: 'T7',  name: 'Curie'     },
  { id: 'T8',  name: 'Tesla'     },
  { id: 'T9',  name: 'Ramanujan' },
  { id: 'T10', name: 'Dhawan'    },
  { id: 'T11', name: 'Bose'      },
  { id: 'T12', name: 'Homi'      },
  { id: 'T13', name: 'NA'        },
  { id: 'T14', name: 'NA'        },
  { id: 'T15', name: 'NA'        },
];


/* --------------------------------------------------------------------------
   3. ANNOUNCEMENTS — the scrolling bar at the top of the Flasher page
     enabled  : true shows the bar, false hides it
     speed    : pixels per second. 30 = slow, 60 = normal, 100 = fast
     messages : one line per announcement, in quotes, with a comma after each
   -------------------------------------------------------------------------- */
window.COGGY_ANNOUNCEMENTS = {
  enabled: true,
  speed: 50,
  messages: [
    'New: Arduino Nano support. Pick your board under "Choose your board" on the right.',
    'Mechatronics G3 to G8 activities are ready to flash.',
    'If at all you need drivers you can now download from the button in the navbar.',
    'You can check the wiring of any activity by clicking on the wiring button on the card.',
    'Sparky live chatBOT is now live you can use for any doubts or queries.',
    'Sensor testing code is now available in the flasher, click on the button in the navbar to access it.',
  ],
};


/* --------------------------------------------------------------------------
   4. SPARKY — the chat assistant in the corner
   name, email, the "about" texts, and the extra questions list (faq).
   The Drivers and Sensor Testing buttons inside the chat reuse the links of
   the navbar buttons in index.html, so change those links there only.
   -------------------------------------------------------------------------- */
window.SPARKY_CONFIG = {
  name: 'Sparky',
  tagline: 'Your Coggy Flasher guide',
  email: 'shreyas.proddutoori@cognospace.in',
  website: 'https://www.cognospace.in',

  /* The answers to "who made this?", "what is CognoSpace?" and "what is a Coggy?" */
  developer: 'Coggy Flasher is designed and developed by the <b>R&amp;D team at CognoSpace</b>.',
  aboutCognoSpace: '<b>CognoSpace</b> builds experiential learning for schools: STEM, robotics, IoT and AI, all hands on. Students learn by building real projects in the lab, class by class.',
  aboutCoggy: 'A <b>Coggy</b> is CognoSpace\'s own learning board, built around an ESP32 with Wi-Fi and Bluetooth (BLE). It runs every activity on this site, from traffic lights in Class 3 to robots, IoT and AI in the higher classes.',

  /* Extra questions. Copy a block to add one:
       keys    : words or phrases that trigger it (lower case)
       answer  : what Sparky says (simple HTML like <b>bold</b> is fine)
       buttons : optional, [{ label: 'Text', href: 'https://...' }]            */
  faq: [
    /* Arduino Nano questions are answered by Sparky itself (js/sparky.js), so
       don't add a 'nano' or 'arduino' key here: it would hide those answers. */
    {
      keys: ['erase', 'erase flash', 'whole flash'],
      answer: 'Tick <b>Erase the whole flash first</b> in the Write firmware panel when a Coggy behaves strangely after flashing. It wipes old settings too, so the flash takes a little longer.',
    },
    {
      keys: ['offline', 'internet', 'no internet'],
      answer: 'Once the page has loaded, flashing only needs the connection to this website, not the wider internet. If the page itself will not load, check the lab\'s network first.',
    },
  ],
};

