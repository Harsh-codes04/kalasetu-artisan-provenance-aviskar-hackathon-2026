import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, Mic, Clock } from 'lucide-react';
import type { ArtisanProduct } from '../types';

interface AudioWaveformStoryProps {
  product: ArtisanProduct;
  language: 'en' | 'hi';
}

export const AudioWaveformStory: React.FC<AudioWaveformStoryProps> = ({
  product,
  language,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const totalDuration = product.audioStory.durationSeconds || 48;

  // Waveform bars count
  const barCount = 28;

  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, totalDuration]);

  // Reset playback if product changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
  }, [product.id]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-[#10141D] rounded-xl border border-[#2A2F3D] p-4 sm:p-5 relative overflow-hidden shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100 font-heritage flex items-center gap-2">
              <span>{product.audioStory.title}</span>
            </h4>
            <p className="text-xs text-amber-400/90 font-medium">
              {language === 'en'
                ? `Voice of ${product.artisanName} • ${product.village}, ${product.state}`
                : `${product.artisanNameHi} की मूल आवाज़ • ${product.village}, ${product.state}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-[#0B0D12] px-3 py-1.5 rounded-lg border border-[#2A2F3D] self-start sm:self-auto">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {formatTime(currentTime)} / {formatTime(totalDuration)}
          </span>
        </div>
      </div>

      {/* Audio Waveform Visualization & Player Control */}
      <div className="flex items-center gap-3 bg-[#0B0D12] p-3 rounded-lg border border-[#2A2F3D]/80">
        <button
          onClick={togglePlay}
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all shadow-md shrink-0 active:scale-95 ${
            isPlaying
              ? 'bg-amber-500 text-black shadow-amber-500/30'
              : 'bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500 hover:text-black'
          }`}
          title={isPlaying ? 'Pause' : 'Play audio story'}
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>

        {/* Dynamic Simulated Audio Waveform */}
        <div className="flex-1 flex items-center justify-between gap-1 h-10 px-2 overflow-hidden">
          {Array.from({ length: barCount }).map((_, idx) => {
            const playedRatio = currentTime / totalDuration;
            const barProgress = idx / barCount;
            const isBarActive = barProgress <= playedRatio;
            
            // Random-looking but deterministic height pattern
            const baseHeights = [30, 45, 75, 90, 60, 40, 85, 100, 70, 50, 90, 65, 40, 80, 95, 60, 35, 75, 85, 50, 65, 90, 45, 80, 60, 40, 70, 50];
            const baseH = baseHeights[idx % baseHeights.length];
            const liveHeight = isPlaying
              ? Math.max(20, Math.min(100, baseH + (Math.sin(Date.now() / 200 + idx) * 35)))
              : baseH;

            return (
              <div
                key={idx}
                className="w-1.5 rounded-full transition-all duration-150"
                style={{
                  height: `${liveHeight}%`,
                  backgroundColor: isBarActive
                    ? '#F59E0B'
                    : isPlaying
                    ? 'rgba(245, 158, 11, 0.35)'
                    : 'rgba(75, 85, 99, 0.4)',
                }}
              />
            );
          })}
        </div>

        <div className="hidden md:flex items-center text-slate-400">
          <Volume2 className="w-4 h-4 text-amber-400/80 mr-1" />
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
            {isPlaying ? 'Streaming Audio' : 'Ready'}
          </span>
        </div>
      </div>

      {/* Transcript Box */}
      <div className="mt-3 bg-[#0B0D12]/70 rounded-lg p-3 border border-[#2A2F3D]/60 text-xs text-slate-300 italic leading-relaxed">
        <p className="text-amber-200/90 not-italic font-mono text-[10px] uppercase tracking-wider mb-1">
          {language === 'en' ? 'Oral Heritage Testimony Transcript:' : 'मौखिक धरोहर गवाही (प्रतिलेख):'}
        </p>
        <p>
          {language === 'en' ? product.audioStory.transcriptEn : product.audioStory.transcriptHi}
        </p>
      </div>
    </div>
  );
};
