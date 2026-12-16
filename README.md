# WatchParty P2P Stream

A lightweight, real-time Watch Party web application that lets you stream local video files directly from your browser to friends using WebRTC (Peer-to-Peer) with synchronized playback and live chat powered by Socket.io.

## Features
- **Zero Cloud Storage Cost:** Stream local video files directly from your Mac/PC browser to friends via WebRTC.
- **Instant Room Link:** Create a room automatically and copy the invite link in one click.
- **Synced Playback:** Host Play/Pause actions automatically sync across connected viewers.
- **Live Chat:** Built-in real-time room chat.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Open `http://localhost:3000` in your browser.

## Deployment (Render / Railway)
1. Push this repository to GitHub.
2. Create a new Web Service on Render or Railway connected to your GitHub repo.
3. Set Build Command: `npm install`
4. Set Start Command: `npm start`
