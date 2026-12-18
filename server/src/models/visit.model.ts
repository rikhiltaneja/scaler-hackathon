// Mongoose model for a stored visit. The clinical fields reuse the
// shared Visit model's shape (VISIT_TYPES/VisitFields/Vitals) so the
// schema has one source of truth instead of re-deriving field names,
// types, and enum values independently here.

import { Schema, model, Types, type HydratedDocument } from 'mongoose';
import { VISIT_TYPES, type VisitFields, type Vitals } from 'shared';

// Where a visit was recorded. Deliberately not part of the shared
// Visit model — it's record metadata, not clinical data, and is never
// sent to the LLM.
export interface VisitLocation {
  latitude: number;
  longitude: number;
}

// What's actually persisted: the shared Visit fields, plus when it was
// recorded, the raw transcript/language it came from (kept for audit/
// traceability), where it was recorded, and the model's own note on
// whether the transcript was detailed enough.
export interface VisitDocument extends VisitFields {
  // Who recorded this visit — every query must be scoped by this, so
  // an ASHA worker can only ever see/edit her own visits.
  ashaWorkerId: Types.ObjectId;
  createdAt: Date;
  transcript?: string;
  language?: string;
  location?: VisitLocation | null;
  completenessTip?: string;
}

const vitalsSchema = new Schema<Vitals>(
  {
    weightKg: { type: Number, default: null },
    temperatureC: { type: Number, default: null },
  },
  { _id: false },
);

const locationSchema = new Schema<VisitLocation>(
  {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
  },
  { _id: false },
);

const visitSchema = new Schema<VisitDocument>({
  ashaWorkerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // Clinical fields — shape mirrors shared's VisitFields.
  patientName: { type: String, default: '' },
  visitType: { type: String, enum: [...VISIT_TYPES, ''], default: '' },
  vitals: { type: vitalsSchema, default: () => ({ weightKg: null, temperatureC: null }) },
  symptoms: { type: [String], default: [] },
  medicationsGiven: { type: [String], default: [] },
  nextFollowUpDate: { type: String, default: null },
  notes: { type: String, default: '' },

  // Record metadata — not part of the shared model, same as before.
  createdAt: { type: Date, default: Date.now },
  transcript: { type: String },
  language: { type: String },
  location: { type: locationSchema, default: null },
  completenessTip: { type: String },
});

export type VisitHydratedDocument = HydratedDocument<VisitDocument>;

export const VisitModel = model<VisitDocument>('Visit', visitSchema);
