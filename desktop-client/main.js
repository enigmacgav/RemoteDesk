const { app, BrowserWindow, desktopCapturer, ipcMain, systemPreferences } = require('electron');
const path = require('path');
const robot = require('robotjs');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        },
        icon: path.join(__dirname, 'assets', 'icon.png'),
        title: 'RemoteDesk'
    });

    mainWindow.loadFile('src/index.html');

    // Open DevTools in development
    if (process.argv.includes('--dev')) {
        mainWindow.webContents.openDevTools();
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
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

// IPC Handlers

/**
 * Get available screen sources for capture
 */
ipcMain.handle('get-sources', async () => {
    try {
        const sources = await desktopCapturer.getSources({
            types: ['screen', 'window'],
            thumbnailSize: { width: 150, height: 150 }
        });

        return sources.map(source => ({
            id: source.id,
            name: source.name,
            thumbnail: source.thumbnail.toDataURL()
        }));
    } catch (error) {
        console.error('Error getting sources:', error);
        throw error;
    }
});

/**
 * Request screen capture permissions (macOS)
 */
ipcMain.handle('request-screen-permissions', async () => {
    if (process.platform === 'darwin') {
        const status = systemPreferences.getMediaAccessStatus('screen');
        if (status !== 'granted') {
            // This will prompt the user
            await systemPreferences.askForMediaAccess('screen');
        }
        return systemPreferences.getMediaAccessStatus('screen') === 'granted';
    }
    return true; // Other platforms don't need explicit permission
});

/**
 * Execute remote control commands
 */
ipcMain.handle('execute-control', async (event, command) => {
    try {
        switch (command.type) {
            case 'mousemove':
                robot.moveMouse(command.x, command.y);
                break;

            case 'mousedown':
                robot.mouseToggle('down', command.button || 'left');
                break;

            case 'mouseup':
                robot.mouseToggle('up', command.button || 'left');
                break;

            case 'click':
                robot.mouseClick(command.button || 'left', command.double || false);
                break;

            case 'scroll':
                robot.scrollMouse(command.x || 0, command.y || 0);
                break;

            case 'keydown':
                robot.keyToggle(command.key, 'down', command.modifiers || []);
                break;

            case 'keyup':
                robot.keyToggle(command.key, 'up', command.modifiers || []);
                break;

            case 'keypress':
                robot.keyTap(command.key, command.modifiers || []);
                break;

            case 'type':
                robot.typeString(command.text);
                break;

            default:
                console.warn('Unknown control command:', command.type);
        }

        return { success: true };
    } catch (error) {
        console.error('Error executing control:', error);
        return { success: false, error: error.message };
    }
});

/**
 * Get screen size
 */
ipcMain.handle('get-screen-size', () => {
    const size = robot.getScreenSize();
    return { width: size.width, height: size.height };
});

/**
 * Get/Set clipboard
 */
ipcMain.handle('get-clipboard', () => {
    const { clipboard } = require('electron');
    return clipboard.readText();
});

ipcMain.handle('set-clipboard', (event, text) => {
    const { clipboard } = require('electron');
    clipboard.writeText(text);
    return true;
});

console.log('RemoteDesk main process started');
