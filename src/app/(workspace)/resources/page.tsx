import type { Metadata } from 'next';
import { readLibraryFilters, type LibrarySearchParams } from '@/features/library/filters';
import { ResourceBrowser } from '@/features/library/resource-browser';
import { getPublishedResources } from '@/features/library/repository';
import { tr } from '@/lib/locale';
import { getLocale } from '@/lib/locale/server';
import { getUser } from '@/server/auth';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: tr(locale, 'Resource Library', 'مكتبة الموارد'),
    description: tr(locale, 'Explore videos, blogs, and articles about working from home and wellbeing.', 'تصفّح فيديوهات وتدوينات ومقالات عن العمل من المنزل والعافية.'),
  };
}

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
