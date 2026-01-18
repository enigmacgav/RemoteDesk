/**
 * RemoteControl - Handles remote mouse and keyboard control
 */
class RemoteControl {
    constructor(webrtcManager) {
        this.webrtcManager = webrtcManager;
        this.videoElement = null;
        this.isControlling = false;
        this.remoteScreenSize = { width: 1920, height: 1080 };
    }

    /**
     * Attach to a video element for coordinate mapping
     */
    attachToVideo(videoElement) {
        this.videoElement = videoElement;

        if (this.isControlling) {
            this.setupEventListeners();
        }
    }

    /**
     * Start controlling (guest side)
     */
    startControlling() {
        this.isControlling = true;
        if (this.videoElement) {
            this.setupEventListeners();
        }
        console.log('Remote control started');
    }

    /**
     * Stop controlling
     */
    stopControlling() {
        this.isControlling = false;
        this.removeEventListeners();
        console.log('Remote control stopped');
    }

    /**
     * Setup event listeners on video element
     */
    setupEventListeners() {
        if (!this.videoElement) return;

        this.videoElement.addEventListener('mousemove', this.handleMouseMove);
        this.videoElement.addEventListener('mousedown', this.handleMouseDown);
        this.videoElement.addEventListener('mouseup', this.handleMouseUp);
        this.videoElement.addEventListener('click', this.handleClick);
        this.videoElement.addEventListener('dblclick', this.handleDoubleClick);
        this.videoElement.addEventListener('contextmenu', this.handleContextMenu);
        this.videoElement.addEventListener('wheel', this.handleWheel);

        // Keyboard events on document
        document.addEventListener('keydown', this.handleKeyDown);
        document.addEventListener('keyup', this.handleKeyUp);
    }

    /**
     * Remove event listeners
     */
    removeEventListeners() {
        if (!this.videoElement) return;

        this.videoElement.removeEventListener('mousemove', this.handleMouseMove);
        this.videoElement.removeEventListener('mousedown', this.handleMouseDown);
        this.videoElement.removeEventListener('mouseup', this.handleMouseUp);
        this.videoElement.removeEventListener('click', this.handleClick);
        this.videoElement.removeEventListener('dblclick', this.handleDoubleClick);
        this.videoElement.removeEventListener('contextmenu', this.handleContextMenu);
        this.videoElement.removeEventListener('wheel', this.handleWheel);

        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
    }

    /**
     * Map video coordinates to remote screen coordinates
     */
    mapCoordinates(clientX, clientY) {
        if (!this.videoElement) return { x: 0, y: 0 };

        const rect = this.videoElement.getBoundingClientRect();
        const scaleX = this.remoteScreenSize.width / rect.width;
        const scaleY = this.remoteScreenSize.height / rect.height;

        const x = Math.round((clientX - rect.left) * scaleX);
        const y = Math.round((clientY - rect.top) * scaleY);

        return { x, y };
    }

    /**
     * Event handlers
     */
    handleMouseMove = (event) => {
        const { x, y } = this.mapCoordinates(event.clientX, event.clientY);
        this.sendControlCommand({
            type: 'mousemove',
            x,
            y
        });
    };

    handleMouseDown = (event) => {
        event.preventDefault();
        const button = this.getButtonName(event.button);
        this.sendControlCommand({
            type: 'mousedown',
            button
        });
    };

    handleMouseUp = (event) => {
        event.preventDefault();
        const button = this.getButtonName(event.button);
        this.sendControlCommand({
            type: 'mouseup',
            button
        });
    };

    handleClick = (event) => {
        event.preventDefault();
    };

    handleDoubleClick = (event) => {
        event.preventDefault();
        const button = this.getButtonName(event.button);
        this.sendControlCommand({
            type: 'click',
            button,
            double: true
        });
    };

    handleContextMenu = (event) => {
        event.preventDefault();
    };

    handleWheel = (event) => {
        event.preventDefault();
        this.sendControlCommand({
            type: 'scroll',
            x: event.deltaX,
            y: event.deltaY
        });
    };

    handleKeyDown = (event) => {
        if (!this.isControlling) return;

        event.preventDefault();
        this.sendControlCommand({
            type: 'keydown',
            key: this.mapKey(event.key),
            modifiers: this.getModifiers(event)
        });
    };

    handleKeyUp = (event) => {
        if (!this.isControlling) return;

        event.preventDefault();
        this.sendControlCommand({
            type: 'keyup',
            key: this.mapKey(event.key),
            modifiers: this.getModifiers(event)
        });
    };

    /**
     * Get button name from button code
     */
    getButtonName(button) {
        switch (button) {
            case 0: return 'left';
            case 1: return 'middle';
            case 2: return 'right';
            default: return 'left';
        }
    }

    /**
     * Map keyboard key
     */
    mapKey(key) {
        // robotjs key mapping
        const keyMap = {
            'Enter': 'enter',
            'Backspace': 'backspace',
            'Tab': 'tab',
            'Escape': 'escape',
            'Delete': 'delete',
            'Home': 'home',
            'End': 'end',
            'PageUp': 'pageup',
            'PageDown': 'pagedown',
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
            ' ': 'space'
        };

        return keyMap[key] || key.toLowerCase();
    }

    /**
     * Get modifier keys
     */
    getModifiers(event) {
        const modifiers = [];
        if (event.ctrlKey) modifiers.push('control');
        if (event.altKey) modifiers.push('alt');
        if (event.shiftKey) modifiers.push('shift');
        if (event.metaKey) modifiers.push('command');
        return modifiers;
    }

    /**
     * Send control command through WebRTC data channel
     */
    sendControlCommand(command) {
        this.webrtcManager.sendData({
            type: 'control',
            command
        });
    }

    /**
     * Handle incoming control command (host side)
     */
    async executeControlCommand(command) {
        try {
            await window.electronAPI.executeControl(command);
        } catch (error) {
            console.error('Error executing control command:', error);
        }
    }

    /**
     * Set remote screen size
     */
    setRemoteScreenSize(width, height) {
        this.remoteScreenSize = { width, height };
    }
}
