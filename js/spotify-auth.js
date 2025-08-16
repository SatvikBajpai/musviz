class SpotifyAuth {
    constructor() {
        this.clientId = 'ccfe04e1660646d0a0cc6a4a8449da94';
        this.redirectUri = 'http://127.0.0.1:3000';
        this.scopes = [
            'streaming',
            'user-read-playback-state',
            'user-modify-playback-state'
        ];
        this.accessToken = null;
        this.player = null;
        this.deviceId = null;
        this.currentTrack = null;
    }

    generateRandomString(length) {
        const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        const values = crypto.getRandomValues(new Uint8Array(length));
        return values.reduce((acc, x) => acc + possible[x % possible.length], "");
    }

    async generateCodeChallenge(codeVerifier) {
        const data = new TextEncoder().encode(codeVerifier);
        const digest = await window.crypto.subtle.digest('SHA-256', data);
        return btoa(String.fromCharCode.apply(null, [...new Uint8Array(digest)]))
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');
    }

    async login() {
        // Debug: log the client ID being used
        console.log('Client ID:', this.clientId);
        console.log('Redirect URI:', this.redirectUri);
        
        const codeVerifier = this.generateRandomString(64);
        const codeChallenge = await this.generateCodeChallenge(codeVerifier);
        
        localStorage.setItem('code_verifier', codeVerifier);

        const params = new URLSearchParams({
            response_type: 'code',
            client_id: this.clientId,
            scope: this.scopes.join(' '),
            code_challenge_method: 'S256',
            code_challenge: codeChallenge,
            redirect_uri: this.redirectUri,
        });

        const authUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;
        console.log('Auth URL:', authUrl);
        
        window.location.href = authUrl;
    }

    async handleCallback() {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        
        if (code) {
            const codeVerifier = localStorage.getItem('code_verifier');
            await this.exchangeCodeForToken(code, codeVerifier);
            localStorage.removeItem('code_verifier');
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }

    async exchangeCodeForToken(code, codeVerifier) {
        const response = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                client_id: this.clientId,
                grant_type: 'authorization_code',
                code,
                redirect_uri: this.redirectUri,
                code_verifier: codeVerifier,
            })
        });

        if (response.ok) {
            const data = await response.json();
            this.accessToken = data.access_token;
            localStorage.setItem('spotify_access_token', this.accessToken);
            await this.initializePlayer();
            return true;
        }
        return false;
    }

    async initializePlayer() {
        return new Promise((resolve) => {
            window.onSpotifyWebPlaybackSDKReady = () => {
                this.player = new Spotify.Player({
                    name: 'AI Music Visualizer',
                    getOAuthToken: cb => { cb(this.accessToken); },
                    volume: 0.5
                });

                this.player.addListener('ready', ({ device_id }) => {
                    console.log('Ready with Device ID', device_id);
                    this.deviceId = device_id;
                    this.updateUI();
                    resolve();
                });

                this.player.addListener('not_ready', ({ device_id }) => {
                    console.log('Device ID has gone offline', device_id);
                });

                this.player.addListener('player_state_changed', (state) => {
                    if (!state) return;
                    
                    this.currentTrack = state.track_window.current_track;
                    this.updateTrackInfo();
                    
                    if (window.audioAnalyzer) {
                        window.audioAnalyzer.setPlaybackState(state);
                    }
                });

                this.player.connect();
            };

            if (!window.Spotify) {
                const script = document.createElement('script');
                script.src = 'https://sdk.scdn.co/spotify-player.js';
                script.async = true;
                document.body.appendChild(script);
            } else {
                window.onSpotifyWebPlaybackSDKReady();
            }
        });
    }

    updateUI() {
        const loginBtn = document.getElementById('spotify-login');
        const playPauseBtn = document.getElementById('play-pause');
        const discoverBtn = document.getElementById('discover-music');
        const volumeSlider = document.getElementById('volume');
        
        loginBtn.textContent = 'Connected';
        loginBtn.disabled = true;
        playPauseBtn.disabled = false;
        discoverBtn.disabled = false;
        volumeSlider.disabled = false;
    }

    updateTrackInfo() {
        if (this.currentTrack) {
            document.getElementById('track-name').textContent = this.currentTrack.name;
            document.getElementById('artist-name').textContent = this.currentTrack.artists[0].name;
        }
    }

    async togglePlayback() {
        if (this.player) {
            const state = await this.player.getCurrentState();
            if (state && state.paused) {
                this.player.resume();
            } else {
                this.player.pause();
            }
        }
    }

    setVolume(volume) {
        if (this.player) {
            this.player.setVolume(volume / 100);
        }
    }

    async fetchWebApi(endpoint, method = 'GET', body = null) {
        if (!this.accessToken) return null;
        
        const response = await fetch(`https://api.spotify.com/v1/${endpoint}`, {
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
                'Content-Type': 'application/json'
            },
            method,
            body: body ? JSON.stringify(body) : null
        });
        
        if (response.ok) {
            return await response.json();
        }
        return null;
    }

    async getTopTracks(timeRange = 'medium_term', limit = 10) {
        const data = await this.fetchWebApi(`me/top/tracks?time_range=${timeRange}&limit=${limit}`);
        return data?.items || [];
    }

    async getTopArtists(timeRange = 'medium_term', limit = 10) {
        const data = await this.fetchWebApi(`me/top/artists?time_range=${timeRange}&limit=${limit}`);
        return data?.items || [];
    }

    async getRecommendations(seedTracks = [], seedArtists = [], limit = 20) {
        const seeds = [];
        if (seedTracks.length > 0) seeds.push(`seed_tracks=${seedTracks.slice(0, 2).join(',')}`);
        if (seedArtists.length > 0) seeds.push(`seed_artists=${seedArtists.slice(0, 2).join(',')}`);
        
        if (seeds.length === 0) return [];
        
        const query = `recommendations?${seeds.join('&')}&limit=${limit}`;
        const data = await this.fetchWebApi(query);
        return data?.tracks || [];
    }

    async searchTracks(query) {
        const data = await this.fetchWebApi(`search?q=${encodeURIComponent(query)}&type=track&limit=10`);
        return data?.tracks?.items || [];
    }

    async getAudioFeatures(trackId) {
        return await this.fetchWebApi(`audio-features/${trackId}`);
    }

    async getAudioAnalysis(trackId) {
        return await this.fetchWebApi(`audio-analysis/${trackId}`);
    }

    async playTrack(trackUri) {
        if (!this.deviceId || !this.accessToken) return;
        
        await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${this.deviceId}`, {
            method: 'PUT',
            body: JSON.stringify({ uris: [trackUri] }),
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.accessToken}`
            }
        });
    }

    isLoggedIn() {
        return !!this.accessToken || !!localStorage.getItem('spotify_access_token');
    }

    loadSavedToken() {
        const saved = localStorage.getItem('spotify_access_token');
        if (saved) {
            this.accessToken = saved;
            this.initializePlayer();
            return true;
        }
        return false;
    }
}