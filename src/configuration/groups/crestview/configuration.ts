import type { DocumentType, RoutingStrategy } from "../../../types";

export function getCrestviewDocumentRouting(): RoutingStrategy {
  return { method: "ehr" };
}

export function getCrestviewClassifications(): DocumentType[] {
  return ["lab_result", "referral", "imaging", "clinical_note"];
}

export function getCrestviewDocumentMapping(docType: DocumentType): string {
  const mappings: Record<DocumentType, string> = {
    lab_result: "MedChart/Labs",
    referral: "MedChart/Referrals",
    imaging: "MedChart/Imaging",
    clinical_note: "MedChart/Notes",
  };
  return mappings[docType];
}
