'use client';

import { ChevronDown, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  featuredResource,
  resourceFormatLabel,
  resourceFormats,
  resourceTopics,
  type Resource,
} from './catalog';
import { ResourceCover } from './cover';
import { libraryHref, writeLibraryFilters, type LibraryFilters } from './filters';
import styles from './library.module.css';

function getDetailLine(resource: Resource) {
  return resource.format === 'Videos' ? resource.provider : resource.readTime;
}

function ResourceCard({ resource, href }: { resource: Resource; href: string }) {
  return (
    <li>
      <Link className={styles.card} href={href}>
        <ResourceCover resource={resource} />
        <div className={styles.cardBody}>
          <div className={styles.cardMeta}>
            <span>{resourceFormatLabel(resource.format)}</span>
            <span>{resource.topic}</span>
          </div>
          <h3>{resource.title}</h3>
          <p>{resource.summary}</p>
          <span className={styles.cardBottom}>{getDetailLine(resource)}</span>
        </div>
      </Link>
    </li>
  );
}

function matchResource(resource: Resource, { format, topic, query }: LibraryFilters) {
  if (format !== 'All' && resource.format !== format) return false;
  if (topic && resource.topic !== topic && !resource.relatedTopics?.includes(topic)) return false;

  const keywords = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const haystack = [
    resource.title,
    resource.summary,
    resource.topic,
    ...(resource.relatedTopics ?? []),
    resource.format,
    ...resource.takeaways,
  ].join(' ').toLocaleLowerCase();
  return keywords.every((keyword) => haystack.includes(keyword));
}

export function ResourceBrowser({ initialFilters, resources, canManage }: {
  initialFilters: LibraryFilters;
  resources: readonly Resource[];
  canManage: boolean;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const searchInput = useRef<HTMLInputElement>(null);
  const filtered = resources.filter((resource) => matchResource(resource, filters));
  const filteredView = filters.format !== 'All' || Boolean(filters.topic || filters.query.trim());
  const showFeatured = !filteredView && filtered.length > 1 && filtered.some((resource) => resource.slug === featuredResource.slug);
  const cards = showFeatured ? filtered.filter((resource) => resource.slug !== featuredResource.slug) : filtered;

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
          <h1>Resource Library</h1>
          <p>Practical reads and guided videos for working well from home.</p>
        </div>
        {canManage && <Link className={styles.manageLink} href="/resources/manage">Manage blogs</Link>}
      </header>

      <section aria-label="Browse resources">
        <div className={styles.toolbar}>
          <div className={styles.tabs} role="group" aria-label="Resource format">
            {resourceFormats.map((format) => (
              <button
                aria-pressed={format === filters.format}
                className={styles.tab}
                key={format}
                onClick={() => updateFilters({ ...filters, format })}
                type="button"
              >
                {format}
              </button>
            ))}
          </div>
          <div className={styles.controls}>
            <div className={styles.search}>
              <Search size={17} aria-hidden="true" />
              <label className={styles.visuallyHidden} htmlFor="library-search">Search resources</label>
              <input
                id="library-search"
                ref={searchInput}
                type="search"
                placeholder="Search library"
                enterKeyHint="search"
                maxLength={100}
                value={filters.query}
                onChange={(event) => updateFilters({ ...filters, query: event.target.value })}
              />
              {filters.query && (
                <button
                  type="button"
                  aria-label="Clear search"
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
              <span className={styles.visuallyHidden}>Filter by topic</span>
              <select
                value={filters.topic}
                onChange={(event) => updateFilters({ ...filters, topic: event.target.value as LibraryFilters['topic'] })}
              >
                <option value="">All topics</option>
                {resourceTopics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </label>
          </div>
        </div>

        {showFeatured && (
          <section className={styles.feature} aria-label="Featured resource">
            <div className={styles.featureCopy}>
              <span className={styles.featureTopic}>{featuredResource.topic} · {featuredResource.readTime}</span>
              <h2>{featuredResource.title}</h2>
              <Link className={styles.featureLink} href={`/resources/${featuredResource.slug}`}>
                Read the blog
              </Link>
            </div>
            <ResourceCover resource={featuredResource} featured />
          </section>
        )}

        <div className={styles.resultsBar}>
          <p aria-live="polite" aria-atomic="true">{filtered.length} {filtered.length === 1 ? 'resource' : 'resources'}</p>
          {filtered.length > 0 && filteredView && <button className={styles.backLink} onClick={clearFilters} type="button">Clear filters</button>}
        </div>

        {cards.length > 0 ? (
          <ul className={styles.cards}>
            {cards.map((resource) => (
              <ResourceCard key={resource.slug} resource={resource} href={libraryHref(filters, `/resources/${resource.slug}`)} />
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <Search size={27} aria-hidden="true" />
            <h3>No matching resources</h3>
            <p>Try a different search term or choose a broader topic.</p>
            <button className={styles.backLink} onClick={clearFilters} type="button">
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
