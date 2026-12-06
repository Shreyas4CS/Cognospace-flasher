/* ==========================================================================
   AVR FLASHER  ·  Arduino Nano (ATmega328P) straight from the browser
   ==========================================================================
   Talks to the bootloader that every Arduino Nano ships with, over Web Serial,
   using the same STK500 v1 commands the Arduino IDE (avrdude) sends:

     reset (DTR pulse) → sync → read signature → enter programming mode
     → for every 128-byte page: load address, write page
     → read every page back and compare → leave programming mode (sketch runs)

   Two bootloaders are in the wild:
     115200 baud  "ATmega328P"                 genuine Nanos, newer clones (Optiboot)
      57600 baud  "ATmega328P (Old Bootloader)" most older/cheap clones
   handshake() tries the speeds it is given, in order, and remembers the one
   that answered.

   Nothing in here touches the page. app.js owns the UI and calls:
     const avr = new AvrFlasher(port, { log });
     const info = await avr.handshake({ bauds: [115200, 57600] });
     await avr.flash(image, { onProgress, cancelCheck });
     await avr.close();

   The firmware is the plain .hex from Arduino IDE → Sketch → Export Compiled
   Binary (NOT the ".with_bootloader.hex" one). parseIntelHex() turns it into
   the bytes that get written.
   ========================================================================== */

const STK = {
  OK: 0x10, INSYNC: 0x14, NOSYNC: 0x15, CRC_EOP: 0x20,
  GET_SYNC: 0x30, ENTER_PROGMODE: 0x50, LEAVE_PROGMODE: 0x51,
  LOAD_ADDRESS: 0x55, PROG_PAGE: 0x64, READ_PAGE: 0x74, READ_SIGN: 0x75,
};

