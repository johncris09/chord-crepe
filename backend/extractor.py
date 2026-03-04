import sys
import os

# Suppress TensorFlow logging
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3' 

import json
import crepe
import numpy as np
from scipy.io import wavfile
import librosa
from scipy.signal import medfilt, butter, lfilter

def frequency_to_note(freq):
    if freq < 20:  # Below human hearing/bass range
        return ""
    # MIDI note number
    note_number = 12 * np.log2(freq / 440.0) + 69
    note_number = int(round(note_number))
    
    notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    
    note = notes[note_number % 12]
    octave = (note_number // 12) - 1
    return f"{note}{octave}"

def low_pass_filter(data, cutoff, fs, order=5):
    nyq = 0.5 * fs
    normal_cutoff = cutoff / nyq
    b, a = butter(order, normal_cutoff, btype='low', analog=False)
    y = lfilter(b, a, data)
    return y

def analyze_audio(file_path):
    try:
        # Load audio file (Resample to 16kHz for CREPE)
        audio, sr = librosa.load(file_path, sr=16000, mono=True)
        
        # Apply Low-Pass Filter to isolate bass (Cutoff at 200Hz)
        audio_filtered = low_pass_filter(audio, cutoff=200, fs=sr)
        
        # Run CREPE on filtered audio
        time, frequency, confidence, activation = crepe.predict(
            audio_filtered, sr, viterbi=True, step_size=50, 
            model_capacity='small', verbose=0
        )
        
        # Smoothing frequencies with a median filter to avoid jitter
        # Using a window size of 5 (adjust as needed)
        frequency_smoothed = medfilt(frequency, kernel_size=5)
        
        results = []
        for t, f, c in zip(time, frequency_smoothed, confidence):
            # Focus on frequencies typically in the bass range (20Hz - 300Hz)
            # but allow some overlap. Confidence threshold remains important.
            if c > 0.6 and f < 400: 
                note = frequency_to_note(f)
                if note:
                    results.append({
                        "time": float(t),
                        "note": note,
                        "frequency": float(f),
                        "confidence": float(c)
                    })
        
        print(json.dumps(results))
        
    except Exception as e:
        sys.stderr.write(str(e))
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.stderr.write("Usage: python extractor.py <file_path>")
        sys.exit(1)
    
    analyze_audio(sys.argv[1])
