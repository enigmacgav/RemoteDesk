/**
 * ClipboardSync - Synchronizes clipboard between host and guest
 */
class ClipboardSync {
    constructor(webrtcManager) {
        this.webrtcManager = webrtcManager;
        this.enabled = false;
        this.lastClipboardContent = '';
        this.checkInterval = null;
    }

    /**
     * Start clipboard synchronization
     */
    start() {
        this.enabled = true;

        // Check clipboard every 2 seconds
        this.checkInterval = setInterval(() => {
            this.checkClipboard();
        }, 2000);

        console.log('Clipboard sync started');
    }

    /**
     * Stop clipboard synchronization
     */
    stop() {
        this.enabled = false;

        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }

        console.log('Clipboard sync stopped');
    }

    /**
     * Check clipboard for changes
     */
    async checkClipboard() {
        if (!this.enabled) return;

        try {
            const content = await window.electronAPI.getClipboard();

            if (content !== this.lastClipboardContent && content.length > 0) {
                this.lastClipboardContent = content;
                this.sendClipboard(content);
            }
        } catch (error) {
            console.error('Error checking clipboard:', error);
        }
    }

    /**
     * Send clipboard content to peer
     */
    sendClipboard(content) {
        this.webrtcManager.sendData({
            type: 'clipboard',
            content
        });
    }

    /**
     * Receive clipboard content from peer
     */
    async receiveClipboard(content) {
        try {
            await window.electronAPI.setClipboard(content);
            this.lastClipboardContent = content;
            console.log('Clipboard updated from remote');
        } catch (error) {
            console.error('Error setting clipboard:', error);
        }
    }
}
