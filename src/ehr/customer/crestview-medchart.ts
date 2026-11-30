import type { Patient } from "../../types";
import type { MedChartRecord } from "../types";
import { MedChartIntegration } from "../medchart";

export class CrestviewMedChartIntegration extends MedChartIntegration {
  constructor(records: MedChartRecord[]) {
    super(records);
  }

  override async findPatient(patient: Patient): Promise<Patient | null> {
    if (!patient.mrn) return null;

    const match = this.records.find(
      (r) => r.ehrId === patient.mrn
    );

    if (!match) return null;

    return {
      id: match.ehrId,
      firstName: match.firstName,
      lastName: match.lastName,
      dateOfBirth: match.dob,
      mrn: patient.mrn,
    };
  }
}
