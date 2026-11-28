// Mongo-backed store (Mongoose). The exported function names/shapes
// are unchanged from the earlier in-memory version, so controllers
// elsewhere didn't need to change — only this module's internals did.

import type { VisitFields } from 'shared';
import { VisitModel, type VisitDocument, type VisitHydratedDocument } from '../models/visit.model.js';

export type { VisitLocation } from '../models/visit.model.js';

// What a persisted visit looks like once fetched back — same shape as
// VisitDocument, but with a string id and an ISO createdAt instead of
// Mongo's ObjectId/Date, matching what the client already expects.
export interface VisitRecord extends Omit<VisitDocument, 'createdAt'> {
  id: string;
  createdAt: string;
}

export type NewVisitRecord = Omit<VisitDocument, 'createdAt'>;

function toVisitRecord(doc: VisitHydratedDocument): VisitRecord {
  return {
    id: doc._id.toString(),
    createdAt: doc.createdAt.toISOString(),
    patientName: doc.patientName,
    visitType: doc.visitType,
    vitals: doc.vitals,
    symptoms: doc.symptoms,
    medicationsGiven: doc.medicationsGiven,
    nextFollowUpDate: doc.nextFollowUpDate,
    notes: doc.notes,
    transcript: doc.transcript,
    language: doc.language,
    location: doc.location,
    completenessTip: doc.completenessTip,
  };
}

export async function addVisit(visitData: NewVisitRecord): Promise<VisitRecord> {
  const doc = await VisitModel.create(visitData);
  return toVisitRecord(doc);
}

export async function getAllVisits(): Promise<VisitRecord[]> {
  const docs = await VisitModel.find().sort({ createdAt: -1 });
  return docs.map(toVisitRecord);
}

export async function getVisitById(id: string): Promise<VisitRecord | undefined> {
  const doc = await VisitModel.findById(id).catch(() => null);
  return doc ? toVisitRecord(doc) : undefined;
}

// Only the clinical fields are editable here, explicitly whitelisted —
// createdAt/transcript/language/location/completenessTip stay as they
// were, regardless of what else the request body might contain.
export async function updateVisit(
  id: string,
  fields: VisitFields,
): Promise<VisitRecord | undefined> {
  const doc = await VisitModel.findByIdAndUpdate(
    id,
    {
      patientName: fields.patientName,
      visitType: fields.visitType,
      vitals: fields.vitals,
      symptoms: fields.symptoms,
      medicationsGiven: fields.medicationsGiven,
      nextFollowUpDate: fields.nextFollowUpDate,
      notes: fields.notes,
    },
    { new: true },
  ).catch(() => null);
  return doc ? toVisitRecord(doc) : undefined;
}
