import React, { useEffect, useState } from 'react';
import { SONGS_ARCHIVE } from './data/songs';
import { useAudioEngine } from './hooks/useAudioEngine';
import { Navbar } from './components/Navbar';
import { DiscStage3D } from './components/DiscStage3D';
import { EditorialCredits } from './components/EditorialCredits';
import { EditorialQuotes } from './components/EditorialQuotes';
import { LinerNotesView } from './components/LinerNotesView';
import { PlayerBar } from './components/PlayerBar';

export const App: React.FC = () => {
  const {
    state: engineState,
    togglePlay,
    seek,
    nextTrack,
    prevTrack,
    selectTrack,
    setVolume,
    toggleMute,
  } = useAudioEngine({
    songs: SONGS_ARCHIVE,
    initialIndex: 0,
  });

  const { currentTrack, currentTrackIndex, isPlaying } = engineState;
  const [activeView, setActiveView] = useState<'records' | 'notes'>('records');
  const [isIndexOpen, setIsIndexOpen] = useState(false);

  useEffect(() => {
    if (isPlaying) {
      document.title = `▶ ${currentTrack.title} — ${currentTrack.artist}`;
    } else {
      document.title = 'Boulevard — Personal Record Collection';
    }
  }, [isPlaying, currentTrack]);

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#f2f1ed] text-[#141518] antialiased selection:bg-black/10 selection:text-black paper-grain">
      <Navbar
        songs={SONGS_ARCHIVE}
        currentTrackIndex={currentTrackIndex}
        isPlaying={isPlaying}
        activeView={activeView}
        isIndexOpen={isIndexOpen}
        onChangeView={(view) => {
          setActiveView(view);
          setIsIndexOpen(false);
        }}
        onToggleIndex={() => setIsIndexOpen((prev) => !prev)}
        onSelectTrack={selectTrack}
        onTogglePlay={togglePlay}
      />

      <main className="relative w-full h-full">
        <EditorialCredits
          song={currentTrack}
          totalCount={SONGS_ARCHIVE.length}
        />

        <div className="relative w-full h-full">
          <DiscStage3D
            songs={SONGS_ARCHIVE}
            currentTrackIndex={currentTrackIndex}
            isPlaying={isPlaying}
            onSelectTrack={selectTrack}
            onTogglePlay={togglePlay}
            onNext={nextTrack}
            onPrev={prevTrack}
          />
        </div>

        <EditorialQuotes song={currentTrack} />
      </main>

      {activeView === 'notes' && (
        <LinerNotesView
          songs={SONGS_ARCHIVE}
          currentTrackIndex={currentTrackIndex}
          isPlaying={isPlaying}
          onSelectTrack={selectTrack}
          onTogglePlay={togglePlay}
          onBackToRecords={() => setActiveView('records')}
        />
      )}

      <PlayerBar
        engineState={engineState}
        onTogglePlay={togglePlay}
        onNext={nextTrack}
        onPrev={prevTrack}
        onSeek={seek}
        onVolumeChange={setVolume}
        onToggleMute={toggleMute}
      />
    </div>
  );
};

export default App;
