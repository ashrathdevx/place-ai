// Study excerpts use the variables introduced by the worked example.
export const lessonLanguages = {cpp:'C++', c:'C', python:'Python'};

const c = {
  indexing:'if (0 <= i && i < n) printf("%d\\n", a[i]);',
  'time-complexity':'for (int i = 0; i < n; ++i) visit(i);\nwhile (m > 1) m /= 2;\nfor (int i = 0; i < n; ++i)\n    for (int j = 0; j < n; ++j) visit_pair(i, j);',
  'space-complexity':'long long sum = 0;\nfor (int i = 0; i < n; ++i) sum += a[i];',
  constraints:'long long scan_work = n;\nlong long pair_work = 1LL * n * n;',
  memory:'int *value = malloc(sizeof *value);\nif (value != NULL) {\n    *value = 42;\n    use(*value);\n    free(value);\n}',
  pointers:'int value = 42;\nint *p = &value;\nint **pp = &p;\nint copy = **pp;',
  arrays:'long long sum = 0;\nfor (int i = 0; i < n; ++i) sum += a[i];',
  'two-pointers':'while (lo < hi) {\n    long long sum = (long long)a[lo] + a[hi];\n    if (sum == target) { *left = lo; *right = hi; return 1; }\n    if (sum < target) ++lo; else --hi;\n}\nreturn 0;',
  'sliding-window':'sum += a[i];\nif (i >= k) sum -= a[i - k];\nif (i >= k - 1 && sum > best) best = sum;',
  kadane:'long long ending = a[0], best = a[0];\nfor (int i = 1; i < n; ++i) {\n    ending = ending > 0 ? ending + a[i] : a[i];\n    if (ending > best) best = ending;\n}',
  bubble:'for (int end = n - 1; end > 0; --end) {\n    int changed = 0;\n    for (int i = 0; i < end; ++i) {\n        if (a[i] <= a[i + 1]) continue;\n        int tmp = a[i]; a[i] = a[i + 1]; a[i + 1] = tmp;\n        changed = 1;\n    }\n    if (!changed) break;\n}',
  merge:'while (i < left_len && j < right_len)\n    out[k++] = left[i] <= right[j] ? left[i++] : right[j++];\nwhile (i < left_len) out[k++] = left[i++];\nwhile (j < right_len) out[k++] = right[j++];',
  'heap-sort':'build_max_heap(a, n);\nfor (int end = n - 1; end > 0; --end) {\n    int root = a[0]; a[0] = a[end]; a[end] = root;\n    sift_down(a, 0, end);  // end is the exclusive bound\n}',
  'linked-list':'for (struct Node *p = head; p; p = p->next)\n    if (p->value == target) return p;\nreturn NULL;',
  'list-reversal':'struct Node *prev = NULL;\nwhile (head) {\n    struct Node *next = head->next;\n    head->next = prev; prev = head; head = next;\n}\nreturn prev;',
  'doubly-linked-list':'for (struct Node *p = tail; p; p = p->prev)\n    visit(p->value);',
  stack:'// stack has capacity for n values.\nint top = 0;\nfor (int i = 0; i < n; ++i) stack[top++] = a[i];\nwhile (top > 0) visit(stack[--top]);',
  queue:'// queue has capacity for n values.\nint front = 0, back = 0;\nfor (int i = 0; i < n; ++i) queue[back++] = a[i];\nwhile (front < back) visit(queue[front++]);',
  'circular-queue':'if (size == capacity) {\n    front = (front + 1) % capacity;\n    --size;\n}\nbuffer[(front + size) % capacity] = value;\n++size;',
  postfix:'if (is_number(token)) stack[top++] = parse_number(token);\nelse {\n    int right = stack[--top];\n    int left = stack[--top];\n    stack[top++] = apply(token, left, right);\n}',
  hourglass:'long long total = (long long)a[r][c] + a[r][c+1] + a[r][c+2]\n    + a[r+1][c+1] + a[r+2][c] + a[r+2][c+1] + a[r+2][c+2];\nif (total > best) best = total;',
  'matrix-search':'int r = 0, col = cols - 1;\nwhile (r < rows && col >= 0) {\n    if (a[r][col] == target) { *row_out = r; *col_out = col; return 1; }\n    if (a[r][col] > target) --col; else ++r;\n}\nreturn 0;',
  heap:'int i = size++;\nwhile (i > 0 && heap[(i - 1) / 2] > value) {\n    int parent = (i - 1) / 2;\n    heap[i] = heap[parent]; i = parent;\n}\nheap[i] = value;',
  bfs:'distance[source] = 0; queue[back++] = source;\nwhile (front < back) {\n    int v = queue[front++];\n    for (int u = 0; u < n; ++u) {\n        if (!adj[v][u] || distance[u] != -1) continue;\n        distance[u] = distance[v] + 1; queue[back++] = u;\n    }\n}',
  dfs:'seen[v] = 1;\nfor (int u = 0; u < n; ++u)\n    if (adj[v][u] && !seen[u]) dfs(u);',
  dijkstra:'// v is the unsettled vertex with smallest finite distance.\nfor (int u = 0; u < n; ++u) {\n    if (weight[v][u] <= 0) continue;\n    long long candidate = dist[v] + weight[v][u];\n    if (candidate < dist[u]) dist[u] = candidate;\n}',
  adjacency:'adj[u][v] = 1;\nif (undirected) adj[v][u] = 1;',
  hash:'int i = key % capacity;\nif (i < 0) i += capacity;\nwhile (used[i] && keys[i] != key) i = (i + 1) % capacity;\nkeys[i] = key; used[i] = 1;',
  combinations:'choose[n][0] = choose[n][n] = 1;\nfor (int k = 1; k < n; ++k)\n    choose[n][k] = choose[n - 1][k - 1] + choose[n - 1][k];',
};

