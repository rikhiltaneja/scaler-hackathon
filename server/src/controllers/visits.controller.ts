import type { Request, Response, NextFunction } from 'express';
import type { VisitFields } from 'shared';
import { extractStructuredVisit } from '../services/llmExtraction.service.js';
import {
  addVisit,
  getAllVisits,
  getVisitById,
  updateVisit as updateVisitRecord,
  type VisitLocation,
} from '../data/visitsStore.js';

// POST /api/visits/extract
// Takes a raw speech transcript and returns a structured draft visit
// record for the ASHA worker to review before submitting.
export async function extractVisit(req: Request, res: Response, next: NextFunction) {
  try {
    const { transcript, language } = req.body as { transcript?: string; language?: string };
    if (!transcript || !transcript.trim()) {
      return res.status(400).json({ error: 'transcript is required' });
    }

    const extracted = await extractStructuredVisit(transcript, { language });

    res.json({ transcript, language: language || 'en', extracted });
  } catch (err) {
    next(err);
  }
}

// POST /api/visits
// Persists a (possibly worker-edited) structured visit record, owned by
// the authenticated worker. Location is only ever attached here, at
// save time — it's never part of the /extract request, so it's never
// sent to the LLM.
export async function createVisit(req: Request, res: Response, next: NextFunction) {
  try {
    const { transcript, language, location, extracted } = req.body as {
      transcript?: string;
      language?: string;
      location?: VisitLocation | null;
      extracted?: VisitFields & { completenessTip?: string };
    };
    if (!extracted) {
      return res.status(400).json({ error: 'extracted visit data is required' });
    }

    const visit = await addVisit({
      ashaWorkerId: req.userId as string,
      transcript,
      language,
      location,
      ...extracted,
    });
    res.status(201).json(visit);
  } catch (err) {
    next(err);
  }
}

// GET /api/visits?limit=10
// Only the authenticated worker's own visits — never all visits.
export async function listVisits(req: Request, res: Response, next: NextFunction) {
  try {
    const parsedLimit = Number(req.query.limit);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : undefined;
    res.json(await getAllVisits(req.userId as string, limit));
  } catch (err) {
    next(err);
  }
}

// GET /api/visits/:id
export async function getVisit(req: Request, res: Response, next: NextFunction) {
  try {
    const visit = await getVisitById(req.params.id as string, req.userId as string);
    if (!visit) return res.status(404).json({ error: 'Visit not found' });
    res.json(visit);
  } catch (err) {
    next(err);
  }
}

// PUT /api/visits/:id
// Edits an already-stored visit's clinical fields. Only those fields
// are accepted — see updateVisit() in the store for what's protected.
// Scoped to the authenticated worker, same as every other visit query.
export async function updateVisit(req: Request, res: Response, next: NextFunction) {
  try {
    const { extracted } = req.body as { extracted?: VisitFields };
    if (!extracted) {
      return res.status(400).json({ error: 'extracted visit data is required' });
    }

    const visit = await updateVisitRecord(req.params.id as string, req.userId as string, extracted);
    if (!visit) return res.status(404).json({ error: 'Visit not found' });
    res.json(visit);
  } catch (err) {
    next(err);
  }
}
