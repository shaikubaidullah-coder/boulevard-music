import React from 'react';
import { Song } from '../types';
import { Play, Pause, ArrowLeft } from 'lucide-react';

interface LinerNotesViewProps {
  songs: Song[];
  currentTrackIndex: number;
  isPlaying: boolean;
  onSelectTrack: (index: number, autoPlay?: boolean) => void;
  onTogglePlay: () => void;
  onBackToRecords: () => void;
}

export const LinerNotesView: React.FC<LinerNotesViewProps> = ({
  songs,
  currentTrackIndex,
  isPlaying,
  onSelectTrack,
  onTogglePlay,
  onBackToRecords,
}) => {
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-[#f2f1ed]/96 backdrop-blur-sm pt-20 pb-28 px-5 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between border-b border-black/15 pb-4 mb-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5a5d66]">
              Personal Archive · 03 Records
            </p>
            <h2 className="font-display text-3xl sm:text-5xl text-[#141518] tracking-tight mt-1">
              Liner Notes &amp; Credits
            </h2>
          </div>

          <button
            type="button"
            onClick={onBackToRecords}
            className="flex items-center gap-2 px-3.5 py-2 border border-black/20 text-xs font-mono uppercase tracking-[0.12em] text-[#141518] hover:bg-black hover:text-[#f2f1ed] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>3D Stage</span>
          </button>
        </div>

        <div className="divide-y divide-black/15">
          {songs.map((song, idx) => {
            const isActive = idx === currentTrackIndex;
            return (
              <article
                key={song.id}
                className="py-7 grid grid-cols-1 sm:grid-cols-[120px_1fr_auto] gap-5 sm:gap-8 items-start"
              >
                <div className="flex items-center gap-4 sm:block">
                  <span className="font-mono text-xs text-[#8b8f99] block mb-2">
                    {song.index} / {song.formattedDuration}
                  </span>
                  <img
                    src={song.artworkSrc}
                    alt={song.title}
                    className="w-20 h-20 sm:w-28 sm:h-28 rounded-full object-cover border border-black/15 shadow-sm"
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-2xl sm:text-3xl uppercase text-[#141518] leading-none">
                    {song.title}
                  </h3>
                  <p className="font-sans text-xs font-medium uppercase tracking-[0.12em] text-[#5a5d66]">
                    {song.artist}
                    {song.subtitle ? ` — ${song.subtitle}` : ''}
                  </p>
                  <p className="font-display italic text-lg text-[#141518] pt-1">
                    {song.quote}
                  </p>
                  <p className="font-sans text-sm text-[#5a5d66] leading-relaxed max-w-xl">
                    {song.note}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (isActive) {
                        onTogglePlay();
                      } else {
                        onSelectTrack(idx, true);
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#141518] text-[#f2f1ed] text-xs font-mono uppercase tracking-[0.12em] hover:bg-black transition-colors cursor-pointer"
                  >
                    {isActive && isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LinerNotesView;
