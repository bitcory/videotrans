import { Film } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="w-full sticky top-0 z-50 bg-background border-b-3 border-foreground">
      <div className="px-4">
        <div className="flex h-12 items-center justify-center">
          <div className="flex items-center gap-1.5">
            <Film className="w-5 h-5 text-primary" strokeWidth={3} />
            <span className="text-lg font-black tracking-tight uppercase">
              VideoTrans
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
