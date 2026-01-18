/**
 * FileTransfer - Handles file transfer between peers
 */
class FileTransfer {
    constructor(webrtcManager) {
        this.webrtcManager = webrtcManager;
        this.onFileReceived = null;
        this.onProgress = null;

        this.CHUNK_SIZE = 16384; // 16KB chunks
        this.receivingFiles = new Map();
    }

    /**
     * Send a file to peer
     */
    async sendFile(file) {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const totalChunks = Math.ceil(arrayBuffer.byteLength / this.CHUNK_SIZE);

            // Send file metadata
            this.webrtcManager.sendData({
                type: 'file-start',
                fileId: this.generateFileId(),
                name: file.name,
                size: file.size,
                mimeType: file.type,
                totalChunks
            });

            // Send file in chunks
            for (let i = 0; i < totalChunks; i++) {
                const start = i * this.CHUNK_SIZE;
                const end = Math.min(start + this.CHUNK_SIZE, arrayBuffer.byteLength);
                const chunk = arrayBuffer.slice(start, end);

                this.webrtcManager.sendData({
                    type: 'file-chunk',
                    fileId: file.name,
                    chunkIndex: i,
                    chunk: Array.from(new Uint8Array(chunk))
                });

                if (this.onProgress) {
                    this.onProgress({
                        type: 'send',
                        fileName: file.name,
                        progress: ((i + 1) / totalChunks) * 100
                    });
                }
            }

            // Send completion
            this.webrtcManager.sendData({
                type: 'file-end',
                fileId: file.name
            });

            console.log('File sent:', file.name);
        } catch (error) {
            console.error('Error sending file:', error);
            throw error;
        }
    }

    /**
     * Handle incoming file data
     */
    handleFileData(data) {
        switch (data.type) {
            case 'file-start':
                this.handleFileStart(data);
                break;

            case 'file-chunk':
                this.handleFileChunk(data);
                break;

            case 'file-end':
                this.handleFileEnd(data);
                break;
        }
    }

    /**
     * Handle file start
     */
    handleFileStart(data) {
        this.receivingFiles.set(data.fileId, {
            name: data.name,
            size: data.size,
            mimeType: data.mimeType,
            totalChunks: data.totalChunks,
            chunks: [],
            receivedChunks: 0
        });

        console.log('Receiving file:', data.name);
    }

    /**
     * Handle file chunk
     */
    handleFileChunk(data) {
        const file = this.receivingFiles.get(data.fileId);
        if (!file) return;

        file.chunks[data.chunkIndex] = new Uint8Array(data.chunk);
        file.receivedChunks++;

        if (this.onProgress) {
            this.onProgress({
                type: 'receive',
                fileName: file.name,
                progress: (file.receivedChunks / file.totalChunks) * 100
            });
        }
    }

    /**
     * Handle file end
     */
    handleFileEnd(data) {
        const file = this.receivingFiles.get(data.fileId);
        if (!file) return;

        // Combine chunks
        const totalSize = file.chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
        const combined = new Uint8Array(totalSize);

        let offset = 0;
        for (const chunk of file.chunks) {
            combined.set(chunk, offset);
            offset += chunk.byteLength;
        }

        // Create blob and trigger download
        const blob = new Blob([combined], { type: file.mimeType });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        a.click();

        URL.revokeObjectURL(url);

        this.receivingFiles.delete(data.fileId);

        if (this.onFileReceived) {
            this.onFileReceived(file.name);
        }

        console.log('File received:', file.name);
    }

    /**
     * Generate unique file ID
     */
    generateFileId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}
