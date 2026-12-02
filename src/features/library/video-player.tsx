'use client';

import { Play } from 'lucide-react';
import { useState } from 'react';
import { tr, type Locale } from '@/lib/locale';
import { useLocale } from '@/lib/locale/context';
import styles from './library.module.css';

type VideoPlayerProps = {
  provider: string;
  title: string;
  youtubeId: string;
};

export function VideoPlayer({ provider, title, youtubeId }: VideoPlayerProps) {
  const locale = useLocale();
  const [playing, setPlaying] = useState<Locale | null>(null);

  if (playing) {
    return (
      <iframe
        className={styles.video}
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&cc_load_policy=1&rel=0&hl=${playing}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }

  return (
    <button className={styles.videoStart} type="button" onClick={() => setPlaying(locale)}>
      <span className={styles.playCircle}><Play size={25} fill="currentColor" aria-hidden="true" /></span>
      <span>{tr(locale, `Play ${title}`, `شغّل «${title}»`)}</span>
      <small>{provider} · {tr(locale, 'YouTube', 'يوتيوب')}</small>
    </button>
  );
}
