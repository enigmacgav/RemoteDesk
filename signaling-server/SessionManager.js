import { v4 as uuidv4 } from 'uuid';

/**
 * Manages active sessions and access codes for remote desktop connections
 */
export class SessionManager {
    constructor(config = {}) {
        this.sessions = new Map(); // accessCode -> session
        this.clients = new Map();  // clientId -> client info
        this.timeoutMs = config.timeoutMs || 3600000; // 1 hour default
        this.maxSessions = config.maxSessions || 1000;
    }

    /**
     * Generate a unique 9-digit access code (format: XXX-XXX-XXX)
     */
    generateAccessCode() {
        let code;
        let attempts = 0;
        const maxAttempts = 100;

        do {
            // Generate 9 random digits
            const digits = Math.floor(100000000 + Math.random() * 900000000).toString();
            code = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 9)}`;
            attempts++;
        } while (this.sessions.has(code) && attempts < maxAttempts);

        if (attempts >= maxAttempts) {
            throw new Error('Unable to generate unique access code');
        }

        return code;
    }

    /**
     * Create a new session for a host
     */
    createSession(hostClientId, hostWs) {
        if (this.sessions.size >= this.maxSessions) {
            throw new Error('Maximum sessions reached');
        }

        const accessCode = this.generateAccessCode();
        const sessionId = uuidv4();
        const now = Date.now();

        const session = {
            sessionId,
            accessCode,
            host: {
                clientId: hostClientId,
                ws: hostWs,
                connectedAt: now
            },
            guest: null,
            createdAt: now,
            expiresAt: now + this.timeoutMs,
            status: 'waiting' // waiting, connected, ended
        };

        this.sessions.set(accessCode, session);
        this.clients.set(hostClientId, {
            role: 'host',
            sessionId,
            accessCode
        });

        // Auto-cleanup on timeout
        setTimeout(() => {
            if (this.sessions.has(accessCode)) {
                this.endSession(accessCode);
            }
        }, this.timeoutMs);

        return { sessionId, accessCode };
    }

    /**
     * Join an existing session as a guest
     */
    joinSession(accessCode, guestClientId, guestWs) {
        const session = this.sessions.get(accessCode);

        if (!session) {
            throw new Error('Invalid access code');
        }

        if (session.status === 'ended') {
            throw new Error('Session has ended');
        }

        if (session.expiresAt < Date.now()) {
            this.endSession(accessCode);
            throw new Error('Session has expired');
        }

        if (session.guest) {
            throw new Error('Session already has a guest connected');
        }

        session.guest = {
            clientId: guestClientId,
            ws: guestWs,
            connectedAt: Date.now()
        };
        session.status = 'connected';

        this.clients.set(guestClientId, {
            role: 'guest',
            sessionId: session.sessionId,
            accessCode
        });

        return session;
    }

    /**
     * Get session by access code
     */
    getSession(accessCode) {
        return this.sessions.get(accessCode);
    }

    /**
     * Get session by client ID
     */
    getSessionByClientId(clientId) {
        const clientInfo = this.clients.get(clientId);
        if (!clientInfo) return null;
        return this.sessions.get(clientInfo.accessCode);
    }

    /**
     * Remove a client from their session
     */
    removeClient(clientId) {
        const clientInfo = this.clients.get(clientId);
        if (!clientInfo) return;

        const session = this.sessions.get(clientInfo.accessCode);
        if (!session) {
            this.clients.delete(clientId);
            return;
        }

        // Remove the client from the session
        if (session.host?.clientId === clientId) {
            // Host disconnected - end the session
            this.endSession(clientInfo.accessCode);
        } else if (session.guest?.clientId === clientId) {
            // Guest disconnected - keep session alive for host
            session.guest = null;
            session.status = 'waiting';
            this.clients.delete(clientId);
        }
    }

    /**
     * End a session completely
     */
    endSession(accessCode) {
        const session = this.sessions.get(accessCode);
        if (!session) return;

        session.status = 'ended';

        // Remove all clients
        if (session.host) {
            this.clients.delete(session.host.clientId);
        }
        if (session.guest) {
            this.clients.delete(session.guest.clientId);
        }

        this.sessions.delete(accessCode);
    }

    /**
     * Get the other peer in a session
     */
    getPeer(clientId) {
        const session = this.getSessionByClientId(clientId);
        if (!session) return null;

        if (session.host?.clientId === clientId) {
            return session.guest;
        } else if (session.guest?.clientId === clientId) {
            return session.host;
        }

        return null;
    }

    /**
     * Get statistics
     */
    getStats() {
        return {
            totalSessions: this.sessions.size,
            totalClients: this.clients.size,
            activeSessions: Array.from(this.sessions.values()).filter(s => s.status === 'connected').length,
            waitingSessions: Array.from(this.sessions.values()).filter(s => s.status === 'waiting').length
        };
    }

    /**
     * Cleanup expired sessions
     */
    cleanupExpired() {
        const now = Date.now();
        let cleaned = 0;

        for (const [accessCode, session] of this.sessions.entries()) {
            if (session.expiresAt < now) {
                this.endSession(accessCode);
                cleaned++;
            }
        }

        return cleaned;
    }
}
