package com.remotedesk.android.webrtc

import android.content.Context
import com.google.gson.Gson
import org.webrtc.*

/**
 * WebRTC Manager for peer connections
 */
class WebRTCManager(
    private val context: Context,
    private val listener: WebRTCListener
) {
    private var peerConnection: PeerConnection? = null
    private var dataChannel: DataChannel? = null
    private val gson = Gson()
    
    private val iceServers = listOf(
        PeerConnection.IceServer.builder("stun:stun.l.google.com:19302").createIceServer(),
        PeerConnection.IceServer.builder("stun:stun1.l.google.com:19302").createIceServer(),
        PeerConnection.IceServer.builder("stun:stun.services.mozilla.com:3478").createIceServer()
    )

    interface WebRTCListener {
        fun onIceCandidate(candidate: IceCandidate)
        fun onRemoteStream(stream: MediaStream)
        fun onDataChannelMessage(message: String)
        fun onConnectionStateChange(state: PeerConnection.PeerConnectionState)
    }

    fun initialize() {
        val options = PeerConnectionFactory.Options()
        val factory = PeerConnectionFactory.builder()
            .setOptions(options)
            .createPeerConnectionFactory()

        val rtcConfig = PeerConnection.RTCConfiguration(iceServers).apply {
            sdpSemantics = PeerConnection.SdpSemantics.UNIFIED_PLAN
        }

        peerConnection = factory.createPeerConnection(rtcConfig, object : PeerConnection.Observer {
            override fun onIceCandidate(candidate: IceCandidate) {
                listener.onIceCandidate(candidate)
            }

            override fun onAddStream(stream: MediaStream) {
                listener.onRemoteStream(stream)
            }

            override fun onDataChannel(channel: DataChannel) {
                dataChannel = channel
                setupDataChannel(channel)
            }

            override fun onIceConnectionChange(state: PeerConnection.IceConnectionState) {
                println("ICE Connection State: $state")
            }

            override fun onConnectionChange(state: PeerConnection.PeerConnectionState) {
                listener.onConnectionStateChange(state)
            }

            override fun onSignalingChange(state: PeerConnection.SignalingState) {}
            override fun onIceConnectionReceivingChange(receiving: Boolean) {}
            override fun onIceGatheringChange(state: PeerConnection.IceGatheringState) {}
            override fun onRemoveStream(stream: MediaStream) {}
            override fun onRenegotiationNeeded() {}
            override fun onAddTrack(receiver: RtpReceiver, streams: Array<out MediaStream>) {}
        })
    }

    private fun setupDataChannel(channel: DataChannel) {
        channel.registerObserver(object : DataChannel.Observer {
            override fun onMessage(buffer: DataChannel.Buffer) {
                val data = ByteArray(buffer.data.remaining())
                buffer.data.get(data)
                val message = String(data)
                listener.onDataChannelMessage(message)
            }

            override fun onBufferedAmountChange(amount: Long) {}
            override fun onStateChange() {
                println("Data channel state: ${channel.state()}")
            }
        })
    }

    suspend fun handleOffer(sdp: String) {
        val sessionDescription = SessionDescription(SessionDescription.Type.OFFER, sdp)
        peerConnection?.setRemoteDescription(SimpleSdpObserver(), sessionDescription)
        
        val answer = peerConnection?.createAnswer(object : SdpObserver {
            override fun onCreateSuccess(description: SessionDescription) {
                peerConnection?.setLocalDescription(SimpleSdpObserver(), description)
            }
            override fun onSetSuccess() {}
            override fun onCreateFailure(error: String) {
                println("Create answer failed: $error")
            }
            override fun onSetFailure(error: String) {
                println("Set description failed: $error")
            }
        }, MediaConstraints())
    }

    fun addIceCandidate(candidate: IceCandidate) {
        peerConnection?.addIceCandidate(candidate)
    }

    fun sendData(data: String) {
        dataChannel?.let { channel ->
            if (channel.state() == DataChannel.State.OPEN) {
                val buffer = DataChannel.Buffer(
                    java.nio.ByteBuffer.wrap(data.toByteArray()),
                    false
                )
                channel.send(buffer)
            }
        }
    }

    fun sendControlCommand(type: String, params: Map<String, Any>) {
        val message = mapOf(
            "type" to "control",
            "command" to mapOf(
                "type" to type
            ).plus(params)
        )
        sendData(gson.toJson(message))
    }

    fun close() {
        dataChannel?.close()
        peerConnection?.close()
        dataChannel = null
        peerConnection = null
    }

    private class SimpleSdpObserver : SdpObserver {
        override fun onCreateSuccess(description: SessionDescription) {}
        override fun onSetSuccess() {}
        override fun onCreateFailure(error: String) {
            println("SDP Create failed: $error")
        }
        override fun onSetFailure(error: String) {
            println("SDP Set failed: $error")
        }
    }
}
