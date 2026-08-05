// An eKYC onboarding journey as a transition table.
export const TRANSITIONS = {
  started: { start_capture: "document_capture" },
  document_capture: { document_captured: "document_check", abandoned: "abandoned" },
  document_check: { document_ok: "selfie", document_bad: "document_capture", document_suspect: "manual_review" },
  selfie: { selfie_captured: "liveness", abandoned: "abandoned" },
  liveness: { liveness_pass: "face_match", liveness_fail: "selfie", liveness_suspect: "manual_review" },
  face_match: { match: "screening", no_match: "rejected", match_uncertain: "manual_review" },
  screening: { clear: "approved", hit: "manual_review" },
  manual_review: { approve: "approved", reject: "rejected" },
  approved: {},
  rejected: {},
  abandoned: {},
};

export function allowedEvents(state) {
  return Object.keys(TRANSITIONS[state] || {}).sort();
}

export function nextState(state, event) {
  if (!(state in TRANSITIONS)) return { ok: false, state, error: `unknown state '${state}'` };
  const target = TRANSITIONS[state][event];
  if (target === undefined) return { ok: false, state, error: `event '${event}' is not allowed in state '${state}'` };
  return { ok: true, state: target, error: null };
}

export function runEvents(events, start = "started", maxRetries = 3) {
  let state = start;
  const path = [start];
  const visits = {};
  for (let i = 0; i < events.length; i++) {
    const step = nextState(state, events[i]);
    if (!step.ok) return { ok: false, final: state, path, error: step.error, failed_at: i };
    state = step.state;
    visits[state] = (visits[state] || 0) + 1;
    if ((state === "document_capture" || state === "selfie") && visits[state] > maxRetries + 1) state = "manual_review";
    path.push(state);
  }
  return { ok: true, final: state, path, error: null, terminal: Object.keys(TRANSITIONS[state]).length === 0 };
}
