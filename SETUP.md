# Setup Instructions

## Quick Start Guide

### 1. Get Spotify Developer Credentials

1. **Go to Spotify Developer Dashboard**
   - Visit: https://developer.spotify.com/dashboard
   - Log in with your Spotify account

2. **Create a New App**
   - Click "Create App"
   - Fill in the details:
     - App name: "AI Music Visualizer" (or any name you prefer)
     - App description: "Real-time music visualization app"
     - Website: http://localhost:3000 (for development)
     - Redirect URI: http://localhost:3000 (important!)
   - Check the Web API box
   - Agree to terms and create

3. **Get Your Client ID**
   - From your app dashboard, copy the "Client ID"

### 2. Configure the Application

1. **Update Config File**
   - Open `config.js` in your text editor
   - Replace `YOUR_SPOTIFY_CLIENT_ID_HERE` with your actual Client ID:
   ```javascript
   SPOTIFY_CLIENT_ID: 'your_actual_client_id_here',
   ```

### 3. Run the Application

```bash
# Install dependencies
npm install

# Start the development server
npm start
```

The app will automatically open in your browser at http://localhost:3000

### 4. Connect and Use

1. Click "Connect to Spotify"
2. Authorize the application
3. Start playing music on Spotify
4. Enjoy the visualizations!

## Important Notes

- ⚠️ **Spotify Premium Required**: The Web Playbook SDK requires Spotify Premium
- 🎵 **Music Must Be Playing**: Start playing a song in Spotify for visualizations to work
- 🔊 **Audio Permission**: You may be prompted to allow microphone access for better audio analysis
- 🌐 **HTTPS Required for Production**: For deployment, you'll need HTTPS

## Troubleshooting

### "Invalid Client ID" Error
- Double-check your Client ID in `config.js`
- Ensure no extra spaces or quotes

### "Invalid Redirect URI" Error  
- Make sure http://localhost:3000 is added to your Spotify app's redirect URIs
- Check that the port matches (3000)

### No Audio Analysis
- Grant microphone permission when prompted
- Ensure music is playing in Spotify
- Try refreshing the page

### Visualization Not Responding
- Verify Spotify Premium subscription
- Check browser console for errors
- Try different visualization styles (keys 1-4)

## Keyboard Shortcuts

- **Space**: Play/Pause
- **1-4**: Switch visualization styles  
- **R/N/F/O**: Change color schemes
- **↑/↓**: Adjust sensitivity

## Deployment

For production deployment:
1. Update `REDIRECT_URI` in `config.js` to your domain
2. Add your production domain to Spotify app redirect URIs
3. Deploy to any static hosting service (Netlify, Vercel, GitHub Pages, etc.)

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify all setup steps were completed
3. Ensure you have Spotify Premium
4. Try a different browser (Chrome recommended)