# eKYC onboarding flow as a state machine

Model the identity verification journey as explicit states and events, so retries, manual review and dead ends are decided in one place.

## Background

Digital onboarding flows grow organically: capture a document, check it, take a selfie, check liveness, match the face, screen the name. Without a map, retries and edge cases end up scattered over the front end and the back end. This puts the whole journey into one transition table you can read, test and extend.

## The rules it applies

- States: started, document_capture, document_check, selfie, liveness, face_match, screening, manual_review and the three end states approved, rejected and abandoned.
- Events are the outcomes of each step, for example document_ok, liveness_fail or match_uncertain.
- Failing document or liveness checks send the person back to the capture step, and a retry budget (3 by default) turns endless loops into a manual review.
- `run_events` replays a list of events and returns the path, the final state and any invalid event, which makes it handy for tests and for simulating a journey.

## Getting started

Needs Node 18 or newer, no dependencies. From the repository folder:

```bash
cd identity-verification-flow-js
npm test
```

## Example

```js
import { runEvents } from "./src/index.js";

const result = runEvents(
  [
    "start_capture",
    "document_captured",
    "document_ok",
    "selfie_captured",
    "liveness_fail",
    "selfie_captured",
    "liveness_pass",
    "match",
    "clear"
  ],
);
console.log(result);
```

Result:

```json
{
  "ok": true,
  "final": "approved",
  "path": [
    "started",
    "document_capture",
    "document_check",
    "selfie",
    "liveness",
    "selfie",
    "liveness",
    "face_match",
    "screening",
    "approved"
  ],
  "error": null,
  "terminal": true
}
```

Or from the command line:

```bash
node bin/cli.js '["start_capture","document_captured","document_ok","selfie_captured","liveness_fail","selfie_captured","liveness_pass","match","clear"]'
```

## Before you rely on it

- This is a skeleton. Real flows add resume tokens, expiry, consent and audit logging.
- The states and events are a common shape, not a regulatory requirement. Change them to match your own policy.

---

## Related tools

The outcomes that drive this flow (document check, liveness, face match) come from SDK calls: FaceOnLive offers ID document recognition, liveness detection and face recognition.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## Checking it works

There are no test dependencies. Run `node --test`; the cases are data in `test/cases.json`, so adding one is a few lines of JSON.

## License

MIT, see [LICENSE](LICENSE).
