import React from 'react';
import { Song } from '../types';

interface EditorialQuotesProps {
  song: Song;
}

export const EditorialQuotes: React.FC<EditorialQuotesProps> = ({ song }) => {
  return (
    <section
      aria-label="Editorial quotes"
      className="pointer-events-none fixed bottom-[76px] sm:bottom-[86px] inset-x-0 z-20 px-5"
    >
      <div className="mx-auto max-w-3xl grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-12 text-center">
        <div className="space-y-0.5">
          <p
            aria-hidden="true"
            className="text-[10px] tracking-[0.22em] text-[#141518]"
          >
            ★★★★★
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#5a5d66]">
            Selected Lyric
          </p>
          <blockquote className="font-display text-base sm:text-[19px] uppercase leading-[1.06] tracking-tight text-[#141518]">
            {song.quote}
          </blockquote>
        </div>

        <div className="hidden sm:block space-y-0.5">
          <p
            aria-hidden="true"
            className="text-[10px] tracking-[0.22em] text-[#141518]"
          >
            ★★★★★
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#5a5d66]">
            Archive Note
          </p>
          <blockquote className="font-display text-base sm:text-[19px] uppercase leading-[1.06] tracking-tight text-[#141518]">
            “{song.note}”
          </blockquote>
        </div>
      </div>
    </section>
  );
};

export default EditorialQuotes;
