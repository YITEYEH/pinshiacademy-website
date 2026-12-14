import "server-only";
import type { AdvisorCandidateRecord } from "./types";
import raw from "./candidates.json";

export const CANDIDATE_RECORDS: readonly AdvisorCandidateRecord[] =
  Object.freeze(raw.records as AdvisorCandidateRecord[]);
