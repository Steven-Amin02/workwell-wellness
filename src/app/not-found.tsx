import Link from "next/link";
import { LanguageSwitch } from "@/components/language-switch";
import { tr } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";

export default async function NotFound() {
  const locale = await getLocale();
  return (
    <main id="main-content" className="workspace-content">
      <div className="screen">
        <LanguageSwitch />
        <div className="screen-heading">
          <h1>{tr(locale, "Page unavailable", "الصفحة غير متاحة")}</h1>
          <p>
            {tr(
              locale,
              "Return to your dashboard to keep exploring Workwell.",
              "عُد إلى لوحة صحتي لمواصلة تصفّحWorkWell.",
            )}
          </p>
        </div>
        <div>
          <Link className="button button-primary" href="/dashboard">
            {tr(locale, "Back to dashboard", "العودة إلى لوحة صحتي")}
          </Link>
        </div>
      </div>
    </main>
  );
}
