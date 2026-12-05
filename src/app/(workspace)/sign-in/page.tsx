import { ChevronDown } from "lucide-react";
import { LoginForm, RegisterForm } from "@/features/account/forms";
import { demoLogin } from "@/features/account/actions";
import { signInDestination } from "@/features/account/navigation";
import { tr } from "@/lib/locale";
import { getLocale, localizedTitle } from "@/lib/locale/server";
import { demoEnabled } from "@/server/auth";

export const generateMetadata = localizedTitle("Sign in", "تسجيل الدخول");

const organizerDemos = [
  {
    role: "coordinator",
    label: "Coordinator demo",
    arabic: "تجربة حساب المنسّق",
  },
  {
    role: "creator",
    label: "Content creator demo",
    arabic: "تجربة حساب صانع المحتوى",
  },
  {
    role: "planner",
    label: "Event planner demo",
    arabic: "تجربة حساب منظّم الفعاليات",
  },
  { role: "analyst", label: "Analyst demo", arabic: "تجربة حساب المحلّل" },
];

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [params, locale] = await Promise.all([searchParams, getLocale()]);
  const next = signInDestination(params.next);
  const signInLabel = tr(locale, "Sign in", "تسجيل الدخول");
  return (
    <div className="screen">
      <div className="screen-heading">
        <h1>{tr(locale, "Welcome to Workwell.", "أهلًا بك فيWorkWell")}</h1>
        <p>
          {tr(
            locale,
            "Sign in to take part in your team’s campaign and save your activity history.",
            "سجّل الدخول للمشاركة في حملة فريقك وحفظ سجل أنشطتك.",
          )}
        </p>
      </div>
      {demoEnabled && (
        <section className="surface demo-surface">
          <h2>
            {tr(locale, "Explore a demo account", "جرّب حسابًا تجريبيًا")}
          </h2>
          <form action={demoLogin}>
            <input type="hidden" name="role" value="employee" />
            <input type="hidden" name="next" value={next} />
            <button className="button button-primary">
              {tr(locale, "Employee demo", "تجربة حساب الموظف")}
            </button>
          </form>
          <details className="demo-more">
            <summary>
              <ChevronDown size={17} aria-hidden />
              {tr(locale, "Organizer demos", "حسابات المنظّمين التجريبية")}
            </summary>
            <div className="demo-roles">
              {organizerDemos.map(({ role, label, arabic }) => (
                <form key={role} action={demoLogin}>
                  <input type="hidden" name="role" value={role} />
                  <button className="button button-secondary">
                    {tr(locale, label, arabic)}
                  </button>
                </form>
              ))}
            </div>
          </details>
        </section>
      )}
      <div className="sign-in-grid">
        <section className="surface">
          <h2>{signInLabel}</h2>
          <LoginForm next={next} />
        </section>
        <section className="surface">
          <h2>{tr(locale, "Join with an invitation", "الانضمام بدعوة")}</h2>
          <RegisterForm />
        </section>
      </div>
    </div>
  );
}
