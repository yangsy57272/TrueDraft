import { getT } from "@/i18n/server";
import { publicSupplementCycle, publicSupplementSchools } from "@/content/supplement-catalog";
import { SupplementExplorer } from "@/components/supplements/SupplementExplorer";
import "@/components/supplements/explorer.css";

export const metadata = { title: "School prompt library" };
export default async function SupplementLibrary() {
  const { locale } = await getT();
  return <SupplementExplorer schools={publicSupplementSchools} cycle={publicSupplementCycle} initialLanguage={locale === "zh-CN" ? "zh" : "en"} />;
}
