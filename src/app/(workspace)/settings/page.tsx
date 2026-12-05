import { InviteForm, ProfileForm } from "@/features/account/forms";
import { signOut } from "@/features/account/actions";
import { roleName } from "@/features/account/copy";
import { tr } from "@/lib/locale";
import { getLocale, localizedTitle } from "@/lib/locale/server";
import { requireUser } from "@/server/auth";

export const generateMetadata = localizedTitle("Settings", "الإعدادات");

export default async function Settings() {
  const [user, locale] = await Promise.all([requireUser(), getLocale()]);
  return (
    <div className="screen">
      <div className="screen-heading">
        <h1>{tr(locale, "Settings", "الإعدادات")}</h1>
        <p>
          {tr(
            locale,
            "Manage your Workwell profile and timezone.",
            "أدر ملفك الشخصي ومنطقتك الزمنية فيWorkWell.",
          )}
        </p>
      </div>
      <section className="surface">
        <h2>{tr(locale, "Your profile", "ملفك الشخصي")}</h2>
        <p>
          <bdi>{user.email}</bdi> ·{" "}
          <span className="pill">{roleName(locale, user.role)}</span>
        </p>
        <ProfileForm
          key={user.timeZone + user.name}
          user={{ name: user.name, timeZone: user.timeZone }}
        />
      </section>
      {user.role === "coordinator" && (
        <section className="surface">
          <h2>{tr(locale, "Invite a teammate", "ادعُ أحد زملائك")}</h2>
          <p>
            {tr(
              locale,
              "Generate a code they can redeem from the sign-in page.",
              "أنشئ رمزًا يمكن لزميلك استخدامه من صفحة تسجيل الدخول.",
            )}
          </p>
          <InviteForm />
        </section>
      )}
      <form action={signOut}>
        <button className="button button-secondary" type="submit">
          {tr(locale, "Sign out", "تسجيل الخروج")}
        </button>
      </form>
    </div>
  );
}
