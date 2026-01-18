import express from 'express';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { v4 as uuidv4 } from 'uuid';
import { SessionManager } from './SessionManager.js';
import { config } from './config.js';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

// Initialize session manager
const sessionManager = new SessionManager({
    timeoutMs: config.session.timeoutMs,
    maxSessions: config.session.maxSessions
});

// Rate limiting per IP
const rateLimits = new Map();

// Middleware for health checks
app.get('/health', (req, res) => {
    const stats = sessionManager.getStats();
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        ...stats
    });
});

app.get('/stats', (req, res) => {
    res.json(sessionManager.getStats());
});

/**
 * Check rate limit for an IP
 */
function checkRateLimit(ip) {
    const now = Date.now();
    const limit = rateLimits.get(ip) || { count: 0, resetAt: now + config.security.rateLimitWindowMs };

    if (now > limit.resetAt) {
        limit.count = 0;
        limit.resetAt = now + config.security.rateLimitWindowMs;
    }

    limit.count++;
    rateLimits.set(ip, limit);

    return limit.count <= config.security.rateLimitMaxRequests;
}

/**
 * Send a message to a WebSocket client
 */
function sendMessage(ws, type, data) {
    if (ws.readyState === 1) { // OPEN
        ws.send(JSON.stringify({ type, data }));
    }
}

/**
 * Handle WebSocket connections
 */
wss.on('connection', (ws, req) => {
    const clientId = uuidv4();
    const ip = req.socket.remoteAddress;

    console.log(`[${clientId}] New connection from ${ip}`);

    // Check rate limit
    if (!checkRateLimit(ip)) {
        sendMessage(ws, 'error', { message: 'Rate limit exceeded' });
        ws.close();
        return;
    }

    // Send client ID
    sendMessage(ws, 'connected', { clientId });

    /**
     * Handle incoming messages
     */
    ws.on('message', (message) => {
        try {
            const { type, data } = JSON.parse(message.toString());
            console.log(`[${clientId}] Received: ${type}`);

            switch (type) {
                case 'create-session':
                    handleCreateSession(ws, clientId, data);
                    break;

                case 'join-session':
                    handleJoinSession(ws, clientId, data);
                    break;

                case 'signal':
                    handleSignal(clientId, data);
                    break;

                case 'end-session':
                    handleEndSession(clientId);
                    break;

                default:
                    sendMessage(ws, 'error', { message: `Unknown message type: ${type}` });
            }
        } catch (error) {
            console.error(`[${clientId}] Error processing message:`, error);
            sendMessage(ws, 'error', { message: 'Invalid message format' });
        }
    });

    /**
     * Handle disconnection
     */
    ws.on('close', () => {
        console.log(`[${clientId}] Disconnected`);
        const session = sessionManager.getSessionByClientId(clientId);

        if (session) {
            // Notify the other peer
            const peer = sessionManager.getPeer(clientId);
            if (peer && peer.ws) {
                sendMessage(peer.ws, 'peer-disconnected', {});
            }
        }

        sessionManager.removeClient(clientId);
    });

    ws.on('error', (error) => {
        console.error(`[${clientId}] WebSocket error:`, error);
    });
});

/**
 * Create a new session (host)
 */
function handleCreateSession(ws, clientId, data) {
    try {
        const { sessionId, accessCode } = sessionManager.createSession(clientId, ws);

        console.log(`[${clientId}] Created session ${sessionId} with code ${accessCode}`);

        sendMessage(ws, 'session-created', {
            sessionId,
            accessCode,
            role: 'host'
        });
    } catch (error) {
        console.error(`[${clientId}] Error creating session:`, error);
        sendMessage(ws, 'error', { message: error.message });
    }
}

/**
 * Join an existing session (guest)
 */
function handleJoinSession(ws, clientId, data) {
    try {
        const { accessCode } = data;

        if (!accessCode) {
            throw new Error('Access code is required');
        }

        const session = sessionManager.joinSession(accessCode, clientId, ws);

        console.log(`[${clientId}] Joined session ${session.sessionId}`);

        // Notify guest
        sendMessage(ws, 'session-joined', {
            sessionId: session.sessionId,
            accessCode,
            role: 'guest'
        });

        // Notify host
        if (session.host && session.host.ws) {
            sendMessage(session.host.ws, 'guest-joined', {
                guestId: clientId
            });
        }
    } catch (error) {
        console.error(`[${clientId}] Error joining session:`, error);
        sendMessage(ws, 'error', { message: error.message });
    }
}

/**
 * Relay WebRTC signaling messages between peers
 */
function handleSignal(clientId, data) {
    const peer = sessionManager.getPeer(clientId);

    if (!peer || !peer.ws) {
        console.error(`[${clientId}] No peer found to send signal`);
        return;
    }

    console.log(`[${clientId}] Relaying signal to peer ${peer.clientId}`);

    sendMessage(peer.ws, 'signal', {
        from: clientId,
        ...data
    });
}

/**
 * End a session
 */
function handleEndSession(clientId) {
    const session = sessionManager.getSessionByClientId(clientId);

    if (!session) {
        console.log(`[${clientId}] No session to end`);
        return;
    }

    console.log(`[${clientId}] Ending session ${session.sessionId}`);

    // Notify both peers
    if (session.host && session.host.ws) {
        sendMessage(session.host.ws, 'session-ended', {});
    }
    if (session.guest && session.guest.ws) {
        sendMessage(session.guest.ws, 'session-ended', {});
    }

    sessionManager.endSession(session.accessCode);
}

// Cleanup expired sessions every 5 minutes
setInterval(() => {
    const cleaned = sessionManager.cleanupExpired();
    if (cleaned > 0) {
        console.log(`Cleaned up ${cleaned} expired sessions`);
    }
}, 5 * 60 * 1000);

// Start server
const PORT = config.port;
server.listen(PORT, () => {
    console.log(`🚀 RemoteDesk Signaling Server running on port ${PORT}`);
    console.log(`   Environment: ${config.nodeEnv}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, closing server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
