import Link from "next/link";
import { getT } from "@/i18n/server";
import { getCurrentUser } from "@/server/session";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { NavigationMenu, PrimaryNav } from "./NavigationMenu";
import { StepBar } from "./StepBar";
import { isEssayEdition, productName } from "@/config/edition";

export async function SiteHeader() {
  const { t, locale } = await getT();
  const user = await getCurrentUser();
  const essayEdition = isEssayEdition();
  const hubLink = { href: "/my-list/hub", label: locale === "zh-CN" ? "行动中心" : "Action centre" };
  const essayLinks = [
    { href: "/dashboard", label: t("nav.essays") },
    { href: "/essays/schools", label: locale === "zh-CN" ? "选校与补充文书" : "Schools & supplements" },
    { href: "/writing-lab", label: locale === "zh-CN" ? "写作实验室" : "Writing lab" },
    { href: "/model-essays", label: locale === "zh-CN" ? "示例文书" : "Model essays" },
  ];
  const publicLinks = [
    { href: "/supplement-library", label: locale === "zh-CN" ? "各校文书题库" : "School prompt library" },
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
    ? essayEdition ? [...essayLinks, { href: "/essays/new", label: t("nav.newEssay") }, { href: "/essays/materials", label: locale === "zh-CN" ? "我的素材与资料" : "My material & references" }, { href: "/essays/reuse", label: locale === "zh-CN" ? "文书复用" : "Essay reuse" }, { href: "/settings", label: t("nav.settings") }, ...(user.isAdmin ? [{ href: "/admin", label: t("nav.admin") }] : [])] : [
        { href: "/journey", label: t("nav.journey") },
        hubLink,
        { href: "/my-list/plan", label: locale === "zh-CN" ? "申请时间表" : "Application plan" },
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
        { href: "/schools", label: t("nav.schools") },
        { href: "/my-list", label: t("nav.myList") },
        hubLink,
      ]
    : essayEdition ? publicLinks.filter(l => ["/writing-lab", "/model-essays", "/supplement-library", "/how-it-works"].includes(l.href)) : publicLinks.filter(l => ["/demo", "/how-it-works", "/schools"].includes(l.href));
  const extraLinks = essayEdition ? publicLinks.filter(link => ["/writing-lab", "/model-essays", "/supplement-library", "/how-it-works", "/sample-feedback", "/privacy", "/responsible-ai", "/resources", "/quality", "/guides/personal-statement"].includes(link.href)) : publicLinks;

  return (
    <header className="border-b border-line bg-card">
      <div aria-hidden="true" className="h-1 w-full bg-teal" />
      <a href="#main" className="sr-only-focusable btn btn-primary absolute left-3 top-3 z-50">
        {t("nav.skipToContent")}
      </a>
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link href={user ? essayEdition ? "/dashboard" : "/journey" : "/"} className="no-underline" aria-label={`${t("nav.home")}`}>
          <Logo name={productName()} />
        </Link>
        <PrimaryNav links={desktopLinks} />
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden lg:block"><LanguageSwitcher compact /></div>
          {!user ? <Link href="/sign-in" className="btn btn-primary btn-sm hidden whitespace-nowrap lg:inline-flex">{t("nav.signIn")}</Link> : null}
          <NavigationMenu links={extraLinks} accountLinks={accountLinks} signedIn={Boolean(user)} />
        </div>
      </div>
      {user && !essayEdition ? <StepBar /> : null}
    </header>
  );
}
