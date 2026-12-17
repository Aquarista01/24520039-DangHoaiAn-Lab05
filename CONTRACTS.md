# Homework 3 · communication contracts

React session boundary resets all state on logout or UID change. AppProvider splits reducer subscriptions. RoomSelector owns navigation and mobile drawer focus. ChatWorkspace combines chronological history with incoming messages and POST responses by stable _id. Subscribe before refreshing, abort outdated history and refresh after reconnect. One Pusher client per authenticated session. Never depend on messages in a socket effect.

GET /api/health is public. Verified Firebase bearer required for GET /api/rooms, GET and POST /api/rooms/:roomId/messages and POST /api/pusher/auth with socket_id and channel_name. Every authenticated member may join either listed room. Deny unknown rooms. Body is exactly {text} trimmed to 1–1000 characters. The server derives identity and role. Return JSON, 200 read, 201 insert, 400 invalid, 401 authentication, 403 scope, 500 unexpected. History contains the latest 100 messages. No automatic resend.

Single Node process runs one insert-only MongoDB Change Stream and awaits Pusher trigger on private-room-<roomId>, event message. Retry with bounded backoff. Deduplicate in the browser. No exactly-once guarantee. Test local protocol and Auth Emulator independently of paid infrastructure.
Render deploys one Free Node web service from hw3-realtime-chat. The build maps nine dashboard settings to six public Firebase and Pusher fields. Atlas SRV requires a named database on mongodb.net, SCRAM and enforced TLS. Live writes are opt-in on a dedicated lab service after interactive Google login. Local tests and public verification remain separate.

## Railway fallback

Use the existing Node 24 Dockerfile for a single web service. Only public Vite settings may enter the build. Use the image entry point and probe /api/health so an unavailable MongoDB watcher blocks rollout. Bound crash retries. Keep Atlas access restricted to verified egress addresses. Hosting remains blocked without a verified network path and provider credentials.

The live verifier accepts a single HTTPS service label on onrender.com or up.railway.app. Reject credentials, explicit ports, other hosts, nested subdomains, paths beyond / and query or fragment data.