const python = {
  indexing:'if 0 <= i < len(a):\n    print(a[i])',
  'time-complexity':'for item in a:\n    visit(item)\nwhile m > 1:\n    m //= 2\nfor x in a:\n    for y in a:\n        visit_pair(x, y)',
  'space-complexity':'total = 0\nfor value in a:\n    total += value',
  constraints:'scan_work = n\npair_work = n * n',
  memory:'owner = [42]\nalias = owner\ndel owner\nprint(alias[0])  # alias still keeps the list alive',
  pointers:'a = [42]\nalias = a\nalias[0] = 7\nassert a[0] == 7',
  arrays:'total = 0\nfor value in a:\n    total += value',
  'array-insert':'a.append(None)\nfor i in range(len(a) - 1, index, -1):\n    a[i] = a[i - 1]\na[index] = value',
  'array-delete':'for i in range(index, len(a) - 1):\n    a[i] = a[i + 1]\na.pop()',
  'linear-search':'for i, value in enumerate(a):\n    if value == target:\n        return i\nreturn -1',
  'binary-search':'lo, hi = 0, len(a) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if a[mid] == target:\n        return mid\n    if a[mid] < target:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nreturn -1',
  'prefix-sum':'for i in range(1, len(pref)):\n    pref[i] += pref[i - 1]\nrange_sum = pref[r] - (pref[l - 1] if l else 0)',
  'two-pointers':'while lo < hi:\n    total = a[lo] + a[hi]\n    if total == target:\n        return lo, hi\n    if total < target:\n        lo += 1\n    else:\n        hi -= 1\nreturn None',
  'sliding-window':'total += a[i]\nif i >= k:\n    total -= a[i - k]\nif i >= k - 1:\n    best = max(best, total)',
  kadane:'ending = best = a[0]\nfor i in range(1, len(a)):\n    ending = max(a[i], ending + a[i])\n    best = max(best, ending)',
  insertion:'for i in range(1, len(a)):\n    key, j = a[i], i\n    while j > 0 and a[j - 1] > key:\n        a[j] = a[j - 1]\n        j -= 1\n    a[j] = key',
  bubble:'for end in range(len(a) - 1, 0, -1):\n    changed = False\n    for i in range(end):\n        if a[i] > a[i + 1]:\n            a[i], a[i + 1] = a[i + 1], a[i]\n            changed = True\n    if not changed:\n        break',
  merge:'while i < len(left) and j < len(right):\n    if left[i] <= right[j]:\n        out.append(left[i]); i += 1\n    else:\n        out.append(right[j]); j += 1\nout.extend(left[i:]); out.extend(right[j:])',
  'heap-sort':'build_max_heap(a)\nfor end in range(len(a) - 1, 0, -1):\n    a[0], a[end] = a[end], a[0]\n    sift_down(a, 0, end)  # end is exclusive',
  'linked-list':'node = head\nwhile node is not None:\n    if node.value == target:\n        return node\n    node = node.next\nreturn None',
  'list-reversal':'prev = None\nwhile head is not None:\n    following = head.next\n    head.next = prev\n    prev, head = head, following\nreturn prev',
  'doubly-linked-list':'node = tail\nwhile node is not None:\n    visit(node.value)\n    node = node.prev',
  stack:'stack = []\nfor value in a:\n    stack.append(value)\nwhile stack:\n    visit(stack.pop())',
  queue:'from collections import deque\nqueue = deque(a)\nwhile queue:\n    visit(queue.popleft())',
  'circular-queue':'if size == capacity:\n    front = (front + 1) % capacity\n    size -= 1\nbuffer[(front + size) % capacity] = value\nsize += 1',
  postfix:'if is_number(token):\n    stack.append(int(token))\nelse:\n    right = stack.pop()\n    left = stack.pop()\n    stack.append(apply(token, left, right))',
  'matrix-traversal':'for row in a:\n    for value in row:\n        visit(value)',
  hourglass:'total = sum(a[r][c:c+3]) + a[r+1][c+1] + sum(a[r+2][c:c+3])\nbest = max(best, total)',
  'matrix-search':'r, c = 0, cols - 1\nwhile r < rows and c >= 0:\n    if a[r][c] == target:\n        return r, c\n    if a[r][c] > target:\n        c -= 1\n    else:\n        r += 1\nreturn None',
  inorder:'if node is None:\n    return\ninorder(node.left)\nvisit(node)\ninorder(node.right)',
  preorder:'if node is None:\n    return\nvisit(node)\npreorder(node.left)\npreorder(node.right)',
  postorder:'if node is None:\n    return\npostorder(node.left)\npostorder(node.right)\nvisit(node)',
  heap:'from heapq import heappush\nheappush(heap, value)',
  bfs:'from collections import deque\ndistance = {source: 0}\nqueue = deque([source])\nwhile queue:\n    v = queue.popleft()\n    for u in adj[v]:\n        if u not in distance:\n            distance[u] = distance[v] + 1\n            queue.append(u)',
  dfs:'seen.add(v)\nfor u in adj[v]:\n    if u not in seen:\n        dfs(u)',
  dijkstra:'from heapq import heappop, heappush\nwhile frontier:\n    cost, v = heappop(frontier)\n    if cost != dist[v]:\n        continue\n    for u, weight in adj[v]:\n        candidate = cost + weight\n        if candidate < dist.get(u, float("inf")):\n            dist[u] = candidate\n            heappush(frontier, (candidate, u))',
  adjacency:'adj[u][v] = 1\nif undirected:\n    adj[v][u] = 1',
  hash:'i = key % capacity\nwhile keys[i] is not None and keys[i] != key:\n    i = (i + 1) % capacity\nkeys[i] = key',
  combinations:'choose[n][0] = choose[n][n] = 1\nfor k in range(1, n):\n    choose[n][k] = choose[n - 1][k - 1] + choose[n - 1][k]',
};

