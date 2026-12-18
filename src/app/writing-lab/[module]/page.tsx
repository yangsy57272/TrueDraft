import Link from "next/link";
import { notFound } from "next/navigation";
import { getT } from "@/i18n/server";
import { getCurrentUser } from "@/server/session";
import { getEssay } from "@/server/services/essays";
import { LAB_MODULES, labCopy } from "@/content/writing-lab";
import { PracticeEditor } from "@/components/writing-lab/PracticeEditor";
import { isUuid } from "@/server/page-data";

export default async function PracticePage({ params, searchParams }: { params: Promise<{module:string}>; searchParams: Promise<{essay?:string}> }) {
  const [{module: id}, {essay: essayId}, {locale}, user] = await Promise.all([params, searchParams,getT(), getCurrentUser()]);
  const exercise = LAB_MODULES.find(item=>item.id===id);
  if (!exercise) notFound();
  const essay = user && essayId && isUuid(essayId) ? await getEssay(user.id, essayId).catch(()=>null) : null;
  const zh = locale === "zh-CN";
  const say = (en:string,cn:string)=>zh?cn:en;
  const copy=labCopy(exercise, locale);
  return <div className="container-prose max-w-4xl py-10">
    <Link href={essay ? `/essays/${essay.id}` : "/writing-lab"}>← {essay ? say("Back to essay", "返回文书") : say("All exercises", "全部练习")}</Link>
    <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{copy.title}</h1>
    <p className="mt-3 text-ink-soft">{copy.intro}</p>
    <p className="mt-2 text-sm font-medium text-teal-dark">{exercise.minutes} {say("minutes", "分钟")}</p>
    {essay ? <div className="notice mt-5 text-sm"><strong>{essay.title}</strong><p className="mt-2 whitespace-pre-line">{essay.promptText}</p></div> : null}
    <PracticeEditor moduleId={exercise.id} copy={copy} signedIn={Boolean(user)} essayId={essay?.id} />
  </div>;
}
