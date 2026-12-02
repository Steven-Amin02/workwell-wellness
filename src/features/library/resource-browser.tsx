'use client';

import { ChevronDown, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { tr, type Locale } from '@/lib/locale';
import { useLocale } from '@/lib/locale/context';
import {
  featuredResource,
  resourceFormats,
  resourceTopics,
  type Resource,
} from './catalog';
import { ResourceCover } from './cover';
import { libraryHref, writeLibraryFilters, type LibraryFilters } from './filters';
import { formatLabel, libraryResultCount, localizeResource, resourceKindLabel, topicLabel } from './localization';
import styles from './library.module.css';

function getDetailLine(resource: Resource) {
  return resource.format === 'Videos' ? resource.provider : resource.readTime;
}

function ResourceCard({ resource, href, locale }: { resource: Resource; href: string; locale: Locale }) {
  return (
    <li>
      <Link className={styles.card} href={href}>
        <ResourceCover resource={resource} />
        <div className={styles.cardBody}>
          <div className={styles.cardMeta}>
            <span>{resourceKindLabel(locale, resource.format)}</span>
            <span>{topicLabel(locale, resource.topic)}</span>
          </div>
          <h3 dir="auto">{resource.title}</h3>
          <p dir="auto">{resource.summary}</p>
          <span className={styles.cardBottom} dir="auto">{getDetailLine(resource)}</span>
        </div>
      </Link>
    </li>
  );
}

function searchText(value: string) {
  return value.normalize('NFKD').toLowerCase().replace(/[\p{M}\u0640]/gu, '').replace(/ى/g, 'ي');
}

function matchResource(resource: Resource, { format, topic, query }: LibraryFilters) {
  if (format !== 'All' && resource.format !== format) return false;
  if (topic && resource.topic !== topic && !resource.relatedTopics?.includes(topic)) return false;

  const keywords = searchText(query).trim().split(/\s+/).filter(Boolean);
  if (!keywords.length) return true;

  const arabic = localizeResource('ar', resource);
  const topics = [resource.topic, ...(resource.relatedTopics ?? [])];
  const haystack = searchText([
    resource.title, resource.summary, ...resource.takeaways,
    arabic.title, arabic.summary, ...arabic.takeaways,
    ...topics, ...topics.map((item) => topicLabel('ar', item)),
    resource.format, formatLabel('ar', resource.format), resourceKindLabel('en', resource.format), resourceKindLabel('ar', resource.format),
  ].join(' '));
  return keywords.every((keyword) => haystack.includes(keyword));
}

export function ResourceBrowser({ initialFilters, resources, canManage }: {
  initialFilters: LibraryFilters;
  resources: readonly Resource[];
  canManage: boolean;
}) {
  const locale = useLocale();
  const [filters, setFilters] = useState(initialFilters);
  const searchInput = useRef<HTMLInputElement>(null);
  const filtered = resources.filter((resource) => matchResource(resource, filters));
  const filteredView = filters.format !== 'All' || Boolean(filters.topic || filters.query.trim());
  const showFeatured = !filteredView && filtered.length > 1 && filtered.some((resource) => resource.slug === featuredResource.slug);
  const cards = showFeatured ? filtered.filter((resource) => resource.slug !== featuredResource.slug) : filtered;
  const featured = localizeResource(locale, featuredResource);

  function updateFilters(next: LibraryFilters) {
    setFilters(next);
    const url = new URL(window.location.href);
    writeLibraryFilters(url.searchParams, next);
    window.history.replaceState(null, '', url);
  }

  function clearFilters() {
    updateFilters({ format: 'All', topic: '', query: '' });
  }

  return (
    <div className={styles.library}>
      <header className={styles.heading}>
        <div>
          <h1>{tr(locale, 'Resource Library', 'مكتبة الموارد')}</h1>
          <p>{tr(locale, 'Practical reads and guided videos for working well from home.', 'قراءات عملية وفيديوهات إرشادية تساعدك على العمل من المنزل براحة أكبر.')}</p>
        </div>
        {canManage && <Link className={styles.manageLink} href="/resources/manage">{tr(locale, 'Manage blogs', 'إدارة التدوينات')}</Link>}
      </header>

      <section aria-label={tr(locale, 'Browse resources', 'تصفّح الموارد')}>
        <div className={styles.toolbar}>
          <div className={styles.tabs} role="group" aria-label={tr(locale, 'Resource format', 'نوع المورد')}>
            {resourceFormats.map((format) => (
              <button
                aria-pressed={format === filters.format}
                className={styles.tab}
                key={format}
                onClick={() => updateFilters({ ...filters, format })}
                type="button"
              >
                {formatLabel(locale, format)}
              </button>
            ))}
          </div>
          <div className={styles.controls}>
            <div className={styles.search}>
              <Search size={17} aria-hidden="true" />
              <label className={styles.visuallyHidden} htmlFor="library-search">{tr(locale, 'Search resources', 'ابحث في الموارد')}</label>
              <input
                id="library-search"
                ref={searchInput}
                type="search"
                placeholder={tr(locale, 'Search library', 'ابحث في المكتبة')}
                dir={filters.query ? 'auto' : undefined}
                enterKeyHint="search"
                maxLength={100}
                value={filters.query}
                onChange={(event) => updateFilters({ ...filters, query: event.target.value })}
              />
              {filters.query && (
                <button
                  type="button"
                  aria-label={tr(locale, 'Clear search', 'امسح البحث')}
                  onClick={() => {
                    updateFilters({ ...filters, query: '' });
                    searchInput.current?.focus();
                  }}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>
            <label className={styles.topicSelect}>
              <span className={styles.visuallyHidden}>{tr(locale, 'Filter by topic', 'صفِّ حسب الموضوع')}</span>
              <select
                value={filters.topic}
                onChange={(event) => updateFilters({ ...filters, topic: event.target.value as LibraryFilters['topic'] })}
              >
                <option value="">{tr(locale, 'All topics', 'كل المواضيع')}</option>
                {resourceTopics.map((topic) => <option key={topic} value={topic}>{topicLabel(locale, topic)}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </label>
          </div>
        </div>

        {showFeatured && (
          <section className={styles.feature} aria-label={tr(locale, 'Featured resource', 'مورد مختار')}>
            <div className={styles.featureCopy}>
              <span className={styles.featureTopic}>{topicLabel(locale, featured.topic)} · {featured.readTime}</span>
              <h2>{featured.title}</h2>
              <Link className={styles.featureLink} href={`/resources/${featured.slug}`}>
                {tr(locale, 'Read the blog', 'اقرأ التدوينة')}
              </Link>
            </div>
            <ResourceCover resource={featured} featured />
          </section>
        )}

        <div className={styles.resultsBar}>
          <p aria-live="polite" aria-atomic="true">{libraryResultCount(locale, filtered.length)}</p>
          {filtered.length > 0 && filteredView && <button className={styles.backLink} onClick={clearFilters} type="button">{tr(locale, 'Clear filters', 'امسح الفلاتر')}</button>}
        </div>

        {cards.length > 0 ? (
          <ul className={styles.cards}>
            {cards.map((resource) => (
              <ResourceCard key={resource.slug} resource={localizeResource(locale, resource)} href={libraryHref(filters, `/resources/${resource.slug}`)} locale={locale} />
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <Search size={27} aria-hidden="true" />
            <h3>{tr(locale, 'No matching resources', 'لم نجد موارد مطابقة')}</h3>
            <p>{tr(locale, 'Try a different search term or choose a broader topic.', 'جرّب كلمة بحث أخرى أو اختر موضوعًا أوسع.')}</p>
            <button className={styles.backLink} onClick={clearFilters} type="button">
              {tr(locale, 'Clear filters', 'امسح الفلاتر')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
