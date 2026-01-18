const { contextBridge, ipcRenderer } = require('electron');

/**
 * Expose protected methods to renderer process
 */
contextBridge.exposeInMainWorld('electronAPI', {
    // Screen capture
    getSources: () => ipcRenderer.invoke('get-sources'),
    requestScreenPermissions: () => ipcRenderer.invoke('request-screen-permissions'),
    getScreenSize: () => ipcRenderer.invoke('get-screen-size'),

    // Remote control
    executeControl: (command) => ipcRenderer.invoke('execute-control', command),

    // Clipboard
    getClipboard: () => ipcRenderer.invoke('get-clipboard'),
    setClipboard: (text) => ipcRenderer.invoke('set-clipboard', text)
});
