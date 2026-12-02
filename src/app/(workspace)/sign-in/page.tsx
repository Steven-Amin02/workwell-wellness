import type { Metadata } from 'next';
import { ChevronDown } from 'lucide-react';
import { LoginForm, RegisterForm } from '@/features/account/forms';
import { demoLogin } from '@/features/account/actions';
import { signInDestination } from '@/features/account/navigation';
import { demoEnabled } from '@/server/auth';

export const metadata: Metadata = { title: 'Sign in' };

const organizerDemos = [
  { role: 'coordinator', label: 'Coordinator demo' },
  { role: 'creator', label: 'Content creator demo' },
  { role: 'planner', label: 'Event planner demo' },
  { role: 'analyst', label: 'Analyst demo' },
];

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = signInDestination((await searchParams).next);
  return (
    <div className="screen">
      <div className="screen-heading">
        <h1>Welcome to Workwell.</h1>
        <p>Sign in to take part in your team’s campaign and save your activity history.</p>
      </div>
      {demoEnabled && (
        <section className="surface demo-surface">
          <h2>Explore a demo account</h2>
          <form action={demoLogin}>
            <input type="hidden" name="role" value="employee" /><input type="hidden" name="next" value={next} />
            <button className="button button-primary">Employee demo</button>
          </form>
          <details className="demo-more">
            <summary><ChevronDown size={17} aria-hidden />Organizer demos</summary>
            <div className="demo-roles">
              {organizerDemos.map(({ role, label }) => (
                <form key={role} action={demoLogin}>
                  <input type="hidden" name="role" value={role} />
                  <button className="button button-secondary">{label}</button>
                </form>
              ))}
            </div>
          </details>
        </section>
      )}
      <div className="sign-in-grid">
        <section className="surface"><h2>Sign in</h2><LoginForm next={next} /></section>
        <section className="surface"><h2>Join with an invitation</h2><RegisterForm /></section>
      </div>
    </div>
  );
}
