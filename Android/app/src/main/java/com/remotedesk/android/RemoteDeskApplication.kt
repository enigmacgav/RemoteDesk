package com.remotedesk.android

import android.app.Application
import org.webrtc.PeerConnectionFactory

class RemoteDeskApplication : Application() {

    override fun onCreate() {
        super.onCreate()
        
        // Initialize WebRTC
        initializeWebRTC()
    }

    private fun initializeWebRTC() {
        // Initialize PeerConnectionFactory
        val options = PeerConnectionFactory.InitializationOptions.builder(this)
            .setEnableInternalTracer(false)
            .createInitializationOptions()
        
        PeerConnectionFactory.initialize(options)
    }
}
