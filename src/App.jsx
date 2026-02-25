import { useState, useCallback } from 'react';
import { Download, RotateCcw, Smartphone, Zap, Shield, Loader2 } from 'lucide-react';
import Navbar from './components/Navbar';
import UploadZone from './components/UploadZone';
import FileInfo from './components/FileInfo';
import ConvertProgress from './components/ConvertProgress';
import Button from './components/Button';
import useFFmpeg from './hooks/useFFmpeg';

export default function App() {
  const [file, setFile] = useState(null);
  const ffmpeg = useFFmpeg();

  const handleFileSelect = useCallback(async (selectedFile) => {
    setFile(selectedFile);

    const ok = await ffmpeg.load();
    if (!ok) return;

    const baseName = selectedFile.name.replace(/\.[^.]+$/, '');
    ffmpeg.setOutputFileName(`${baseName}_iphone.mp4`);

    await ffmpeg.probe(selectedFile);
  }, [ffmpeg]);

  const handleConvert = useCallback(async () => {
    await ffmpeg.convert();
  }, [ffmpeg]);

  const handleDownload = () => {
    if (!ffmpeg.outputUrl) return;
    const a = document.createElement('a');
    a.href = ffmpeg.outputUrl;
    a.download = ffmpeg.outputFileName || 'converted_iphone.mp4';
    a.click();
  };

  const handleReset = () => {
    setFile(null);
    ffmpeg.reset();
  };

  const { status, progress, error, probeData } = ffmpeg;
  const isLoading = status === 'loading' || status === 'probing';
  const isConverting = status === 'converting';
  const isDone = status === 'done';
  const isError = status === 'error';
  const hasFile = file && probeData && status === 'idle';

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 px-4 py-5 max-w-lg mx-auto w-full">
        {/* Hero */}
        <div className="text-center mb-5 animate-fade-in">
          <h1 className="text-xl font-black uppercase tracking-tight">
            비디오 변환기
          </h1>
          <p className="text-xs font-medium text-foreground/50 mt-1.5">
            VP9, AV1 등 재생 불가 비디오를 H.264로 변환
          </p>
        </div>

        {/* Feature badges */}
        <div className="flex gap-2 justify-center mb-5 animate-fade-in">
          {[
            { icon: <Smartphone className="w-3 h-3" />, label: 'iPhone' },
            { icon: <Zap className="w-3 h-3" />, label: '브라우저 변환' },
            { icon: <Shield className="w-3 h-3" />, label: '서버 불필요' },
          ].map(({ icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-content2 border-2 border-foreground rounded-lg"
            >
              {icon}
              {label}
            </span>
          ))}
        </div>

        <div className="space-y-3">
          {/* Upload zone */}
          {!hasFile && !isLoading && !isConverting && !isDone && !isError && (
            <UploadZone
              onFileSelect={handleFileSelect}
              disabled={isLoading}
            />
          )}

          {/* Loading ffmpeg / probing */}
          {isLoading && (
            <div className="neo-card-static p-6 text-center animate-scale-in">
              <Loader2 className="w-8 h-8 text-primary animate-spin-slow mx-auto mb-3" strokeWidth={2.5} />
              <p className="text-sm font-black uppercase tracking-wider">
                {status === 'loading' ? '변환 엔진 로딩 중...' : '파일 분석 중...'}
              </p>
              <p className="text-xs text-foreground/50 mt-1">
                {status === 'loading' ? '최초 1회만 다운로드됩니다' : '잠시만 기다려주세요'}
              </p>
            </div>
          )}

          {/* File info */}
          {hasFile && <FileInfo file={file} probeData={probeData} />}

          {/* Convert button */}
          {hasFile && (
            <div className="flex gap-2.5 animate-slide-up">
              <Button
                variant="primary"
                size="lg"
                className="flex-1"
                onClick={handleConvert}
              >
                <Zap className="w-5 h-5" strokeWidth={2.5} />
                H.264 변환 시작
              </Button>
              <Button variant="secondary" size="lg" onClick={handleReset}>
                <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
              </Button>
            </div>
          )}

          {/* Convert progress */}
          {isConverting && (
            <ConvertProgress
              progress={progress}
              status="converting"
              error=""
            />
          )}

          {/* Done */}
          {isDone && (
            <div className="space-y-3 animate-scale-in">
              <ConvertProgress progress={100} status="done" error="" />

              <div className="flex gap-2.5">
                <Button
                  variant="success"
                  size="lg"
                  className="flex-1"
                  onClick={handleDownload}
                >
                  <Download className="w-5 h-5" strokeWidth={2.5} />
                  다운로드
                </Button>
                <Button variant="secondary" size="lg" onClick={handleReset}>
                  <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
                </Button>
              </div>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="space-y-3 animate-scale-in">
              <ConvertProgress
                progress={progress}
                status="error"
                error={error}
              />
              <Button variant="danger" size="lg" className="w-full" onClick={handleReset}>
                <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
                다시 시도
              </Button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="mt-8 p-3 rounded-xl bg-content2 border-3 border-foreground text-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-foreground/50">
            입력: VP9 / AV1 / HEVC / MKV / WEBM / AVI / MOV
          </p>
          <p className="text-[10px] font-medium text-foreground/40 mt-0.5">
            출력: MP4 (H.264 + AAC) - 모든 Apple 기기 호환
          </p>
        </div>
      </main>
    </div>
  );
}
