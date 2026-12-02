import { BookOpen, FileText } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { resourceFormatLabel } from '@/features/library/catalog';
import { ResourceCover } from '@/features/library/cover';
import { libraryHref, readLibraryFilters, type LibrarySearchParams } from '@/features/library/filters';
import { getPublishedResource } from '@/features/library/repository';
import { VideoPlayer } from '@/features/library/video-player';
import styles from '@/features/library/library.module.css';

type ResourcePageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<LibrarySearchParams>;
};

export async function generateMetadata({ params }: ResourcePageProps): Promise<Metadata> {
  const { slug } = await params;
  const resource = getPublishedResource(slug);
  return resource ? { title: resource.title, description: resource.summary } : {};
}

export default async function ResourcePage({ params, searchParams }: ResourcePageProps) {
  const [{ slug }, filters] = await Promise.all([params, searchParams]);
  const resource = getPublishedResource(slug);
  if (!resource) notFound();

  return (
    <article className={styles.detail}>
      <Link className={styles.backLink} href={libraryHref(readLibraryFilters(filters))}>
        <BookOpen size={17} aria-hidden="true" /> Back to library
      </Link>

      <header className={styles.detailHeader}>
        <div className={styles.cardMeta}>
          <span>{resourceFormatLabel(resource.format)}</span>
          <span>{resource.topic}</span>
          <span>{resource.format === 'Videos' ? resource.provider : resource.readTime}</span>
        </div>
        <h1>{resource.title}</h1>
        <p>{resource.summary}</p>
      </header>

      {resource.format === 'Videos' ? (
        <div>
          <VideoPlayer provider={resource.provider} title={resource.title} youtubeId={resource.youtubeId} />
          <div className={styles.sources}>
            <a href={`https://www.youtube.com/watch?v=${resource.youtubeId}`} target="_blank" rel="noreferrer">
              Watch on YouTube
            </a>
            <a href={resource.sourceUrl} target="_blank" rel="noreferrer">
              Provider page
            </a>
          </div>
        </div>
      ) : resource.format === 'Blogs' ? <ResourceCover resource={resource} featured /> : null}

      <div className={styles.detailBody}>
        {resource.format === 'Blogs' && resource.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.text}</p>
          </section>
        ))}
        {resource.format === 'Articles' && (
          <div className={styles.document}>
            <FileText size={23} aria-hidden="true" />
            <div><strong>Full article</strong><p>PDF · {resource.readTime}</p></div>
            <a className={styles.resourceAction} href={resource.pdf} target="_blank" rel="noreferrer">Open PDF</a>
          </div>
        )}
        <aside className={styles.takeaways} aria-labelledby="takeaways">
          <h2 id="takeaways"><BookOpen size={21} aria-hidden="true" /> Try it in your workday</h2>
          <ul>{resource.takeaways.map((takeaway) => <li key={takeaway}>{takeaway}</li>)}</ul>
          <Link className={styles.resourceAction} href={resource.related.href}>{resource.related.label}</Link>
        </aside>
      </div>
    </article>
  );
}
