/**
 * Main Renderer Script - Coordinates all modules and UI
 */

// Global state
let signalingClient = null;
let webrtcManager = null;
let screenCapture = null;
let remoteControl = null;
let clipboardSync = null;
let fileTransfer = null;

let currentRole = null; // 'host' or 'guest'
let currentAccessCode = null;
let currentSessionId = null;

// UI Elements
const screens = {
    welcome: document.getElementById('welcomeScreen'),
    host: document.getElementById('hostScreen'),
    guest: document.getElementById('guestScreen')
};

const elements = {
    serverUrl: document.getElementById('serverUrl'),
    statusIndicator: document.getElementById('statusIndicator'),
    statusText: document.getElementById('statusText'),

    // Welcome screen
    btnHost: document.getElementById('btnHost'),
    btnGuest: document.getElementById('btnGuest'),

    // Host screen
    accessCode: document.getElementById('accessCode'),
    btnCopyCode: document.getElementById('btnCopyCode'),
    hostStatus: document.getElementById('hostStatus'),
    sharedScreen: document.getElementById('sharedScreen'),
    screenSelector: document.getElementById('screenSelector'),
    sourceList: document.getElementById('sourceList'),
    btnEndHost: document.getElementById('btnEndHost'),

    // Guest screen
    inputAccessCode: document.getElementById('inputAccessCode'),
    btnConnect: document.getElementById('btnConnect'),
    btnCancelGuest: document.getElementById('btnCancelGuest'),
    guestConnect: document.getElementById('guestConnect'),
    guestViewer: document.getElementById('guestViewer'),
    guestStatus: document.getElementById('guestStatus'),
    remoteVideo: document.getElementById('remoteVideo'),
    videoOverlay: document.getElementById('videoOverlay'),
    btnFullscreen: document.getElementById('btnFullscreen'),
    btnDisconnect: document.getElementById('btnDisconnect')
};

/**
 * Initialize application
 */
