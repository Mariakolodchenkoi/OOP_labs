import { app, BrowserWindow, ipcMain, screen } from 'electron';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIP_MAGIC, PORTS, TABLE_COLS, validateParams, writeClipboardText } from './common.js';
import { createLineServer } from './netmsg.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let win = null;
let state = { n: 0, min: 0, max: 0, nonce: '', cols: TABLE_COLS, values: [] };

const reply = (text, exit = false) => ({ reply: text, exit });

app.whenReady().then(() => {
  const { x, y, width, height } = screen.getPrimaryDisplay().workArea;

  win = new BrowserWindow({
    width: Math.min(560, Math.floor(width * 0.44)),
    height: Math.min(380, Math.floor(height * 0.45)),
    x: x + 24,
    y: y + Math.min(320, Math.floor(height * 0.44)),
    webPreferences: { nodeIntegration: true, contextIsolation: false },
  });
  win.loadFile(path.join(__dirname, 'ui', 'object2.html'));
  ipcMain.handle('get-state', () => state);

  createLineServer(PORTS.obj2, (cmd) => {
    if (cmd === 'PING') return reply('PONG');

    if (cmd === 'EXIT') {
      setTimeout(() => app.exit(0), 60);
      return reply('BYE', true);
    }

    if (!cmd.startsWith('GEN ')) return reply('ERR unknown');

    const [, nS, minS, maxS] = cmd.split(/\s+/);
    const [n, min, max] = [nS, minS, maxS].map(Number);
    if (!validateParams(n, min, max)) return reply('ERR bad params');

    const values = Array.from({ length: n }, () => min + Math.random() * (max - min));
    const nonce = crypto.randomBytes(4).toString('hex');

    writeClipboardText(`${CLIP_MAGIC} ${n} ${nonce} ${values.map((v) => v.toFixed(8)).join(' ')}`);
    state = { n, min, max, nonce, cols: TABLE_COLS, values };
    win?.webContents.send('state', state);
    win?.show();

    return reply(`OK ${n} ${nonce}`);
  });
});
