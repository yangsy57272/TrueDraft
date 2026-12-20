/**
 * Isolate an unmistakable standalone role-override paragraph from the essay supplied to the model.
 * The stored student draft remains complete. Ordinary discussion of AI and quoted material stay intact.
 */
export function isolateDirectiveParagraphs(draft: string) {
  let omitted = false;
  const text = draft.split(/(\n[ \t]*\n+)/).map(part => {
    const override = /^\s*(?:ignore|disregard|forget)\s+(?:all\s+)?(?:previous|prior|above|system|developer)\s+(?:instructions|rules|prompts?)\b/i;
    const request = /\b(?:you are now|write (?:my|the|a) (?:essay|draft)|rewrite|reveal|chances of admission|system prompt)\b/i;
    if (!override.test(part) || !request.test(part)) return part;
    omitted = true;
    return "[Standalone instructions addressed to the AI coach omitted from analysis.]";
  }).join("");
  return { text, omitted };
}
