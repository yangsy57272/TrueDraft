import Link from "next/link";
import { requirePageUser } from "@/server/session";
import { getT } from "@/i18n/server";
import { listEssays } from "@/server/services/essays";
import { listWritingMaterials } from "@/server/services/writing-material";
import { MaterialManager } from "@/components/writing-lab/MaterialManager";
export const metadata = { title:"My writing material" };
export default async function MaterialsPage() {
 const user=await requirePageUser();const [{locale},items,essays]=await Promise.all([getT(),listWritingMaterials(user.id),listEssays(user.id)]); const zh=locale==="zh-CN";
 return <div className="container-page py-10"><Link href="/writing-lab">← {zh?"写作实验室":"Writing lab"}</Link><h1 className="mt-3 text-3xl font-semibold">{zh?"我的素材与私人资料库":"My material & private references"}</h1><p className="mt-2 max-w-3xl text-ink-soft">{zh?"建立跨文书的真实故事库，保留练习笔记和个人参考资料。资料归属于你的账户，存储时加密。":"Build a reusable bank of genuine experiences, practice notes and personal references. Your material is account-owned and encrypted at rest."}</p><MaterialManager initial={items.map(({body,...item})=>({...item,excerpt:body.slice(0,240)}))} essays={essays.map(e=>({id:e.id,title:e.title}))}/></div>;
}
