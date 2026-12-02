import { campaignEvents } from '@/features/campaign/schedule';

const returnPaths = new Set([
  '/dashboard', '/challenge', '/events', '/activities/water', '/activities/shutdown', '/feedback',
  ...campaignEvents.map(({ id }) => `/events/${id}/reserve`),
]);

export function signInDestination(value: unknown) {
  return typeof value === 'string' && returnPaths.has(value) ? value : '/dashboard';
}
