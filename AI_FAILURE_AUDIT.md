# Exercise 1.2 AI failure audit

## A-01 · Environment limitation · resolved for verification

Task: prove concurrent PATCH behavior against an actual database. During the first run of `server/tests/reels.test.js`, the database process exited with code 100 before any assertion could execute. The startup log reported `open: Operation not permitted`. A normal loopback TCP run of the same MongoDB binary with a writable data directory and `--nounixsocket` succeeded. The original invocation supplied the stock local binary; the verified invocation supplied that binary with TCP-only startup through `MONGOMS_SYSTEM_BINARY` and a private `TMPDIR`. No application fix was required. Verification: `npm test`, 4 passed, 50 successful concurrent writes, stored delta 50. Relevant implementation commit: `35c7145`.

## A-02 · Prevented anti-pattern · verified

Task: implement the fixed endorsement mutation in `server/routes/reels.js`. The design review excluded the read/increment/save sequence because two reads can see the same counter. No such faulty application implementation was observed. The route in `35c7145` calls `findByIdAndUpdate` with a server-defined `$inc: { endorsements: 1 }`, returns the updated document and rejects client-supplied quantities. The test in `e3acf66` compares all 50 responses and the final database read. The operation is atomic per document. The endpoint has no deduplication key.

## A-03 · Specification clarification · documented

`runValidators: true` does not give every update operator full document validation. The server fixes the increment to positive one and validates the request separately. The acceptance test rejects a supplied increment, malformed JSON, unsupported body format and invalid identifier. No failed validator or duplicate-vote incident was observed.
