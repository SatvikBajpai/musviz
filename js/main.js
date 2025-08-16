class MusicVisualizerApp {
    constructor() {
        this.spotifyAuth = null;
        this.audioAnalyzer = null;
        this.visualizer = null;
        this.isInitialized = false;
        
        this.init();
    }

    async init() {
        try {
            this.spotifyAuth = new SpotifyAuth();
            this.audioAnalyzer = new AudioAnalyzer();
            this.visualizer = new MusicVisualizer('visualizer');
            
            window.spotifyAuth = this.spotifyAuth;
            window.audioAnalyzer = this.audioAnalyzer;
            window.visualizer = this.visualizer;
            
            await this.audioAnalyzer.initialize();
            
            this.setupEventListeners();
            this.checkAuthStatus();
            
            this.isInitialized = true;
            console.log('Music Visualizer App initialized successfully');
        } catch (error) {
            console.error('Failed to initialize Music Visualizer App:', error);
            this.showError('Failed to initialize the application. Please refresh and try again.');
        }
    }

    setupEventListeners() {
        const spotifyLoginBtn = document.getElementById('spotify-login');
        const playPauseBtn = document.getElementById('play-pause');
        const discoverBtn = document.getElementById('discover-music');
        const volumeSlider = document.getElementById('volume');
        const volumeDisplay = document.getElementById('volume-display');
        const vizStyleSelect = document.getElementById('viz-style');
        const sensitivitySlider = document.getElementById('sensitivity');
        const colorSchemeSelect = document.getElementById('color-scheme');

        spotifyLoginBtn.addEventListener('click', () => {
            if (!this.spotifyAuth.isLoggedIn()) {
                this.spotifyAuth.login();
            }
        });

        playPauseBtn.addEventListener('click', () => {
            this.spotifyAuth.togglePlayback();
        });

        discoverBtn.addEventListener('click', () => {
            this.toggleMusicDiscovery();
        });

        volumeSlider.addEventListener('input', (e) => {
            const volume = parseInt(e.target.value);
            this.spotifyAuth.setVolume(volume);
            volumeDisplay.textContent = volume + '%';
        });

        vizStyleSelect.addEventListener('change', (e) => {
            this.visualizer.setVisualizationStyle(e.target.value);
        });

        sensitivitySlider.addEventListener('input', (e) => {
            this.visualizer.setSensitivity(parseInt(e.target.value));
        });

        colorSchemeSelect.addEventListener('change', (e) => {
            this.visualizer.setColorScheme(e.target.value);
        });

        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });

        this.setupVisualizationControls();
        this.setupMusicDiscovery();
    }

    setupVisualizationControls() {
        const canvas = document.getElementById('visualizer');
        
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            if (this.audioAnalyzer.audioFeatures) {
                const intensity = this.audioAnalyzer.audioFeatures.overall;
                const colors = this.visualizer.colorPalettes[this.visualizer.colorScheme];
                const color = colors[Math.floor(Math.random() * colors.length)];
                this.visualizer.addVisualEffect(x, y, intensity, color);
            }
        });

        canvas.addEventListener('mousemove', (e) => {
            if (e.buttons === 1 && this.audioAnalyzer.audioFeatures) {
                const rect = canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const intensity = this.audioAnalyzer.audioFeatures.overall * 0.5;
                const colors = this.visualizer.colorPalettes[this.visualizer.colorScheme];
                const color = colors[Math.floor(Math.random() * colors.length)];
                this.visualizer.addVisualEffect(x, y, intensity, color);
            }
        });
    }

    handleKeyboardShortcuts(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

        switch (e.key.toLowerCase()) {
            case ' ':
                e.preventDefault();
                this.spotifyAuth.togglePlayback();
                break;
            case '1':
                document.getElementById('viz-style').value = 'frequency-bars';
                this.visualizer.setVisualizationStyle('frequency-bars');
                break;
            case '2':
                document.getElementById('viz-style').value = 'circular-wave';
                this.visualizer.setVisualizationStyle('circular-wave');
                break;
            case '3':
                document.getElementById('viz-style').value = 'particle-system';
                this.visualizer.setVisualizationStyle('particle-system');
                break;
            case '4':
                document.getElementById('viz-style').value = 'fractal-tree';
                this.visualizer.setVisualizationStyle('fractal-tree');
                break;
            case 'r':
                document.getElementById('color-scheme').value = 'rainbow';
                this.visualizer.setColorScheme('rainbow');
                break;
            case 'n':
                document.getElementById('color-scheme').value = 'neon';
                this.visualizer.setColorScheme('neon');
                break;
            case 'f':
                document.getElementById('color-scheme').value = 'fire';
                this.visualizer.setColorScheme('fire');
                break;
            case 'o':
                document.getElementById('color-scheme').value = 'ocean';
                this.visualizer.setColorScheme('ocean');
                break;
            case 'arrowup':
                e.preventDefault();
                this.adjustSensitivity(1);
                break;
            case 'arrowdown':
                e.preventDefault();
                this.adjustSensitivity(-1);
                break;
        }
    }

    adjustSensitivity(delta) {
        const slider = document.getElementById('sensitivity');
        const currentValue = parseInt(slider.value);
        const newValue = Math.max(1, Math.min(10, currentValue + delta));
        slider.value = newValue;
        this.visualizer.setSensitivity(newValue);
    }

    async checkAuthStatus() {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        
        if (code) {
            await this.spotifyAuth.handleCallback();
            this.connectAudioAnalyzer();
        } else if (this.spotifyAuth.loadSavedToken()) {
            this.connectAudioAnalyzer();
        } else {
            this.showWelcomeMessage();
        }
    }

    connectAudioAnalyzer() {
        if (this.spotifyAuth.player) {
            this.audioAnalyzer.connectToSpotifyPlayer(this.spotifyAuth.player);
        } else {
            setTimeout(() => this.connectAudioAnalyzer(), 1000);
        }
    }

    showWelcomeMessage() {
        const trackInfo = document.getElementById('track-info');
        trackInfo.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <h3>Welcome to AI Music Visualizer</h3>
                <p>Connect your Spotify account to start visualizing music in real-time!</p>
                <br>
                <p><strong>Keyboard Shortcuts:</strong></p>
                <p>Space: Play/Pause | 1-4: Change visualization | R/N/F/O: Change colors | ↑/↓: Adjust sensitivity</p>
            </div>
        `;
    }

    showError(message) {
        const trackInfo = document.getElementById('track-info');
        trackInfo.innerHTML = `
            <div style="text-align: center; padding: 20px; color: #ff6b6b;">
                <h3>Error</h3>
                <p>${message}</p>
            </div>
        `;
    }

    async searchAndPlay(query) {
        if (!this.spotifyAuth.isLoggedIn()) {
            this.showError('Please connect to Spotify first');
            return;
        }

        try {
            const tracks = await this.spotifyAuth.searchTracks(query);
            if (tracks.length > 0) {
                await this.spotifyAuth.playTrack(tracks[0].uri);
                return tracks[0];
            } else {
                this.showError('No tracks found for your search');
                return null;
            }
        } catch (error) {
            console.error('Search and play error:', error);
            this.showError('Failed to search for tracks');
            return null;
        }
    }

    getAppStatus() {
        return {
            initialized: this.isInitialized,
            spotifyConnected: this.spotifyAuth?.isLoggedIn() || false,
            audioAnalyzing: this.audioAnalyzer?.isInitialized || false,
            currentTrack: this.spotifyAuth?.currentTrack || null,
            visualizationStyle: this.visualizer?.currentStyle || 'frequency-bars',
            colorScheme: this.visualizer?.colorScheme || 'rainbow'
        };
    }

    toggleFullscreen() {
        const canvas = document.getElementById('visualizer');
        if (!document.fullscreenElement) {
            canvas.requestFullscreen().catch(err => {
                console.error('Failed to enter fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }

    exportVisualization() {
        const canvas = document.getElementById('visualizer');
        const link = document.createElement('a');
        link.download = `music_viz_${Date.now()}.png`;
        link.href = canvas.toDataURL();
        link.click();
    }

    setupMusicDiscovery() {
        const discoveryPanel = document.getElementById('music-discovery');
        const closeBtn = document.getElementById('close-discovery');
        const tabBtns = document.querySelectorAll('.tab-btn');
        const timeBtns = document.querySelectorAll('.time-btn');
        const generateBtn = document.getElementById('generate-recommendations');
        const searchInput = document.getElementById('search-input');

        closeBtn.addEventListener('click', () => {
            discoveryPanel.style.display = 'none';
        });

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.dataset.tab;
                this.switchDiscoveryTab(targetTab);
            });
        });

        timeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const timeRange = btn.dataset.range;
                this.loadTopTracks(timeRange);
                timeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        generateBtn.addEventListener('click', () => {
            this.generateRecommendations();
        });

        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (e.target.value.trim()) {
                    this.searchTracks(e.target.value.trim());
                } else {
                    document.getElementById('search-results').innerHTML = '';
                }
            }, 300);
        });
    }

    toggleMusicDiscovery() {
        const discoveryPanel = document.getElementById('music-discovery');
        const isVisible = discoveryPanel.style.display !== 'none';
        
        if (!isVisible) {
            discoveryPanel.style.display = 'block';
            this.loadTopTracks('medium_term');
        } else {
            discoveryPanel.style.display = 'none';
        }
    }

    switchDiscoveryTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === tabName);
        });
    }

    async loadTopTracks(timeRange = 'medium_term') {
        const container = document.getElementById('top-tracks-list');
        container.innerHTML = '<div style="text-align: center; padding: 20px;">Loading your top tracks...</div>';

        try {
            const tracks = await this.spotifyAuth.getTopTracks(timeRange, 20);
            this.renderTrackList(tracks, container);
        } catch (error) {
            console.error('Failed to load top tracks:', error);
            container.innerHTML = '<div style="text-align: center; padding: 20px; color: #ff6b6b;">Failed to load tracks</div>';
        }
    }

    async generateRecommendations() {
        const container = document.getElementById('recommendations-list');
        container.innerHTML = '<div style="text-align: center; padding: 20px;">Generating recommendations...</div>';

        try {
            let seedTracks = [];
            let seedArtists = [];

            if (this.spotifyAuth.currentTrack) {
                seedTracks = [this.spotifyAuth.currentTrack.id];
                seedArtists = [this.spotifyAuth.currentTrack.artists[0].id];
            } else {
                const topTracks = await this.spotifyAuth.getTopTracks('short_term', 2);
                const topArtists = await this.spotifyAuth.getTopArtists('short_term', 2);
                seedTracks = topTracks.map(t => t.id);
                seedArtists = topArtists.map(a => a.id);
            }

            const recommendations = await this.spotifyAuth.getRecommendations(seedTracks, seedArtists, 20);
            this.renderTrackList(recommendations, container);
        } catch (error) {
            console.error('Failed to generate recommendations:', error);
            container.innerHTML = '<div style="text-align: center; padding: 20px; color: #ff6b6b;">Failed to generate recommendations</div>';
        }
    }

    async searchTracks(query) {
        const container = document.getElementById('search-results');
        container.innerHTML = '<div style="text-align: center; padding: 20px;">Searching...</div>';

        try {
            const tracks = await this.spotifyAuth.searchTracks(query);
            this.renderTrackList(tracks, container);
        } catch (error) {
            console.error('Search failed:', error);
            container.innerHTML = '<div style="text-align: center; padding: 20px; color: #ff6b6b;">Search failed</div>';
        }
    }

    renderTrackList(tracks, container) {
        if (!tracks || tracks.length === 0) {
            container.innerHTML = '<div style="text-align: center; padding: 20px;">No tracks found</div>';
            return;
        }

        container.innerHTML = tracks.map(track => `
            <div class="track-item" data-uri="${track.uri}" data-id="${track.id}">
                <img src="${track.album?.images[2]?.url || track.album?.images[1]?.url || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCA1MCA1MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjUwIiBoZWlnaHQ9IjUwIiBmaWxsPSIjMzMzIi8+Cjx0ZXh0IHg9IjI1IiB5PSIyNSIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgZm9udC1zaXplPSIxMiI+4pWqPC90ZXh0Pgo8L3N2Zz4='}" alt="Album cover">
                <div class="track-info">
                    <div class="track-name">${track.name}</div>
                    <div class="track-artist">${track.artists.map(a => a.name).join(', ')}</div>
                </div>
                <div class="track-duration">${this.formatDuration(track.duration_ms)}</div>
            </div>
        `).join('');

        container.querySelectorAll('.track-item').forEach(item => {
            item.addEventListener('click', () => {
                this.playTrackFromDiscovery(item.dataset.uri, item.dataset.id);
            });
        });
    }

    async playTrackFromDiscovery(uri, trackId) {
        try {
            await this.spotifyAuth.playTrack(uri);
            document.getElementById('music-discovery').style.display = 'none';
            
            if (trackId) {
                setTimeout(async () => {
                    const audioFeatures = await this.spotifyAuth.getAudioFeatures(trackId);
                    if (audioFeatures) {
                        this.adaptVisualizationToTrack(audioFeatures);
                    }
                }, 1000);
            }
        } catch (error) {
            console.error('Failed to play track:', error);
        }
    }

    adaptVisualizationToTrack(audioFeatures) {
        if (!audioFeatures) return;

        if (audioFeatures.energy > 0.7 && audioFeatures.danceability > 0.6) {
            this.visualizer.setVisualizationStyle('particle-system');
            this.visualizer.setColorScheme('neon');
        } else if (audioFeatures.acousticness > 0.5) {
            this.visualizer.setVisualizationStyle('circular-wave');
            this.visualizer.setColorScheme('ocean');
        } else if (audioFeatures.energy > 0.8) {
            this.visualizer.setVisualizationStyle('fractal-tree');
            this.visualizer.setColorScheme('fire');
        } else {
            this.visualizer.setVisualizationStyle('frequency-bars');
            this.visualizer.setColorScheme('rainbow');
        }

        const sensitivity = Math.round(audioFeatures.energy * 8) + 2;
        this.visualizer.setSensitivity(sensitivity);

        document.getElementById('viz-style').value = this.visualizer.currentStyle;
        document.getElementById('color-scheme').value = this.visualizer.colorScheme;
        document.getElementById('sensitivity').value = sensitivity;
    }

    formatDuration(ms) {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.musicVisualizerApp = new MusicVisualizerApp();
});

window.addEventListener('beforeunload', () => {
    if (window.audioAnalyzer) {
        window.audioAnalyzer.cleanup();
    }
});