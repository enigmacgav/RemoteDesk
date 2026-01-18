/**
 * SignalingClient - Manages WebSocket connection to signaling server
 */
class SignalingClient {
    constructor(serverUrl) {
        this.serverUrl = serverUrl;
        this.ws = null;
        this.clientId = null;
        this.connected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 2000;

        // Event handlers
        this.onConnected = null;
        this.onDisconnected = null;
        this.onSessionCreated = null;
        this.onSessionJoined = null;
        this.onGuestJoined = null;
        this.onPeerDisconnected = null;
        this.onSessionEnded = null;
        this.onSignal = null;
        this.onError = null;
    }

    /**
     * Connect to signaling server
     */
    connect() {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(this.serverUrl);

                this.ws.onopen = () => {
                    console.log('Connected to signaling server');
                    this.connected = true;
                    this.reconnectAttempts = 0;
                };

                this.ws.onmessage = (event) => {
                    try {
                        const message = JSON.parse(event.data);
                        this.handleMessage(message);

                        // Resolve on first successful connection
                        if (message.type === 'connected' && !this.clientId) {
                            this.clientId = message.data.clientId;
                            if (this.onConnected) this.onConnected(this.clientId);
                            resolve(this.clientId);
                        }
                    } catch (error) {
                        console.error('Error parsing message:', error);
                    }
                };

                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    if (this.onError) this.onError(error);
                    reject(error);
                };

                this.ws.onclose = () => {
                    console.log('Disconnected from signaling server');
                    this.connected = false;
                    if (this.onDisconnected) this.onDisconnected();

                    // Attempt reconnection
                    if (this.reconnectAttempts < this.maxReconnectAttempts) {
                        this.reconnectAttempts++;
                        console.log(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
                        setTimeout(() => this.connect(), this.reconnectDelay);
                    }
                };
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Handle incoming messages
     */
    handleMessage(message) {
        console.log('Received message:', message.type);

        switch (message.type) {
            case 'connected':
                // Handled in onmessage
                break;

            case 'session-created':
                if (this.onSessionCreated) {
                    this.onSessionCreated(message.data);
                }
                break;

            case 'session-joined':
                if (this.onSessionJoined) {
                    this.onSessionJoined(message.data);
                }
                break;

            case 'guest-joined':
                if (this.onGuestJoined) {
                    this.onGuestJoined(message.data);
                }
                break;

            case 'peer-disconnected':
                if (this.onPeerDisconnected) {
                    this.onPeerDisconnected();
                }
                break;

            case 'session-ended':
                if (this.onSessionEnded) {
                    this.onSessionEnded();
                }
                break;

            case 'signal':
                if (this.onSignal) {
                    this.onSignal(message.data);
                }
                break;

            case 'error':
                console.error('Server error:', message.data.message);
                if (this.onError) {
                    this.onError(new Error(message.data.message));
                }
                break;

            default:
                console.warn('Unknown message type:', message.type);
        }
    }

    /**
     * Send a message to the server
     */
    send(type, data = {}) {
        if (!this.connected || !this.ws) {
            throw new Error('Not connected to signaling server');
        }

        this.ws.send(JSON.stringify({ type, data }));
    }

    /**
     * Create a new session (host)
     */
    createSession() {
        this.send('create-session');
    }

    /**
     * Join an existing session (guest)
     */
    joinSession(accessCode) {
        this.send('join-session', { accessCode });
    }

    /**
     * Send WebRTC signaling data
     */
    sendSignal(signalData) {
        this.send('signal', signalData);
    }

    /**
     * End the current session
     */
    endSession() {
        this.send('end-session');
    }

    /**
     * Disconnect from server
     */
    disconnect() {
        this.reconnectAttempts = this.maxReconnectAttempts; // Prevent reconnection
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.connected = false;
        this.clientId = null;
    }
}
