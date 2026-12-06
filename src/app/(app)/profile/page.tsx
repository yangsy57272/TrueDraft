import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { requirePageUser } from "@/server/session";
import { getProfile } from "@/server/services/profile";
import { aiFactsFor } from "@/server/ai-facts";
import { ProfileEditor } from "@/components/journey/ProfileEditor";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("profile.title"), robots: { index: false } };
}

export default async function ProfilePage() {
  const user = await requirePageUser();
  const { t, locale } = await getT();
  const [profile, ai] = await Promise.all([getProfile(user.id), aiFactsFor(user.id)]);
  return (
    <div className="container-prose max-w-4xl py-10">
      <h1 className="text-3xl font-semibold">{t("profile.title")}</h1>
      <p className="mt-2 text-ink-soft">{t("profile.intro")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/profile/activities" className="btn btn-secondary btn-sm">{locale === "zh-CN" ? "导出活动列表（Common App / UC / UCAS）" : "Export activities list (Common App / UC / UCAS)"}</Link>
        <Link href="/my-list/recommenders" className="btn btn-secondary btn-sm">{locale === "zh-CN" ? "推荐信" : "Recommendation letters"}</Link>
      </div>
      <div className="mt-8">
        <ProfileEditor initial={profile} ai={ai} />
      </div>
    </div>
  );
}
