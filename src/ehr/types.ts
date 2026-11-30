export interface MedChartRecord {
  ehrId: string;
  firstName: string;
  lastName: string;
  dob: string;
  documents: { name: string; folder: string }[];
}

export interface HealthSyncRecord {
  patientId: string;
  mrn: string;
  givenName: string;
  familyName: string;
  birthDate: string;
  documents: { name: string; folder: string }[];
}

export interface NovaCareRecord {
  id: string;
  fullName: string;
  dateOfBirth: string;
  mrn: string | null;
  department: string;
  documents: { name: string; folder: string }[];
  visibleAfterAttempts?: number;
}

export type EhrStore =
  | { vendor: "medchart"; records: MedChartRecord[] }
  | { vendor: "healthsync"; records: HealthSyncRecord[] }
  | { vendor: "novacare"; records: NovaCareRecord[] };
