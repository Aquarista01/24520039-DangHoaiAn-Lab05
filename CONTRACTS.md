# Homework 2 · dual interface contract

Express GET /api/v2/reels returns {reelId,player}[] and /:id/telemetry or /:id/timeline returns demo values and UTC evidence minus scenario time in ms (null with a warning if missing). Limit 100 reads per IP per minute in one process. No POST, external publishing or credentials. Untrusted JSON is strictly parsed.

queryEvidenceTelemetry and compareBanTimeline take only reelId. draftCommunityAppeal adds verifiedData with exactly fps, verticalRecoilDeg and syncOffsetMs. Check against the application fixture before preparing immutable plain text. All tools return {ok,data} or {ok:false,error}. No model-supplied prose or actions. Explicit client callback and affirmative human choice are both required for agent staging. Human manual mode uses a separate native HTML dialog. Reject missing consent, cancellation, unmount or timeout. Agent reads never dispatch.

Target feature-detected navigator.modelContext, Chrome document.modelContext and draft window.toolManager, one registry per owner. Use explicit removal where provided or AbortSignal. See https://developer.chrome.com/docs/ai/webmcp/imperative-api and https://webmachinelearning.github.io/webmcp/ . Neither current document promises requestUserInteraction. Do not synthesize it for native agents.
