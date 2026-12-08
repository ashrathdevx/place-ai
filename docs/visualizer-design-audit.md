# Place AI Visualizer: usability audit

## What I found and changed

| Priority | What was wrong | What changed |
| --- | --- | --- |
| Critical | Diagrams inherited the site's icon height. In Chrome the inorder SVG was 19 px high with roughly 3 px nodes, even though the canvas itself was wide. The same rule shrank graphs, lists, heaps and the complexity chart. | Diagrams and the complexity chart now keep their proportions and fit the canvas. Long lists can scroll within the canvas rather than shrinking every node or overflowing the page. |
| High | Tree traversal jumped between output values. It did not show entering a call, recording a value or returning to the parent. | Inorder, preorder and postorder now show those three events, highlight the relevant branch, and update a real call stack. |
| High | It was easy to watch a whole trace without checking whether you understood it. | Predict next visit asks learners to choose an actual node and then shows the exact next recording step, with feedback. It is optional. |
| Medium | Comparing traversal orders meant reopening a topic and reentering the input. | Inorder, Preorder and Postorder can be switched on the same tree. The current input is included in the link. |
| Medium | The output sequence was a line of text. Revisiting a specific node meant scrubbing a timeline and guessing. | Numbered output chips jump directly to the matching visit, even when node values repeat. |
| Minor | Screen readers heard the wrong total when two traces had different lengths. A mobile deep link could lead back to the lesson pane instead of the shared input. | The timeline now announces the displayed total, and shared-input links restore the visualization pane on mobile. Color labels describe entering, recording and returning. |

## Research and design judgment

- In [a tree-recursion thread on r/leetcode](https://www.reddit.com/r/leetcode/comments/y6ty0d/did_anyone_have_a_hard_time_to_solve_binary_tree/), a learner asked how to unfold DFS recursion and commenters suggested writing the calls down. A [related discussion](https://www.reddit.com/r/leetcode/comments/v2j9pb) describes tracing the stack and annotating inputs and returns. These are examples of learner friction, not a representative survey.
- [Wikipedia’s tree traversal overview](https://en.wikipedia.org/wiki/Tree_traversal) helped orient the audit around when each order records a node. The implementation was verified against actual traces, independently of the article.
- [Naps et al., Exploring the Role of Visualization and Engagement in Computer Science Education](https://users.cs.duke.edu/~rodger/jflappapers/Naps2002.pdf) distinguishes watching from answering questions and changing inputs. I used that distinction to prioritize an optional prediction with feedback and a same-input comparison, rather than adding cosmetic motion.
- Quora blocked access, so it was not used as evidence.

## Verification and remaining scope

- Browser checks: fitted trees, heaps, graphs and linked lists at desktop and phone widths; active stack and visible return edge; next-node prediction and reveal; navigation and output jumps; same-input switches; Light and Dark; no horizontal page overflow in the tested cases.
- Regression checks: every one of the 39 topics, the 16 Learn routes, custom inputs, code scenarios, and the local Netlify build.
- The tree input still uses a dense level-order array. Arbitrary missing-child trees and learner usability testing are not part of this update. No public deployment was made.

