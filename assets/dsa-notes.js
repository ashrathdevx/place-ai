
export const lessons = [
  ['cpp-memory','C++ foundations','Stack, heap & lifetime','A local object normally has automatic storage duration: its lifetime ends when control leaves its block. A dynamically allocated object can outlive that block and must have an owner. Stack and heap describe common implementations; storage duration and lifetime are the C++ guarantees.','In { int score = 12; auto total = std::make_unique<int>(42); }, both local objects leave scope at the closing brace. Destruction of total releases the dynamically allocated int automatically.','What does a pointer to a destroyed local object refer to?','A dangling address. Do not dereference it.'],
  ['pointers','C++ foundations','Pointers & structures','A pointer stores an address. &x takes the address of x; *p accesses the object p points to. Only dereference a pointer to a live object. A pointer-to-pointer can let a function change which object the caller’s pointer points to.','With int score = 42; int* p = &score; int** pp = &p;, **pp reads 42. In struct Node { int value; Node* next; };, next stores a link to another node, not another complete Node object.','When can you safely read p->next?','When p points to a live Node.'],
  ['arrays-strings','Arrays & search','Arrays, C strings & indexing','An array stores equal-sized elements contiguously. Its valid indices are 0 through n−1; reading outside that range is undefined behavior. A C string is a sequence of char values ending at the first null character.','For int a[]{2, -3, 8, 1}, the indices are 0–3 and a running sum ends at 8. For char word[] = "cat", the array takes four slots: c, a, t, and the terminating null.','How many characters fit in char word[8] as a C string?','At most seven, with one slot reserved for the terminator.','/arena/problems/array-sum'],
  ['matrices','Arrays & search','Matrices & hourglass sums','Use a row index and a column index. A 3×3 hourglass has three cells in the top row, the center cell, and three cells in the bottom row.','In a 6×6 matrix, a 3×3 window starts at indices 0 through 3 on each axis. That gives 16 starting positions.','What’s a safe starting best sum if all entries can be negative?','Use the first valid sum or the minimum representable value, not zero.'],
  ['search','Arrays & search','Linear & binary search','Linear search checks candidates one at a time. Binary search needs sorted data and discards roughly half of the remaining candidates after every unsuccessful comparison. It takes O(log n) comparisons in the worst case.','To find 17 in [1, 3, 4, 6, 8, 11, 17, 21], linear search checks seven values and binary search checks three. Both reach index 6.','Can you apply binary search directly to [9, 1, 5, 2]?','No. Sort the data first or use linear search.','/arena/problems/binary-search'],
  ['sorting','Arrays & search','Insertion sort','Keep the prefix sorted. Take the next value, shift larger prefix values right, and insert the value into the gap. Insertion sort is O(n²) in the worst case.','Starting with [4, 2, 3], insert 2 before 4; then insert 3 between 2 and 4.','What happens when the input is already sorted?','No values need shifting; the standard implementation takes O(n) time.'],
  ['linked-lists','Linked lists','Singly linked lists','Each node holds a value and the address of the next node. Traversal starts at the head and ends at null. Indexing requires following links.','To insert B between A and C, set B.next to C before pointing A.next to B.','How many next links do you follow to reach index k?','Exactly k if the index exists. Reaching index 0 means you are at the head and follow no links.'],
  ['list-reversal','Linked lists','Reversal & intersections','For reversal, keep previous and current pointers, saving the next node before you change the link. An intersection means two paths reach the same node, not merely equal values.','To reverse A → B → C, point A at null, B at A, then C at B; the new head is C.','Why save the next pointer first?','Reversing the current link would otherwise lose your route to the rest of the list.'],
  ['doubly-linked-lists','Linked lists','Doubly linked lists','A doubly linked node has a previous and a next link. Insertions or deletions can be constant time when you already have the relevant node.','Deleting B from A ↔ B ↔ C means making A.next point to C and C.prev point to A.','What else changes when deleting the head?','Update head, and clear the new head’s previous link if it exists.'],
  ['stacks','Stacks & queues','Stacks','A stack is last in, first out. Push and pop at the same end. This helps track nested expressions and undo operations.','For ([]), push ( then [, match ] against [, then ) against (. The stack ends empty.','Why is ([)] invalid?','When ) appears, the top of the stack is [, which does not match.','/arena/problems/balanced-brackets'],
  ['expressions','Stacks & queues','Infix & postfix expressions','Infix puts operators between operands. Postfix puts operators after operands. To evaluate postfix, pop the right operand first, then the left.','5 2 3 * + becomes 5 + (2 × 3), which is 11.','What is 8 3 − in postfix?','5. Operand order matters for subtraction.'],
  ['queues','Stacks & queues','Queues & circular buffers','A queue is first in, first out. Add at the back and remove from the front. A circular array wraps indices to reuse space.','For capacity 5, advancing index 4 gives (4 + 1) mod 5 = 0.','How can you tell full and empty apart if front equals rear in both cases?','Keep a size counter, or reserve one empty slot.'],
  ['trees','Trees, graphs & counting','Binary trees & traversals','A binary tree has at most two children per node. Preorder visits root first; inorder visits root between subtrees; postorder visits root last.','For root 4 with left child 2 and right child 7: preorder is 4 → 2 → 7, inorder is 2 → 4 → 7, and postorder is 2 → 7 → 4.','Does inorder always yield sorted values?','No. It does for a binary search tree under its ordering rule.'],
  ['graphs','Trees, graphs & counting','Graphs & breadth-first search','A graph consists of vertices and edges. An adjacency list stores neighbors. BFS visits vertices by distance from the start using a queue.','If the only edges are A—B and B—C, BFS starts at A, then visits B at distance 1 and C at distance 2. If you add a direct A—C edge, C also moves into the distance-1 layer.','When should you mark a vertex visited in BFS?','When enqueueing it, to avoid adding it several times.','/arena/problems/shortest-path'],
  ['graph-matrices','Trees, graphs & counting','Graph representations','An adjacency matrix stores whether each pair of vertices is connected and uses O(V²) space. An adjacency list uses O(V+E) space.','An undirected edge between vertices 2 and 5 appears as both matrix[2][5] and matrix[5][2].','Does a directed graph’s adjacency matrix need to be symmetric?','No. One direction can exist without the reverse.'],
  ['counting','Trees, graphs & counting','Counting & combinations','Use permutations when order matters and combinations when it does not. Pascal’s identity counts selections by whether they include a designated item.','From A, B, C, and D you can pick six unordered pairs: AB, AC, AD, BC, BD, CD. If first and second positions are different, each pair has two orders, giving twelve arrangements.','Why is choosing two teammates different from ranking two finishers?','Teammate order is irrelevant; finish order matters.'],
];
// Separate terms that are easy to confuse. Keep examples and self-checks below.
const breakdown = {
  'cpp-memory': [
    ['Object lifetime', 'The time during which an object exists and can be used. A pointer can still hold its old address after the object is destroyed, but you cannot read through it.'],
    ['Automatic vs. dynamic storage', 'A normal block-local object is destroyed when execution leaves its block. A dynamically allocated object can live longer. An owner such as std::unique_ptr releases it automatically. Stack and heap are typical storage locations, not the lifetime rules themselves.'],
  ],
  pointers: [
    ['Pointer', 'A variable that stores an address. &score gives the address of score; *p reads the object at the address stored in p, if that object is still alive.'],
    ['Pointer to a pointer', 'A pointer that stores the address of another pointer. If pp points to p, then *pp is p and **pp reaches the object that p points to.'],
    ['Structure', 'A type that groups named fields. A linked-list node groups a value with a next pointer. It stores the next node’s address, not another whole node.'],
  ],
  'arrays-strings': [
    ['Array', 'A row of elements of the same type stored next to each other. For n elements, valid indexes run from 0 to n − 1. An index is a position; the value is what is stored there.'],
    ['C string', 'A sequence of char values ending at the first null character. An array needs one extra slot for that terminator. The terminator marks the end and is not part of the string’s visible text.'],
  ],
  matrices: [
    ['Matrix', 'A rectangular grid of values. In C and C++, a[row][column] selects one cell using two zero-based indexes.'],
    ['Hourglass sum', 'The sum of seven cells in a 3×3 window: the top three, just the middle cell in the second row, and the bottom three. Do not add all nine cells.'],
  ],
  search: [
    ['Linear search', 'Start at the first element and check each value in order until it matches the target or the array ends. It works even when the values are unsorted, and this left-to-right version finds the first match. Worst case: O(n) comparisons.'],
    ['Binary search', 'On an ascending sorted array, compare the target with the middle value of the remaining range. If the target is smaller, search the left half; if larger, search the right half. Sorting is what lets you rule out the other half. Worst case: O(log n) comparisons. The basic version finds any match.'],
  ],
  sorting: [
    ['Insertion sort', 'Sort the array from left to right, one item at a time. Hold the next value, move larger values in the already sorted left part one place right, then put the held value in the gap.'],
    ['Why the time varies', 'An already sorted array needs no shifts: O(n) time. A reverse-sorted array can make each new value shift past all the previous values: O(n²) time.'],
  ],
  'linked-lists': [
    ['Singly linked list', 'A chain of nodes. Each node stores a value and a link named next. The head points to the first node; the last node’s next points to null.'],
    ['Traversal vs. indexing', 'An array can read index k directly. A singly linked list must follow k links from the head to get there. If the node is already in hand, changing a link does not require that search.'],
  ],
  'list-reversal': [
    ['Reversal', 'Turn every next link around so the old last node becomes the head and the old head points to null. Save the old next link before changing it.'],
    ['Intersection', 'Two lists intersect if they reach the same node object. Two different nodes with the same value do not count as an intersection.'],
  ],
  'doubly-linked-lists': [
    ['Doubly linked list', 'Each node has next and previous links, so you can move in either direction. Both links must agree: if A.next points to B, B.prev points back to A.'],
    ['Deleting a node', 'Once you have the node, update its neighbors in O(1) time. Finding the node can still take O(n). If it is the head or tail, update that endpoint too.'],
  ],
  stacks: [
    ['Stack', 'A collection where the most recently added item is the first one removed. Think of a stack of plates: both adding and removing happen at the top. This is last in, first out (LIFO).'],
    ['Push, pop, and peek', 'Push adds a new top item. Pop removes the top. Peek reads it without removing it. Check that the stack is not empty before you pop or peek.'],
  ],
  expressions: [
    ['Infix expression', 'The operator sits between its operands, as in 5 + 2. Precedence rules and parentheses decide which operation happens first.'],
    ['Postfix expression', 'The operator comes after its operands, as in 5 2 +. Read tokens left to right: push numbers; for an operator, pop the right operand first and the left operand second, then push the result.'],
  ],
  queues: [
    ['Queue', 'A collection that serves the oldest item first. Enqueue adds at the back; dequeue removes from the front. This is first in, first out (FIFO).'],
    ['Circular buffer', 'A fixed-size row of slots whose indexes wrap from the end back to the start. Wrapping only decides where to write. The full-buffer rule decides whether to reject a new value or overwrite the oldest one.'],
  ],
  trees: [
    ['Binary tree vs. binary search tree', 'A binary tree gives each node at most two children. A binary search tree also orders values between its left and right subtrees. A binary tree is not necessarily sorted.'],
    ['Preorder, inorder, postorder', 'The names tell you when to visit the root of a subtree. Preorder: root, left, right. Inorder: left, root, right. Postorder: left, right, root. Apply the same order inside every subtree.'],
  ],
  graphs: [
    ['Graph', 'A set of vertices (points) connected by edges (links). A vertex’s neighbors are the points it can reach by following one edge.'],
    ['Breadth-first search (BFS)', 'Start from a vertex and visit its unvisited neighbors first, then their unvisited neighbors. A queue keeps closer vertices ahead of farther ones. In an unweighted graph, first discovery gives the fewest edges from the start.'],
  ],
  'graph-matrices': [
    ['Adjacency matrix', 'A V×V grid, where V is the vertex count. In an unweighted graph, entry [u][v] tells you whether an edge goes from u to v. It uses O(V²) space even if there are few edges.'],
    ['Adjacency list', 'For each vertex, keep a list of its neighbors. This uses O(V + E) space, where E is the number of edges. It is usually more compact when the graph has few edges.'],
  ],
  counting: [
    ['Permutation', 'An arrangement in which order matters. Choosing A then B gives a different result from choosing B then A.'],
    ['Combination', 'A selection in which order does not matter. Choosing teammates A and B is one group, no matter who you list first.'],
  ],
};
export const searchExample = { values:[1,3,4,6,8,11,17,21], target:17 };
const searchSteps = [
  ['Linear search', 'Check 1 → 3 → 4 → 6 → 8 → 11 → 17. The seventh check finds the target at zero-based index 6.'],
  ['Binary search', 'Check the middle of indexes 0–7: 6 at index 3. Since 17 is larger, keep indexes 4–7. Their middle is 11 at index 5, so keep indexes 6–7. Check index 6: 17. Three checks.'],
];
export const searchVisualLink = topic => '/visualize?topic=' + topic + '&input=' + encodeURIComponent(searchExample.values.join(',')) + '&target=' + searchExample.target;
function definitions(id,theory,esc) {
  return '<section><h2>Definitions</h2>'+ (breakdown[id] ? '<dl class="dsa-definition-list">'+breakdown[id].map(([term,meaning])=>'<div><dt>'+esc(term)+'</dt><dd>'+esc(meaning)+'</dd></div>').join('')+'</dl>' : '<p>'+esc(theory)+'</p>') + '</section>';
}
function worked(id,example,esc) {
  if(id!=='search')return '<section><h2>Worked example</h2><p>'+esc(example)+'</p></section>';
  return '<section><h2>Same input, two ways to search</h2><p>Find <strong>17</strong> in <code>[1, 3, 4, 6, 8, 11, 17, 21]</code>.</p><dl class="dsa-definition-list">'+searchSteps.map(([term,steps])=>'<div><dt>'+esc(term)+'</dt><dd>'+esc(steps)+'</dd></div>').join('')+'</dl><div class="dsa-example-links"><a href="'+esc(searchVisualLink('linear-search'))+'">Step through Linear Search →</a><a href="'+esc(searchVisualLink('binary-search'))+'">Step through Binary Search →</a></div></section><section><h2>Which should I use?</h2><p><strong>Unsorted input:</strong> use linear search unless the problem gives you another way to find the target. Sorting just for a single search may take more work than scanning once.</p><p><strong>Already sorted:</strong> binary search can skip large parts of the array. If duplicates exist and you need the <em>first</em> match, record the match and keep searching to its left.</p></section>';
}
const visualizationFor = {
  'cpp-memory':'memory', 'pointers':'pointers', 'arrays-strings':'arrays', 'matrices':'hourglass',
  'search':'binary-search', 'sorting':'insertion', 'linked-lists':'linked-list', 'list-reversal':'list-reversal',
  'doubly-linked-lists':'doubly-linked-list', 'stacks':'stack', 'expressions':'postfix', 'queues':'circular-queue',
  'trees':'inorder', 'graphs':'bfs', 'graph-matrices':'adjacency', 'counting':'combinations',
};
export function renderDsaNotes(main,escape) {
  const slug = new URLSearchParams(location.search).get('topic');
  const chosen = lessons.find(item => item[0] === slug);
  const link = item => '/learn?topic=' + item[0];
  const groups = [...new Set(lessons.map(item => item[1]))];
  const matches = (query = '') => lessons.filter(item => item.slice(1,4).join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const display = (query = '') => {
    const match = matches(query);
    return groups.map(group => {
      const items = match.filter(item => item[1] === group);
      return items.length ? '<section class="dsa-note-group"><h2>' + escape(group) + '</h2><ul>' + items.map(item =>
        '<li><a href="' + link(item) + '">' + escape(item[2]) + ' <span aria-hidden="true">→</span></a></li>').join('') + '</ul></section>' : '';
    }).join('') || '<p role="status">No topics match your search.</p>';
  };
  if (!chosen) {
    main.innerHTML = '<div class="wrap page dsa-notes"><div class="vw-page dsa-notes-catalog-header" data-library="true"><header class="vw-head"><div class="vw-word"><p>LEARN</p><h1 id="learn-catalog-title">Data Structures and Algorithms</h1></div><div class="vw-search"><label for="learn-find">Search topics</label><input id="learn-find" type="search" placeholder="Try arrays or graphs" autocomplete="off"><div class="vw-emb-search-host"></div></div></header></div><div data-learn-carousel></div><div class="dsa-note-library">' + display() + '</div></div>';
    const results = main.querySelector('.dsa-note-library');
    const input = main.querySelector('#learn-find');
    const header = main.querySelector('.dsa-notes-catalog-header');
    const host = main.querySelector('[data-learn-carousel]');
    const groupResults = () => {
      const match = matches(input.value);
      return groups.map((name, order) => ({name, order, links: match.filter(item => item[1] === name)
        .map(item => ({title:item[2], href:link(item)}))})).filter(group => group.links.length);
    };
    let render;
    const updateSearch = (value) => {
      input.value = value;
      if (render) render(groupResults());
      else results.innerHTML = display(value);
    };
    input.addEventListener('input', () => updateSearch(input.value));
    const holdHeader = window.placePageLoaderHold?.();
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = '/assets/visual-workspace.css';
    const styled = new Promise(resolve => {
      style.addEventListener('load', resolve, { once: true });
      style.addEventListener('error', resolve, { once: true });
    });
    document.head.append(style);
    void Promise.allSettled([
      styled,
      import('/vendor/animated-text.js').then(({mountAnimatedText}) => {
        mountAnimatedText(header.querySelector('#learn-catalog-title'), window.placePageLoaderReady);
      }),
      import('/vendor/embossed-search.js').then(({mountVisualizerSearch}) => {
        const search = mountVisualizerSearch(header.querySelector('.vw-emb-search-host'), {
          id: 'learn-emb-find', label: 'Search topics', placeholder: 'Try arrays or graphs',
          onQueryChange: updateSearch,
          onArrowDown() {
            (host.querySelector('.learn-carousel__lessons a') ?? results.querySelector('a'))?.focus();
          },
          onSearch(value) {
            const first = matches(value)[0];
            if (first) location.assign(link(first));
          },
        });
        if (search) {
          header.dataset.embSearch = 'true';
          header.querySelector('label').htmlFor = 'learn-emb-find';
        }
      }),
    ]).finally(() => holdHeader?.());
    const ready = window.placePageLoaderHold?.();
    void import('/vendor/card-carousel.js').then(({ mountLearnCarousel }) => {
      render = mountLearnCarousel(host, groupResults(), () => { results.hidden = true; });
    }).catch(error => console.error('Could not load topic cards', error)).finally(() => ready?.());
    return;
  }
  const [id, group, title, theory, example, question, answer, practice] = chosen;
  try { localStorage.setItem('node:last-lesson', id); } catch {}
  const index = lessons.indexOf(chosen);
  const siblings = lessons.filter(item => item[1] === group);
  const noteRows = siblings.map(item => {
    const summary = item[3].split(/(?<=\.)\s/)[0];
    const current = item === chosen ? ' aria-current="page"' : '';
    return '<li><a href="' + link(item) + '"' + current + '><strong>' + escape(item[2]) + '</strong><span aria-hidden="true">' + escape(summary) + '</span></a></li>';
  }).join('');
  main.innerHTML = '<div class="wrap dsa-notes dsa-note-reader">' +
    '<div class="dsa-note-toolbar"><a class="dsa-note-back" href="/learn"><span aria-hidden="true">&#8592;</span> All topics</a>' +
    '<span class="dsa-note-folder">' + escape(group) + '</span>' +
    '<button type="button" class="dsa-note-list-toggle" aria-controls="dsa-note-list" aria-expanded="false">Show notes</button></div>' +
    '<div class="dsa-note-split"><aside class="dsa-note-sidebar" id="dsa-note-list" aria-labelledby="dsa-note-list-heading">' +
    '<h2 id="dsa-note-list-heading">' + escape(group) + '</h2><p>' + siblings.length + ' notes</p>' +
    '<nav aria-label="Notes in ' + escape(group) + '"><ul>' + noteRows + '</ul></nav></aside>' +
    '<article class="dsa-notebook" aria-labelledby="dsa-note-title"><header><p class="eyebrow">Note ' +
    String(siblings.indexOf(chosen) + 1).padStart(2, '0') + ' / ' + String(siblings.length).padStart(2, '0') +
    '</p><h1 id="dsa-note-title">' + escape(title) + '</h1></header>' +
    definitions(id,theory,escape) + worked(id,example,escape) +
    '<details><summary>Self-check: ' + escape(question) + '</summary><p>' + escape(answer) + '</p></details>' +
    '<nav class="actions dsa-note-actions" aria-label="Lesson navigation"><a class="button" href="/visualize?topic=' + visualizationFor[id] + '">Open Visualizer</a>' +
    '<a class="button secondary" href="/profile?tab=saved">My notebook</a>' +
    (practice ? '<a class="button secondary" href="' + practice + '">Try a practice problem</a>' : '') +
    (index > 0 ? '<a class="button secondary" href="' + link(lessons[index-1]) + '">Previous topic</a>' : '') +
    (index < lessons.length-1 ? '<a class="button secondary" href="' + link(lessons[index+1]) + '">Next topic</a>' : '') +
    '</nav></article></div></div>';

  const reader = main.querySelector('.dsa-note-reader');
  const toggle = reader.querySelector('.dsa-note-list-toggle');
  function showList(open) {
    reader.classList.toggle('is-note-list-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Hide notes' : 'Show notes';
  }
  toggle.addEventListener('click', () => showList(toggle.getAttribute('aria-expanded') !== 'true'));
  reader.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true' && toggle.getClientRects().length) {
      showList(false);
      toggle.focus();
    }
  });
}
