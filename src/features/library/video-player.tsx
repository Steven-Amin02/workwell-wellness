'use client';

import { Play } from 'lucide-react';
import { useState } from 'react';
import styles from './library.module.css';

type VideoPlayerProps = {
  provider: string;
  title: string;
  youtubeId: string;
};

export function VideoPlayer({ provider, title, youtubeId }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        className={styles.video}
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&cc_load_policy=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }

  return (
    <button className={styles.videoStart} type="button" onClick={() => setPlaying(true)}>
      <span className={styles.playCircle}><Play size={25} fill="currentColor" aria-hidden="true" /></span>
      <span>Play {title}</span>
      <small>{provider} · YouTube</small>
    </button>
  );
}
