import { BookOpen, FileText } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ResourceCover } from '@/features/library/cover';
import { libraryHref, readLibraryFilters, type LibrarySearchParams } from '@/features/library/filters';
import { localizeResource, resourceKindLabel, topicLabel } from '@/features/library/localization';
import { getPublishedResource } from '@/features/library/repository';
import { VideoPlayer } from '@/features/library/video-player';
import styles from '@/features/library/library.module.css';
import { tr } from '@/lib/locale';
import { getLocale } from '@/lib/locale/server';

type ResourcePageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<LibrarySearchParams>;
};

export async function generateMetadata({ params }: ResourcePageProps): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const published = await getPublishedResource(slug);
  if (!published) return {};
  const resource = localizeResource(locale, published);
  return { title: resource.title, description: resource.summary };
}

export default async function ResourcePage({ params, searchParams }: ResourcePageProps) {
  const [{ slug }, filters, locale] = await Promise.all([params, searchParams, getLocale()]);
  const published = await getPublishedResource(slug);
  if (!published) notFound();
  const resource = localizeResource(locale, published);

  return (
    <article className={styles.detail}>
      <Link className={styles.backLink} href={libraryHref(readLibraryFilters(filters))}>
        <BookOpen size={17} aria-hidden="true" /> {tr(locale, 'Back to library', 'العودة إلى المكتبة')}
      </Link>

      <header className={styles.detailHeader}>
        <div className={styles.cardMeta}>
          <span>{resourceKindLabel(locale, resource.format)}</span>
          <span>{topicLabel(locale, resource.topic)}</span>
          <span dir="auto">{resource.format === 'Videos' ? resource.provider : resource.readTime}</span>
        </div>
        <h1 dir="auto">{resource.title}</h1>
        <p dir="auto">{resource.summary}</p>
      </header>

      {resource.format === 'Videos' ? (
        <div>
          <VideoPlayer provider={resource.provider} title={resource.title} youtubeId={resource.youtubeId} />
          {locale === 'ar' && <p className={styles.mediaLanguage}>الفيديو الأصلي باللغة الإنجليزية، وأهم الأفكار موضّحة بالعربية أدناه.</p>}
          <div className={styles.sources}>
            <a href={`https://www.youtube.com/watch?v=${resource.youtubeId}`} target="_blank" rel="noreferrer">
              {tr(locale, 'Watch on YouTube', 'شاهد على يوتيوب')}
            </a>
            <a href={resource.sourceUrl} target="_blank" rel="noreferrer">
              {tr(locale, 'Provider page', 'صفحة المصدر')}
            </a>
          </div>
        </div>
      ) : resource.format === 'Blogs' ? <ResourceCover resource={resource} featured /> : null}

      <div className={styles.detailBody}>
        {resource.format === 'Blogs' && resource.sections.map((section) => (
          <section key={section.heading}>
            <h2 dir="auto">{section.heading}</h2>
            <p dir="auto">{section.text}</p>
          </section>
        ))}
        {resource.format === 'Articles' && (
          <div className={styles.document}>
            <FileText size={23} aria-hidden="true" />
            <div>
              <strong>{tr(locale, 'Full article', 'المقال الكامل بالإنجليزية')}</strong>
              <p><bdi>PDF</bdi> · {resource.readTime}</p>
            </div>
            <a className={styles.resourceAction} href={resource.pdf} target="_blank" rel="noreferrer">
              {tr(locale, 'Open PDF', 'افتح الملف')}
            </a>
          </div>
        )}
        <aside className={styles.takeaways} aria-labelledby="takeaways">
          <h2 id="takeaways"><BookOpen size={21} aria-hidden="true" /> {tr(locale, 'Try it in your workday', 'أفكار تجرّبها في يوم عملك')}</h2>
          <ul>{resource.takeaways.map((takeaway) => <li key={takeaway} dir="auto">{takeaway}</li>)}</ul>
          <Link className={styles.resourceAction} href={resource.related.href}>{resource.related.label}</Link>
        </aside>
      </div>
    </article>
  );
}
