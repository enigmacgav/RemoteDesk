package com.remotedesk.android.ui

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.remotedesk.android.databinding.ActivityMainBinding
import com.remotedesk.android.network.SignalingClient

class MainActivity : AppCompatActivity(), SignalingClient.SignalingListener {
    
    private lateinit var binding: ActivityMainBinding
    private var signalingClient: SignalingClient? = null
    private var serverUrl: String = "ws://localhost:8080"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupUI()
        loadSettings()
    }

    private fun setupUI() {
        binding.btnConnect.setOnClickListener {
            connectToRemote()
        }

        binding.etServerUrl.setText(serverUrl)
    }

    private fun loadSettings() {
        val prefs = getSharedPreferences("RemoteDesk", MODE_PRIVATE)
        serverUrl = prefs.getString("server_url", "ws://localhost:8080") ?: "ws://localhost:8080"
        binding.etServerUrl.setText(serverUrl)
    }

    private fun saveSettings() {
        val prefs = getSharedPreferences("RemoteDesk", MODE_PRIVATE)
        prefs.edit().putString("server_url", serverUrl).apply()
    }

    private fun connectToRemote() {
        val accessCode = binding.etAccessCode.text.toString().trim()
        
        if (accessCode.isEmpty() || accessCode.length != 11) {
            Toast.makeText(this, "Ingresa un código de acceso válido (XXX-XXX-XXX)", Toast.LENGTH_SHORT).show()
            return
        }

        serverUrl = binding.etServerUrl.text.toString().trim()
        saveSettings()

        binding.btnConnect.isEnabled = false
        binding.progressBar.visibility = android.view.View.VISIBLE

        signalingClient = SignalingClient(serverUrl, this)
        signalingClient?.connect()
    }

    // SignalingClient.SignalingListener implementation
    override fun onConnected(clientId: String) {
        runOnUiThread {
            Toast.makeText(this, "Conectado al servidor", Toast.LENGTH_SHORT).show()
            val accessCode = binding.etAccessCode.text.toString().trim()
            signalingClient?.joinSession(accessCode)
        }
    }

    override fun onSessionCreated(sessionId: String, accessCode: String) {
        // Not used in guest mode
    }

    override fun onSessionJoined(sessionId: String) {
        runOnUiThread {
            Toast.makeText(this, "Sesión encontrada, conectando...", Toast.LENGTH_SHORT).show()
            
            // Navigate to RemoteViewerActivity
            val intent = Intent(this, RemoteViewerActivity::class.java).apply {
                putExtra("SESSION_ID", sessionId)
                putExtra("SERVER_URL", serverUrl)
            }
            startActivity(intent)
            
            binding.btnConnect.isEnabled = true
            binding.progressBar.visibility = android.view.View.GONE
        }
    }

    override fun onGuestJoined(guestId: String) {
        // Not used in guest mode
    }

    override fun onPeerDisconnected() {
        runOnUiThread {
            Toast.makeText(this, "Peer desconectado", Toast.LENGTH_SHORT).show()
        }
    }

    override fun onSessionEnded() {
        runOnUiThread {
            Toast.makeText(this, "Sesión finalizada", Toast.LENGTH_SHORT).show()
            resetUI()
        }
    }

    override fun onSignal(signal: SignalingClient.SignalData) {
        // Handled in RemoteViewerActivity
    }

    override fun onError(error: String) {
        runOnUiThread {
            Toast.makeText(this, "Error: $error", Toast.LENGTH_LONG).show()
            resetUI()
        }
    }

    override fun onDisconnected() {
        runOnUiThread {
            Toast.makeText(this, "Desconectado del servidor", Toast.LENGTH_SHORT).show()
            resetUI()
        }
    }

    private fun resetUI() {
        binding.btnConnect.isEnabled = true
        binding.progressBar.visibility = android.view.View.GONE
    }

    override fun onDestroy() {
        super.onDestroy()
        signalingClient?.disconnect()
    }
}
