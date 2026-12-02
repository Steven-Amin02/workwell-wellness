import { BookOpen } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { resourceTopics } from '@/features/library/catalog';
import { saveLibraryBlogAction, transitionLibraryBlogAction } from '@/features/library/editor-actions';
import { blogActivities, type ManagedBlog } from '@/features/library/editor-model';
import { activityLabel, blogStatusLabel, topicLabel } from '@/features/library/localization';
import { getManagedBlogs } from '@/features/library/repository';
import styles from '@/features/library/library.module.css';
import { tr, type Locale } from '@/lib/locale';
import { getLocale } from '@/lib/locale/server';
import { requireRole } from '@/server/auth';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: tr(locale, 'Manage Library Blogs', 'إدارة تدوينات المكتبة') };
}

const notices = {
  saved: ['Draft saved.', 'حُفظت المسودة.'],
  submit: ['Blog sent for review.', 'أُرسلت التدوينة للمراجعة.'],
  revise: ['Blog returned to draft for changes.', 'أُعيدت التدوينة إلى المسودات لإجراء التعديلات.'],
  approve: ['Blog approved for publication.', 'اعتُمدت التدوينة للنشر.'],
  publish: ['Blog published in the Resource Library.', 'نُشرت التدوينة في مكتبة الموارد.'],
  invalid: ['Fill in each field and check its length.', 'أكمل جميع الحقول وتحقّق من طول النص.'],
  unavailable: ['The blog is unavailable for that change. Check its current status.', 'تعذّر إجراء هذا التغيير. تحقّق من حالة التدوينة الحالية.'],
} as const;

function BlogForm({ draft, locale }: { draft?: ManagedBlog; locale: Locale }) {
  return (
    <form action={saveLibraryBlogAction} className={styles.editorForm}>
      <h2>{draft ? tr(locale, 'Edit draft', 'تعديل المسودة') : tr(locale, 'Write a blog draft', 'كتابة مسودة تدوينة')}</h2>
      {draft && <input type="hidden" name="id" value={draft.id} />}
      <div className={styles.editorRow}>
        <label>{tr(locale, 'Title', 'العنوان')}<input name="title" dir="auto" required maxLength={100} defaultValue={draft?.title} /></label>
        <label>{tr(locale, 'Topic', 'الموضوع')}
          <select name="topic" required defaultValue={draft?.topic ?? resourceTopics[0]}>
            {resourceTopics.map((topic) => <option key={topic} value={topic}>{topicLabel(locale, topic)}</option>)}
          </select>
        </label>
      </div>
      <label>{tr(locale, 'Short description', 'وصف موجز')}<textarea name="summary" dir="auto" required maxLength={220} rows={2} defaultValue={draft?.summary} /></label>
      <label>{tr(locale, 'Section heading', 'عنوان القسم')}<input name="sectionTitle" dir="auto" required maxLength={100} defaultValue={draft?.sectionTitle} /></label>
      <label>{tr(locale, 'Blog text', 'نص التدوينة')}<textarea name="body" dir="auto" required maxLength={10000} rows={8} defaultValue={draft?.body} /></label>
      <div className={styles.editorRow}>
        <label>{tr(locale, 'Takeaway', 'فكرة للتطبيق')}<input name="takeaway" dir="auto" required maxLength={220} defaultValue={draft?.takeaway} /></label>
        <label>{tr(locale, 'Related activity', 'النشاط المرتبط')}
          <select name="relatedHref" defaultValue={draft?.relatedHref ?? blogActivities[0].href}>
            {blogActivities.map(({ label, href }) => <option value={href} key={href}>{activityLabel(locale, href, label)}</option>)}
          </select>
        </label>
      </div>
      <div className={styles.editorActions}>
        <button className={styles.resourceAction} type="submit">{tr(locale, 'Save draft', 'احفظ المسودة')}</button>
        {draft && <Link className={styles.backLink} href="/resources/manage">{tr(locale, 'Cancel edit', 'ألغِ التعديل')}</Link>}
      </div>
    </form>
  );
}

function BlogTransition({ id, intent, children }: { id: string; intent: string; children: string }) {
  return (
    <form action={transitionLibraryBlogAction}>
      <input type="hidden" name="id" value={id} />
      <button className={styles.manageLink} type="submit" name="intent" value={intent}>{children}</button>
    </form>
  );
}

