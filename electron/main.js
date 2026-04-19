const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow = null;
let backendProcess = null;

const BACKEND_PORT = 3001;
const FRONTEND_PORT = 5173;
const isDev = !app.isPackaged;

function startBackend() {
  const backendPath = isDev
    ? path.join(__dirname, '..', '..', 'codebrain_backend')
    : path.join(process.resourcesPath, 'codebrain_backend');

  // Verify backend path exists
  if (!fs.existsSync(backendPath)) {
    console.error(`ERROR: Backend path not found at ${backendPath}`);
    return;
  }

  backendProcess = spawn('node', ['src/index.js'], {
    cwd: backendPath,
    env: { ...process.env, PORT: String(BACKEND_PORT) },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  backendProcess.stdout.on('data', (data) => {
    console.log(`[backend] ${data.toString().trim()}`);
  });

  backendProcess.stderr.on('data', (data) => {
    console.error(`[backend ERROR] ${data.toString().trim()}`);
  });

  backendProcess.on('error', (err) => {
    console.error('Failed to start backend:', err);
  });

  backendProcess.on('exit', (code) => {
    console.log(`Backend exited with code ${code}`);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'CodeBrain — Software Intelligence Platform',
    // icon: path.join(__dirname, 'icon.png'), // Add an icon later if we want
    backgroundColor: '#0a192f',
    titleBarStyle: 'default',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false, // For local files access when developing
    },
  });

  if (isDev) {
    // In dev mode, connect to the vite dev server
    mainWindow.loadURL(`http://localhost:${FRONTEND_PORT}`);
  } else {
    // In prod mode, load the static build
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  console.log('🧠 Starting CodeBrain Desktop...');

  // Only start the internal backend if we are packaged or specifically running electron
  // In pure dev, the user usually runs npm run dev which spawns backend separately
  startBackend();

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
  }
});
