import { describe, test, expect } from "vitest";
import type { Group, Patient, ReferralDocument, DocumentType } from "../src/types";
import type { MedChartRecord, EhrStore } from "../src/ehr/types";
import { getDocumentRouting, getDocumentMapping } from "../src/configuration";
import { getEhrIntegration } from "../src/ehr/factory";
import { processReferral } from "../src/pipeline";

const aurora: Group = { name: "aurora", subdomain: "aurora" };

const medchartRecords: MedChartRecord[] = [
  { ehrId: "mc_1", firstName: "Alice", lastName: "Chen", dob: "1990-01-15", documents: [] },
  { ehrId: "mc_2", firstName: "Bob", lastName: "Martinez", dob: "1985-06-22", documents: [] },
];

const store: EhrStore = { vendor: "medchart", records: medchartRecords };

const alice: Patient = { id: "p1", firstName: "Alice", lastName: "Chen", dateOfBirth: "1990-01-15", mrn: null };
const labResult: ReferralDocument = { id: "d1", type: "lab_result", content: "CBC panel results" };

describe("Aurora Orthopedics", () => {
  test("routes all document types to EHR", () => {
    const docTypes: DocumentType[] = ["lab_result", "referral", "imaging", "clinical_note"];
    for (const docType of docTypes) {
      expect(getDocumentRouting(aurora, docType)).toEqual({ method: "ehr" });
    }
  });

  test("maps documents to MedChart folders", () => {
    expect(getDocumentMapping(aurora, "lab_result")).toBe("MedChart/Labs");
    expect(getDocumentMapping(aurora, "referral")).toBe("MedChart/Referrals");
    expect(getDocumentMapping(aurora, "imaging")).toBe("MedChart/Imaging");
    expect(getDocumentMapping(aurora, "clinical_note")).toBe("MedChart/Notes");
  });

  test("finds patient by name and DOB in MedChart", async () => {
    const ehr = getEhrIntegration(aurora, store);
    expect(ehr).not.toBeNull();
    const found = await ehr!.findPatient(alice);
    expect(found).not.toBeNull();
    expect(found!.id).toBe("mc_1");
  });

  test("end-to-end: processReferral uploads to correct folder", async () => {
    const records: MedChartRecord[] = [
      { ehrId: "mc_1", firstName: "Alice", lastName: "Chen", dob: "1990-01-15", documents: [] },
    ];
    const testStore: EhrStore = { vendor: "medchart", records };

    const result = await processReferral(aurora, alice, labResult, testStore);
    expect(result).toEqual({ status: "uploaded", folder: "MedChart/Labs" });
    expect(records[0].documents).toEqual([{ name: "d1", folder: "MedChart/Labs" }]);
  });
});
