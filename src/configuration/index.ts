import type { Group, DocumentType, RoutingStrategy } from "../types";
import {
  getAuroraDocumentRouting,
  getAuroraClassifications,
  getAuroraDocumentMapping,
} from "./groups/aurora/configuration";
import {
  getBayshoreDocumentRouting,
  getBayshoreClassifications,
  getBayshoreDocumentMapping,
} from "./groups/bayshore/configuration";
import {
  getCrestviewDocumentRouting,
  getCrestviewClassifications,
  getCrestviewDocumentMapping,
} from "./groups/crestview/configuration";

export function getDocumentRouting(
  group: Group,
  docType: DocumentType
): RoutingStrategy {
  switch (group.name) {
    case "aurora":
      return getAuroraDocumentRouting();
    case "bayshore":
      return getBayshoreDocumentRouting(docType);
    case "crestview":
      return getCrestviewDocumentRouting();
    default:
      return { method: "ehr" };
  }
}

export function getClassifications(group: Group): DocumentType[] {
  switch (group.name) {
    case "aurora":
      return getAuroraClassifications();
    case "bayshore":
      return getBayshoreClassifications();
    case "crestview":
      return getCrestviewClassifications();
    default:
      return ["lab_result", "referral", "imaging", "clinical_note"];
  }
}

export function getDocumentMapping(
  group: Group,
  docType: DocumentType
): string {
  switch (group.name) {
    case "aurora":
      return getAuroraDocumentMapping(docType);
    case "bayshore":
      return getBayshoreDocumentMapping(docType);
    case "crestview":
      return getCrestviewDocumentMapping(docType);
    default:
      return `MedChart/${docType}`;
  }
}
