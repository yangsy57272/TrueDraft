import Link from "next/link";
import { getT } from "@/i18n/server";
import { getCurrentUser } from "@/server/session";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileNav } from "./MobileNav";
import { SignOutButton } from "./SignOutButton";
import { StepBar } from "./StepBar";
import { isEssayEdition, productName } from "@/config/edition";

export async function SiteHeader() {
  const { t, locale } = await getT();
  const user = await getCurrentUser();
  const essayEdition = isEssayEdition();
  const essayLinks = [
    { href: "/dashboard", label: t("nav.essays") },
    { href: "/essays/schools", label: locale === "zh-CN" ? "选校与补充文书" : "Schools & supplements" },
    { href: "/writing-lab", label: locale === "zh-CN" ? "写作实验室" : "Writing lab" },
    { href: "/model-essays", label: locale === "zh-CN" ? "示例文书" : "Model essays" },
  ];
  const publicLinks = [
    { href: "/demo", label: locale === "zh-CN" ? "互动演示" : "Try the demo" },
    { href: "/quality", label: locale === "zh-CN" ? "质量与依据" : "Quality & evidence" },
    { href: "/how-it-works", label: t("nav.howItWorks") },
    { href: "/sample-feedback", label: t("nav.sample") },
    { href: "/schools", label: t("nav.schools") },
    { href: "/cds", label: t("nav.cdsGuide") },
    { href: "/guides/personal-statement", label: t("guide.navLink") },
    { href: "/resources", label: t("nav.resources") },
    { href: "/privacy", label: t("nav.privacy") },
    { href: "/responsible-ai", label: t("nav.integrity") },
    { href: "/writing-lab", label: locale === "zh-CN" ? "写作实验室" : "Writing lab" },
    { href: "/model-essays", label: locale === "zh-CN" ? "示例文书" : "Model essays" },
  ];
  const accountLinks = user
    ? essayEdition ? [...essayLinks, { href: "/essays/materials", label: locale === "zh-CN" ? "我的素材与资料" : "My material & references" }, { href: "/essays/reuse", label: locale === "zh-CN" ? "文书复用" : "Essay reuse" }, { href: "/settings", label: t("nav.settings") }] : [
        { href: "/journey", label: t("nav.journey") },
        { href: "/profile", label: t("nav.profile") },
        { href: "/majors", label: t("nav.majors") },
        { href: "/schools/recommended", label: t("recommend.title") },
        { href: "/schools", label: t("nav.schools") },
        { href: "/my-list", label: t("nav.myList") },
        { href: "/dashboard", label: t("nav.essays") },
        { href: "/essays/new", label: t("nav.newEssay") },
        { href: "/guides/personal-statement", label: t("guide.navLink") },
        { href: "/library", label: t("nav.library") },
        { href: "/settings", label: t("nav.settings") },
        ...(user.isAdmin ? [{ href: "/admin", label: t("nav.admin") }] : []),
      ]
    : [];
  const desktopLinks = user
    ? essayEdition ? essayLinks : [
        { href: "/journey", label: t("nav.journey") },
        { href: "/dashboard", label: t("nav.essays") },
        { href: "/schools/recommended", label: t("recommend.title") },
        { href: "/my-list", label: t("nav.myList") },
      ]
    : essayEdition ? publicLinks.filter(l => ["/writing-lab", "/model-essays", "/how-it-works"].includes(l.href)) : publicLinks.slice(0, 5);
  const mobileExtra = essayEdition ? publicLinks.filter(l => (user ? ["/how-it-works", "/sample-feedback", "/privacy", "/responsible-ai"] : ["/writing-lab", "/model-essays", "/how-it-works", "/sample-feedback", "/privacy", "/responsible-ai"]).includes(l.href)) : user ? publicLinks.filter((l) => l.href !== "/schools") : publicLinks;

  return (
    <header className="border-b border-line bg-card">
      {/* One colour per journey step, as a thin stripe across the top. */}
      <div aria-hidden="true" className="h-1 w-full" style={{ background: essayEdition ? "#0f766e" : "linear-gradient(90deg,#4338ca 0%,#6d28d9 16%,#0369a1 33%,#0f766e 50%,#c2410c 66%,#be185d 83%,#15803d 100%)" }} />
      <a href="#main" className="sr-only-focusable btn btn-primary absolute left-3 top-3 z-50">
        {t("nav.skipToContent")}
      </a>
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link href={user ? essayEdition ? "/dashboard" : "/journey" : "/"} className="no-underline" aria-label={`${t("nav.home")}`}>
          <Logo name={productName()} />
        </Link>
        <nav aria-label={t("nav.primary")} className="hidden lg:block">
          <ul className="flex items-center gap-1 text-sm">
            {desktopLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="whitespace-nowrap rounded-md px-2.5 py-2 font-medium text-ink-soft no-underline hover:bg-indigo-50 hover:text-indigo-800">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher compact />
          {user ? (
            <>
              <Link href="/settings" className="btn btn-ghost btn-sm whitespace-nowrap">
                {t("nav.settings")}
              </Link>
              {user.isAdmin ? (
                <Link href="/admin" className="btn btn-ghost btn-sm">
                  {t("nav.admin")}
                </Link>
              ) : null}
              <SignOutButton />
            </>
          ) : (
            <Link href="/sign-in" className="btn btn-primary btn-sm">
              {t("nav.signIn")}
            </Link>
          )}
        </div>
        <MobileNav links={mobileExtra} accountLinks={accountLinks} signedIn={Boolean(user)} />
      </div>
      {user && !essayEdition ? <StepBar /> : null}
    </header>
  );
}
