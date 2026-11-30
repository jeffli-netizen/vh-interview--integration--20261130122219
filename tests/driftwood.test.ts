import { describe, test, expect } from "vitest";
import type { Group, Patient, ReferralDocument, DocumentType } from "../src/types";
import type { NovaCareRecord, EhrStore } from "../src/ehr/types";
import { getDocumentRouting, getDocumentMapping } from "../src/configuration";
import { getEhrIntegration } from "../src/ehr/factory";
import { processReferral } from "../src/pipeline";

const driftwood: Group = { name: "driftwood", subdomain: "driftwood" };

function novaCareStore(records: NovaCareRecord[]): EhrStore {
  return { vendor: "novacare", records };
}

const alice: Patient = {
  id: "p1",
  firstName: "Alice",
  lastName: "Chen",
  dateOfBirth: "1990-01-15",
  mrn: null,
};

const labResult: ReferralDocument = { id: "d1", type: "lab_result", content: "CBC panel results" };
const imagingDoc: ReferralDocument = { id: "d3", type: "imaging", content: "Brain MRI" };

describe("Driftwood Neurology — Part 1", () => {
  const records: NovaCareRecord[] = [
    { id: "nc_1", fullName: "Alice Chen", dateOfBirth: "1990-01-15", mrn: null, department: "Neurology", documents: [] },
  ];

  test("factory returns EHR integration for driftwood", () => {
    const ehr = getEhrIntegration(driftwood, novaCareStore(records));
    expect(ehr).not.toBeNull();
  });

  test("finds patient by full name", async () => {
    const ehr = getEhrIntegration(driftwood, novaCareStore(records))!;
    const found = await ehr.findPatient(alice);
    expect(found).not.toBeNull();
    expect(found!.id).toBe("nc_1");
  });

  test("does not find patient when name does not match", async () => {
    const ehr = getEhrIntegration(driftwood, novaCareStore(records))!;
    const stranger: Patient = { id: "p99", firstName: "Zara", lastName: "Wong", dateOfBirth: "1990-01-15", mrn: null };
    const found = await ehr.findPatient(stranger);
    expect(found).toBeNull();
  });

  test("routes all document types to EHR", () => {
    const docTypes: DocumentType[] = ["lab_result", "referral", "imaging", "clinical_note"];
    for (const docType of docTypes) {
      expect(getDocumentRouting(driftwood, docType)).toEqual({ method: "ehr" });
    }
  });

  test("maps lab_result to Labs/Results", () => {
    expect(getDocumentMapping(driftwood, "lab_result")).toBe("Labs/Results");
  });

  test("maps referral to Referrals/Incoming", () => {
    expect(getDocumentMapping(driftwood, "referral")).toBe("Referrals/Incoming");
  });

  test("maps imaging to Imaging/Reports", () => {
    expect(getDocumentMapping(driftwood, "imaging")).toBe("Imaging/Reports");
  });

  test("maps clinical_note to Notes/Clinical", () => {
    expect(getDocumentMapping(driftwood, "clinical_note")).toBe("Notes/Clinical");
  });

  test("end-to-end: processReferral uploads to correct folder", async () => {
    const storeRecords: NovaCareRecord[] = [
      { id: "nc_1", fullName: "Alice Chen", dateOfBirth: "1990-01-15", mrn: null, department: "Neurology", documents: [] },
    ];
    const result = await processReferral(driftwood, alice, labResult, novaCareStore(storeRecords));
    expect(result).toEqual({ status: "uploaded", folder: "Labs/Results" });
    expect(storeRecords[0].documents).toEqual([{ name: "d1", folder: "Labs/Results" }]);
  });
});

describe("Driftwood Neurology — Part 2", () => {
  test("imaging routed to Imaging/Radiology for Radiology patient", async () => {
    const records: NovaCareRecord[] = [
      { id: "nc_10", fullName: "Alice Chen", dateOfBirth: "1990-01-15", mrn: null, department: "Radiology", documents: [] },
    ];
    const result = await processReferral(driftwood, alice, imagingDoc, novaCareStore(records));
    expect(result.status).toBe("uploaded");
    expect(result).toHaveProperty("folder", "Imaging/Radiology");
    expect(records[0].documents).toEqual([{ name: "d3", folder: "Imaging/Radiology" }]);
  });

  test("imaging routed to Imaging/Reports for non-Radiology patient", async () => {
    const records: NovaCareRecord[] = [
      { id: "nc_11", fullName: "Alice Chen", dateOfBirth: "1990-01-15", mrn: null, department: "Neurology", documents: [] },
    ];
    const result = await processReferral(driftwood, alice, imagingDoc, novaCareStore(records));
    expect(result.status).toBe("uploaded");
    expect(result).toHaveProperty("folder", "Imaging/Reports");
    expect(records[0].documents).toEqual([{ name: "d3", folder: "Imaging/Reports" }]);
  });

  test("non-imaging documents unaffected by department", async () => {
    const records: NovaCareRecord[] = [
      { id: "nc_12", fullName: "Alice Chen", dateOfBirth: "1990-01-15", mrn: null, department: "Radiology", documents: [] },
    ];
    const result = await processReferral(driftwood, alice, labResult, novaCareStore(records));
    expect(result.status).toBe("uploaded");
    expect(result).toHaveProperty("folder", "Labs/Results");
  });
});

describe("Driftwood Neurology — Part 3", () => {
  test("returns retry when patient not yet visible", async () => {
    const records: NovaCareRecord[] = [
      { id: "nc_20", fullName: "Alice Chen", dateOfBirth: "1990-01-15", mrn: null, department: "Neurology", documents: [], visibleAfterAttempts: 1 },
    ];
    const store = novaCareStore(records);

    const result = await processReferral(driftwood, alice, labResult, store);
    expect(result.status).toBe("retry");
    expect(result).toHaveProperty("reason");
  });

  test("succeeds on retry after visibility delay", async () => {
    const records: NovaCareRecord[] = [
      { id: "nc_21", fullName: "Alice Chen", dateOfBirth: "1990-01-15", mrn: null, department: "Neurology", documents: [], visibleAfterAttempts: 1 },
    ];
    const store = novaCareStore(records);

    const first = await processReferral(driftwood, alice, labResult, store);
    expect(first.status).toBe("retry");

    const second = await processReferral(driftwood, alice, labResult, store);
    expect(second.status).toBe("uploaded");
    expect(second).toHaveProperty("folder", "Labs/Results");
  });

  test("idempotent: no duplicate uploads after retry", async () => {
    const records: NovaCareRecord[] = [
      { id: "nc_22", fullName: "Alice Chen", dateOfBirth: "1990-01-15", mrn: null, department: "Neurology", documents: [], visibleAfterAttempts: 1 },
    ];
    const store = novaCareStore(records);

    await processReferral(driftwood, alice, labResult, store);
    await processReferral(driftwood, alice, labResult, store);

    expect(records[0].documents).toHaveLength(1);
  });
});