/* signature bytes → chip. Page size is in bytes. */
export const AVR_CHIPS = {
  '1e950f': { name: 'ATmega328P',  flash: 32768, page: 128 },
  '1e9514': { name: 'ATmega328',   flash: 32768, page: 128 },
  '1e9516': { name: 'ATmega328PB', flash: 32768, page: 128 },
  '1e9406': { name: 'ATmega168',   flash: 16384, page: 128 },
  '1e940b': { name: 'ATmega168P',  flash: 16384, page: 128 },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hex2 = (n) => n.toString(16).padStart(2, '0');

function avrError(message, code) {
  const e = new Error(message);
  e.code = code;
  return e;
}

/* --------------------------------------------------------------------------
   Intel HEX → bytes. Throws on anything that is not a clean .hex file, which
   also stops a server's HTML "404 page" from ever being written to a board.
   -------------------------------------------------------------------------- */
export function parseIntelHex(text) {
  const mem = new Uint8Array(0x40000).fill(0xff);   // 256 KB is far more than any Nano needs
  let base = 0, end = 0, sawData = false, sawEof = false;
  const lines = String(text).split(/\r?\n/);
  for (let n = 0; n < lines.length; n++) {
    const line = lines[n].trim();
    if (!line) continue;
    if (line[0] !== ':' || !/^:[0-9a-fA-F]+$/.test(line) || line.length < 11 || line.length % 2 === 0) {
      throw avrError(`This is not an Intel HEX file (line ${n + 1} looks wrong). `
        + 'Upload the .hex from Arduino IDE → Sketch → Export Compiled Binary.', 'BAD_HEX');
    }
    const b = [];
    for (let i = 1; i < line.length; i += 2) b.push(parseInt(line.slice(i, i + 2), 16));
    const [len, hi, lo, type] = b;
    if (b.length !== len + 5) throw avrError(`HEX line ${n + 1} has the wrong length.`, 'BAD_HEX');
    if ((b.reduce((s, x) => s + x, 0) & 0xff) !== 0) throw avrError(`HEX line ${n + 1} has a bad checksum.`, 'BAD_HEX');
    const data = b.slice(4, 4 + len);
    if (type === 0x00) {
      const at = base + ((hi << 8) | lo);
      if (at + len > mem.length) throw avrError('The HEX file is far too big for an Arduino Nano.', 'TOO_BIG');
      mem.set(data, at);
      end = Math.max(end, at + len);
      sawData = true;
    } else if (type === 0x01) { sawEof = true; break; }
    else if (type === 0x02) base = ((data[0] << 8) | data[1]) << 4;      // extended segment
    else if (type === 0x04) base = ((data[0] << 8) | data[1]) << 16;     // extended linear
    /* 0x03 / 0x05 (start address) mean nothing to an AVR */
  }
  if (!sawData) throw avrError('The HEX file has no program in it.', 'BAD_HEX');
  if (!sawEof) throw avrError('The HEX file is cut short (no end record). Upload it again.', 'BAD_HEX');
  return mem.slice(0, end);
}

export class AvrFlasher {
  constructor(port, { log = () => {} } = {}) {
    this.port = port;
    this.log = log;
    this.baud = 0;
    this.isOpen = false;
    this.buf = [];
    this.reader = null;
    this.readTask = null;
    this._wake = null;
    this.chip = null;
  }

  /* ---------- the serial line ---------- */
  async open(baud) {
    await this.port.open({ baudRate: baud, bufferSize: 4096 });
    this.isOpen = true;
    this.baud = baud;
    this.buf = [];
    this.reader = this.port.readable.getReader();
    const reader = this.reader;
    this.readTask = (async () => {
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) { for (const x of value) this.buf.push(x); this._wake?.(); }
        }
      } catch (_) { /* cancelled or unplugged */ }
      finally { try { reader.releaseLock(); } catch (_) {} }
    })();
  }

  async close() {
    if (!this.isOpen) return;
    try { await this.reader?.cancel(); } catch (_) {}
    try { await this.readTask; } catch (_) {}
    this.reader = null; this.readTask = null;
    try { await this.port.close(); } catch (_) {}
    this.isOpen = false;
  }

  drain() { this.buf.length = 0; }

  async read(n, ms) {
    const until = performance.now() + ms;
    while (this.buf.length < n) {
      const left = until - performance.now();
      if (left <= 0) throw avrError('The Nano stopped answering (timed out).', 'TIMEOUT');
      await new Promise((r) => { this._wake = r; setTimeout(r, Math.min(left, 40)); });
      this._wake = null;
    }
    return Uint8Array.from(this.buf.splice(0, n));
  }

  async write(bytes) {
    const w = this.port.writable.getWriter();
    try { await w.write(Uint8Array.from(bytes)); }
    finally { w.releaseLock(); }
  }

  /* DTR going active pulls RESET low through the Nano's 100 nF capacitor,
     which restarts it into the bootloader. Same timing as avrdude. */
  async reset() {
    await this.port.setSignals({ dataTerminalReady: false, requestToSend: false });
    await sleep(250);
    await this.port.setSignals({ dataTerminalReady: true, requestToSend: true });
    await sleep(50);
    this.drain();
  }

  async sync(tries = 8) {
    for (let i = 0; i < tries; i++) {
      this.drain();
      await this.write([STK.GET_SYNC, STK.CRC_EOP]);
      try {
        const r = await this.read(2, 220);
        if (r[0] === STK.INSYNC && r[1] === STK.OK) {
          await sleep(15); this.drain();      // some bootloaders answer every queued sync
          return true;
        }
      } catch (_) { /* no answer yet, go again */ }
    }
    return false;
  }

  /* one STK500 command: send, expect INSYNC, `dataLen` bytes, OK */
  async cmd(bytes, dataLen = 0, ms = 600) {
    await this.write([...bytes, STK.CRC_EOP]);
    const head = (await this.read(1, ms))[0];
    if (head === STK.NOSYNC) throw avrError('The Nano bootloader lost sync.', 'NOSYNC');
    if (head !== STK.INSYNC) throw avrError(`The Nano bootloader sent 0x${hex2(head)} instead of a reply.`, 'NOSYNC');
    const data = dataLen ? await this.read(dataLen, ms) : new Uint8Array(0);
    const tail = (await this.read(1, ms))[0];
    if (tail !== STK.OK) throw avrError(`The Nano bootloader refused a command (0x${hex2(tail)}).`, 'NOSYNC');
    return data;
  }

  /* ---------- talking to the bootloader ---------- */

  /* Reset into the bootloader and get in sync, trying each speed in turn.
     Re-opens the port when it has to change speed. */
  async handshake({ bauds = [115200, 57600] } = {}) {
    const order = this.baud ? [this.baud, ...bauds.filter((b) => b !== this.baud)] : bauds;
    for (const baud of order) {
      if (this.isOpen && this.baud !== baud) await this.close();
      if (!this.isOpen) await this.open(baud);
      this.log(`Resetting the Nano and listening at ${baud} baud…`, 'info');
      await this.reset();
      if (await this.sync()) {
        const sig = await this.cmd([STK.READ_SIGN], 3);
        const key = [...sig].map(hex2).join('');
        this.chip = AVR_CHIPS[key] || { name: `unknown AVR (${key})`, flash: 32768, page: 128 };
        if (!AVR_CHIPS[key]) this.log(`Signature ${key} is not a Nano chip I know. Carrying on as an ATmega328P.`, 'warn');
        return { baud, signature: key, chip: this.chip.name, flashKB: this.chip.flash / 1024, bootloader: baud === 57600 ? 'old' : 'new' };
      }
      this.log(`No answer at ${baud} baud.`, 'info');
    }
    throw avrError('The Arduino bootloader did not answer. Check the board choice and the Bootloader setting, '
      + 'close the Arduino IDE or any serial monitor, and use a data cable.', 'NO_BOOTLOADER');
  }

  /* Write `image` (bytes from address 0) and read it back.
     onProgress(phase, done, total) — phase is 'write' or 'verify'.
     cancelCheck() may throw between pages to stop safely. */
  async flash(image, { onProgress = () => {}, cancelCheck = () => {}, verify = true } = {}) {
    if (!image?.length) throw avrError('There is no program to write.', 'BAD_HEX');
    const page = this.chip?.page || 128;
    await this.handshake({ bauds: [this.baud || 115200] });
    await this.cmd([STK.ENTER_PROGMODE]);
    const total = image.length;
    try {
      for (let addr = 0; addr < total; addr += page) {
        cancelCheck();
        const chunk = image.subarray(addr, Math.min(addr + page, total));
        await this.loadAddress(addr);
        await this.cmd([STK.PROG_PAGE, chunk.length >> 8, chunk.length & 0xff, 0x46, ...chunk], 0, 1500);
        onProgress('write', Math.min(addr + page, total), total);
      }
      if (verify) {
        for (let addr = 0; addr < total; addr += page) {
          cancelCheck();
          const want = image.subarray(addr, Math.min(addr + page, total));
          await this.loadAddress(addr);
          const got = await this.cmd([STK.READ_PAGE, want.length >> 8, want.length & 0xff, 0x46], want.length, 1500);
          for (let i = 0; i < want.length; i++) {
            if (got[i] !== want[i]) {
              throw avrError(`Check failed at byte 0x${(addr + i).toString(16)}: the Nano holds `
                + `0x${hex2(got[i])}, expected 0x${hex2(want[i])}. Flash it again.`, 'VERIFY');
            }
          }
          onProgress('verify', Math.min(addr + page, total), total);
        }
      }
    } finally {
      /* leaving programming mode starts the sketch; done on cancel too */
      try { await this.cmd([STK.LEAVE_PROGMODE]); } catch (_) {}
    }
    return total;
  }

  loadAddress(byteAddr) {
    const word = byteAddr >> 1;                         // the bootloader counts 16-bit words
    return this.cmd([STK.LOAD_ADDRESS, word & 0xff, (word >> 8) & 0xff]);
  }
}
