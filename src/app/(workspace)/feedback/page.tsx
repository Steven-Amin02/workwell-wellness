import Link from 'next/link';
import { getUser } from '@/server/auth';
import { SurveyForm } from '@/features/feedback/survey-form';
import { employeeSurveys } from '@/features/feedback/repository';
import { tr } from '@/lib/locale';
import { getLocale, localizedTitle } from '@/lib/locale/server';

export const generateMetadata = localizedTitle('Feedback', 'الاستبيانات');

export default async function Feedback() {
  const [user, locale] = await Promise.all([getUser(), getLocale()]);
  const surveys = user?.role === 'employee' ? await employeeSurveys(user.id) : [];

  return (
    <div className="screen">
      <div className="screen-heading">
        <h1>{tr(locale, 'How is your workday?', 'كيف يسير يوم عملك؟')}</h1>
        <p>{tr(locale, 'Optional surveys help organizers understand how the campaign supported everyday habits. Organizers see combined results.',
          'تساعد الاستبيانات الاختيارية المنظّمين على فهم أثر الحملة على العادات اليومية. يطّلع المنظّمون على النتائج المجمّعة فقط.')}</p>
      </div>
      {!user && (
        <section className="surface">
          <h2>{tr(locale, 'Share your feedback', 'شاركنا رأيك')}</h2>
          <p>{tr(locale, 'Sign in with your employee account to see available surveys.', 'سجّل الدخول بحساب الموظف للاطّلاع على الاستبيانات المتاحة.')}</p>
          <Link className="button button-primary" href="/sign-in?next=%2Ffeedback">{tr(locale, 'Sign in', 'تسجيل الدخول')}</Link>
        </section>
      )}
      {user && user.role !== 'employee' && (
        <section className="surface">
          <h2>{tr(locale, 'Employee surveys', 'استبيانات الموظفين')}</h2>
          <p>{tr(locale, 'Employees complete these surveys from their own accounts.', 'يجيب الموظفون عن هذه الاستبيانات من حساباتهم.')}</p>
        </section>
      )}
      {surveys.map(({ phase, open, answers }) => (
        <section className="surface" key={phase}>
          <h2>{phase === 'baseline' ? tr(locale, 'Before the campaign', 'قبل الحملة') : tr(locale, 'After the campaign', 'بعد الحملة')}</h2>
          {open ? <SurveyForm phase={phase} answers={answers} />
            : <p>{answers ? tr(locale, 'Your response is saved. This survey is closed.', 'تم حفظ إجابتك. أُغلق هذا الاستبيان.') : phase === 'baseline'
              ? tr(locale, 'The baseline survey is available before launch.', 'يتاح الاستبيان الأول قبل انطلاق الحملة.')
              : tr(locale, 'The follow-up survey opens when the campaign ends.', 'يفتح استبيان المتابعة عند انتهاء الحملة.')}</p>}
        </section>
      ))}
    </div>
  );
}
