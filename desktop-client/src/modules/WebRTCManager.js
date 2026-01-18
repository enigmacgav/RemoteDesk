/**
 * WebRTCManager - Manages WebRTC peer connections
 */
class WebRTCManager {
    constructor(signalingClient) {
        this.signalingClient = signalingClient;
        this.peerConnection = null;
        this.dataChannel = null;
        this.localStream = null;
        this.remoteStream = null;
        this.isHost = false;

        // ICE servers (STUN)
        this.iceServers = [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun.services.mozilla.com:3478' }
        ];

        // Event handlers
        this.onRemoteStream = null;
        this.onDataChannelMessage = null;
        this.onConnectionStateChange = null;
        this.onIceConnectionStateChange = null;
    }

    /**
     * Initialize as host (create offer)
     */
    async initializeAsHost(stream) {
        this.isHost = true;
        this.localStream = stream;

        await this.createPeerConnection();

        // Add local stream
        stream.getTracks().forEach(track => {
            this.peerConnection.addTrack(track, stream);
        });

        // Create data channel for control messages
        this.dataChannel = this.peerConnection.createDataChannel('control', {
            ordered: true
        });
        this.setupDataChannel(this.dataChannel);

        console.log('Initialized as host');
    }

    /**
     * Initialize as guest (wait for offer)
     */
    async initializeAsGuest() {
        this.isHost = false;
        await this.createPeerConnection();
        console.log('Initialized as guest');
    }

    /**
     * Create peer connection
     */
    async createPeerConnection() {
        this.peerConnection = new RTCPeerConnection({
            iceServers: this.iceServers
        });

        // Handle ICE candidates
        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                console.log('Sending ICE candidate');
                this.signalingClient.sendSignal({
                    type: 'ice-candidate',
                    candidate: event.candidate
                });
            }
        };

        // Handle remote stream
        this.peerConnection.ontrack = (event) => {
            console.log('Received remote track');
            if (!this.remoteStream) {
                this.remoteStream = new MediaStream();
                if (this.onRemoteStream) {
                    this.onRemoteStream(this.remoteStream);
                }
            }
            this.remoteStream.addTrack(event.track);
        };

        // Handle data channel (guest receives it)
        this.peerConnection.ondatachannel = (event) => {
            console.log('Received data channel');
            this.dataChannel = event.channel;
            this.setupDataChannel(this.dataChannel);
        };

        // Connection state changes
        this.peerConnection.onconnectionstatechange = () => {
            console.log('Connection state:', this.peerConnection.connectionState);
            if (this.onConnectionStateChange) {
                this.onConnectionStateChange(this.peerConnection.connectionState);
            }
        };

        this.peerConnection.oniceconnectionstatechange = () => {
            console.log('ICE connection state:', this.peerConnection.iceConnectionState);
            if (this.onIceConnectionStateChange) {
                this.onIceConnectionStateChange(this.peerConnection.iceConnectionState);
            }
        };
    }

    /**
     * Setup data channel handlers
     */
    setupDataChannel(channel) {
        channel.onopen = () => {
            console.log('Data channel opened');
        };

        channel.onclose = () => {
            console.log('Data channel closed');
        };

        channel.onmessage = (event) => {
            if (this.onDataChannelMessage) {
                try {
                    const message = JSON.parse(event.data);
                    this.onDataChannelMessage(message);
                } catch (error) {
                    console.error('Error parsing data channel message:', error);
                }
            }
        };
    }

    /**
     * Create and send offer (host)
     */
    async createOffer() {
        if (!this.isHost) {
            throw new Error('Only host can create offer');
        }

        const offer = await this.peerConnection.createOffer({
            offerToReceiveAudio: false,
            offerToReceiveVideo: true
        });

        await this.peerConnection.setLocalDescription(offer);

        console.log('Sending offer');
        this.signalingClient.sendSignal({
            type: 'offer',
            sdp: offer
        });
    }

    /**
     * Handle incoming signaling messages
     */
    async handleSignal(signal) {
        console.log('Handling signal:', signal.type);

        switch (signal.type) {
            case 'offer':
                await this.handleOffer(signal.sdp);
                break;

            case 'answer':
                await this.handleAnswer(signal.sdp);
                break;

            case 'ice-candidate':
                await this.handleIceCandidate(signal.candidate);
                break;

            default:
                console.warn('Unknown signal type:', signal.type);
        }
    }

    /**
     * Handle offer (guest)
     */
    async handleOffer(offer) {
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));

        const answer = await this.peerConnection.createAnswer();
        await this.peerConnection.setLocalDescription(answer);

        console.log('Sending answer');
        this.signalingClient.sendSignal({
            type: 'answer',
            sdp: answer
        });
    }

    /**
     * Handle answer (host)
     */
    async handleAnswer(answer) {
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
        console.log('Answer set');
    }

    /**
     * Handle ICE candidate
     */
    async handleIceCandidate(candidate) {
        try {
            await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            console.log('ICE candidate added');
        } catch (error) {
            console.error('Error adding ICE candidate:', error);
        }
    }

    /**
     * Send data through data channel
     */
    sendData(data) {
        if (this.dataChannel && this.dataChannel.readyState === 'open') {
            this.dataChannel.send(JSON.stringify(data));
        } else {
            console.warn('Data channel not ready');
        }
    }

    /**
     * Close connection
     */
    close() {
        if (this.dataChannel) {
            this.dataChannel.close();
            this.dataChannel = null;
        }

        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }

        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
            this.localStream = null;
        }

        this.remoteStream = null;
        console.log('WebRTC connection closed');
    }
}
