/** A direct hypothetical short answer asks the applicant to name an idea, not prove it exists. */
export function isDirectHypotheticalAnswer(prompt: string) {
  const text = prompt.trim().replace(/\s*\((?:up to |max(?:imum)?\.?\s*)?\d[\d,]*\s*characters(?: each)?\)\s*$/i, "").replace(/\s+/g, " ");
  return /^if you could (?:teach|write|create)\b[^?]{1,190},\s*what would it be\?$/i.test(text) && !/\b(?:explain|describe why|name a resource|research|verify)\b/i.test(text);
}

/** Advice that mistakenly treats a hypothetical idea as an existing campus programme. */
export function asksForExistingResources(text: string) {
  const resource = /\b(?:official sources?|campus resources?|school resources?|faculty|professors?|course offerings?|existing (?:course|programmes?|programs?))\b|学校(?:的)?(?:实际|现有)?(?:资源|课程|项目|教师)|校内资源/;
  const demand = /\b(?:must|need|should|required|verify|confirm|check|prove|link|connect|find|provide|include|lack|missing|feasib)\w*\b|需要|需|必须|核实|确认|证明|连接|缺乏|可行性/;
  const directCheck = /\b(?:verify|confirm|check).{0,55}(?:school|college|university|faculty|resource|exist|feasib|offered)/i;
  const chineseCheck = /(?:确认|核实|查询|检查).{0,55}(?:教师|学校|资源|存在|现有课程|实际教学|可行性)|学校.{0,20}(?:存在|开展|实际教学|被使用|讨论)/;
  return directCheck.test(text) || chineseCheck.test(text) || (resource.test(text.toLowerCase()) && demand.test(text.toLowerCase()));
}
