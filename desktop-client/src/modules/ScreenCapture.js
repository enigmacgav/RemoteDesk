/**
 * ScreenCapture - Handles screen/window capture
 */
class ScreenCapture {
    constructor() {
        this.stream = null;
        this.selectedSourceId = null;
    }

    /**
     * Get available sources (screens and windows)
     */
    async getSources() {
        try {
            const sources = await window.electronAPI.getSources();
            return sources;
        } catch (error) {
            console.error('Error getting sources:', error);
            throw error;
        }
    }

    /**
     * Request screen capture permissions (macOS)
     */
    async requestPermissions() {
        try {
            const granted = await window.electronAPI.requestScreenPermissions();
            return granted;
        } catch (error) {
            console.error('Error requesting permissions:', error);
            return false;
        }
    }

    /**
     * Start capturing a specific source
     */
    async startCapture(sourceId) {
        try {
            this.selectedSourceId = sourceId;

            // Get media stream from selected source
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: {
                    mandatory: {
                        chromeMediaSource: 'desktop',
                        chromeMediaSourceId: sourceId,
                        minWidth: 1280,
                        maxWidth: 1920,
                        minHeight: 720,
                        maxHeight: 1080,
                        minFrameRate: 15,
                        maxFrameRate: 30
                    }
                }
            });

            this.stream = stream;
            console.log('Screen capture started');
            return stream;
        } catch (error) {
            console.error('Error starting capture:', error);
            throw error;
        }
    }

    /**
     * Stop capturing
     */
    stopCapture() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
            this.selectedSourceId = null;
            console.log('Screen capture stopped');
        }
    }

    /**
     * Get current stream
     */
    getStream() {
        return this.stream;
    }

    /**
     * Check if currently capturing
     */
    isCapturing() {
        return this.stream !== null;
    }
}
