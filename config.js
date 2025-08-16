const CONFIG = {
    SPOTIFY_CLIENT_ID: 'ccfe04e1660646d0a0cc6a4a8449da94',
    
    REDIRECT_URI: 'http://localhost:3000',
    
    SPOTIFY_SCOPES: [
        'streaming',
        'user-read-playback-state',
        'user-modify-playback-state'
    ],
    
    AUDIO_SETTINGS: {
        FFT_SIZE: 2048,
        SMOOTHING_TIME_CONSTANT: 0.8,
        MIN_DECIBELS: -90,
        MAX_DECIBELS: -10
    },
    
    VISUALIZATION_SETTINGS: {
        DEFAULT_STYLE: 'frequency-bars',
        DEFAULT_COLOR_SCHEME: 'rainbow',
        DEFAULT_SENSITIVITY: 5,
        CANVAS_WIDTH: 1200,
        CANVAS_HEIGHT: 600,
        FPS_TARGET: 60
    },
    
    BEAT_DETECTION: {
        ENERGY_HISTORY_LENGTH: 43,
        BEAT_THRESHOLD: 1.3,
        MIN_BEAT_INTERVAL: 200
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}