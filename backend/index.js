const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

app.post('/api/upload', upload.single('audio'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const pythonPath = 'e:\\laragon\\bin\\python\\python-3.10\\python.exe'; // Use discovered path
    
    const pythonProcess = spawn(pythonPath, ['extractor.py', filePath]);

    let dataString = '';
    let errorString = '';
    pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        errorString += data.toString();
        console.error(`Python Error: ${data}`);
    });

    pythonProcess.on('close', (code) => {
        if (code !== 0) {
            console.error(`Python process exited with code ${code}`);
            console.error(`Error details: ${errorString}`);
            return res.status(500).json({ error: 'Analysis failed', details: errorString });
        }
        try {
            const results = JSON.parse(dataString);
            res.json({
                fileUrl: `http://localhost:${port}/${filePath.replace(/\\/g, '/')}`,
                pitchData: results
            });
        } catch (e) {
            console.error('JSON Parse Error:', e);
            console.error('Raw Python Output:', dataString);
            res.status(500).json({ 
                error: 'Failed to parse analysis results',
                details: `Raw output: ${dataString.substring(0, 500)}...` 
            });
        }
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
