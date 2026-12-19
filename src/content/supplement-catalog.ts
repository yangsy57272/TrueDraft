import catalogFile from "../../data/supplements/2026-2027.json";
import globalSchools from "../../data/global-schools.json";
import { SEED_SCHOOLS } from "./schools";
import { supplementFileSchema, type SupplementFile } from "@/lib/supplements";

export type PublicSchool = SupplementFile["schools"][number] & { nameZh?: string };
const catalog = supplementFileSchema.parse(catalogFile);
export const publicSupplementCycle = catalog.cycle;
export const publicSupplementSchools: PublicSchool[] = catalog.schools.map(school => ({
  ...school,
  nameZh: SEED_SCHOOLS.find(s => s.unitid === school.unitid)?.nameZh ?? globalSchools.find(s => s.slug === school.slug)?.nameZh,
})).sort((a, b) => a.directoryName.localeCompare(b.directoryName));
