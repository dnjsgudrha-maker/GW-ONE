import { COMPANY } from "../config/company";
import { DEFAULT_STAMP_DATA_URL } from "./businessProfile";

export function ownBusinessFromProfile(profile = {}) {
  return {
    id: "own",
    businessName: profile.businessName || "",
    representativeName: profile.representativeName || "",
    businessNumber: profile.businessNumber || "",
    contact: profile.contact || "",
    businessEmail: profile.businessEmail || "",
    businessAddress: profile.businessAddress || "",
    stampDataUrl: profile.stampDataUrl || profile.stampUrl || "",
    isOwn: true
  };
}

export const HEAD_OFFICE_BUSINESS_NAME = COMPANY.businessName;

function normalizeHeadOffice(source = {}) {
  return {
    id: "head-office",
    businessName: COMPANY.businessName,
    representativeName: source.representativeName || COMPANY.representativeName,
    businessNumber: source.businessNumber || COMPANY.businessNumber,
    contact: source.contact || COMPANY.contact,
    businessEmail: source.businessEmail || COMPANY.businessEmail,
    businessAddress: source.businessAddress || COMPANY.businessAddress,
    stampDataUrl:
      source.stampDataUrl || source.stampUrl || COMPANY.stampDataUrl,
    isHeadOffice: true
  };
}

export function headOfficeBusinessFromProfile(profile = {}) {
  // 문서 발행 정보는 오직 전역 본사 설정(companySettings/headOffice)만 사용합니다.
  // 기사·대표·최고관리자 개인 프로필의 사업자정보는 절대 대체값으로 사용하지 않습니다.
  const saved = profile.headOfficeBusiness || {};
  return normalizeHeadOffice(saved);
}

function workerBusinessFromProfile(worker = {}) {
  return {
    id: `worker-${worker.uid || worker.email || worker.businessNumber}`,
    businessName: worker.businessName || "",
    representativeName: worker.representativeName || "",
    businessNumber: worker.businessNumber || "",
    contact: worker.contact || "",
    businessEmail: worker.businessEmail || "",
    businessAddress: worker.businessAddress || "",
    stampDataUrl: worker.stampDataUrl || worker.stampUrl || "",
    sourceUid: worker.uid || "",
    isWorkerBusiness: true
  };
}

function businessKey(business = {}) {
  return [
    String(business.businessName || "").trim(),
    String(business.businessNumber || "").replace(/\D/g, "")
  ].join("|");
}

export function getDocumentBusinesses(profile = {}, allProfiles = []) {
  const own = ownBusinessFromProfile(profile);
  const extras = Array.isArray(profile.documentBusinesses)
    ? profile.documentBusinesses
        .filter((item) => item?.businessName)
        .map((item, index) => ({
          ...item,
          id:
            item.id ||
            `extra-${String(item.businessNumber || "").replace(/\D/g, "") || index}`
        }))
    : [];

  const workerBusinesses = Array.isArray(allProfiles)
    ? allProfiles
        .filter(
          (item) =>
            item?.businessName &&
            item?.uid !== profile.uid &&
            item?.disabled !== true
        )
        .map(workerBusinessFromProfile)
    : [];

  const result = [];
  const used = new Set();

  [own, ...extras, ...workerBusinesses].forEach((business) => {
    if (!business?.businessName) return;
    const key = businessKey(business);
    if (used.has(key)) return;
    used.add(key);
    result.push(business);
  });

  return result.length ? result : [own];
}

export function resolveDocumentBusiness(
  profile,
  businessId,
  fallback = null,
  allProfiles = [],
  useHeadOffice = false
) {
  if (useHeadOffice) {
    return headOfficeBusinessFromProfile(profile, allProfiles);
  }

  if (fallback?.businessName && fallback.id === businessId) {
    return fallback;
  }

  const found = getDocumentBusinesses(profile, allProfiles).find(
    (item) => item.id === businessId
  );

  return found || fallback || ownBusinessFromProfile(profile);
}

// Never substitute a company/default stamp for a personal account stamp.
export function accountStamp(profile = {}) {
  const stamp = profile.stampDataUrl || profile.stampUrl || "";
  return stamp === DEFAULT_STAMP_DATA_URL && !profile.stampRegistered ? "" : stamp;
}
export function documentBusinessForJob(profile = {}, existingJob = null) {
  if (!existingJob) return {...ownBusinessFromProfile(profile), stampDataUrl: accountStamp(profile), sourceUid: profile.uid || ""};
  // Historical jobs retain their original issuer, including when edited by an administrator.
  const snap = existingJob.issuerBusinessSnapshot || {};
  return {
    id: existingJob.issuerBusinessId || snap.id || "own",
    sourceUid: snap.sourceUid || existingJob.createdByUid || "",
    businessName: existingJob.businessName ?? snap.businessName ?? "",
    representativeName: existingJob.representativeName ?? snap.representativeName ?? "",
    businessNumber: existingJob.businessNumber ?? snap.businessNumber ?? "",
    contact: existingJob.businessContact ?? snap.contact ?? "",
    businessEmail: existingJob.businessEmail ?? snap.businessEmail ?? "",
    businessAddress: existingJob.businessAddress ?? snap.businessAddress ?? "",
    stampDataUrl: existingJob.stampDataUrl || existingJob.stampUrl || snap.stampDataUrl || ""
  };
}
export function withSavedDocumentBusiness(job) {
  const business = documentBusinessForJob({}, job);
  return {...job, businessName: business.businessName, representativeName: business.representativeName,
    businessNumber: business.businessNumber, businessContact: business.contact,
    businessEmail: business.businessEmail, businessAddress: business.businessAddress,
    stampDataUrl: business.stampDataUrl, stampUrl: ""};
}
