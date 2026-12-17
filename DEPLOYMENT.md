# Deploy one persistent chat service

**NOT DEPLOYED**. No authorized cloud host, Atlas URI, Firebase project credentials or Pusher Channels application were available. There is no public URL. A single always-on Node 24 process hosts the static Vite bundle, API and one MongoDB Change Stream. Do not enable autoscaling, multiple worker processes or short-lived serverless execution without coordinating publishers.

## Provision

1. Choose an existing persistent Node host with managed HTTPS, WebSocket-capable client networks and outbound TLS. Assign the final HTTPS origin. Route / and /api to the same service. Set PORT from the platform and FRONTEND_ORIGIN to the exact origin without a trailing slash. Set NODE_ENV=production. No wildcard CORS.
2. Use a dedicated MongoDB Atlas database or replica set. Grant only the app database read/write, index creation and change stream access. Allowlist host egress. Store the connection including database in MONGODB_URI. The service checks topology, initializes its index and watches inserts. Both rooms are code-defined. No seed is needed.
3. Register a Firebase web app. Enable Google in Authentication, configure the OAuth consent screen and add the deployed host to authorized domains. Set FIREBASE_PROJECT_ID. Use Application Default Credentials through the host identity or mount a read-only service account file outside the app and set GOOGLE_APPLICATION_CREDENTIALS to its absolute path. Never set FIREBASE_AUTH_EMULATOR_HOST. [Firebase token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens) and [emulator limitations](https://firebase.google.com/docs/emulator-suite/connect_auth).
4. Create or use a Pusher Channels app. Require TLS and leave client events disabled. Set PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET and PUSHER_CLUSTER at runtime. Subscription requires POST /api/pusher/auth with a verified Google user. [Channel authorization](https://pusher.com/docs/channels/server_api/authorizing-users/). All signed-in members can choose either room.
5. For the frontend build provide VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_AUTH_DOMAIN and VITE_FIREBASE_APP_ID from the web registration. Match VITE_PUSHER_KEY and VITE_PUSHER_CLUSTER to the server app. VITE_API_BASE_URL is blank for same origin, otherwise the API HTTPS origin without /api or trailing slash. Only public configuration may use VITE_. Rebuild after changing it.

## Release and validate

Run from the branch root in PowerShell. Supply the variables in the host configuration or in a private .env for Node. On the host use the build command `npm ci && npm run build` and the startup command `npm start`. Install development dependencies during build. With NODE_ENV already set to production use the explicit install below.

~~~powershell
npm.cmd ci --include=dev
npm.cmd run build
npm.cmd start
~~~

The alternative Dockerfile accepts the same public build arguments and runs as a non-root user. With public build variables already exported in PowerShell:

~~~powershell
docker build --build-arg VITE_API_BASE_URL --build-arg VITE_FIREBASE_API_KEY --build-arg VITE_FIREBASE_PROJECT_ID --build-arg VITE_FIREBASE_AUTH_DOMAIN --build-arg VITE_FIREBASE_APP_ID --build-arg VITE_PUSHER_KEY --build-arg VITE_PUSHER_CLUSTER -t lab05-chat .
~~~

Inject backend secrets at runtime via the host, never as image build arguments. Configure readiness on GET /api/health. Expect HTTP 200 with ok true when MongoDB and the stream are ready, 503 while unavailable. This check does not certify external provider credentials. Set a 40-second startup grace period. Allow SIGTERM cleanup. With FRONTEND_ORIGIN defined locally:

~~~powershell
Invoke-RestMethod "$env:FRONTEND_ORIGIN/api/health"
~~~

Confirm unauthorized requests return 401. Sign in using two independent Google accounts, send disposable sample messages in approved test rooms, verify private subscription authorization, one active WS per tab, scoped delivery, persisted history and sign-out. Check provider dashboards. Stop a failed release and restore the previous build without deleting messages. The local emulator command is exclusively for development.

### Driver constraint

Use a standard mongodb:// URI listing replica hosts, replicaSet and TLS settings explicitly. For Atlas choose the standard connection format. Use SCRAM credentials. This lab pins Mongoose 8 and overrides the bundled Node driver to 6.22.0 for the [timeout fix](https://github.com/advisories/GHSA-77w5-j825-v4qm). This override exceeds Mongoose's default patch range. Direct connection tests exercise the override. The server refuses SRV URIs and explicit non-SCRAM mechanisms to avoid the [SRV](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) and [OIDC](https://github.com/advisories/GHSA-c5cf-gf4q-92vj) paths. These configuration limits do not patch the dependencies. Before a public release, migrate to a supported combination with all driver fixes or obtain a backport, then repeat the tests and npm audit.
