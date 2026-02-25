import { useState, useRef } from 'react';
import { Upload, FileVideo, AlertCircle } from 'lucide-react';
import { cn } from '../utils/cn';

export default function UploadZone({ onFileSelect, disabled }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const MAX_SIZE = 500 * 1024 * 1024; // 500MB

  const validateFile = (file) => {
    if (!file) return false;
    if (!file.type.startsWith('video/')) {
      setError('비디오 파일만 업로드할 수 있습니다.');
      return false;
    }
    if (file.size > MAX_SIZE) {
      setError('파일 크기는 500MB 이하만 가능합니다.');
      return false;
    }
    setError('');
    return true;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (validateFile(file)) onFileSelect(file);
  };

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (validateFile(file)) onFileSelect(file);
    e.target.value = '';
  };

  return (
    <div className="animate-slide-up">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'upload-zone py-12 px-6 flex flex-col items-center justify-center gap-5 cursor-pointer',
          'bg-content1 min-h-[280px]',
          'active:scale-[0.98] active:bg-content2',
          dragging && 'dragging',
          disabled && 'opacity-50 pointer-events-none'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          onChange={handleChange}
          className="hidden"
        />

        <div className="w-20 h-20 rounded-2xl border-3 border-foreground bg-content3 flex items-center justify-center shadow-neo-sm">
          {dragging ? (
            <FileVideo className="w-10 h-10 text-primary" strokeWidth={2.5} />
          ) : (
            <Upload className="w-10 h-10 text-foreground/60" strokeWidth={2.5} />
          )}
        </div>

        <div className="text-center">
          <p className="text-base font-black uppercase tracking-wider">
            {dragging ? '여기에 놓으세요!' : '탭하여 비디오 선택'}
          </p>
          <p className="text-sm font-medium text-foreground/50 mt-1.5">
            최대 500MB
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 justify-center">
          {['VP9', 'AV1', 'HEVC', 'MKV', 'WEBM', 'AVI'].map((fmt) => (
            <span
              key={fmt}
              className="memphis-badge text-[10px] py-0.5 px-2"
            >
              {fmt}
            </span>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 p-3 rounded-lg border-3 border-danger bg-danger/10">
          <AlertCircle className="w-4 h-4 text-danger shrink-0" />
          <span className="text-sm font-bold text-danger">{error}</span>
        </div>
      )}
    </div>
  );
}
