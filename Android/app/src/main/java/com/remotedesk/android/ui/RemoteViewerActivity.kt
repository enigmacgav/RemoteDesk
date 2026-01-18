package com.remotedesk.android.ui

import android.os.Bundle
import android.view.MotionEvent
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.google.gson.Gson
import com.remotedesk.android.databinding.ActivityRemoteViewerBinding
import com.remotedesk.android.network.SignalingClient
import com.remotedesk.android.webrtc.WebRTCManager
import org.webrtc.*

class RemoteViewerActivity : AppCompatActivity(), 
    SignalingClient.SignalingListener,
    WebRTCManager.WebRTCListener {

    private lateinit var binding: ActivityRemoteViewerBinding
    private var signalingClient: SignalingClient? = null
    private var webRTCManager: WebRTCManager? = null
    private val gson = Gson()
    
    private var remoteScreenWidth = 1920
    private var remoteScreenHeight = 1080
    private var lastTouchX = 0f
    private var lastTouchY = 0f

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityRemoteViewerBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // Hide system UI for fullscreen
        hideSystemUI()

        val serverUrl = intent.getStringExtra("SERVER_URL") ?: return
        val sessionId = intent.getStringExtra("SESSION_ID") ?: return

        setupUI()
        initializeConnection(serverUrl)
    }

    private fun setupUI() {
        binding.btnDisconnect.setOnClickListener {
            disconnect()
        }

        binding.btnKeyboard.setOnClickListener {
            // Show virtual keyboard
            binding.etKeyboardInput.requestFocus()
            val imm = getSystemService(android.content.Context.INPUT_METHOD_SERVICE) as android.view.inputmethod.InputMethodManager
            imm.showSoftInput(binding.etKeyboardInput, android.view.inputmethod.InputMethodManager.SHOW_IMPLICIT)
        }

        // Setup touch controls
        binding.surfaceView.setOnTouchListener { _, event ->
            handleTouch(event)
            true
        }

        // Handle keyboard input
        binding.etKeyboardInput.setOnEditorActionListener { _, _, _ ->
            val text = binding.etKeyboardInput.text.toString()
            if (text.isNotEmpty()) {
                sendKeyboardInput(text)
                binding.etKeyboardInput.text.clear()
            }
            true
        }
    }

    private fun initializeConnection(serverUrl: String) {
        signalingClient = SignalingClient(serverUrl, this)
        webRTCManager = WebRTCManager(this, this)
        
        webRTCManager?.initialize()
        signalingClient?.connect()
    }

    private fun handleTouch(event: MotionEvent) {
        val x = event.x
        val y = event.y

        // Map touch coordinates to remote screen coordinates
        val viewWidth = binding.surfaceView.width.toFloat()
        val viewHeight = binding.surfaceView.height.toFloat()
        
        val remoteX = (x / viewWidth * remoteScreenWidth).toInt()
        val remoteY = (y / viewHeight * remoteScreenHeight).toInt()

        when (event.action) {
            MotionEvent.ACTION_DOWN -> {
                lastTouchX = x
                lastTouchY = y
                sendMouseDown(remoteX, remoteY)
            }
            MotionEvent.ACTION_MOVE -> {
                sendMouseMove(remoteX, remoteY)
                lastTouchX = x
                lastTouchY = y
            }
            MotionEvent.ACTION_UP -> {
                sendMouseUp(remoteX, remoteY)
                
                // Detect tap (click)
                val dx = Math.abs(x - lastTouchX)
                val dy = Math.abs(y - lastTouchY)
                if (dx < 10 && dy < 10) {
                    sendClick(remoteX, remoteY)
                }
            }
        }
    }

    private fun sendMouseMove(x: Int, y: Int) {
        webRTCManager?.sendControlCommand("mousemove", mapOf("x" to x, "y" to y))
    }

    private fun sendMouseDown(x: Int, y: Int) {
        webRTCManager?.sendControlCommand("mousedown", mapOf("button" to "left"))
    }

    private fun sendMouseUp(x: Int, y: Int) {
        webRTCManager?.sendControlCommand("mouseup", mapOf("button" to "left"))
    }

    private fun sendClick(x: Int, y: Int) {
        webRTCManager?.sendControlCommand("click", mapOf("button" to "left", "double" to false))
    }

    private fun sendKeyboardInput(text: String) {
        webRTCManager?.sendControlCommand("type", mapOf("text" to text))
    }

    private fun hideSystemUI() {
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            or View.SYSTEM_UI_FLAG_FULLSCREEN
            or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        )
    }

    private fun disconnect() {
        signalingClient?.endSession()
        signalingClient?.disconnect()
        webRTCManager?.close()
        finish()
    }

    // SignalingClient.SignalingListener
    override fun onConnected(clientId: String) {
        runOnUiThread {
            binding.tvStatus.text = "Conectado"
        }
    }

    override fun onSessionCreated(sessionId: String, accessCode: String) {}
    override fun onSessionJoined(sessionId: String) {}
    override fun onGuestJoined(guestId: String) {}

    override fun onPeerDisconnected() {
        runOnUiThread {
            Toast.makeText(this, "Peer desconectado", Toast.LENGTH_SHORT).show()
            finish()
        }
    }

    override fun onSessionEnded() {
        runOnUiThread {
            Toast.makeText(this, "Sesión finalizada", Toast.LENGTH_SHORT).show()
            finish()
        }
    }

    override fun onSignal(signal: SignalingClient.SignalData) {
        when (signal.type) {
            "offer" -> {
                val sdpMap = signal.sdp as? Map<*, *>
                val sdpString = sdpMap?.get("sdp") as? String ?: return
                
                kotlinx.coroutines.GlobalScope.launch {
                    webRTCManager?.handleOffer(sdpString)
                }
            }
            "ice-candidate" -> {
                val candidateMap = signal.candidate as? Map<*, *> ?: return
                val sdp = candidateMap["candidate"] as? String ?: return
                val sdpMLineIndex = (candidateMap["sdpMLineIndex"] as? Double)?.toInt() ?: 0
                val sdpMid = candidateMap["sdpMid"] as? String ?: ""
                
                val iceCandidate = IceCandidate(sdpMid, sdpMLineIndex, sdp)
                webRTCManager?.addIceCandidate(iceCandidate)
            }
        }
    }

    override fun onError(error: String) {
        runOnUiThread {
            Toast.makeText(this, "Error: $error", Toast.LENGTH_LONG).show()
        }
    }

    override fun onDisconnected() {
        runOnUiThread {
            Toast.makeText(this, "Desconectado", Toast.LENGTH_SHORT).show()
            finish()
        }
    }

    // WebRTCManager.WebRTCListener
    override fun onIceCandidate(candidate: IceCandidate) {
        val candidateMap = mapOf(
            "type" to "ice-candidate",
            "candidate" to mapOf(
                "candidate" to candidate.sdp,
                "sdpMLineIndex" to candidate.sdpMLineIndex,
                "sdpMid" to candidate.sdpMid
            )
        )
        signalingClient?.sendSignal(candidateMap)
    }

    override fun onRemoteStream(stream: MediaStream) {
        runOnUiThread {
            binding.tvStatus.text = "Conectado"
            binding.progressBar.visibility = View.GONE
            
            if (stream.videoTracks.size > 0) {
                val videoTrack = stream.videoTracks[0]
                videoTrack.addSink(binding.surfaceView)
            }
        }
    }

    override fun onDataChannelMessage(message: String) {
        // Handle incoming data channel messages if needed
    }

    override fun onConnectionStateChange(state: PeerConnection.PeerConnectionState) {
        runOnUiThread {
            binding.tvStatus.text = when (state) {
                PeerConnection.PeerConnectionState.CONNECTED -> "Conectado"
                PeerConnection.PeerConnectionState.CONNECTING -> "Conectando..."
                PeerConnection.PeerConnectionState.DISCONNECTED -> "Desconectado"
                PeerConnection.PeerConnectionState.FAILED -> "Fallo en conexión"
                else -> state.toString()
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        disconnect()
    }
}
