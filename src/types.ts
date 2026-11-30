export type GroupName = "aurora" | "bayshore" | "crestview" | "driftwood";

export interface Group {
  name: GroupName;
  subdomain: string;
}

export interface Patient {
  id: string;
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string | null;
  mrn: string | null;
}

export type DocumentType = "lab_result" | "referral" | "imaging" | "clinical_note";

export interface ReferralDocument {
  id: string;
  type: DocumentType;
  content: string;
}

export type RoutingStrategy =
  | { method: "ehr" }
  | { method: "fax"; number: string }
  | { method: "email"; address: string };

export interface EhrIntegration {
  findPatient(patient: Patient): Promise<Patient | null>;
  createReferral(patient: Patient, document: ReferralDocument): Promise<string>;
  uploadDocument(patient: Patient, document: ReferralDocument, folder: string): Promise<void>;
}

export type ProcessingResult =
  | { status: "uploaded"; folder: string }
  | { status: "faxed"; number: string }
  | { status: "emailed"; address: string }
  | { status: "failed"; error: string }
  | { status: "retry"; reason: string };
