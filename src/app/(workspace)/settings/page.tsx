import type { Metadata } from 'next';
import { InviteForm, ProfileForm } from '@/features/account/forms';
import { signOut } from '@/features/account/actions';
import { requireUser } from '@/server/auth';

export const metadata: Metadata = { title: 'Settings' };

export default async function Settings() {
  const user = await requireUser();
  return (
    <div className="screen">
      <div className="screen-heading"><h1>Settings</h1><p>Manage your Workwell profile and timezone.</p></div>
      <section className="surface">
        <h2>Your profile</h2>
        <p>{user.email} · <span className="pill">{user.role}</span></p>
        <ProfileForm key={user.timeZone + user.name} user={{ name: user.name, timeZone: user.timeZone }} />
      </section>
      {user.role === 'coordinator' && (
        <section className="surface"><h2>Invite a teammate</h2><p>Generate a code they can redeem from the sign-in page.</p><InviteForm /></section>
      )}
      <form action={signOut}><button className="button button-secondary" type="submit">Sign out</button></form>
    </div>
  );
}
