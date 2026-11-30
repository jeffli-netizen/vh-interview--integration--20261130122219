import type { DocumentType, RoutingStrategy } from "../../../types";

export function getAuroraDocumentRouting(): RoutingStrategy {
  return { method: "ehr" };
}

export function getAuroraClassifications(): DocumentType[] {
  return ["lab_result", "referral", "imaging", "clinical_note"];
}

export function getAuroraDocumentMapping(docType: DocumentType): string {
  const mappings: Record<DocumentType, string> = {
    lab_result: "MedChart/Labs",
    referral: "MedChart/Referrals",
    imaging: "MedChart/Imaging",
    clinical_note: "MedChart/Notes",
  };
  return mappings[docType];
}
