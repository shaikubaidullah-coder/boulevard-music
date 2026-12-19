import React from 'react';
import { ChevronDown, Play, Pause } from 'lucide-react';
import { Song } from '../types';

interface NavbarProps {
  songs: Song[];
  currentTrackIndex: number;
  isPlaying: boolean;
  activeView: 'records' | 'notes';
  isIndexOpen: boolean;
  onChangeView: (view: 'records' | 'notes') => void;
  onToggleIndex: () => void;
  onSelectTrack: (index: number, autoPlay?: boolean) => void;
  onTogglePlay: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  songs,
  currentTrackIndex,
  isPlaying,
  activeView,
  isIndexOpen,
  onChangeView,
  onToggleIndex,
  onSelectTrack,
  onTogglePlay,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div className="flex justify-center pt-4 sm:pt-5 px-4">
        <nav
          aria-label="Primary Navigation"
          className="pointer-events-auto relative flex items-center gap-5 sm:gap-7 text-[13px] sm:text-sm text-[#141518]"
        >
          <button
            type="button"
            onClick={() => onChangeView('records')}
            className="font-sans font-extrabold tracking-[-0.06em] text-base sm:text-lg text-[#141518] cursor-pointer"
          >
            BOULEVARD
          </button>

          <button
            type="button"
            onClick={() => onChangeView('records')}
            className={`relative py-1 transition-colors cursor-pointer ${
              activeView === 'records'
                ? 'font-medium text-[#141518]'
                : 'text-[#5a5d66] hover:text-[#141518]'
            }`}
          >
            Records
            {activeView === 'records' && (
              <span
                aria-hidden="true"
                className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-1 h-1 rounded-full bg-[#141518]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeView('notes')}
            className={`relative py-1 transition-colors cursor-pointer ${
              activeView === 'notes'
                ? 'font-medium text-[#141518]'
                : 'text-[#5a5d66] hover:text-[#141518]'
            }`}
          >
            Liner Notes
            {activeView === 'notes' && (
              <span
                aria-hidden="true"
                className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-1 h-1 rounded-full bg-[#141518]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleIndex}
            aria-expanded={isIndexOpen}
            className="flex items-center gap-1 py-1 text-[#141518] hover:opacity-70 transition-opacity cursor-pointer"
          >
            <span>Index</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isIndexOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isIndexOpen && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[310px] sm:w-[360px] bg-[#f5f4ef]/95 backdrop-blur-md border border-black/15 shadow-xl p-2 z-50">
              <div className="px-2.5 py-1.5 border-b border-black/10 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] text-[#5a5d66]">
                <span>Archive Index</span>
                <span>0{songs.length} Records</span>
              </div>
              <ul className="divide-y divide-black/10">
                {songs.map((song, idx) => {
                  const isActive = idx === currentTrackIndex;
                  return (
                    <li key={song.id}>
                      <button
                        type="button"
                        onClick={() => {
                          if (isActive) {
                            onTogglePlay();
                          } else {
                            onSelectTrack(idx, true);
                          }
                          onToggleIndex();
                        }}
                        className={`w-full flex items-center gap-3 px-2.5 py-2.5 text-left transition-colors cursor-pointer ${
                          isActive ? 'bg-black/[0.05]' : 'hover:bg-black/[0.03]'
                        }`}
                      >
                        <span className="font-mono text-[11px] text-[#8b8f99] w-5">
                          {song.index}
                        </span>
                        <img
                          src={song.artworkSrc}
                          alt={song.title}
                          className="w-9 h-9 rounded-full object-cover border border-black/10 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-base leading-tight text-[#141518] truncate">
                            {song.title}
                          </p>
                          <p className="font-sans text-[11px] text-[#5a5d66] truncate">
                            {song.artist}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-[#5a5d66] tabular-nums">
                          {song.formattedDuration}
                        </span>
                        <span className="w-6 h-6 flex items-center justify-center rounded-full border border-black/15 text-[#141518]">
                          {isActive && isPlaying ? (
                            <Pause className="w-3 h-3 fill-current" />
                          ) : (
                            <Play className="w-3 h-3 fill-current translate-x-[0.5px]" />
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
