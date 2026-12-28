import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "./globals.css";
import { brand } from "@/config/brand";
import { productName, isEssayEdition } from "@/config/edition";
import { getPrivacyFacts } from "@/config/deployment";
import { isDemoMode } from "@/config/production-guard";
import { htmlLang } from "@/i18n/config";
import { I18nProvider } from "@/i18n/client";
import { getT } from "@/i18n/server";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ToastProvider } from "@/components/ui/Toaster";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  const name = productName();
  return {
    title: { default: `${name} — ${isEssayEdition() ? brand.tagline.en : "Your application, clearly planned"}`, template: `%s · ${name}` },
    description: isEssayEdition() ? t("meta.description") : locale === "zh-CN"
      ? "探索学校与专业，规划选校、预算、截止日期和申请任务。"
      : "Explore colleges and majors, organize your college list, deadlines, budget, and application tasks.",
    referrer: "no-referrer",
    icons: { icon: `/brand/${name.toLowerCase()}.png` },
  };
}

export function generateViewport(): Viewport {
  return { width: "device-width", initialScale: 1, themeColor: isEssayEdition() ? "#1c684f" : "#2c5288" };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { t, locale } = await getT();
  const facts = getPrivacyFacts();
  const devIssue =
    process.env.NODE_ENV !== "production" ? (!facts.aiConfigured ? t("dev.noAi") : facts.aiIsMock ? t("dev.mockAi") : null) : null;
  const demo = process.env.NODE_ENV === "production" && isDemoMode();

  return (
    <html lang={htmlLang(locale)} data-product={productName().toLowerCase()}>
      <body className="flex min-h-screen flex-col">
        <I18nProvider locale={locale} product={productName()}>
          <ToastProvider>
            {demo ? (
              <div className="border-b border-[#ead9ab] bg-amber-soft px-4 py-2 text-center text-sm font-semibold text-[#4f3a08]" role="note">
                {t("dev.demoMode")}
              </div>
            ) : null}
            {devIssue ? (
              <div className="border-b border-[#ead9ab] bg-amber-soft px-4 py-2 text-center text-sm text-[#4f3a08]" role="note">
                {t("dev.configWarning", { issue: devIssue })}
              </div>
            ) : null}
            <SiteHeader />
            <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
              {children}
            </main>
            <SiteFooter />
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
