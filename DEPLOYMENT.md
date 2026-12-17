# Deploy HW3 with Atlas Free, Firebase Spark and Pusher Sandbox

**LIVE** — [Open HW3](https://lab05-chat-24520039-v6gc.onrender.com/) · [API readiness](https://lab05-chat-24520039-v6gc.onrender.com/api/health) · [Verification](VERIFICATION_REPORT.md#public-render-verification). Render deployed commit `611b52f` from `hw3-realtime-chat` on 2026-12-17 UTC. The Free web service and Free Atlas cluster run in Singapore. Firebase Google sign-in is enabled. Pusher accepted a signed read-only API request. The live checks did not sign in or send messages.

One Node service serves the production React build, API and MongoDB insert watcher. Use a dedicated lab database. Any authenticated Google user who signs in can read and post to either room. Use sample messages only.

[Render Free](https://render.com/docs/free) can sleep after 15 minutes without inbound traffic. Browser WebSockets go to Pusher, so a connected browser does not keep this server running. The watcher pauses during sleep. A cold start can take about a minute. MongoDB persists messages and the client reloads recent history on subscription. Use this deployment for demonstrations. It does not provide an always-on production SLA.

Stay within free quotas. Use a dedicated Render Hobby workspace without a payment method and no paid add-ons. Choose only a Free instance. Stop if a provider requires billing, a paid resource or an upgrade. Do not paste credentials in tickets, commits or chat.

## Existing service

For a demo, use the public link above. To update the deployment, use the existing service in Render and verify the intended branch and commit before choosing Manual Deploy. Auto-deploy and Blueprint Auto Sync are off. Avoid creating a second watcher. Keep the two Atlas IP entries current if Render changes its outbound ranges.

The following setup steps apply to a fresh installation or credential rotation. The [Railway fallback](#railway-free-fallback) is unused.

## 1. Collect the nine dashboard inputs

| Render key | Value |
|---|---|
| MONGODB_URI | Private Atlas SRV URI including the database name |
| FIREBASE_PROJECT_ID | Firebase web config projectId |
| VITE_FIREBASE_API_KEY | Firebase web config apiKey |
| VITE_FIREBASE_AUTH_DOMAIN | Firebase web config authDomain, normally PROJECT_ID.firebaseapp.com |
| VITE_FIREBASE_APP_ID | Firebase web config appId |
| PUSHER_APP_ID | Channels app_id |
| PUSHER_KEY | Channels key |
| PUSHER_SECRET | Private Channels secret |
| PUSHER_CLUSTER | Channels cluster, e.g. ap1 |

- [Atlas](https://cloud.mongodb.com/) — reuse the existing HW3 [Free cluster](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) in Singapore. For a fresh installation, create a dedicated project and a single Free cluster. Under Database & Network Access, create a database user with password authentication and readWrite scoped to the lab05 database. Restrict the user to this cluster. Under Connect → Drivers choose Node.js and copy the SRV string. Replace the credentials locally, percent-encoding reserved characters in the username or password. Insert lab05 between the slash and the question mark, as in `…@CLUSTER.mongodb.net/lab05?retryWrites=true&w=majority`. Substitute the actual Atlas hostname. Keep TLS enabled. No seed is necessary. The IP access list is configured in step 3.
- [Firebase](https://console.firebase.google.com/) — create a [Spark](https://firebase.google.com/pricing) project without Cloud Billing. Add a [Web app](https://firebase.google.com/docs/web/setup) and open its Firebase configuration. No Firebase Hosting, Firestore or storage is required. Under Authentication → Sign-in method, [enable Google](https://firebase.google.com/docs/auth/web/google-signin), choose the support email and save. Keep the Firebase authDomain. The server checks [ID tokens using the project ID](https://firebase.google.com/docs/auth/admin/verify-id-tokens) and Google's public signing certificates. No private service account key is requested for this verification-only flow. Do not set FIREBASE_AUTH_EMULATOR_HOST.
- [Pusher](https://dashboard.pusher.com/) — choose [Channels Sandbox](https://pusher.com/channels/pricing/), create an app, select Singapore ap1 if available, require TLS and leave client events disabled. Copy the four values from [App Keys](https://pusher.com/docs/channels/getting_started/javascript/). The public key and cluster reach the browser. The secret stays on the server.

## 2. Deploy the Blueprint

Use [Open HW3 in Render](https://render.com/deploy?repo=https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05/tree/hw3-realtime-chat) or select New → Blueprint in [Render](https://dashboard.render.com/). Authorize access to Aquarista01/24520039-DangHoaiAn-Lab05 only. Choose the **hw3-realtime-chat** branch and **render.yaml** at its root. Review the [Blueprint](https://render.com/docs/infrastructure-as-code) plan. It must contain one Free Node web service in Singapore, with no other resources. Enter the nine variables directly in the secure prompts. Choose Deploy Blueprint. Use a single service if one was already created through a connected workspace.

The Blueprint installs dev dependencies for Vite and runs node scripts/renderBuild.js. This maps the public Firebase project ID and Pusher key and cluster to Vite fields. It excludes the database URI, Pusher secret and unknown VITE_ keys. Keep VITE_API_BASE_URL unset for same-origin requests. FRONTEND_ORIGIN defaults to Render's HTTPS RENDER_EXTERNAL_URL. The start command runs node server/start.js. The health route is /api/health. Branch auto-deploy is off. Use Manual Deploy → Deploy latest commit after updating settings. Turn off Blueprint Auto Sync too if you want to review future YAML changes before applying them.

## 3. Finish network access and OAuth

1. In the Render service, select [Connect → Outbound](https://render.com/docs/outbound-ip-addresses). Add each listed outbound range to the Atlas [IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/) as a separate entry. These ranges are shared. Keep database credentials private and permissions narrow. Avoid 0.0.0.0/0. If the initial deployment timed out before you added the ranges, deploy the latest commit again after the entries become active.
2. Copy the actual public hostname assigned by Render. In Firebase Authentication → Settings → [Authorized domains](https://firebase.google.com/docs/auth/faq-and-troubleshooting), add only that hostname, without https:// or a path. If OAuth is in testing mode, allow the intended test accounts. Restrict any HTTP-referrer-limited Firebase web key to the required app and auth origins.
3. Check that the deployed branch and commit match GitHub. The health check confirms MongoDB and change-stream readiness. It cannot confirm external Google or Pusher authorization.

## 4. Verify from Windows PowerShell

Use Node 24, Edge, the project root and the actual service URL. The first command group sends no messages.

~~~powershell
npm.cmd ci
$origin = Read-Host 'Paste the service HTTPS origin'
npm.cmd run test:live -- $origin
~~~

For a dedicated test room database only, this optional check opens two isolated browser windows. Sign in manually with a different test account in each. The check writes two labeled samples, verifies delivery, room switching, history after reload and sign-out. It leaves both samples in the database. No password, token or browser storage export is required.

~~~powershell
npm.cmd run test:live -- $origin --write-samples
~~~

If Google disallows the automated browser, use two normal browser profiles for manual verification. Confirm one active Pusher WebSocket per tab in DevTools, isolation and no duplicate messages after 21 sends. A local emulator pass does not establish live delivery. Record only sanitized results and the public URL.

## Railway Free fallback

Use this path instead of steps 2 and 3 if Render sign-in is unavailable. It uses the same Atlas cluster, Firebase project and Pusher app. Run **one** copy of the watcher across all providers.

1. Check [Railway Free and trial limits](https://docs.railway.com/pricing/free-plan). Use a free workspace without a payment method. A limited trial can block outbound MongoDB connections. The watcher can consume credits even when the chat is idle. The service can stop when credits run out.
2. Confirm an outbound path to Atlas before sharing credentials. Railway [static outbound IPs](https://docs.railway.com/networking/static-outbound-ips) require Pro. For a short demo, use only a verified current service egress address with a temporary /32 Atlas entry. The address can change. Do not use the public HTTP domain's IP, a laptop IP or 0.0.0.0/0. If you cannot verify a narrow range, **stop here**. Keep the cluster locked and use a host with documented outbound ranges when available.
3. Create an empty project and add one service. Select the GitHub repo and the **hw3-realtime-chat** branch before deploying. Use the repo root, one replica, no volume and no extra database. [Railway configuration](https://docs.railway.com/config-as-code/reference) reads railway.json. Keep the Dockerfile start command and the /api/health check. Leave PORT to the platform.
4. In service settings, open [Public Networking](https://docs.railway.com/networking/public-networking) and choose **Generate Domain**. Add only the generated hostname to Firebase Authentication → Settings → Authorized domains. Use the Firebase project authDomain for the client.
5. Add all nine inputs from step 1 above in service Variables. Add the following [same-service references](https://docs.railway.com/variables) and leave VITE_API_BASE_URL unset. The [Dockerfile](https://docs.railway.com/builds/dockerfiles) accepts only public client settings as build arguments. Never prefix MONGODB_URI or PUSHER_SECRET with VITE_.

~~~dotenv
FRONTEND_ORIGIN=https://${{ RAILWAY_PUBLIC_DOMAIN }}
VITE_FIREBASE_PROJECT_ID=${{ FIREBASE_PROJECT_ID }}
VITE_PUSHER_KEY=${{ PUSHER_KEY }}
VITE_PUSHER_CLUSTER=${{ PUSHER_CLUSTER }}
~~~

6. Review the branch, plan, domain and variables, then deploy. Rebuild after any public config change. Require HTTP 200 on /api/health and run step 4 with the assigned HTTPS origin. Recheck Atlas access on each redeploy. Remove temporary entries when the demo ends.

## Other hosting options

For non-Render hosts use .env.example, explicit FRONTEND_ORIGIN and all public VITE_ settings, a long-running Node 24 service with HTTPS and a single watcher. Build with npm ci --include=dev and npm run build. Run npm start with backend secrets provided at runtime. For Docker, pass only public VITE_ settings as build arguments and secrets through the host at runtime. Probe /api/health for 200, allow shutdown cleanup, and roll back the build without deleting messages if checks fail.

### MongoDB compatibility

The lab pins Mongoose 8.24.15, MongoDB driver 7.10.1 and BSON 7.4.0 via scoped overrides. The driver includes the [SRV](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) and [OIDC](https://github.com/advisories/GHSA-c5cf-gf4q-92vj) fixes. The versions exceed Mongoose 8's declared driver and BSON ranges. The app's tests cover its own paths only. Keep the lockfile, repeat tests and audit on version changes, and verify the target cluster before release. The Render build requires the restricted Atlas SRV format. Non-Render replica setups may use explicit hosts and SCRAM.
