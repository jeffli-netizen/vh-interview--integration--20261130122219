import type { Patient } from "../types";

export function normalizePatientName(patient: Patient): {
  firstName: string;
  lastName: string;
} {
  return {
    firstName: (patient.firstName ?? "").toLowerCase().trim(),
    lastName: (patient.lastName ?? "").toLowerCase().trim(),
  };
}
