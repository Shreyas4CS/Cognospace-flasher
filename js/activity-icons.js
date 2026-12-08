/* ==========================================================================
   ACTIVITY ICONS  ·  the small picture on each activity card
   ==========================================================================

   You normally don't need to touch this file. Each card picks its icon by
   itself from the activity's NAME (e.g. "Traffic Signals" -> traffic light,
   "Obstacle Avoiding Robot" -> sensor waves). If nothing in the name
   matches, it looks at the description and components, and if that fails
   too it uses the module's icon (Mechatronics, IoT, AI ...).

   TO FORCE AN ICON for one activity, add a line to it in js/catalogue.js:
       icon: "robot",
   using any name from the ICONS list below.

   TO TEACH IT A NEW WORD, add the word to a line in RULES below, e.g. to
   show the bell for "Buzzer Alarm" add  buzzer  to the bell line:
       ['bell', /bell|chime|buzzer/],
   Rules are checked top to bottom; the first one that matches wins, so put
   specific words (railway) above general ones (gate).
   ========================================================================== */
(function () {
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="1.1" fill="currentColor" stroke="none"/>`;

  /* 24 x 24 line drawings (stroke only), the same style as the rest of the site */
  const ICONS = {
    led:        '<path d="M8 15v-4a4 4 0 0 1 8 0v4M6 15h12M10 15v6M14 15v4M12 2v2M4.5 5l1.5 1.5M19.5 5 18 6.5M2 11h2M20 11h2"/>',
    traffic:    '<rect x="8" y="2" width="8" height="15" rx="2"/><circle cx="12" cy="6" r="1.4"/><circle cx="12" cy="9.5" r="1.4"/><circle cx="12" cy="13" r="1.4"/><path d="M12 17v5M9 22h6"/>',
    rgb:        '<circle cx="12" cy="8" r="4.5"/><circle cx="8" cy="15" r="4.5"/><circle cx="16" cy="15" r="4.5"/>',
    music:      '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    dice:       '<rect x="3" y="3" width="18" height="18" rx="4"/>' + dot(8, 8) + dot(16, 8) + dot(12, 12) + dot(8, 16) + dot(16, 16),
    toggle:     '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="2.6"/>',
    bell:       '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    stopwatch:  '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4M12 2v3M19 6l1.5-1.5"/>',
    ruler:      '<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
    rain:       '<path d="M17.5 14H7a4 4 0 1 1 .9-7.9A5.5 5.5 0 0 1 18.5 8a3 3 0 0 1-1 6z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
    hanger:     '<path d="M12 8a2 2 0 1 1 2-2"/><path d="M12 8v1.5L3.3 15.8A1 1 0 0 0 3.9 17.6h16.2a1 1 0 0 0 .6-1.8L12 9.5"/>',
    gamepad:    '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/>' + dot(15.5, 11) + dot(18, 14),
    thermo:     '<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
    weather:    '<circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1"/><path d="M9 20a4 4 0 0 1 0-8 5 5 0 0 1 9.6 1.5A3.3 3.3 0 0 1 18 20z"/>',
    gate:       '<path d="M4 21V9M2 21h6M4 11h17v3H4M8 11l3 3M13 11l3 3"/>',
    train:      '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M9 16l-2 4M15 16l2 4M8 20h8"/>' + dot(9, 13) + dot(15, 13),
    plant:      '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-4 3-6 7-6 0 4-3 6-7 6zM7 21h10"/>',
    drop:       '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    gauge:      '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5M6.5 12.5l1 .6M12 7v1.2M17.5 12.5l-1 .6"/><circle cx="12" cy="17" r="1.2"/>',
    calculator: '<rect x="5" y="2" width="14" height="20" rx="2"/><rect x="8" y="5" width="8" height="4" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17h.01M12 17h.01M15.5 17h.01"/>',
    fan:        '<circle cx="12" cy="12" r="2"/><path d="M12 10c-1-4 0-7 3-7s3 4-1.4 7.4M13.9 12.6c3.4-2.3 6.4-2 7 .9s-3.5 4-7.4.5M10.4 13.4c-.6 4-2.8 6.2-5.4 5.2s-1.4-5 3.4-6.4"/>',
    bulb:       '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    streetlight:'<path d="M6 21V6a3 3 0 0 1 3-3h5M3 21h6M13 3h7l-1.5 3h-4z"/><path d="M16.5 9v1.5M14 8.5l-1 1M19 8.5l1 1"/>',
    parking:    '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5"/>',
    car:        '<path d="M5 15l1.5-4.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 15"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><path d="M6.5 19v2M17.5 19v2M8 2.5a7 7 0 0 1 8 0M10 5a3.5 3.5 0 0 1 4 0"/>',
    robot:      '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 5v3M9 19v2M15 19v2M2 12v3M22 12v3"/><circle cx="12" cy="4" r="1"/>' + dot(9.5, 13) + dot(14.5, 13),
    gripper:    '<path d="M12 2v6M8 8h8M8 8l-3 6 3 4M16 8l3 6-3 4"/>',
    arm:        '<path d="M3 21h9M7.5 21v-3"/><circle cx="7.5" cy="16" r="2"/><path d="M9 14.5l5-5"/><circle cx="15" cy="8.5" r="1.6"/><path d="M16.2 7.3 19 4.5M16.5 9.8l3.5-1.3M19 4.5l2 1.5"/>',
    person:     '<circle cx="12" cy="6" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
    people:     '<circle cx="9" cy="7" r="3"/><path d="M3 21v-1.5a6 6 0 0 1 12 0V21M16 4a3 3 0 0 1 0 6M18 14.5a6 6 0 0 1 3 5V21"/>',
    waves:      '<path d="M3 12h3M9 7a7 7 0 0 1 0 10M13 4.5a11 11 0 0 1 0 15M20 4v16"/>',
    edge:       '<path d="M2 10h12v11M18 11v5M18 19.5h.01"/>',
    bluetooth:  '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>',
    wifi:       '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
    rover:      '<rect x="4" y="8" width="16" height="7" rx="2"/><circle cx="7" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="17" cy="18" r="2"/><path d="M12 8V4M10 4h4"/>',
    home:       '<path d="M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6"/>',
    lock:       '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2"/>',
    notice:     '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 9h10M7 12h6M8 21l2-4M16 21l-2-4"/>',
    morse:      '<rect x="2" y="6" width="20" height="12" rx="3"/><path d="M6 12h.01M9 12h4M16 12h.01M18.5 12h.01"/>',
    cloud:      '<path d="M7 18a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/><path d="M12 11v5M9.5 13.5 12 11l2.5 2.5"/>',
    server:     '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6"/>',
    chart:      '<path d="M3 3v18h18M7 15l4-4 3 3 6-7"/>',
    table:      '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>',
    brain:      '<path d="M12 5a3 3 0 0 0-5.6-1.5A3 3 0 0 0 4 8a3 3 0 0 0 0 6 3 3 0 0 0 3 4 3 3 0 0 0 5 1zM12 5a3 3 0 0 1 5.6-1.5A3 3 0 0 1 20 8a3 3 0 0 1 0 6 3 3 0 0 1-3 4 3 3 0 0 1-5 1z"/><path d="M12 5v14"/>',
    image:      '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    cart:       '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h12l2-8H6.2"/>',
    wrench:     '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.9-.6-.6-2.9z"/>',
    motor:      '<circle cx="12" cy="12" r="7"/><path d="M12 5v3M12 16v3M5 12h3M16 12h3"/>',
    display:    '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M6 8h6M6 12h9M8 21h8M12 17v4"/>',
    sound:      '<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    book:       '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7M8 11h5"/>',
    clock:      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };

  /* word -> icon. Top to bottom, first match wins. */
  const RULES = [
    ['clock',       /coming soon/],
    ['cart',        /amazon|sales|shop|store/],
    ['image',       /instagram|image|photo|camera|vision|face/],
    ['dice',        /dice/],
    ['traffic',     /traffic/],
    ['rgb',         /rgb|colou?r mix/],
    ['music',       /music|song|melody|piano|tune/],
    ['morse',       /morse/],
    ['bell',        /bell|chime/],
    ['stopwatch',   /timer|stopwatch|countdown/],
    ['ruler',       /measur|tape|ruler/],
    ['hanger',      /hanger|cloth/],
    ['train',       /railway|train/],
    ['parking',     /parking/],
    ['gate',        /gate|barrier/],
    ['rain',        /rain/],
    ['gamepad',     /game|jump|play/],
    ['calculator',  /calculat|math/],
    ['fan',         /\bfan\b/],
    ['gauge',       /speed|gauge/],
    ['drop',        /watering|irrigat|water pump/],
    ['plant',       /soil|plant|agricultur|farm|garden/],
    ['weather',     /weather|forecast/],
    ['thermo',      /temperature|thermo|dht/],
    ['streetlight', /street ?light/],
    ['bulb',        /light|lamp|bulb/],
    ['car',         /\bcar\b|adas|vehicle/],
    ['gripper',     /gripper|claw/],
    ['arm',         /\barm\b/],
    ['person',      /human|person|follow/],
    ['people',      /visitor|counter|people|crowd/],
    ['waves',       /obstacle|ultrasonic|distance/],
    ['edge',        /edge|cliff/],
    ['rover',       /rover/],
    ['robot',       /robot|\bbot\b/],
    ['notice',      /notice|message/],
    ['lock',        /secur|lock|alarm|intruder|theft/],
    ['home',        /home|house/],
    ['cloud',       /thingspeak|cloud|\biot\b|upload data/],
    ['server',      /server|web/],
    ['bluetooth',   /bluetooth/],
    ['wifi',        /wi-?fi|wireless|internet/],
    ['table',       /structured/],
    ['chart',       /visuali|chart|graph|data/],
    ['brain',       /machine learning|\bml\b|\bai\b|neural|learn|intelligen/],
    ['wrench',      /test|calibrat|check|repair/],
    ['toggle',      /switch|toggle/],
    ['led',         /blink|\bleds?\b|flash/],
    ['display',     /oled|display|screen|lcd/],
    ['sound',       /buzzer|sound|speaker|beep/],
    ['motor',       /motor|servo/],
    ['book',        /introduc|intro|basics|lesson/],
  ];

  const find = (text) => {
    const t = String(text || '').toLowerCase();
    if (!t) return null;
    const hit = RULES.find(([, re]) => re.test(t));
    return hit ? hit[0] : null;
  };

  /* the icon name for an activity: icon field > name > description + components */
  function pick(a) {
    if (!a) return null;
    if (a.icon && ICONS[a.icon]) return a.icon;
    return find(a.name) || find(a.description) || find((a.components || []).join(' '));
  }

  window.COGGY_ICONS = {
    ICONS, RULES, pick,
    /* the SVG drawing for an activity, or null to fall back to the module icon */
    svgFor: (a) => { const k = pick(a); return k ? ICONS[k] : null; },
  };
})();
