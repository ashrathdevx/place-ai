# Logic Universe review
Baseline a14b0be on main, preserved in backup/pre-logic-universe-a14b0be. Feature branch feature/logic-universe. Local Windows archive matches GitHub blob IDs for all modified existing source files checked before edits. Node 24.24.0. No Docker executable here.
Registry → parse → engine snapshots → workspace transport → diagram and lesson. BFS has a dedicated landing view, use lab=1 for the shared workspace. Code has a separate lifecycle. Static build exports a public practice catalog of 14 and no judge. CI also requires Docker. 
## Baseline and priorities
- npm test passed 128 in 16.16s. npm run verify failed at TypeScript with three missing React DOM declarations and four nullable references in WebGL draw. P1 build, frontend. Install matching types and narrow references inside callback. Retest verify.
- npm run build:arena and static export succeeded after homepage build. P2 deployment, export allowlist omits local fonts referenced by CSS. Include tracked fonts and check requests.
- P2 learning, workspace predict-answer advanced even on wrong guesses. Keep frame for retry. Transport timers lacked visibility handling. Stop both when hidden. Verify state after backgrounding.
- Prior narrow text fix present in CSS. Verify computed paragraph width after fonts load.
- Plan: fix build, preserve current routes and controls, add opt-in scene layer over canonical frames, test identities and replay, integrate with family diagrams, validate static build. Defer release to review.

## Verification at 11a7828
Strict build restored in 55cd234. npm run verify exited 0, 172 tests passed, zero skipped, test duration 16.46s. Homepage build with --base=/home/ and node scripts/build-netlify.mjs passed. Chromium against locally served static output routed /visualize to _pages/site.html. Baseline 404s for Cagliostro and Plata Sans disappeared. No Docker or judge coverage. The phone screenshot showed natural wrapping for Definition and Worked example.
Run BASE_URL=http://127.0.0.1:4173 node scripts/logic-universe-smoke.mjs with Playwright Chromium installed or supply CHROMIUM_PATH. Automated DOM clicks cover opt-in, reset, next, previous, end, reset, opt-out. Reduced motion. Each row below passed these checks and the deterministic snapshot comparison. This does not certify independent algorithm correctness or bespoke animation per topic.
- indexing pass
- time-complexity pass
- space-complexity pass
- constraints pass
- memory pass
- pointers pass
- arrays pass
- array-insert pass
- array-delete pass
- linear-search pass
- binary-search pass
- prefix-sum pass
- two-pointers pass
- sliding-window pass
- kadane pass
- insertion pass
- bubble pass
- merge pass
- heap-sort pass
- linked-list pass
- list-reversal pass
- doubly-linked-list pass
- stack pass
- queue pass
- circular-queue pass
- postfix pass
- matrix-traversal pass
- hourglass pass
- matrix-search pass
- inorder pass
- preorder pass
- postorder pass
- heap pass
- bfs pass
- dfs pass
- dijkstra pass
- adjacency pass
- hash pass
- combinations pass

## Layout
First immediate post-resize check on 360px dark found 366px body. After waiting for fonts and two animation frames, results below are viewport width followed by paragraph and body widths. Transient resize overflow remains a risk.
- light 360 [ 308, 360 ]
- light 390 [ 338, 390 ]
- light 768 [ 550, 768 ]
- light 1024 [ 360, 1024 ]
- light 1280 [ 458, 1280 ]
- light 1440 [ 496, 1440 ]
- light 1920 [ 496, 1920 ]
- dark 360 [ 308, 360 ]
- dark 390 [ 338, 390 ]
- dark 768 [ 550, 768 ]
- dark 1024 [ 360, 1024 ]
- dark 1280 [ 458, 1280 ]
- dark 1440 [ 496, 1440 ]
- dark 1920 [ 496, 1920 ]

## Open work
Stage 1–4 partial. Reuse the original diagrams, inputs, language/code and comparison tools. The new rail uses slot identities except where explicit origins are available. Motion replays the incoming event when seeking, without reversing physics. Dedicated topology transitions, complete object lineage through buffered writes, per-language line mapping and broader experiments remain open. Compare uses canonical counters and the existing validated paired inputs. Test predict retry, compare and the bug exercise manually. Stage 5 needs full browser and assistive technology matrix, performance profiling, independent boundary cases, service and CI tests. Stage 6 remains draft. No production changes. To abandon the feature close the draft and keep main. For a later rollback use the previous known-good deployment and a reviewed revert. No migration required.
