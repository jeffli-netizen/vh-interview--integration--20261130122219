import { describe, test, expect } from "vitest";
import type { Group, Patient, ReferralDocument } from "../src/types";
import type { HealthSyncRecord, EhrStore } from "../src/ehr/types";
import { getDocumentRouting, getDocumentMapping } from "../src/configuration";
import { getEhrIntegration } from "../src/ehr/factory";
import { processReferral } from "../src/pipeline";

const bayshore: Group = { name: "bayshore", subdomain: "bayshore" };

const healthsyncRecords: HealthSyncRecord[] = [
  { patientId: "hs_1", mrn: "MRN-001", givenName: "Carol", familyName: "Davis", birthDate: "1978-03-10", documents: [] },
];

const store: EhrStore = { vendor: "healthsync", records: healthsyncRecords };

const carol: Patient = { id: "p2", firstName: "Carol", lastName: "Davis", dateOfBirth: "1978-03-10", mrn: "MRN-001" };
const labResult: ReferralDocument = { id: "d2", type: "lab_result", content: "Lipid panel" };
const referralDoc: ReferralDocument = { id: "d3", type: "referral", content: "Cardiology consult" };

describe("Bayshore Cardiology", () => {
  test("routes lab_result and imaging to EHR", () => {
    expect(getDocumentRouting(bayshore, "lab_result")).toEqual({ method: "ehr" });
    expect(getDocumentRouting(bayshore, "imaging")).toEqual({ method: "ehr" });
  });

  test("routes referral and clinical_note to fax", () => {
    expect(getDocumentRouting(bayshore, "referral")).toEqual({ method: "fax", number: "555-0199" });
    expect(getDocumentRouting(bayshore, "clinical_note")).toEqual({ method: "fax", number: "555-0199" });
  });

  test("maps documents to HealthSync folders", () => {
    expect(getDocumentMapping(bayshore, "lab_result")).toBe("Records/Lab");
    expect(getDocumentMapping(bayshore, "imaging")).toBe("Records/Imaging");
  });

  test("finds patient by MRN in HealthSync", async () => {
    const ehr = getEhrIntegration(bayshore, store);
    expect(ehr).not.toBeNull();
    const found = await ehr!.findPatient(carol);
    expect(found).not.toBeNull();
    expect(found!.id).toBe("hs_1");
  });

  test("end-to-end: EHR-routed doc uploads correctly", async () => {
    const records: HealthSyncRecord[] = [
      { patientId: "hs_1", mrn: "MRN-001", givenName: "Carol", familyName: "Davis", birthDate: "1978-03-10", documents: [] },
    ];
    const testStore: EhrStore = { vendor: "healthsync", records };

    const result = await processReferral(bayshore, carol, labResult, testStore);
    expect(result).toEqual({ status: "uploaded", folder: "Records/Lab" });
    expect(records[0].documents).toEqual([{ name: "d2", folder: "Records/Lab" }]);
  });

  test("end-to-end: fax-routed doc returns fax result", async () => {
    const result = await processReferral(bayshore, carol, referralDoc, store);
    expect(result).toEqual({ status: "faxed", number: "555-0199" });
  });
});
