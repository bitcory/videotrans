import { useState, useRef, useCallback } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL, fetchFile } from '@ffmpeg/util';

const CORE_VERSION = '0.12.6';
const BASE_URL = `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/esm`;

export default function useFFmpeg() {
  const ffmpegRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | loading | probing | converting | done | error
  const [error, setError] = useState('');
  const [outputUrl, setOutputUrl] = useState(null);
  const [outputFileName, setOutputFileName] = useState('');
  const [probeData, setProbeData] = useState(null);

  const load = useCallback(async () => {
    if (loaded) return true;
    setLoading(true);
    setStatus('loading');
    try {
      const ffmpeg = new FFmpeg();
      ffmpegRef.current = ffmpeg;

      ffmpeg.on('progress', ({ progress: p }) => {
        setProgress(Math.min(99, Math.round(p * 100)));
      });

      const coreURL = await toBlobURL(`${BASE_URL}/ffmpeg-core.js`, 'text/javascript');
      const wasmURL = await toBlobURL(`${BASE_URL}/ffmpeg-core.wasm`, 'application/wasm');

      await ffmpeg.load({ coreURL, wasmURL });
      setLoaded(true);
      setLoading(false);
      setStatus('idle');
      return true;
    } catch (err) {
      setError('FFmpeg 로드 실패: ' + err.message);
      setStatus('error');
      setLoading(false);
      return false;
    }
  }, [loaded]);

  const probe = useCallback(async (file) => {
    const ffmpeg = ffmpegRef.current;
    if (!ffmpeg) return null;

    setStatus('probing');
    try {
      const data = await fetchFile(file);
      await ffmpeg.writeFile('input', new Uint8Array(data));

      // Run ffprobe-like analysis using ffmpeg
      // We extract info by attempting a short conversion and parsing logs
      let logOutput = '';
      const onLog = ({ message }) => { logOutput += message + '\n'; };
      ffmpeg.on('log', onLog);

      // Just read file info (will fail fast but gives us stream info)
      try {
        await ffmpeg.exec(['-i', 'input', '-f', 'null', '-t', '0.001', '-']);
      } catch {
        // Expected to get stream info from logs even on "error"
      }

      ffmpeg.off('log', onLog);

      // Parse codec info from ffmpeg logs
      const videoMatch = logOutput.match(/Stream.*Video:\s*(\w+).*?,\s*(\d+)x(\d+)/);
      const audioMatch = logOutput.match(/Stream.*Audio:\s*(\w+).*?,\s*(\d+)\s*Hz.*?,\s*(mono|stereo|\S+)/);
      const durationMatch = logOutput.match(/Duration:\s*([\d:.]+)/);

      let duration = 0;
      if (durationMatch) {
        const parts = durationMatch[1].split(':');
        duration = (+parts[0]) * 3600 + (+parts[1]) * 60 + parseFloat(parts[2]);
      }

      const info = {
        video: videoMatch ? {
          codec: videoMatch[1],
          width: parseInt(videoMatch[2]),
          height: parseInt(videoMatch[3]),
        } : null,
        audio: audioMatch ? {
          codec: audioMatch[1],
          channels: audioMatch[3] === 'stereo' ? 2 : audioMatch[3] === 'mono' ? 1 : 2,
        } : null,
        duration,
      };

      setProbeData(info);
      setStatus('idle');
      return info;
    } catch (err) {
      setError('파일 분석 실패: ' + err.message);
      setStatus('error');
      return null;
    }
  }, []);

  const convert = useCallback(async () => {
    const ffmpeg = ffmpegRef.current;
    if (!ffmpeg) return;

    setStatus('converting');
    setProgress(0);
    setError('');

    try {
      await ffmpeg.exec([
        '-i', 'input',
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-crf', '23',
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-ac', '2',
        'output.mp4',
      ]);

      const outputData = await ffmpeg.readFile('output.mp4');
      const blob = new Blob([outputData.buffer], { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);

      setOutputUrl(url);
      setProgress(100);
      setStatus('done');

      // Cleanup ffmpeg filesystem
      try { await ffmpeg.deleteFile('input'); } catch {}
      try { await ffmpeg.deleteFile('output.mp4'); } catch {}
    } catch (err) {
      setError('변환 실패: ' + err.message);
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setProgress(0);
    setStatus('idle');
    setError('');
    setOutputUrl(null);
    setOutputFileName('');
    setProbeData(null);
  }, [outputUrl]);

  return {
    loaded,
    loading,
    progress,
    status,
    error,
    outputUrl,
    outputFileName,
    setOutputFileName,
    probeData,
    load,
    probe,
    convert,
    reset,
  };
}
