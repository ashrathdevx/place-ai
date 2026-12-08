# Place AI: Midnight DSA workspace

Open /visualize for the grouped topic library. Search across all 39 topics, or expand a group's additional entries. Selecting a topic opens a deep-linkable workspace with the sections Definition → Worked example → Logic & code → Execution map. The original 16 Learn pages remain available; each opens its corresponding simulation. Visualize follows the site’s Light/Dark toggle without resetting the current step. The visualization distinguishes comparison, updates, active visits, current range, confirmed results and ruled-out values using text labels as well as color. No plan, fees, subscriptions, AI keys, arbitrary-code execution, or network compute were added.

## Files and architecture

- assets/visual-engine.js: deterministic traces and input parsers. Playback moves through independent snapshots, not through a mutable running algorithm.
- assets/visual-lessons.js: definitions, worked examples, logic and C++ snippets or pseudocode for every topic.
- assets/visual-registry.js: 39 entries, topic metadata, example inputs, costs, pseudocode mappings, notes and comparison compatibility.
- assets/visual-workspace.js and assets/visual-workspace.css: panels, controls, search and deep links, examples, complexity graphs, local progress, comparison, rendering and the game-world color theme.
- assets/app.js: lazy route loading and recovery UI.
- assets/dsa-notes.js: original lesson links and revised explanations, including storage duration, pointer indirection, C strings and binary search.
- server.mjs: local asset routing. scripts/build-netlify.mjs adds the four static workspace assets in the local Netlify checkout.
- assets/visual-workspace.test.js and scripts/visual-workspace-smoke.mjs: engine and browser coverage.

## Topics

C++ storage/lifetime and pointers; array traversal, insertion, deletion, linear and binary search, prefix sums, two pointers, sliding window and Kadane; insertion, bubble, merge and heap sort; singly/doubly linked lists and reversal; stack, queue, circular buffer, postfix; matrix traversal/search and hourglass sums; three tree traversals and min-heap insertion; BFS, DFS, Dijkstra and adjacency matrices; linear probing and combinations.

## Validation and behavior

Numeric arrays accept up to 24 signed whole numbers with absolute value at most 999. Lists and trees use smaller bounds to keep the canvas readable. Grids must be rectangular and at most 6 × 6. Search and two pointers validate sort order; staircase search validates both axes. Graphs use vertices A through H, up to 20 edges, no self-loops, and optional positive integer weights for Dijkstra. The postfix evaluator validates its tokens, arity and numeric results. Snapshots are bounded at 2,500; editing or switching topics stops playback. Share links carry only the topic and entered visualization values.

## What is not in this release

The generator uses built-in templates, not free-form AI. Studio supports format-specific editors and graph node arrangement; it is not an unrestricted pointer or tree editor. Practice links appear only when a matching Arena problem exists. Progress, bookmarks, and saved setups live on this browser, not an account. Time/space classes describe algorithms; teaching steps are not benchmark timings. Some topics do not have meaningful like-for-like comparisons. Server judge and compiler behavior are untouched.

## Verification

Engine checks cover every registered topic and example, plus expected results and invalid inputs. Chrome checks cover every topic route and Learn link, keyboard search, stepping and rewinding, custom input, comparison, generation, local state, replay, and responsive behavior. The existing website checks cover navigation, homepage, lessons, Practice, Compiler, profile, and Placements.


Design reference: the numbered, jumpable step pattern from [21st.dev’s Stepper](https://21st.dev/%40sudharshanpanidev/components/stepper), implemented in the existing browser workspace without adding a dependency.

## Topic coding

The Code tab uses C17 or C++20 (default), with separate locally saved drafts for each topic and language. Each of the 39 topics has standard-input/standard-output scenarios and a custom input option. Browser-hosted Clang compiles the program once, then a separate fresh WASI worker runs each selected case. The guest receives only in-memory stdin/stdout/stderr and cannot access host directories, page APIs, or sockets. Compilation, memory, output, and runtime are bounded. C++ exceptions are disabled in this WASI build.

The editor and compiler load only when needed. The first run downloads about 26 MB of compressed compiler assets, served by the site and cached by version. Runs do not use Docker, a cloud judge, or a source-upload endpoint. Output checks do not verify asymptotic complexity or enforce a particular implementation. The earlier JavaScript drafts are not interpreted as native code. The original Arena judge is unchanged.

Toolchain sources: [YoWASP Clang/LLD](https://github.com/YoWASP/clang), [LLVM / Clang license](https://github.com/llvm/llvm-project/blob/main/LICENSE.TXT), and [browser_wasi_shim](https://github.com/bjorn3/browser_wasi_shim). Dependencies and integrity hashes are pinned in the lockfile.

Color in the boxes identifies value bands. Borders, markers and text labels indicate the current operation separately.

## Start here: DSA basics

The topic library starts with Indexing, Time Complexity, Space Complexity, and Constraints. The indexing exercise reads a clicked cell or demonstrates invalid positions; the other three use a keyboard-accessible live input-size slider with exact counts and a fixed logarithmic comparison scale. Counts include a labeled model budget, not an estimated runtime. Changed inputs carry into C or C++ practice. Every definition has a short takeaway, and each visualization puts the current explanation above the diagram.

## Generated examples and styles

Generate Visual supports all 39 topics. Choose an algorithm, variation, and appearance, with an optional description that requests a supported topic and size. Seeded local templates create and validate inputs through the same topic engine used for playback; rerolls avoid repeating the last input where the requested constraints allow a different input. Editing a valid input updates the diagram immediately, and invalid drafts cannot run. Appearance changes do not change the algorithm or input. A generated example can be shared by link or applied to playback and coding practice.

The four thumbnails are locally drawn with Pillow 12.2.0. Regenerate the assets with python scripts/draw-generator-styles.py in an environment with that version installed. The interactive SVG and tiles are rendered in the browser; there are no AI requests or Python runtime downloads.

### Diagram formats, separate from color palettes

Auto picks a compatible layout. Indexed blocks, signed bars, and original/current rows reuse the exact same sorting events. Tree diagrams can be vertical, sideways, or paired with the live call stack. Graphs can be a node map, a hop-layer map, or an exact weighted/directed adjacency matrix. Containers and complexity models expose their own formats. Unrelated formats are excluded.

Generate changes validated input. Remix changes only the representation. Play this example loads the exact preview frame and format without starting playback. The reveal animates the resolved structure, connections, and labels in that order, and skips motion under the system’s reduced-motion preference. All data and rendering stay local to the browser.
