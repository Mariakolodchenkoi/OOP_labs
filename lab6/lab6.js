import { app, BrowserWindow, ipcMain, Menu, screen } from 'electron';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORTS, validateParams } from './common.js';
import { ping, sendCmd } from './netmsg.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const children = new Map();
let win = null;
let shuttingDown = false;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (msg) => win?.webContents.send('log', msg);

function cleanEnv() {
  const env = { ...process.env };
  //delete env.ELECTRON_RUN_AS_NODE;
  return env;
}

async function ensureRunning(port, entry) {
  if (await ping(port)) return;

  const child = spawn(process.execPath, [path.join(__dirname, entry)], {
    env: cleanEnv(),
    stdio: 'ignore',
  });
  children.set(port, child);
  child.once('exit', () => children.delete(port));

  const deadline = Date.now() + 12000;
  while (Date.now() < deadline) {
    if (await ping(port)) return;
    await sleep(200);
  }
  throw new Error(`${entry} не відповідає на :${port}`);
}

function killRemaining() {
  for (const child of children.values()) {
    if (child.killed) continue;
    child.kill('SIGTERM');
    setTimeout(() => !child.killed && child.kill('SIGKILL'), 1000).unref();
  }
}

app.whenReady().then(() => {
  const { x, y, width } = screen.getPrimaryDisplay().workArea;

  win = new BrowserWindow({
    width: Math.min(620, Math.floor(width * 0.45)),
    height: 280,
    x: x + 24,
    y: y + 24,
    webPreferences: { nodeIntegration: true, contextIsolation: false },
  });
  win.loadFile(path.join(__dirname, 'ui', 'lab6.html'));

  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: 'Робота',
        submenu: [
          { label: 'Задати параметри...', click: () => win?.webContents.send('open-dialog') },
          { type: 'separator' },
          { label: 'Вихід', role: 'quit' },
        ],
      },
    ])
  );

  ipcMain.on('run-params', async (_, { n, min, max }) => {
    if (!validateParams(n, min, max)) {
      return log('Некоректні параметри (потрібно n >= 2 та Min <= Max).');
    }

    try {
      await Promise.all([
        ensureRunning(PORTS.obj2, 'object2.js'),
        ensureRunning(PORTS.obj3, 'object3.js'),
      ]);

      const r2 = await sendCmd(PORTS.obj2, `GEN ${n} ${min} ${max}`, 5000);
      log(`Object2: ${r2}`);
      if (!r2.startsWith('OK ')) return;

      const payload = r2.slice(3).trim();
      const [, nS = String(n), nonce = ''] = payload.split(/\s+/);
      log(`Object2: OK ${nS} ${nonce}`);

      const r3 = await sendCmd(PORTS.obj3, `PLOT ${nS} ${nonce} ${payload}`, 5000);
      log(`Object3: ${r3}`);
    } catch (e) {
      log(`Помилка: ${e.message}`);
    }
  });

  app.on('will-quit', (event) => {
    if (shuttingDown) return;
    shuttingDown = true;
    event.preventDefault();

    Promise.allSettled([PORTS.obj2, PORTS.obj3].map((p) => sendCmd(p, 'EXIT', 500))).finally(() => {
      killRemaining();
      app.exit(0);
    });
  });
});
