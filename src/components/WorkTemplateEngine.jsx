import { WORK_TEMPLATES } from "../utils/workTemplates";
import { combineTemplateText, replaceGeneratedText } from "../utils/multiTemplates";

export default function WorkTemplateEngine({jobTypes, leakData, setForm, selections, setSelections, applied, setApplied}) {
  const ordinaryTypes = jobTypes.filter(type => type !== "누수탐지");
  const {work: preview, result} = combineTemplateText(jobTypes, selections, leakData);
  const update = (type, values) => setSelections(current => ({...current, [type]: values}));
  const apply = () => {
    setForm(current => ({...current,
      workContent: replaceGeneratedText(current.workContent, applied.work, preview),
      result: replaceGeneratedText(current.result, applied.result, result)
    }));
    setApplied({work: preview, result});
  };
  if (!jobTypes.length) return null;
  return <>
    {ordinaryTypes.map(type => {
      const template = WORK_TEMPLATES[type];
      const checks = [...new Set(template?.checks || [])];
      const selected = selections[type] || [];
      return <div className="form-section work-template-engine" key={type}>
        <div className="template-engine-head"><div>
          <h3>{type} 작업 템플릿</h3>
          <p>{template ? "실제로 진행한 항목만 선택하고 작업내용에 반영하세요." : "이 작업종류의 기본 템플릿은 없습니다. 아래 작업내용에 직접 입력해 주세요."}</p>
        </div>{template && <span>무료 자동작성</span>}</div>
        {template && <><div className="template-quick-buttons">
          <button type="button" onClick={() => update(type, checks)}>전체 선택</button>
          <button type="button" onClick={() => update(type, [])}>선택 해제</button>
        </div><div className="choice-grid">{checks.map(item => <button type="button" key={item}
          aria-pressed={selected.includes(item)} className={selected.includes(item) ? "choice active" : "choice"}
          onClick={() => update(type, selected.includes(item) ? selected.filter(x => x !== item) : [...selected, item])}>{item}</button>)}</div></>}
      </div>;
    })}
    {(jobTypes.some(type => WORK_TEMPLATES[type]) || jobTypes.includes("누수탐지") || applied.work) && <div className="form-section work-template-engine">
      <div className="template-preview"><span>생성될 작업내용</span><p style={{whiteSpace: "pre-wrap"}}>{preview || "항목을 선택하면 문장이 표시됩니다."}</p></div>
      <button type="button" className="primary template-apply-button" onClick={apply} disabled={!preview && !applied.work}>작업내용에 반영</button>
    </div>}
  </>;
}
