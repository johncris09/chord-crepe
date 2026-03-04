import { useState, useRef, useEffect } from 'react';
import './App.css';

interface PitchData {
  time: number;
  note: string;
  frequency: number;
  confidence: number;
}

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pitchData, setPitchData] = useState<PitchData[]>([]);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [currentNote, setCurrentNote] = useState<string>('');
  const [prevNotes, setPrevNotes] = useState<string[]>([]);
  const [nextNotes, setNextNotes] = useState<string[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const analyzeAudio = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);
    const formData = new FormData();
    formData.append('audio', file);

    try {
      const response = await fetch('http://localhost:3001/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'Analysis failed');
      }

      const data = await response.json();
      setPitchData(data.pitchData);
      setAudioUrl(data.fileUrl);
    } catch (err: any) {
      console.error('Error:', err);
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current || pitchData.length === 0) return;

    const currentTime = audioRef.current.currentTime;
    
    // Find current index
    const currentIndex = pitchData.findIndex((entry, i) => {
      const nextEntry = pitchData[i + 1];
      return entry.time <= currentTime && (!nextEntry || nextEntry.time > currentTime);
    });

    if (currentIndex !== -1) {
      setCurrentNote(pitchData[currentIndex].note);
      
      // Get previous 2 unique notes
      const prevUnique: string[] = [];
      for (let i = currentIndex - 1; i >= 0 && prevUnique.length < 2; i--) {
        const note = pitchData[i].note;
        if (note !== pitchData[currentIndex].note && !prevUnique.includes(note)) {
          prevUnique.push(note);
        }
      }
      setPrevNotes(prevUnique);

      // Get next 2 unique notes
      const nextUnique: string[] = [];
      for (let i = currentIndex + 1; i < pitchData.length && nextUnique.length < 2; i++) {
        const note = pitchData[i].note;
        if (note !== pitchData[currentIndex].note && !nextUnique.includes(note)) {
          nextUnique.push(note);
        }
      }
      setNextNotes(nextUnique);
    } else {
      setCurrentNote('');
      setPrevNotes([]);
      setNextNotes([]);
    }
  };

  return (
    <div className="container">
      <div className="hero fade-in">
        <h1>PitchSync</h1>
        <p className="text-secondary text-lg">Real-time pitch extraction from your favorite songs</p>
      </div>

      {!audioUrl ? (
        <div className="upload-card fade-in">
          <div className="file-input-wrapper">
            <input type="file" accept=".wav" onChange={handleFileChange} />
            <div className="custom-file-button">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
              </svg>
              <span>{file ? file.name : 'Drop your .wav file here'}</span>
            </div>
          </div>
          
          <button 
            className="analyze-button" 
            onClick={analyzeAudio}
            disabled={!file || isAnalyzing}
          >
            {isAnalyzing ? 'Analyzing Pitch...' : 'Upload & Analyze'}
          </button>
          
          {isAnalyzing && <div className="loading-spinner"></div>}

          {error && (
            <div style={{ 
              marginTop: '1.5rem', 
              padding: '1rem', 
              background: 'rgba(255, 69, 58, 0.1)', 
              border: '1px solid rgba(255, 69, 58, 0.3)', 
              borderRadius: '8px',
              color: '#ff453a',
              textAlign: 'left',
              fontSize: '0.9rem',
              overflowX: 'auto'
            }}>
              <strong>Error Trace:</strong>
              <pre style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                {error}
              </pre>
              <button 
                onClick={() => setError(null)}
                style={{ background: 'none', border: 'none', color: '#ff453a', cursor: 'pointer', textDecoration: 'underline', padding: 0, marginTop: '0.5rem' }}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="main-display fade-in">
          <div className="chord-sequence">
            {/* Future chords (coming from left) */}
            <div className="side-chords next-chords">
              {nextNotes.slice().reverse().map((note, i) => (
                <div key={`next-${i}-${note}`} className="note-card-side next">
                  {note}
                </div>
              ))}
              {nextNotes.length === 0 && <div className="note-card-side empty">--</div>}
            </div>

            {/* Current chord (center) */}
            <div className="note-card-center">
              <div key={currentNote} className="note-text-main fade-in">
                {currentNote || '--'}
              </div>
            </div>

            {/* Past chords (moving to right) */}
            <div className="side-chords prev-chords">
              {prevNotes.map((note, i) => (
                <div key={`prev-${i}-${note}`} className="note-card-side prev">
                  {note}
                </div>
              ))}
              {prevNotes.length === 0 && <div className="note-card-side empty">--</div>}
            </div>
          </div>

          <div className="player-wrapper">
            <audio 
              ref={audioRef} 
              src={audioUrl} 
              controls 
              onTimeUpdate={handleTimeUpdate}
            />
            <button 
              className="analyze-button" 
              style={{ marginTop: '1rem', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)' }}
              onClick={() => {
                setAudioUrl('');
                setPitchData([]);
                setFile(null);
                setCurrentNote('');
                setPrevNotes([]);
                setNextNotes([]);
              }}
            >
              Analyze Another File
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
