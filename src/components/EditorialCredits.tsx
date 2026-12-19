import React from 'react';
import { Song } from '../types';

interface EditorialCreditsProps {
  song: Song;
  totalCount: number;
}

export const EditorialCredits: React.FC<EditorialCreditsProps> = ({ song, totalCount }) => {
  return (
    <section
      aria-label="Active record metadata"
      className="pointer-events-none fixed top-14 lg:top-5 left-4 sm:left-8 z-20 w-[230px] sm:w-[270px] xl:w-[290px]"
    >
      <h1 className="font-display text-2xl sm:text-[38px] uppercase leading-[0.95] tracking-tight text-[#141518] mb-2.5 sm:mb-3.5">
        {song.title}
      </h1>

      <dl className="text-[12px] sm:text-[13px] leading-snug">
        <div className="border-t border-black/15 py-1.5 flex items-baseline justify-between gap-4">
          <dt className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-[#5a5d66] shrink-0">
            Artist
          </dt>
          <dd className="font-sans text-[#141518] text-right font-medium">
            {song.artist}
          </dd>
        </div>

        <div className="border-t border-black/15 py-1.5 flex items-baseline justify-between gap-4">
          <dt className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-[#5a5d66] shrink-0">
            Duration
          </dt>
          <dd className="font-sans text-[#141518] text-right tabular-nums">
            {song.formattedDuration}
          </dd>
        </div>

        <div className="border-t border-black/15 py-1.5 flex items-baseline justify-between gap-4">
          <dt className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-[#5a5d66] shrink-0">
            Catalog
          </dt>
          <dd className="font-sans text-[#141518] text-right tabular-nums">
            {song.index} / 0{totalCount}
          </dd>
        </div>

        <div className="border-t border-black/15 py-1.5 flex items-baseline justify-between gap-4">
          <dt className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-[#5a5d66] shrink-0">
            Edition
          </dt>
          <dd className="font-sans text-[#141518] text-right">
            {song.subtitle || 'Boulevard Archive'}
          </dd>
        </div>
      </dl>
    </section>
  );
};

export default EditorialCredits;
