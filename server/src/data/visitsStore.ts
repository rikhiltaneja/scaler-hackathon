// Mongo-backed store (Mongoose). The exported function names/shapes
// are unchanged from the earlier in-memory version, so controllers
// elsewhere didn't need to change — only this module's internals did.
//
// Every read/write is scoped by ashaWorkerId at the query level — not
// as an app-level check after fetching — so a worker can never read or
// edit another worker's visit, even by guessing an id.

import type { VisitFields } from 'shared';
import { VisitModel, type VisitDocument, type VisitHydratedDocument } from '../models/visit.model.js';

export type { VisitLocation } from '../models/visit.model.js';

// What a persisted visit looks like once fetched back — same shape as
// VisitDocument, but with a string id and an ISO createdAt instead of
// Mongo's ObjectId/Date, and without ashaWorkerId (the client has no
// need to see it — ownership is implicit and enforced server-side).
export interface VisitRecord extends Omit<VisitDocument, 'createdAt' | 'ashaWorkerId'> {
  id: string;
  createdAt: string;
}

// Callers always have the owner's id as a plain string (from the JWT);
// Mongoose casts it to ObjectId at the DB layer.
export type NewVisitRecord = Omit<VisitDocument, 'createdAt' | 'ashaWorkerId'> & {
  ashaWorkerId: string;
};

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

export async function getAllVisits(ashaWorkerId: string, limit?: number): Promise<VisitRecord[]> {
  let query = VisitModel.find({ ashaWorkerId }).sort({ createdAt: -1 });
  if (limit) query = query.limit(limit);
  const docs = await query;
  return docs.map(toVisitRecord);
}

export async function getVisitById(
  id: string,
  ashaWorkerId: string,
): Promise<VisitRecord | undefined> {
  const doc = await VisitModel.findOne({ _id: id, ashaWorkerId }).catch(() => null);
  return doc ? toVisitRecord(doc) : undefined;
}

// Only the clinical fields are editable here, explicitly whitelisted —
// createdAt/transcript/language/location/completenessTip stay as they
// were, regardless of what else the request body might contain.
export async function updateVisit(
  id: string,
  ashaWorkerId: string,
  fields: VisitFields,
): Promise<VisitRecord | undefined> {
  const doc = await VisitModel.findOneAndUpdate(
    { _id: id, ashaWorkerId },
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