function BlogReview({ blog, coordinator, locale }: { blog: ManagedBlog; coordinator: boolean; locale: Locale }) {
  return (
    <li>
      <article className={styles.reviewCard}>
        <div className={styles.reviewHeader}>
          <h3 dir="auto">{blog.title}</h3>
          <span className={styles.statusLabel} data-status={blog.status}>{blogStatusLabel(locale, blog.status)}</span>
        </div>
        <p dir="auto">{blog.summary}</p>
        <details>
          <summary>{tr(locale, 'Read draft', 'اقرأ المسودة')}</summary>
          <h4 dir="auto">{blog.sectionTitle}</h4>
          <p dir="auto">{blog.body}</p>
          <p><strong>{tr(locale, 'Takeaway', 'فكرة للتطبيق')}</strong> <bdi>{blog.takeaway}</bdi></p>
        </details>
        <div className={styles.editorActions}>
          {blog.status === 'draft' && (
            <>
              <Link className={styles.manageLink} href={`/resources/manage?edit=${blog.id}`}>{tr(locale, 'Edit draft', 'عدّل المسودة')}</Link>
              <BlogTransition id={blog.id} intent="submit">{tr(locale, 'Submit for review', 'أرسل للمراجعة')}</BlogTransition>
            </>
          )}
          {coordinator && blog.status === 'review' && (
            <>
              <BlogTransition id={blog.id} intent="approve">{tr(locale, 'Approve', 'اعتمد التدوينة')}</BlogTransition>
              <BlogTransition id={blog.id} intent="revise">{tr(locale, 'Request changes', 'اطلب تعديلات')}</BlogTransition>
            </>
          )}
          {coordinator && blog.status === 'approved' && <BlogTransition id={blog.id} intent="publish">{tr(locale, 'Publish blog', 'انشر التدوينة')}</BlogTransition>}
          {blog.status === 'published' && <Link className={styles.manageLink} href={`/resources/${blog.slug}`}>{tr(locale, 'View in library', 'اعرض في المكتبة')}</Link>}
        </div>
      </article>
    </li>
  );
}

type SearchParams = Promise<{ edit?: string | string[]; notice?: string | string[] }>;

export default async function ManageLibraryPage({ searchParams }: { searchParams: SearchParams }) {
  const [user, params, locale] = await Promise.all([requireRole('creator', 'coordinator'), searchParams, getLocale()]);
  const blogs = await getManagedBlogs(user);
  const draft = blogs.find((blog) => blog.id === params.edit && blog.status === 'draft');
  const notice = typeof params.notice === 'string' && Object.hasOwn(notices, params.notice)
    ? notices[params.notice as keyof typeof notices] : null;

  return (
    <div className={styles.library}>
      <Link className={styles.backLink} href="/resources"><BookOpen size={17} aria-hidden="true" /> {tr(locale, 'Back to Resource Library', 'العودة إلى مكتبة الموارد')}</Link>
      <header className={styles.editorHeader}>
        <h1>{tr(locale, 'Manage library blogs', 'إدارة تدوينات المكتبة')}</h1>
        <p>{tr(locale, 'Draft practical resources for remote employees and review them before publication.', 'أعدّ موارد عملية للموظفين عن بُعد وراجعها قبل نشرها.')}</p>
      </header>
      {notice && <p className={styles.editorNotice} role="status">{tr(locale, notice[0], notice[1])}</p>}
      <div className={styles.editorGrid}>
        <BlogForm key={draft?.id ?? 'new'} draft={draft} locale={locale} />
        <section className={styles.review} aria-labelledby="blog-workflow">
          <h2 id="blog-workflow">{tr(locale, 'Blog workflow', 'مراجعة التدوينات ونشرها')}</h2>
          {blogs.length ? (
            <ul>
              {blogs.map((blog) => <BlogReview key={blog.id} blog={blog} coordinator={user.role === 'coordinator'} locale={locale} />)}
            </ul>
          ) : <p>{tr(locale, 'Saved blogs will appear here.', 'ستظهر التدوينات المحفوظة هنا.')}</p>}
        </section>
      </div>
    </div>
  );
}