async function init() {
    setupEventListeners();
    showScreen('welcome');

    // Load saved server URL
    const savedUrl = localStorage.getItem('serverUrl');
    if (savedUrl) {
        elements.serverUrl.value = savedUrl;
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    elements.btnHost.addEventListener('click', startAsHost);
    elements.btnGuest.addEventListener('click', startAsGuest);
    elements.btnCopyCode.addEventListener('click', copyAccessCode);
    elements.btnEndHost.addEventListener('click', endSession);
    elements.btnConnect.addEventListener('click', connectToHost);
    elements.btnCancelGuest.addEventListener('click', () => showScreen('welcome'));
    elements.btnDisconnect.addEventListener('click', endSession);
    elements.btnFullscreen.addEventListener('click', toggleFullscreen);

    // Auto-format access code input
    elements.inputAccessCode.addEventListener('input', formatAccessCodeInput);

    // Save server URL
    elements.serverUrl.addEventListener('change', () => {
        localStorage.setItem('serverUrl', elements.serverUrl.value);
    });
}

/**
 * Start as host
 */
async function startAsHost() {
    try {
        currentRole = 'host';
        showScreen('host');

        // Initialize modules
        screenCapture = new ScreenCapture();

        // Request permissions
        const hasPermission = await screenCapture.requestPermissions();
        if (!hasPermission) {
            showToast('Se requieren permisos de captura de pantalla', 'error');
            showScreen('welcome');
            return;
        }

        // Show source selector
        await showSourceSelector();

        // Connect to signaling server
        await connectToSignalingServer();

        // Create session
        signalingClient.createSession();

    } catch (error) {
        console.error('Error starting as host:', error);
        showToast('Error al iniciar como host: ' + (error.message || error), 'error');
        showScreen('welcome');
    }
}

/**
 * Show source selector
 */
async function showSourceSelector() {
    try {
        const sources = await screenCapture.getSources();

        elements.sourceList.innerHTML = '';
        elements.screenSelector.style.display = 'block';

        sources.forEach(source => {
            const item = document.createElement('div');
            item.className = 'source-item';
            item.innerHTML = `
        <img src="${source.thumbnail}" alt="${source.name}">
        <p>${source.name}</p>
      `;

            item.addEventListener('click', async () => {
                // Remove previous selection
                document.querySelectorAll('.source-item').forEach(el => {
                    el.classList.remove('selected');
                });
                item.classList.add('selected');

                // Start capture
                try {
                    const stream = await screenCapture.startCapture(source.id);
                    elements.sharedScreen.textContent = source.name;

                    // Initialize WebRTC
                    webrtcManager = new WebRTCManager(signalingClient);
                    await webrtcManager.initializeAsHost(stream);

                    // Setup data channel handler
                    webrtcManager.onDataChannelMessage = handleDataChannelMessage;

                    // Initialize clipboard sync
                    clipboardSync = new ClipboardSync(webrtcManager);

                    // Initialize file transfer
                    fileTransfer = new FileTransfer(webrtcManager);

                    showToast('Pantalla seleccionada: ' + source.name, 'success');
                    elements.screenSelector.style.display = 'none';

                } catch (error) {
                    console.error('Error starting capture:', error);
                    showToast('Error al capturar pantalla', 'error');
                }
            });

            elements.sourceList.appendChild(item);
        });

    } catch (error) {
        console.error('Error getting sources:', error);
        showToast('Error al obtener fuentes de captura', 'error');
    }
}

/**
 * Start as guest
 */
function startAsGuest() {
    currentRole = 'guest';
    showScreen('guest');
    elements.guestConnect.style.display = 'block';
    elements.guestViewer.style.display = 'none';
}

/**
 * Connect to host
 */
async function connectToHost() {
    try {
        const accessCode = elements.inputAccessCode.value.trim();

        if (!accessCode || accessCode.length !== 11) {
            showToast('Ingresa un código de acceso válido', 'warning');
            return;
        }

        // Connect to signaling server
        await connectToSignalingServer();

        // Initialize WebRTC
        webrtcManager = new WebRTCManager(signalingClient);
        await webrtcManager.initializeAsGuest();

        // Setup handlers
        webrtcManager.onRemoteStream = handleRemoteStream;
        webrtcManager.onDataChannelMessage = handleDataChannelMessage;
        webrtcManager.onConnectionStateChange = handleConnectionStateChange;

        // Initialize remote control
        remoteControl = new RemoteControl(webrtcManager);

        // Initialize clipboard sync
        clipboardSync = new ClipboardSync(webrtcManager);

        // Initialize file transfer
        fileTransfer = new FileTransfer(webrtcManager);

        // Join session
        signalingClient.joinSession(accessCode);
        currentAccessCode = accessCode;

    } catch (error) {
        console.error('Error connecting to host:', error);
        showToast('Error al conectar: ' + error.message, 'error');
    }
}

/**
 * Connect to signaling server
 */
async function connectToSignalingServer() {
    const serverUrl = elements.serverUrl.value.trim();

    if (!serverUrl) {
        throw new Error('URL del servidor requerida');
    }

    signalingClient = new SignalingClient(serverUrl);

    // Setup handlers
    signalingClient.onConnected = handleSignalingConnected;
    signalingClient.onSessionCreated = handleSessionCreated;
    signalingClient.onSessionJoined = handleSessionJoined;
    signalingClient.onGuestJoined = handleGuestJoined;
    signalingClient.onPeerDisconnected = handlePeerDisconnected;
    signalingClient.onSessionEnded = handleSessionEnded;
    signalingClient.onSignal = handleSignal;
    signalingClient.onError = handleSignalingError;

    await signalingClient.connect();
    updateConnectionStatus(true);
}

/**
 * Signaling event handlers
 */
function handleSignalingConnected(clientId) {
    console.log('Connected with client ID:', clientId);
    showToast('Conectado al servidor', 'success');
}

function handleSessionCreated(data) {
    currentSessionId = data.sessionId;
    currentAccessCode = data.accessCode;
    elements.accessCode.textContent = data.accessCode;
    elements.hostStatus.textContent = 'Esperando conexión...';
    showToast('Sesión creada. Código: ' + data.accessCode, 'success');
}

async function handleSessionJoined(data) {
    currentSessionId = data.sessionId;
    showToast('Conectado a la sesión', 'success');
    elements.guestConnect.style.display = 'none';
    elements.guestViewer.style.display = 'block';
    elements.videoOverlay.classList.remove('hidden');
}

async function handleGuestJoined(data) {
    elements.hostStatus.textContent = 'Invitado conectado';
    showToast('Invitado conectado', 'success');

    // Create offer
    await webrtcManager.createOffer();

    // Start clipboard sync
    clipboardSync.start();
}

function handlePeerDisconnected() {
    showToast('El otro usuario se desconectó', 'warning');

    if (currentRole === 'host') {
        elements.hostStatus.textContent = 'Esperando conexión...';
    } else {
        endSession();
    }
}

function handleSessionEnded() {
    showToast('Sesión finalizada', 'info');
    endSession();
}

async function handleSignal(signal) {
    if (webrtcManager) {
        await webrtcManager.handleSignal(signal);
    }
}

function handleSignalingError(error) {
    console.error('Signaling error:', error);
    showToast('Error de señalización: ' + (error.message || error), 'error');
}

/**
 * WebRTC event handlers
 */
function handleRemoteStream(stream) {
    console.log('Received remote stream');
    elements.remoteVideo.srcObject = stream;
    elements.videoOverlay.classList.add('hidden');

    // Attach remote control
    remoteControl.attachToVideo(elements.remoteVideo);
    remoteControl.startControlling();

    // Start clipboard sync
    clipboardSync.start();

    showToast('Conexión establecida', 'success');
}

function handleConnectionStateChange(state) {
    console.log('Connection state:', state);
    elements.guestStatus.textContent = state === 'connected' ? 'Conectado' : 'Conectando...';
}

/**
 * Data channel message handler
 */
async function handleDataChannelMessage(message) {
    switch (message.type) {
        case 'control':
            if (currentRole === 'host' && remoteControl) {
                await remoteControl.executeControlCommand(message.command);
            }
            break;

        case 'clipboard':
            if (clipboardSync) {
                await clipboardSync.receiveClipboard(message.content);
            }
            break;

        case 'file-start':
        case 'file-chunk':
        case 'file-end':
            if (fileTransfer) {
                fileTransfer.handleFileData(message);
            }
            break;
    }
}

/**
 * End session
 */
function endSession() {
    // Stop clipboard sync
    if (clipboardSync) {
        clipboardSync.stop();
    }

    // Stop remote control
    if (remoteControl) {
        remoteControl.stopControlling();
    }

    // Stop screen capture
    if (screenCapture) {
        screenCapture.stopCapture();
    }

    // Close WebRTC
    if (webrtcManager) {
        webrtcManager.close();
        webrtcManager = null;
    }

    // End signaling session
    if (signalingClient) {
        signalingClient.endSession();
        signalingClient.disconnect();
        signalingClient = null;
    }

    // Reset state
    currentRole = null;
    currentAccessCode = null;
    currentSessionId = null;

    updateConnectionStatus(false);
    showScreen('welcome');
}

/**
 * Copy access code to clipboard
 */
async function copyAccessCode() {
    try {
        await window.electronAPI.setClipboard(currentAccessCode);
        showToast('Código copiado al portapapeles', 'success');
    } catch (error) {
        console.error('Error copying code:', error);
    }
}

/**
 * Toggle fullscreen
 */
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        elements.remoteVideo.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}

/**
 * Format access code input
 */
function formatAccessCodeInput(event) {
    let value = event.target.value.replace(/[^0-9]/g, '');

    if (value.length > 3 && value.length <= 6) {
        value = value.slice(0, 3) + '-' + value.slice(3);
    } else if (value.length > 6) {
        value = value.slice(0, 3) + '-' + value.slice(3, 6) + '-' + value.slice(6, 9);
    }

    event.target.value = value;
}

/**
 * Show screen
 */
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

/**
 * Update connection status
 */
function updateConnectionStatus(connected) {
    if (connected) {
        elements.statusIndicator.classList.add('connected');
        elements.statusText.textContent = 'Conectado';
    } else {
        elements.statusIndicator.classList.remove('connected');
        elements.statusText.textContent = 'Desconectado';
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);
