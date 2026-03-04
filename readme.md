# PitchSync (Chord-Creep)

PitchSync is a real-time pitch extraction tool designed specifically to isolate and display bass notes from `.wav` files. It features a modern, responsive UI that synchronizes the audio playback with a dynamic pitch display.

## Features

- **Bass Pitch Extraction**: Specifically tuned to isolate lower frequencies (20Hz - 400Hz) using the CREPE pitch estimation model.
- **Real-time Synchronization**: Displays the current note, previous notes, and upcoming notes in sync with the audio.
- **Modern UI**: A responsive, dark-themed interface built with React and CSS Glassmorphism.
- **Automated Workflow**: Simply upload a `.wav` file to analyze and extract pitch data.

## Tech Stack

### Frontend
- **React** (Vite)
- **TypeScript**
- **Vanilla CSS** (with Custom Properties for theming)

### Backend
- **Node.js** (Express)
- **Multer** (File uploads)
- **Python 3.10** (for processing)
- **CREPE** (Pitch estimation model)
- **Librosa** & **SciPy** (Audio processing/filtering)

## Setup and Installation

### Prerequisites
- Node.js (v16 or higher)
- Python 3.10
- Required Python packages: `crepe`, `numpy`, `scipy`, `librosa`, `tensorflow`

### Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure Python dependencies are installed:
   ```bash
   pip install crepe numpy scipy librosa tensorflow
   ```
4. Start the server:
   ```bash
   node index.js
   ```
   *Note: The server runs on `http://localhost:3001`.*

### Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *Note: The frontend will be available at `http://localhost:5173`.*

## License
ISC
