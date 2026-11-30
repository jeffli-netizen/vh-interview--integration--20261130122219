import type { Patient, ReferralDocument, EhrIntegration } from "../types";
import type { HealthSyncRecord } from "./types";
import { normalizePatientName } from "./utils";

export class HealthSyncIntegration implements EhrIntegration {
  constructor(private records: HealthSyncRecord[]) {}

  async findPatient(patient: Patient): Promise<Patient | null> {
    if (!patient.mrn) return null;

    const match = this.records.find((r) => r.mrn === patient.mrn);
    if (!match) return null;

    const { firstName, lastName } = normalizePatientName({
      ...patient,
      firstName: match.givenName,
      lastName: match.familyName,
    });

    return {
      id: match.patientId,
      firstName: firstName,
      lastName: lastName,
      dateOfBirth: match.birthDate,
      mrn: match.mrn,
    };
  }

  async createReferral(
    patient: Patient,
    document: ReferralDocument
  ): Promise<string> {
    return `healthsync-ref-${patient.id}-${document.id}`;
  }

  async uploadDocument(
    patient: Patient,
    document: ReferralDocument,
    folder: string
  ): Promise<void> {
    const record = this.records.find((r) => r.patientId === patient.id);
    if (!record)
      throw new Error(`Patient ${patient.id} not found in HealthSync`);
    record.documents.push({ name: document.id, folder });
  }
}
