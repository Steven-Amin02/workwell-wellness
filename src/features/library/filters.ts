import { resourceFormats, resourceTopics, type ResourceFormat, type ResourceTopic } from './catalog';

export type LibraryFilters = {
  format: ResourceFormat;
  topic: ResourceTopic | '';
  query: string;
};

export type LibrarySearchParams = Record<string, string | string[] | undefined>;

export function readLibraryFilters(params: LibrarySearchParams): LibraryFilters {
  return {
    format: resourceFormats.find((format) => format.toLowerCase() === params.format) ?? 'All',
    topic: resourceTopics.find((topic) => topic === params.topic) ?? '',
    query: typeof params.q === 'string' ? params.q.slice(0, 100) : '',
  };
}

export function writeLibraryFilters(params: URLSearchParams, filters: LibraryFilters) {
  params.delete('format');
  params.delete('topic');
  params.delete('q');
  if (filters.format !== 'All') params.set('format', filters.format.toLowerCase());
  if (filters.topic) params.set('topic', filters.topic);
  if (filters.query.trim()) params.set('q', filters.query.trim());
}

export function libraryHref(filters: LibraryFilters, pathname = '/resources') {
  const search = new URLSearchParams();
  writeLibraryFilters(search, filters);
  return search.size ? `${pathname}?${search}` : pathname;
}
