import { Armchair, Droplet, Flower2, Laptop, MoonStar, Salad, UsersRound, Video } from 'lucide-react';
import type { Resource } from './catalog';
import styles from './library.module.css';

const illustrations = {
  desk: Laptop,
  move: Armchair,
  water: Droplet,
  sleep: MoonStar,
  mind: Flower2,
  people: UsersRound,
  food: Salad,
};

export function ResourceCover({ resource, featured = false }: { resource: Resource; featured?: boolean }) {
  const Icon = illustrations[resource.illustration];

  return (
    <div
      aria-hidden="true"
      className={`${styles.cover} ${styles[resource.accent]} ${featured ? styles.featureCover : ''}`}
    >
      <span className={styles.coverGrid} />
      <span className={styles.orbit} />
      <span className={styles.iconWell}><Icon strokeWidth={1.35} /></span>
      <span className={styles.coverSpark} />
      {resource.format === 'Videos' && <span className={styles.videoMarker}><Video size={15} /></span>}
    </div>
  );
}
