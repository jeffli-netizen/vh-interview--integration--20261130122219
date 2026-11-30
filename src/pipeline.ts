import type {
  Group,
  Patient,
  DocumentType,
  ReferralDocument,
  RoutingStrategy,
  ProcessingResult,
} from "./types";
import type { EhrStore } from "./ehr/types";
import { getDocumentRouting, getDocumentMapping } from "./configuration";
import { getEhrIntegration } from "./ehr/factory";

export function classifyDocument(
  _group: Group,
  document: ReferralDocument
): DocumentType {
  return document.type;
}

export function routeDocument(
  group: Group,
  docType: DocumentType
): RoutingStrategy {
  return getDocumentRouting(group, docType);
}

export async function processEhrUpload(
  group: Group,
  patient: Patient,
  document: ReferralDocument,
  store: EhrStore
): Promise<ProcessingResult> {
  const ehr = getEhrIntegration(group, store);
  if (!ehr) {
    return { status: "failed", error: `No EHR integration for ${group.name}` };
  }

  const ehrPatient = await ehr.findPatient(patient);
  if (!ehrPatient) {
    return {
      status: "failed",
      error: `Patient not found in EHR for ${group.name}`,
    };
  }

  const folder = getDocumentMapping(group, document.type);
  await ehr.uploadDocument(ehrPatient, document, folder);

  return { status: "uploaded", folder };
}

export async function processReferral(
  group: Group,
  patient: Patient,
  document: ReferralDocument,
  store: EhrStore
): Promise<ProcessingResult> {
  const docType = classifyDocument(group, document);
  const routing = routeDocument(group, docType);

  switch (routing.method) {
    case "fax":
      return { status: "faxed", number: routing.number };
    case "email":
      return { status: "emailed", address: routing.address };
    case "ehr":
      return processEhrUpload(group, patient, document, store);
  }
}
