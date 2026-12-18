import { app, BrowserWindow, ipcMain, screen } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseClipPayload, PORTS, readClipboardText } from './common.js';
import { createLineServer } from './netmsg.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let win = null;
let state = { nonce: '', matched: false, values: [] };

const reply = (text, exit = false) => ({ reply: text, exit });

app.whenReady().then(() => {
  const { x, y, width, height } = screen.getPrimaryDisplay().workArea;

  win = new BrowserWindow({
    width: Math.min(740, Math.floor(width * 0.52)),
    height: Math.min(430, Math.floor(height * 0.48)),
    x: x + Math.min(600, Math.floor(width * 0.46)),
    y: y + Math.min(320, Math.floor(height * 0.44)),
    webPreferences: { nodeIntegration: true, contextIsolation: false },
  });
  win.loadFile(path.join(__dirname, 'ui', 'object3.html'));
  ipcMain.handle('get-state', () => state);

  createLineServer(PORTS.obj3, (cmd) => {
    if (cmd === 'PING') return reply('PONG');

    if (cmd === 'EXIT') {
      setTimeout(() => app.exit(0), 60);
      return reply('BYE', true);
    }

    if (!cmd.startsWith('PLOT')) return reply('ERR unknown');

    const [, nS, nonce = ''] = cmd.split(/\s+/);
    state = parseClipPayload(readClipboardText(), Number(nS) || 0, nonce);
    win?.webContents.send('state', state);
    win?.show();

    return reply(`OK ${state.values.length} sync=${state.matched}`);
  });
});