const notes = {
  c: {
    memory:'C gives allocated storage an explicit lifetime. A pointer going out of scope does not call free.',
    stack:'C has no standard stack container. Use an array and track its next free index.',
    queue:'C has no standard queue container. Track the front and back indexes in an array.',
    arrays:'A C array stores values contiguously. It does not carry its length when passed as a pointer.',
  },
  python: {
    indexing:'Python lists start at index 0. Negative indexes count from the end; this diagram uses nonnegative positions.',
    memory:'Python names refer to objects. Removing one name leaves an object usable through any other reference.',
    pointers:'Python does not expose C-style pointers. Two names can refer to the same mutable object.',
    arrays:'This diagram shows an indexed sequence. A Python list holds references and can grow or shrink.',
    'array-insert':'Python normally uses a.insert(index, value). The example below exposes the shifts that insertion requires.',
    'array-delete':'Python normally uses del a[index]. The example shows which values move to close the gap.',
    stack:'Use list.append and list.pop at the end of a Python list to implement a stack.',
    queue:'Use collections.deque for a queue. Its popleft removes the oldest value without shifting the other entries.',
    heap:'Python’s heapq keeps the minimum at index 0 and restores order after a push.',
    hash:'Python’s modulo is already nonnegative for a positive capacity. This exercise models probing explicitly.',
    constraints:'Python integers grow as needed. Large operation counts and memory use still limit which solutions fit.',
  },
};

const languageRules = {
  c: {
    memory:'Include <stdlib.h>. Check malloc for failure, then call free exactly once for the allocated object after its last use.',
    stack:'Check top > 0 before reading stack[top - 1] or popping. Leave room before pushing.',
    queue:'Check front < back before removing an item. Use a circular buffer to reuse slots after the front advances.',
  },
  python: {
    indexing:'To match this diagram, check 0 <= i < len(a). Python also allows indexes from -len(a) through -1.',
    stack:'Check that the list has items before calling pop. The current top is stack[-1].',
    queue:'Check that the deque has items before calling popleft. A list with pop(0) would shift the remaining entries.',
    hash:'A positive capacity makes key % capacity nonnegative. Stop at an empty or matching slot, and ensure new keys fit before inserting.',
    constraints:'Use the maximum input size to estimate work. The visit budget in this diagram is illustrative.',
  },
};

const cppShared = new Set(['time-complexity','constraints','bubble','merge','heap-sort','circular-queue','postfix','hourglass','heap','bfs','dfs','dijkstra','adjacency','hash','combinations']);

export function languageLesson(id, language, lesson) {
  const [definition, example, rule, original] = lesson;
  if (language === 'python' && id === 'memory') {
    return [notes.python.memory, 'Both names refer to the same list containing 42. Delete owner and alias can still read 42.', 'This illustrates Python references. The diagram separately models explicit allocation and release.', python.memory];
  }
  if (language === 'python' && id === 'pointers') {
    return [notes.python.pointers, 'Change the first list element through alias, and a sees the same change.', 'Assignment shares the object. Use a.copy() when you need a separate list. The diagram separately models native pointers.', python.pointers];
  }
  const code = language === 'python' ? python[id] : language === 'c' || cppShared.has(id) ? (c[id] ?? original) : original;
  return [notes[language]?.[id] ?? definition, example, languageRules[language]?.[id] ?? rule, code];
}
