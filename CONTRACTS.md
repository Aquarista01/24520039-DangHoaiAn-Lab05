# Shared contracts

Each reel has a stable 24-character hexadecimal _id, title, player, tag, tournamentStage, description, videoUrl, fps, verticalRecoilDeg and numeric endorsements. The fixture represents fictional measurements.

App state starts at theme dark, activeTab reels, filterTag and playerFilter empty, currentPage 1, pageSize 6 and evidenceList an array. Actions carry {type, payload}. UPDATE_ENDORSEMENT accepts {_id, endorsements}. Filter and size transitions reset the page. The archive accepts {state, dispatch}; it clamps the displayed page against current inputs.

ReelsFeed accepts {items, onEndorse}. onEndorse(id) resolves to the updated document. PATCH /api/v2/reels/:id/endorse accepts an empty body, increments once and returns that document. GET collection returns an array. GET by ID returns one document. API errors use {error: string}. Increment is non-idempotent.

Sprint 1 connects provider and archive. Sprint 2 connects feed and REST service through a local adapter. Neither adapter belongs on main.
