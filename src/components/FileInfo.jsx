import { FileVideo, Clock, HardDrive, Cpu } from 'lucide-react';

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function formatDuration(seconds) {
  if (!seconds) return '-';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function FileInfo({ file, probeData }) {
  const video = probeData?.video;
  const audio = probeData?.audio;

  const incompatible = video && (
    video.codec === 'vp9' || video.codec === 'vp8' ||
    video.codec === 'av1' || video.codec === 'theora'
  );

  return (
    <div className="neo-card-static p-4 animate-slide-up">
      <h3 className="text-sm font-black uppercase tracking-wider mb-3 flex items-center gap-2">
        <FileVideo className="w-4 h-4 text-primary" strokeWidth={3} />
        파일 정보
      </h3>

      <div className="space-y-2.5">
        <InfoItem
          icon={<FileVideo className="w-3.5 h-3.5" />}
          label="파일명"
          value={file.name}
        />

        <div className="grid grid-cols-3 gap-2">
          <InfoItem
            icon={<HardDrive className="w-3.5 h-3.5" />}
            label="크기"
            value={formatSize(file.size)}
          />
          <InfoItem
            icon={<Clock className="w-3.5 h-3.5" />}
            label="길이"
            value={formatDuration(probeData?.duration)}
          />
          {video && (
            <InfoItem
              label="해상도"
              value={`${video.width}x${video.height}`}
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <InfoItem
            icon={<Cpu className="w-3.5 h-3.5" />}
            label="비디오 코덱"
            value={video?.codec?.toUpperCase() || '-'}
            highlight={incompatible}
          />
          {audio && (
            <InfoItem
              label="오디오"
              value={`${audio.codec?.toUpperCase()} ${audio.channels}ch`}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value, highlight }) {
  return (
    <div className="bg-background/50 rounded-lg p-2">
      <div className="text-[10px] font-bold uppercase tracking-wider text-foreground/50 flex items-center gap-1">
        {icon}
        {label}
      </div>
      <div
        className={`text-sm font-bold mt-0.5 truncate ${
          highlight ? 'text-danger' : ''
        }`}
      >
        {value}
        {highlight && (
          <span className="ml-1 text-[9px] bg-danger text-danger-foreground px-1 py-0.5 rounded border border-foreground font-bold uppercase">
            미지원
          </span>
        )}
      </div>
    </div>
  );
}
