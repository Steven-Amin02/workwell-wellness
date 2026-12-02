import type { Metadata } from 'next';
import { readLibraryFilters, type LibrarySearchParams } from '@/features/library/filters';
import { ResourceBrowser } from '@/features/library/resource-browser';
import { getPublishedResources } from '@/features/library/repository';
import { getUser } from '@/server/auth';

export const metadata: Metadata = {
  title: 'Resource Library',
  description: 'Explore videos, blogs, and articles about working from home and wellbeing.',
};

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<LibrarySearchParams> }) {
  const [params, user] = await Promise.all([searchParams, getUser()]);

  return (
    <ResourceBrowser
      initialFilters={readLibraryFilters(params)}
      resources={getPublishedResources()}
      canManage={user?.role === 'creator' || user?.role === 'coordinator'}
    />
  );
}
