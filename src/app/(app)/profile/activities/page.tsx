import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { requirePageUser } from "@/server/session";
import { getProfile } from "@/server/services/profile";
import { ActivitiesExport } from "@/components/journey/ActivitiesExport";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: locale === "zh-CN" ? "活动列表导出" : "Activities list export", robots: { index: false } };
}

export default async function ActivitiesExportPage() {
  const user = await requirePageUser();
  const { locale } = await getT();
  const zh = locale === "zh-CN";
  const profile = await getProfile(user.id);
  return (
    <div className="container-page py-10">
      <Link href="/profile">← {zh ? "我的档案" : "My profile"}</Link>
      <h1 className="mt-3 text-3xl font-semibold">{zh ? "活动列表导出" : "Activities list export"}</h1>
      <p className="mt-2 max-w-3xl text-ink-soft">{zh ? "把档案中的活动和荣誉整理成各申请系统需要的格式，逐项复制粘贴，并检查字数和缺失信息。内容只来自你自己填写的档案。" : "Your profile’s activities and honors, laid out the way each application asks for them. Copy field by field, and fix limits or missing details first. Everything comes from what you entered."}</p>
      <div className="mt-6"><ActivitiesExport profile={{ activities: profile.activities, honors: profile.honors }} /></div>
    </div>
  );
}
