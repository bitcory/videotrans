import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function ConvertProgress({ progress, status, error }) {
  const isConverting = status === 'converting';
  const isDone = status === 'done';
  const isFailed = status === 'error';

  return (
    <div className="neo-card-static p-4 animate-scale-in">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
          {isConverting && (
            <Loader2 className="w-5 h-5 text-primary animate-spin-slow" strokeWidth={3} />
          )}
          {isDone && (
            <CheckCircle className="w-5 h-5 text-success" strokeWidth={3} />
          )}
          {isFailed && (
            <XCircle className="w-5 h-5 text-danger" strokeWidth={3} />
          )}
          {isConverting && '변환 중...'}
          {isDone && '변환 완료!'}
          {isFailed && '변환 실패'}
        </h3>
        <span className="text-xl font-black text-primary tabular-nums">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="progress-bar-container">
        <div
          className="progress-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      {isFailed && error && (
        <p className="mt-3 text-sm font-bold text-danger">{error}</p>
      )}
    </div>
  );
}
