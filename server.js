import express from 'express';
import fetch from 'node-fetch';
import { spawn } from 'child_process';

const app = express();

app.get('/stream', async (req, res) => {
  const mkvUrl = req.query.url;
  if (!mkvUrl) return res.status(400).send('Missing ?url=');

  const response = await fetch(mkvUrl);
  if (!response.ok) return res.status(500).send('Failed to fetch MKV');

  const ffmpeg = spawn('ffmpeg', [
    '-i', 'pipe:0',
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-f', 'mp4',
    'pipe:1'
  ]);

  response.body.pipe(ffmpeg.stdin);
  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Accept-Ranges', 'bytes');
  ffmpeg.stdout.pipe(res);

  ffmpeg.stderr.on('data', data => console.log('ffmpeg:', data.toString()));
  ffmpeg.on('close', code => console.log('ffmpeg exited with', code));
});

app.listen(process.env.PORT || 3000, () => console.log('Server running...'));
