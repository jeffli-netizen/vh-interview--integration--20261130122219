import type { DocumentType, RoutingStrategy } from "../../../types";

const FAXED_DOCUMENT_TYPES: DocumentType[] = ["referral", "clinical_note"];
const FAX_NUMBER = "555-0199";

export function getBayshoreDocumentRouting(
  docType: DocumentType
): RoutingStrategy {
  if (FAXED_DOCUMENT_TYPES.includes(docType)) {
    return { method: "fax", number: FAX_NUMBER };
  }
  return { method: "ehr" };
}

export function getBayshoreClassifications(): DocumentType[] {
  return ["lab_result", "referral", "imaging", "clinical_note"];
}

export function getBayshoreDocumentMapping(docType: DocumentType): string {
  const mappings: Record<DocumentType, string> = {
    lab_result: "Records/Lab",
    referral: "Records/Referral",
    imaging: "Records/Imaging",
    clinical_note: "Records/ClinicalNote",
  };
  return mappings[docType];
}
