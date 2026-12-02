import type { Metadata } from 'next';
import Link from 'next/link';
import { getUser } from '@/server/auth';
import { SurveyForm } from '@/features/feedback/survey-form';
import { employeeSurveys } from '@/features/feedback/repository';

export const metadata: Metadata = { title: 'Feedback' };

export default async function Feedback() {
  const user = await getUser();
  const surveys = user?.role === 'employee' ? employeeSurveys(user.id) : [];

  return (
    <div className="screen">
      <div className="screen-heading">
        <h1>How is your workday?</h1>
        <p>Optional surveys help organizers understand how the campaign supported everyday habits. Organizers see combined results.</p>
      </div>
      {!user && (
        <section className="surface">
          <h2>Share your feedback</h2>
          <p>Sign in with your employee account to see available surveys.</p>
          <Link className="button button-primary" href="/sign-in?next=%2Ffeedback">Sign in</Link>
        </section>
      )}
      {user && user.role !== 'employee' && (
        <section className="surface"><h2>Employee surveys</h2><p>Employees complete these surveys from their own accounts.</p></section>
      )}
      {surveys.map(({ phase, open, answers }) => (
        <section className="surface" key={phase}>
          <h2>{phase === 'baseline' ? 'Before the campaign' : 'After the campaign'}</h2>
          {open ? <SurveyForm phase={phase} answers={answers} />
            : <p>{answers ? 'Your response is saved. This survey is closed.' : phase === 'baseline'
              ? 'The baseline survey is available before launch.' : 'The follow-up survey opens when the campaign ends.'}</p>}
        </section>
      ))}
    </div>
  );
}
