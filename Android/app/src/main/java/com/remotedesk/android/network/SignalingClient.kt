package com.remotedesk.android.network

import com.google.gson.Gson
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import okhttp3.*
import java.util.concurrent.TimeUnit

/**
 * WebSocket client for signaling server communication
 */
class SignalingClient(
    private val serverUrl: String,
    private val listener: SignalingListener
) {
    private var webSocket: WebSocket? = null
    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(10, TimeUnit.SECONDS)
        .writeTimeout(10, TimeUnit.SECONDS)
        .build()
    
    private val gson = Gson()
    private val scope = CoroutineScope(Dispatchers.IO)
    
    var clientId: String? = null
        private set

    interface SignalingListener {
        fun onConnected(clientId: String)
        fun onSessionCreated(sessionId: String, accessCode: String)
        fun onSessionJoined(sessionId: String)
        fun onGuestJoined(guestId: String)
        fun onPeerDisconnected()
        fun onSessionEnded()
        fun onSignal(signal: SignalData)
        fun onError(error: String)
        fun onDisconnected()
    }

    data class SignalData(
        val type: String,
        val sdp: Any? = null,
        val candidate: Any? = null,
        val from: String? = null
    )

    fun connect() {
        val request = Request.Builder()
            .url(serverUrl)
            .build()

        webSocket = client.newWebSocket(request, object : WebSocketListener() {
            override fun onOpen(webSocket: WebSocket, response: Response) {
                println("WebSocket connected")
            }

            override fun onMessage(webSocket: WebSocket, text: String) {
                handleMessage(text)
            }

            override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
                println("WebSocket error: ${t.message}")
                listener.onError(t.message ?: "Connection failed")
                listener.onDisconnected()
            }

            override fun onClosed(webSocket: WebSocket, code: Int, reason: String) {
                println("WebSocket closed: $reason")
                listener.onDisconnected()
            }
        })
    }

    private fun handleMessage(text: String) {
        scope.launch {
            try {
                val message = gson.fromJson(text, Map::class.java)
                val type = message["type"] as? String ?: return@launch
                val data = message["data"] as? Map<*, *>

                when (type) {
                    "connected" -> {
                        clientId = data?.get("clientId") as? String
                        clientId?.let { listener.onConnected(it) }
                    }
                    "session-created" -> {
                        val sessionId = data?.get("sessionId") as? String ?: ""
                        val accessCode = data?.get("accessCode") as? String ?: ""
                        listener.onSessionCreated(sessionId, accessCode)
                    }
                    "session-joined" -> {
                        val sessionId = data?.get("sessionId") as? String ?: ""
                        listener.onSessionJoined(sessionId)
                    }
                    "guest-joined" -> {
                        val guestId = data?.get("guestId") as? String ?: ""
                        listener.onGuestJoined(guestId)
                    }
                    "peer-disconnected" -> {
                        listener.onPeerDisconnected()
                    }
                    "session-ended" -> {
                        listener.onSessionEnded()
                    }
                    "signal" -> {
                        val signalType = data?.get("type") as? String ?: ""
                        val signal = SignalData(
                            type = signalType,
                            sdp = data?.get("sdp"),
                            candidate = data?.get("candidate"),
                            from = data?.get("from") as? String
                        )
                        listener.onSignal(signal)
                    }
                    "error" -> {
                        val errorMsg = (data?.get("message") as? String) ?: "Unknown error"
                        listener.onError(errorMsg)
                    }
                }
            } catch (e: Exception) {
                println("Error parsing message: ${e.message}")
            }
        }
    }

    fun send(type: String, data: Map<String, Any?> = emptyMap()) {
        val message = mapOf(
            "type" to type,
            "data" to data
        )
        val json = gson.toJson(message)
        webSocket?.send(json)
    }

    fun joinSession(accessCode: String) {
        send("join-session", mapOf("accessCode" to accessCode))
    }

    fun sendSignal(signalData: Map<String, Any?>) {
        send("signal", signalData)
    }

    fun endSession() {
        send("end-session")
    }

    fun disconnect() {
        webSocket?.close(1000, "Client disconnect")
        webSocket = null
    }
}
