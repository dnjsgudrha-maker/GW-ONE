// Legacy jobType strings remain readable, while new jobs store a jobTypes array.
export function getJobTypes(job = {}) {
  const raw = Array.isArray(job.jobTypes) ? job.jobTypes : String(job.jobType || "").split(/[,·]/);
  return [...new Set(raw.filter(x => typeof x === "string").map(x => x.trim()).filter(Boolean))];
}
export function jobTypeText(job = {}) { return getJobTypes(job).join(", "); }
export function toggleJobType(job, type) {
  const current = getJobTypes(job);
  const jobTypes = current.includes(type) ? current.filter(x => x !== type) : [...current, type];
  return {...job, jobTypes, jobType: jobTypes.join(", ")};
}
