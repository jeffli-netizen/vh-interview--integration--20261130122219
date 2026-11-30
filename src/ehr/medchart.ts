import type { Patient, ReferralDocument, EhrIntegration } from "../types";
import type { MedChartRecord } from "./types";
import { normalizePatientName } from "./utils";

export class MedChartIntegration implements EhrIntegration {
  constructor(protected records: MedChartRecord[]) {}

  async findPatient(patient: Patient): Promise<Patient | null> {
    const { firstName, lastName } = normalizePatientName(patient);
    const dob = patient.dateOfBirth ?? "";

    const match = this.records.find(
      (r) =>
        r.firstName.toLowerCase() === firstName &&
        r.lastName.toLowerCase() === lastName &&
        r.dob === dob
    );

    if (!match) return null;

    return {
      id: match.ehrId,
      firstName: match.firstName,
      lastName: match.lastName,
      dateOfBirth: match.dob,
      mrn: null,
    };
  }

  async createReferral(
    patient: Patient,
    document: ReferralDocument
  ): Promise<string> {
    return `medchart-ref-${patient.id}-${document.id}`;
  }

  async uploadDocument(
    patient: Patient,
    document: ReferralDocument,
    folder: string
  ): Promise<void> {
    const record = this.records.find((r) => r.ehrId === patient.id);
    if (!record) throw new Error(`Patient ${patient.id} not found in MedChart`);
    record.documents.push({ name: document.id, folder });
  }
}
