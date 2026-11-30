import { describe, test, expect } from "vitest";
import type { Group, Patient, ReferralDocument, DocumentType } from "../src/types";
import type { MedChartRecord, EhrStore } from "../src/ehr/types";
import { getDocumentRouting, getDocumentMapping } from "../src/configuration";
import { getEhrIntegration } from "../src/ehr/factory";
import { processReferral } from "../src/pipeline";

const crestview: Group = { name: "crestview", subdomain: "crestview" };

const medchartRecords: MedChartRecord[] = [
  { ehrId: "CRV-100", firstName: "Diana", lastName: "Park", dob: "1992-11-05", documents: [] },
  { ehrId: "CRV-200", firstName: "Edward", lastName: "Kim", dob: "1988-07-30", documents: [] },
];

const store: EhrStore = { vendor: "medchart", records: medchartRecords };

const diana: Patient = { id: "p3", firstName: "Diana", lastName: "Park", dateOfBirth: "1992-11-05", mrn: "CRV-100" };
const imaging: ReferralDocument = { id: "d4", type: "imaging", content: "MRI cervical spine" };

describe("Crestview ENT", () => {
  test("finds patient by MRN, not by name+DOB", async () => {
    const ehr = getEhrIntegration(crestview, store);
    expect(ehr).not.toBeNull();

    const found = await ehr!.findPatient(diana);
    expect(found).not.toBeNull();
    expect(found!.id).toBe("CRV-100");

    const noMrn: Patient = { ...diana, mrn: null };
    const notFound = await ehr!.findPatient(noMrn);
    expect(notFound).toBeNull();
  });

  test("routes all document types to EHR", () => {
    const docTypes: DocumentType[] = ["lab_result", "referral", "imaging", "clinical_note"];
    for (const docType of docTypes) {
      expect(getDocumentRouting(crestview, docType)).toEqual({ method: "ehr" });
    }
  });

  test("maps documents to MedChart folders", () => {
    expect(getDocumentMapping(crestview, "lab_result")).toBe("MedChart/Labs");
    expect(getDocumentMapping(crestview, "imaging")).toBe("MedChart/Imaging");
  });

  test("end-to-end: processReferral uploads to correct folder", async () => {
    const records: MedChartRecord[] = [
      { ehrId: "CRV-100", firstName: "Diana", lastName: "Park", dob: "1992-11-05", documents: [] },
    ];
    const testStore: EhrStore = { vendor: "medchart", records };

    const result = await processReferral(crestview, diana, imaging, testStore);
    expect(result).toEqual({ status: "uploaded", folder: "MedChart/Imaging" });
    expect(records[0].documents).toEqual([{ name: "d4", folder: "MedChart/Imaging" }]);
  });
});
