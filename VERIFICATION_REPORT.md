# Homework 2 · verification

Windows · Node 24.21.0 · npm 11.19.0 · Edge via Playwright. Commands run from the branch root.

| Requirement | Method / command / file | Expected | Observed | Status |
|---|---|---|---|---|
| Build and public files | npm.cmd run build · dist | static resources | 132 modules, llms.txt and robots.txt | PASS |
| Read contracts | npm.cmd test · api.test.js HTTP | valid, missing UTC, unknown ID, 101st denied | 1500 ms, null, 404 and 429 | PASS |
| Structured inputs | tools.test.js · isolated handlers | two read-only, reject forged fields and injection | No writes on invalid payloads or reads | PASS |
| Consent | tools.test.js · injected client | approval once, deny, cancel, timeout, absent | Only explicit dual approval stages | PASS |
| Registry | tools.test.js · test doubles | detect unsupported, duplicate and partial failure | Clean disposal and remount | PASS |
| Native execution | npm.cmd run test:browser · desk.spec.js Edge 159 experimental | 3 native tools, 2 reads, blocked draft, 0 after cleanup | getTools and executeTool confirmed all four conditions | PASS |
| Human UI | desk.spec.js · ordinary Edge | 375/768/1440, no startup errors, Escape, decline, approval | Manual staging worked with native API off | PASS |
| Architecture | Static review of registry, handlers and AppProvider | split context, no POST, strict data | confirmed | PASS |
| Accessibility | Lighthouse 13.9.0 built page in Edge | 95 or higher | 100 | PASS |
| Native positive consent | client.requestUserInteraction | Native approval | No compatible client available | NOT VERIFIED |
| Hosting | Public HTTPS verification | Live URL | Local only | NOT VERIFIED |

6 Node tests, 2 browser tests. Vite stripped two unrecognized optimization comments from Zod during the successful build. The experimental browser was launched by Playwright with --enable-features=WebMCPTesting and --enable-blink-features=WebMCP. No navigator shim was installed. The native execution test uses browser discovery and invocation, not a third-party model.
