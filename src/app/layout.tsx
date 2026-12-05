import type { Viewport } from "next";
import "@fontsource-variable/noto-sans-arabic";
import { tr } from "@/lib/locale";
import { LocaleProvider } from "@/lib/locale/context";
import { getLocale } from "@/lib/locale/server";
import "./globals.css";

export async function generateMetadata() {
  const locale = await getLocale();
  return {
    title: {
      default: tr(
        locale,
        "Workwell | Remote Employee Wellness",
        "وورك ويل | عافية الموظفين عن بُعد",
      ),
      template: tr(locale, "%s | Workwell", "%s |WorkWell"),
    },
    description: tr(
      locale,
      "Build small, sustainable wellbeing habits for the way you work.",
      "تبنَّ عادات يومية بسيطة تدعم صحتك وعافيتك أثناء العمل عن بُعد.",
    ),
  };
}

export const runtime = "nodejs";

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#fbfaf6",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body>
        <LocaleProvider locale={locale}>
          <a className="skip-link" href="#main-content">
            {tr(locale, "Skip to content", "انتقل إلى المحتوى")}
          </a>
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
