import { WORK_TEMPLATES } from "./workTemplates.js";
export function combineTemplateText(types, selections = {}, leakData = {}) {
  const seenItems = new Set(), seenSentences = new Set(), results = new Set(), blocks = [];
  const hasLeakDetails = ["tests","openings","pipes","causes","actions","results"].some(key => leakData[key]?.length) || ["pressureDrop","leakLocation","extraNote"].some(key => String(leakData[key] || "").trim());
  for (const type of types) {
    if (type === "누수탐지") {
      if ((types.length === 1 || hasLeakDetails) && leakData.opinionText?.trim()) blocks.push(leakData.opinionText.trim());
      continue;
    }
    const template = WORK_TEMPLATES[type];
    if (!template) continue;
    const sentences = [];
    for (const item of new Set(selections[type] || [])) {
      const sentence = template.sentences[item];
      if (!sentence) continue;
      if (!seenItems.has(item) && !seenSentences.has(sentence)) sentences.push(sentence);
      seenItems.add(item); seenSentences.add(sentence);
      if (template.resultMap?.[item]) results.add(template.resultMap?.[item]);
    }
    if (sentences.length) blocks.push(sentences.join(" "));
  }
  return {work: [...new Set(blocks)].join("\n\n"), result: [...results].join(", ")};
}
export function replaceGeneratedText(current = "", previous = "", next = "") {
  let text = String(current || "").trim();
  if (previous && text.includes(previous)) text = text.replace(previous, "").trim();
  if (next && !text.includes(next)) text = [text, next].filter(Boolean).join("\n\n");
  return text;
}
