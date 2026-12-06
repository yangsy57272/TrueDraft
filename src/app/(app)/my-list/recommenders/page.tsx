import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { requirePageUser } from "@/server/session";
import { getProfile } from "@/server/services/profile";
import { getApplicationSchedule } from "@/server/services/application-schedule";
import { dayInZone } from "@/lib/application-schedule";
import { RecommendersPlanner } from "@/components/journey/RecommendersPlanner";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: locale === "zh-CN" ? "推荐信" : "Recommendation letters", robots: { index: false } };
}

export default async function RecommendersPage() {
  const user = await requirePageUser();
  const { locale } = await getT();
  const zh = locale === "zh-CN";
  const [profile, schedule] = await Promise.all([getProfile(user.id), getApplicationSchedule(user.id)]);
  const schools = schedule.schools.map((s) => ({ id: s.id, name: s.name, status: s.status, deadlines: s.deadlines }));
  return (
    <div className="container-page py-10">
      <Link href="/my-list/hub">← {zh ? "申请行动中心" : "Application action centre"}</Link>
      <h1 className="mt-3 text-3xl font-semibold">{zh ? "推荐信" : "Recommendation letters"}</h1>
      <p className="mt-2 max-w-3xl text-ink-soft">{zh ? "记录谁为你写推荐信、需要哪些学校，以及接下来该做什么。请求、跟进、确认和致谢都会出现在申请行动中心。" : "Keep track of who is writing for you, which schools need their letter and what to do next. Asking, following up, confirming and thanking all show up in your action centre."}</p>
      <div className="mt-6">
        <RecommendersPlanner initial={profile.recommenders} schools={schools} today={dayInZone(new Date(), schedule.plan.timeZone)} profile={{ courses: profile.courses, activities: profile.activities, honors: profile.honors, interests: profile.interests, intendedMajors: profile.intendedMajors }} />
      </div>
    </div>
  );
}
