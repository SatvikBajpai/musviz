class AudioAnalyzer {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.dataArray = null;
        this.bufferLength = null;
        this.source = null;
        this.isInitialized = false;
        this.beatDetector = new BeatDetector();
        this.frequencyData = null;
        this.timeDomainData = null;
    }

    async initialize() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            
            this.analyser.fftSize = 2048;
            this.bufferLength = this.analyser.frequencyBinCount;
            this.dataArray = new Uint8Array(this.bufferLength);
            this.timeDomainData = new Uint8Array(this.bufferLength);
            this.frequencyData = new Uint8Array(this.bufferLength);
            
            this.isInitialized = true;
            return true;
        } catch (error) {
            console.error('Failed to initialize audio context:', error);
            return false;
        }
    }

    connectToSpotifyPlayer(player) {
        if (!this.isInitialized || !player) return;

        player.addListener('ready', () => {
            this.setupAudioConnection();
        });
    }

    async setupAudioConnection() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                } 
            });
            
            this.source = this.audioContext.createMediaStreamSource(stream);
            this.source.connect(this.analyser);
            
            this.startAnalysis();
        } catch (error) {
            console.error('Could not access microphone for audio analysis:', error);
            this.fallbackToSpotifyAnalysis();
        }
    }

    fallbackToSpotifyAnalysis() {
        console.log('Using Spotify Web API for audio features analysis');
    }

    startAnalysis() {
        const analyze = () => {
            if (!this.analyser) return;
            
            this.analyser.getByteFrequencyData(this.frequencyData);
            this.analyser.getByteTimeDomainData(this.timeDomainData);
            
            const audioFeatures = this.extractAudioFeatures();
            const beat = this.beatDetector.detectBeat(audioFeatures);
            
            if (window.visualizer) {
                window.visualizer.updateVisualization(audioFeatures, beat);
            }
            
            requestAnimationFrame(analyze);
        };
        
        analyze();
    }

    extractAudioFeatures() {
        if (!this.frequencyData) return null;

        const bass = this.getFrequencyRange(0, 60);
        const midrange = this.getFrequencyRange(60, 250);
        const treble = this.getFrequencyRange(250, this.bufferLength);
        const overall = this.getOverallAmplitude();
        
        return {
            bass: bass / 255,
            midrange: midrange / 255,
            treble: treble / 255,
            overall: overall / 255,
            frequencyData: Array.from(this.frequencyData),
            timeDomainData: Array.from(this.timeDomainData),
            timestamp: Date.now()
        };
    }

    getFrequencyRange(startBin, endBin) {
        let sum = 0;
        for (let i = startBin; i < endBin && i < this.frequencyData.length; i++) {
            sum += this.frequencyData[i];
        }
        return sum / (endBin - startBin);
    }

    getOverallAmplitude() {
        let sum = 0;
        for (let i = 0; i < this.frequencyData.length; i++) {
            sum += this.frequencyData[i];
        }
        return sum / this.frequencyData.length;
    }

    setPlaybackState(state) {
        if (state && window.visualizer) {
            window.visualizer.setPlaybackState(state);
        }
    }

    getFrequencyAtIndex(index) {
        if (!this.frequencyData || index >= this.frequencyData.length) return 0;
        return this.frequencyData[index] / 255;
    }

    cleanup() {
        if (this.source) {
            this.source.disconnect();
        }
        if (this.audioContext && this.audioContext.state !== 'closed') {
            this.audioContext.close();
        }
    }
}

class BeatDetector {
    constructor() {
        this.energyHistory = [];
        this.maxHistoryLength = 43;
        this.beatThreshold = 1.3;
        this.lastBeatTime = 0;
        this.minBeatInterval = 200;
    }

    detectBeat(audioFeatures) {
        if (!audioFeatures) return false;

        const currentEnergy = audioFeatures.bass + audioFeatures.midrange;
        this.energyHistory.push(currentEnergy);

        if (this.energyHistory.length > this.maxHistoryLength) {
            this.energyHistory.shift();
        }

        if (this.energyHistory.length < this.maxHistoryLength) {
            return false;
        }

        const averageEnergy = this.energyHistory.reduce((a, b) => a + b) / this.energyHistory.length;
        const variance = this.energyHistory.reduce((acc, energy) => acc + Math.pow(energy - averageEnergy, 2), 0) / this.energyHistory.length;
        const c = (-0.0025714 * variance) + 1.5142857;

        const now = Date.now();
        const isBeat = (currentEnergy > c * averageEnergy) && (now - this.lastBeatTime > this.minBeatInterval);

        if (isBeat) {
            this.lastBeatTime = now;
            return {
                detected: true,
                energy: currentEnergy,
                intensity: Math.min((currentEnergy / averageEnergy) - 1, 2)
            };
        }

        return {
            detected: false,
            energy: currentEnergy,
            intensity: 0
        };
    }
}