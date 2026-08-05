import { runEvents } from "../src/index.js";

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
