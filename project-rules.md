# Engineering rules

Use React 19 functional components, createRoot, StrictMode, JavaScript modules, native HTML, Vite and CSS. Use Express 5 and Mongoose 8 in the service branch. Keep each exercise independently runnable from the common ancestor.

- Reducers are deterministic and immutable. Separate state and dispatch subscriptions. Verify theme isolation by counting actual renders.
- Derive filtering and pagination during render. Key list items by stable document ID. Use effects for external resources and clean up subscriptions, media and pending reads.
- Provide semantic names, keyboard focus, 44px controls, fluid layouts and reduced motion. Treat telemetry as demonstration data.
- Render text through JSX. Keep credentials on the server. Accept only specified API inputs and return sanitized errors.
- Avoid legacy callbacks, deprecated connection flags, DOM injection, legacy React APIs, UI frameworks and unnecessary state.
- Define contracts and failing checks before each functional slice. Inspect diffs, run relevant checks, commit real changes atomically and record measured results. Keep integration adapters local.

## Exercise-specific constraints

Keep EvidenceGrid controlled by state and dispatch props. Derive the bounded page from the current list on every render. Use container width for grid columns and stable IDs for cards.
