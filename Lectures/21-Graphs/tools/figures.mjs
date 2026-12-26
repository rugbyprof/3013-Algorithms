// Draws every figure in the lecture:   node tools/figures.mjs
//
// Traversals, routes, and counts are computed here, not typed in.
// If you change a graph, its captions may need to change too.
import {graph, panel, animate, tidy, must, parse, text, WINE, GOLD, INK, GRAY, PALE} from './draw.mjs';

// ------------------------------------------------ The graph used throughout
const P = {A: [80, 110], B: [300, 58], C: [540, 100], D: [150, 300], E: [390, 235], F: [630, 305]};
const V = Object.keys(P);
const E = ['A-B', 'A-D', 'B-C', 'B-E', 'C-E', 'D-E', 'E-F'];
const TREE = ['A-B', 'A-D', 'B-C', 'B-E', 'E-F'];
const DIRECTED = ['A>B', 'A>D', 'B>C', 'C>E', 'D>E', 'E>B', 'E>F'];
const set = a => `{${a.join(', ')}}`;

// ------------------------------------------------------- Graph algorithms
const neighbors = (edges, v) => edges.map(parse).flatMap(e =>
  e.a === v ? [e.b] : e.b === v && !e.directed ? [e.a] : []).sort();
const degree = (edges, v) => edges.map(parse).reduce((n, e) => n + (e.a === v) + (e.b === v), 0);
function reachable(edges, start) {
  const seen = [start];
  for (const v of seen) for (const u of neighbors(edges, v)) if (!seen.includes(u)) seen.push(u);
  return seen;
}
const undirected = edges => edges.map(e => e.replace('>', '-'));
const components = (nodes, edges) => {
  const out = [];
  for (const v of nodes) if (!out.flat().includes(v)) out.push(reachable(undirected(edges), v));
  return out;
};
const cost = (edges, path) => path.slice(1).reduce((sum, v, i) => {
  const e = edges.map(parse).find(e => (e.a === path[i] && e.b === v) || (!e.directed && e.b === path[i] && e.a === v));
  must(e, `edge ${path[i]} ${v}`);
  return sum + (e.w ?? 1);
}, 0);
const paths = (edges, a, b, so = [a]) => a === b ? [so] :
  neighbors(edges, a).filter(u => !so.includes(u)).flatMap(u => paths(edges, u, b, [...so, u]));
const cheapest = (edges, a, b) => paths(edges, a, b).sort((p, q) => cost(edges, p) - cost(edges, q))[0];
const links = path => path.slice(1).map((v, i) => `${path[i]}-${v}`);

// =========================================================== 1 Fundamentals
animate('build', 'Building a graph', [0, 1, 3, 7].map(n => {
  const order = ['A-B', 'A-D', 'B-C', 'B-E', 'C-E', 'D-E', 'E-F'], now = order.slice(0, n);
  return [graph({nodes: P, edges: now, hotEdges: n === 1 ? now : n === 3 ? now.slice(1) : n === 7 ? now.slice(3) : []}) + panel([
    ['V, the vertices', set(V)], ['E, the edges', now.length ? set(now.map(e => e.replace('-', ''))) : '{ }'],
    ['Order, |V|', V.length], ['Size, |E|', n]]),
    {0: 'Six **vertices** and no edges. This is already a graph.', 1: 'Add an **edge** between A and B. The order stays 6, and the size is now 1.',
      3: 'Add two more. An edge always connects vertices that are already there.', 7: 'The finished graph has order **6** and size **7**. We\'ll use it in every deck.'}[n]];
}));

{
  const n = neighbors(E, 'B'), inc = E.filter(e => e.includes('B'));
  must(n.join('') === 'ACE', 'N(B)');
  animate('neighbors', 'The neighborhood of B', [
    [graph({nodes: P, edges: E, hot: 'B'}) + panel([['Vertex', 'B']]), 'Start with one vertex, **B**.'],
    [graph({nodes: P, edges: E, hot: 'B', hotEdges: inc}) + panel([['Vertex', 'B'], ['Incident edges', 'AB, BC, BE']]), 'An edge is **incident** to B if B is one of its ends. There are three.'],
    [graph({nodes: P, edges: E, hot: 'B', done: n, hotEdges: inc}) + panel([['Vertex', 'B'], ['Incident edges', 'AB, BC, BE'], ['Neighborhood, N(B)', set(n)], ['Degree, deg(B)', n.length]]),
      'The vertices at the other ends are **adjacent** to B. Together they are its **neighborhood**.']]);
}

animate('handshake', 'Counting degrees one edge at a time', [0, 1, 2, 3, 4, 5, 6, 7].map(n => {
  const now = E.slice(0, n), last = n ? parse(E[n - 1]) : null, d = V.map(v => degree(now, v)), sum = d.reduce((a, b) => a + b);
  must(sum === 2 * n, 'handshake');
  return [graph({nodes: P, edges: now, hotEdges: now.slice(-1), hot: last ? [last.a, last.b] : [], tags: Object.fromEntries(V.map((v, i) => [v, d[i]]))}) +
    panel([['Edges so far', n], ['Sum of the degrees', n ? `${d.join(' + ')} = ${sum}` : 0], ['2 × edges', 2 * n]]),
    n === 0 ? 'The number under each vertex is its **degree**. With no edges, they are all 0.'
      : n === 7 ? 'After 7 edges the degrees add up to **14**, exactly twice the number of edges.'
        : `Add ${last.a}${last.b}. Both ${last.a} and ${last.b} go up by 1, so the sum goes up by **2**.`];
}));

animate('inout', 'Counting in-degree and out-degree', [0, 1, 2, 3, 4, 5, 6, 7].map(n => {
  const now = DIRECTED.slice(0, n), arcs = now.map(parse), last = arcs.at(-1);
  const rows = V.map(v => [v, arcs.filter(e => e.b === v).length, arcs.filter(e => e.a === v).length]);
  const tot = i => rows.reduce((s, r) => s + r[i], 0);
  must(tot(1) === n && tot(2) === n, 'in and out totals');
  return [graph({nodes: P, edges: DIRECTED, dimEdges: DIRECTED.slice(n), hotEdges: now.slice(-1), hot: last ? [last.a, last.b] : []}) +
    panel([{head: ['vertex', 'in', 'out'], rows: [...rows, ['total', tot(1), tot(2)]], hot: last ? [V.indexOf(last.a), V.indexOf(last.b)] : []}]),
    n === 0 ? 'Now every edge has a direction. We\'ll count them one at a time.'
      : n === 7 ? 'E → F is the last one. Every edge leaves one vertex and enters one, so both totals equal **|E| = 7**.'
        : `${last.a} → ${last.b} adds 1 to the **out-degree** of ${last.a} and 1 to the **in-degree** of ${last.b}.`];
}));

// ================================================================== 2 Types
const shift = (nodes, dx, s = 1, dy = 0) => Object.fromEntries(Object.entries(nodes).map(([v, [x, y]]) => [v, [x * s + dx, y * s + dy]]));
{
  const L = {A: [90, 90], B: [420, 90], C: [90, 290], D: [420, 290]};
  const und = ['A-B', 'A-C', 'B-D', 'C-D', 'B-C'], dir = ['A>B', 'C>A', 'B>D', 'D>C', 'B>C'];
  must(neighbors(und, 'B').join('') === 'ACD' && neighbors(dir, 'B').join('') === 'CD', 'directions');
  animate('direction', 'Undirected and directed', [[graph({nodes: L, edges: und}) + graph({nodes: shift(L, 640), edges: dir}) +
    text(255, 375, 'undirected', 23, GRAY) + text(895, 375, 'directed', 23, GRAY), 'On the left you can go from B to A. On the right you can\'t.']]);
}
const W = ['A-B:2', 'A-D:6', 'B-C:3', 'B-E:9', 'C-E:1', 'D-E:4', 'E-F:2'];
animate('weighted', 'A weighted graph', [[graph({nodes: P, edges: W}) + panel([['w(A, B)', 2], ['w(B, E)', 9], ['Sum of all the weights', cost(W, ['A', 'B', 'C', 'E', 'F']) + 9 + 6 + 4]]),
  'Each edge has a number: a distance, a price, a time, or whatever the problem needs.']]);

{
  const s2 = E.filter(e => e !== 'B-E'), s3 = s2.filter(e => e !== 'E-F');
  const count = e => components(V, e).length;
  must(count(E) === 1 && count(s2) === 1 && count(s3) === 2, 'connected');
  animate('connected', 'Removing edges until the graph falls apart', [
    [graph({nodes: P, edges: E}) + panel([['Connected?', 'Yes'], ['Pieces', 1]]), 'You can get from any vertex to any other, so the graph is **connected**.'],
    [graph({nodes: P, edges: E, gone: 'B-E'}) + panel([['Removed', 'BE'], ['Connected?', 'Yes'], ['Pieces', 1]]), 'Remove BE. There is still a way around, through C.'],
    [graph({nodes: P, edges: E, gone: 'B-E E-F', hot: 'F'}) + panel([['Removed', 'BE, EF'], ['Connected?', 'No'], ['Pieces', 2]]), 'Remove EF. Nothing else reaches F, so the graph is now **disconnected**.']]);
}
{
  const loop = ['A', 'B', 'E', 'D', 'A'], edges = [...TREE, 'D-E'];
  cost(edges, loop);
  animate('cyclic', 'One edge creates a cycle', [
    [graph({nodes: P, edges: TREE}) + panel([['Edges', 5], ['Cycle?', 'No']]), 'There is no way to leave a vertex and come back without reusing an edge. This graph is **acyclic**.'],
    [graph({nodes: P, edges, hotEdges: 'D-E'}) + panel([['Edges', 6], ['Cycle?', 'Look for one...']]), 'Add one edge, DE.'],
    ...[1, 2, 3, 4].map(n => [graph({nodes: P, edges, done: loop.slice(0, n), hot: n < 4 ? loop[n] : [], token: loop[n], doneEdges: links(loop.slice(0, n)), hotEdges: links(loop.slice(n - 1, n + 1))}) +
      panel([['Edges', 6], ['Route', loop.slice(0, n + 1).join(' → ')], ['Cycle?', n === 4 ? 'Yes' : 'Look for one...']]),
      n === 4 ? 'From D we are back at A. The graph is now **cyclic**.' : `Go from ${loop[n - 1]} to ${loop[n]}.`])]);
}
{
  const dag = ['A>B', 'A>D', 'B>C', 'B>E', 'C>E', 'D>E', 'E>F'];
  let left = [...V], taken = [];
  const frames = [[graph({nodes: P, edges: dag}) + panel([['Cycle?', 'Is there one?'], {label: 'Taken so far', chips: []}]), 'Is there a cycle? Keep taking away a vertex that has **no arrows coming in**.']];
  while (left.length) {
    const live = dag.filter(e => left.includes(parse(e).a));
    const v = left.find(v => !live.some(e => parse(e).b === v));
    must(v, 'dag');
    left = left.filter(u => u !== v); taken.push(v);
    frames.push([graph({nodes: P, edges: dag, hot: v, dim: taken.slice(0, -1), dimEdges: dag.filter(e => !left.includes(parse(e).a))}) +
      panel([['Cycle?', left.length ? 'Is there one?' : 'No'], {label: 'Taken so far', chips: [...taken], hot: taken.length - 1}]),
      left.length ? `Nothing points to **${v}**, so take it, along with the arrows that leave it.` : 'We took everything, so there is no cycle. This is a **DAG**, and every arrow points forward in our list.']);
  }
  must(taken.join('') === 'ABCDEF', 'topological order');
  const bad = dag.map(e => e === 'B>E' ? 'E>B' : e);
  const l2 = V.filter(v => v !== 'A' && v !== 'D');
  must(!l2.some(v => !bad.some(e => l2.includes(parse(e).a) && parse(e).b === v)), 'stuck');
  frames.push([graph({nodes: P, edges: bad, hotEdges: 'E>B B>C C>E', dim: 'A D', dimEdges: 'A>B A>D D>E'}) + panel([['Cycle?', 'Yes'], {label: 'Taken so far', chips: ['A', 'D']}, ['Stuck on', 'B → C → E → B']]),
    'Turn one arrow around, from E to B. After A and D, everything has an arrow coming in. **We\'re stuck on a cycle.**']);
  animate('dag', 'Finding out whether a directed graph has a cycle', frames);
}
{
  const ring = [0, 1, 2, 3, 4].map(i => [350 + 160 * Math.sin(i * 2 * Math.PI / 5), 205 - 160 * Math.cos(i * 2 * Math.PI / 5)].map(Math.round));
  animate('complete', 'Growing a complete graph', [1, 2, 3, 4, 5].map(n => {
    const v = V.slice(0, n), edges = v.flatMap((a, i) => v.slice(i + 1).map(b => `${a}-${b}`)), fresh = edges.filter(e => e.includes(v.at(-1)));
    must(edges.length === n * (n - 1) / 2, 'complete');
    return [graph({nodes: Object.fromEntries(v.map((a, i) => [a, ring[i]])), edges, hotEdges: fresh, hot: v.at(-1)}) +
      panel([['Graph', `K${'₁₂₃₄₅'[n - 1]}`], ['New edges', n - 1], ['Total edges', n > 2 ? `${[...Array(n - 1).keys()].map(i => i + 1).join(' + ')} = ${edges.length}` : edges.length]]),
      n === 1 ? 'One vertex, no edges.' : n === 5 ? 'E connects to all **4**, for a total of 5 × 4 / 2 = **10**. In general, **n(n − 1) / 2**.' : `${v.at(-1)} has to connect to every vertex already there: **${n - 1}** new edge${n > 2 ? 's' : ''}.`];
  }));
}
{
  const edges = E.filter(e => e !== 'C-E'), side = {A: 0};
  for (const v of reachable(edges, 'A')) for (const u of neighbors(edges, v)) side[u] ??= 1 - side[v];
  const one = V.filter(v => !side[v]), two = V.filter(v => side[v]);
  must(edges.map(parse).every(e => side[e.a] !== side[e.b]) && one.join('') === 'ACE', 'bipartite');
  const f = (d, a, cap, extra = {}) => [graph({nodes: P, edges, done: [...d], alt: [...a], ...extra}) + panel([['Group 1 (red)', d.length ? set([...d]) : '{ }'], ['Group 2 (navy)', a.length ? set([...a]) : '{ }']]), cap];
  const cols = {A: [150, 70], C: [150, 200], E: [150, 330], B: [550, 70], D: [550, 200], F: [550, 330]};
  const half = {A: [110, 90], B: [440, 60], C: [330, 130], D: [400, 250], E: [250, 310], F: [600, 320]};
  animate('bipartite', 'Splitting a graph into two groups', [
    f('', '', 'This is our graph without CE. Can we split it so that every edge goes **between** the groups?'),
    f('A', '', 'Put A in group 1.', {token: 'A'}),
    f('A', 'BD', 'A\'s neighbors have to go in group 2.', {hotEdges: 'A-B A-D'}),
    f('ACE', 'BD', 'Their neighbors have to go in group 1.', {hotEdges: 'B-C B-E D-E'}),
    f('ACE', 'BDF', 'F goes in group 2. Nothing went wrong, so the graph is **bipartite**.', {hotEdges: 'E-F'}),
    f('ACE', 'BDF', 'It\'s easier to see if we move the vertices...', {nodes: half}),
    f('ACE', 'BDF', '...into two columns. Same graph, but now every edge crosses the middle.', {nodes: cols}),
    [graph({nodes: P, edges: E, done: 'A C E', alt: 'B D F', hotEdges: 'C-E'}) + panel([['Group 1 (red)', '{A, C, E}'], ['Group 2 (navy)', '{B, D, F}'], ['Problem', 'CE is inside group 1']]),
      'Put CE back, and it joins two vertices in the **same** group. B, C, and E form a triangle, so no split works.'],
  ]);
}
{
  const v = [...'ABCDEFGH'], ring = dx => Object.fromEntries(v.map((a, i) => [a, [dx + 150 * Math.sin(i * Math.PI / 4), 182 - 150 * Math.cos(i * Math.PI / 4)].map(Math.round)]));
  const all = v.flatMap((a, i) => v.slice(i + 1).map(b => `${a}-${b}`));
  const sparse = ['A-B', 'B-C', 'C-D', 'D-E', 'E-F', 'F-G', 'G-H', 'B-G'], dense = all.filter(e => !['A-E', 'B-F', 'C-G', 'D-H'].includes(e));
  must(all.length === 28 && dense.length === 24 && sparse.length === 8, 'density');
  animate('density', 'Sparse and dense', [[graph({nodes: ring(280), edges: sparse}) + graph({nodes: ring(880), edges: dense}) + text(280, 388, 'sparse: 8 of 28 possible edges', 22, GRAY) + text(880, 388, 'dense: 24 of 28 possible edges', 22, GRAY),
    'Both graphs have 8 vertices.']]);
}
{
  const N = {A: [130, 230], B: [360, 130], C: [590, 230]};
  const f = (edges, hot, kind, cap) => [graph({nodes: N, edges, hotEdges: hot, tags: {A: degree(edges, 'A'), B: degree(edges, 'B'), C: degree(edges, 'C')}}) + panel([['Kind of graph', kind], ['Edges', edges.length], ['Sum of the degrees', ['A', 'B', 'C'].reduce((s, v) => s + degree(edges, v), 0)]]), cap];
  animate('multigraph', 'Parallel edges and self-loops', [
    f(['A-B', 'B-C'], [], 'Simple', 'At most one edge between two vertices, and no vertex connected to itself: a **simple graph**.'),
    f(['A-B@30', 'A-B@-30', 'B-C'], 'A-B@30', 'Multigraph', 'Two edges between the same vertices are **parallel edges**. That makes it a **multigraph**.'),
    f(['A-B@30', 'A-B@-30', 'B-C', 'C-C'], 'C-C', 'Multigraph with a loop', 'A **self-loop** connects a vertex to itself. It adds **2** to the degree, one for each end.')]);
}

// ================================================================== 3 Paths
function follow(name, title, route, say) {
  cost(E, route);
  animate(name, title, route.map((v, i) => {
    const so = route.slice(0, i + 1), used = links(so).map(e => [...e.split('-')].sort().join('-'));
    const repV = [...new Set(so.filter((u, j) => so.indexOf(u) !== j))], repE = [...new Set(used.filter((u, j) => used.indexOf(u) !== j))];
    return [graph({nodes: P, edges: E, done: so.slice(0, -1).filter(u => u !== v), hot: v, token: v, doneEdges: links(so.slice(0, -1)), hotEdges: links(so.slice(-2))}) +
      panel([['Route', so.join(' → ')], ['Length', i], ['Repeated vertices', repV.join(', ') || 'none'], ['Repeated edges', repE.map(e => e.replace('-', '')).join(', ') || 'none']]), say[i]];
  }));
}
follow('walk', 'A walk from D to F', [...'DEBEF'], ['A **walk** goes from vertex to vertex along edges. There are no other rules. Start at D.', 'Move to E.', 'Move to B.', 'Go back to E. We used **BE twice**, and a walk allows that.', 'Finish at F. This walk has length **4**.']);
follow('trail', 'A trail from D to F', [...'DEBCEF'], ['A **trail** may not repeat an **edge**. Start at D again.', 'Move to E.', 'Move to B. We can\'t go straight back to E this time.', 'Go to C instead.', 'Now to E. We\'ve **been here before**, but every edge is new, so it\'s still a trail.', 'Finish at F. This trail has length **5**.']);
follow('path', 'A path from D to F', [...'DABEF'], ['In a **path**, no vertex or edge may repeat. Start at D.', 'Move to A.', 'Move to B.', 'Move to E. D is next to E too, but we can\'t go back there.', 'Finish at F. No vertex was repeated, so no edge was either.']);
follow('cycle', 'A cycle through B, C, and E', [...'BCEB'], ['A **cycle** ends where it started. Start at B.', 'Move to C.', 'Move to E.', 'Back to **B**. The first vertex is the only one repeated, and no edge is.']);

{
  const r1 = [...'ADEF'], r2 = cheapest(W, 'A', 'F'), least = Math.min(...paths(W, 'A', 'F').map(p => p.length));
  must(r2.join('') === 'ABCEF' && least === r1.length && cost(W, r1) === 12 && cost(W, r2) === 8, 'routes');
  must(paths(W, 'A', 'F').filter(p => p.length === least).every(p => cost(W, p) >= 12), 'best short route');
  const run = (route, before) => route.slice(1).map((v, i) => {
    const so = route.slice(0, i + 2);
    return [graph({nodes: P, edges: W, done: so.slice(0, -1), hot: v, token: v, doneEdges: links(so.slice(0, -1)), hotEdges: links(so.slice(-2))}) +
      panel([...before, ['Route', so.join(' → ')], ['Length (edges)', so.length - 1], ['Cost (weights)', so.length > 2 ? `${links(so).map(e => cost(W, e.split('-'))).join(' + ')} = ${cost(W, so)}` : cost(W, so)]])];
  });
  const c = ['Go from A to F. Start with a route that has few edges.', 'D to E costs 4 more.', 'Three edges, for a cost of **12**. No route from A to F has fewer edges.',
    'Now try the long way around. Start with B.', 'B to C costs 3.', 'C to E costs only 1.', 'Four edges, but a cost of only **8**. The shortest route isn\'t always the cheapest.'];
  animate('cost', 'Path length and path cost', [...run(r1, []), ...run(r2, [['First route', 'length 3, cost 12']])].map((f, i) => [f[0], c[i]]));
}
{
  const frames = [], seen = ['B'], how = [], queue = ['B'];
  const shot = (cap, hot, edge) => frames.push([graph({nodes: P, edges: DIRECTED, hot, token: hot || undefined, done: seen.filter(v => v !== hot), doneEdges: how.filter(e => e !== edge), hotEdges: edge ? [edge] : [], dim: hot ? [] : 'A D'}) + panel([{label: 'Reached from B', chips: [...seen]}]), cap]);
  shot('Where can we get to from **B**, following the arrows?', 'B');
  while (queue.length) {
    const v = queue.shift();
    for (const u of neighbors(DIRECTED, v)) if (!seen.includes(u)) { seen.push(u); queue.push(u); how.push(`${v}>${u}`); shot(`${v} → ${u} gets us to **${u}**.`, u, `${v}>${u}`); }
  }
  must(seen.join('') === 'BCEF', 'reachable');
  shot('F has no arrows out, and E → B goes back to B. A and D are **not reachable** from B.', '');
  animate('reach', 'What can B reach?', frames);
}
{
  const N = {A: [80, 90], B: [230, 60], C: [90, 270], D: [250, 210], E: [400, 90], F: [400, 290], G: [540, 190], H: [650, 80]};
  const edges = ['A-B', 'A-C', 'B-D', 'C-D', 'E-F', 'F-G', 'E-G'], parts = components(Object.keys(N), edges), names = {};
  must(parts.length === 3, 'components');
  const frames = [[graph({nodes: N, edges}) + panel([['Components found', 0]]), 'This is **one graph** with 8 vertices. How many separate pieces does it have?']];
  parts.forEach((part, i) => {
    const old = parts.slice(0, i).flat(), tag = () => Object.fromEntries(Object.entries(names));
    const known = n => panel([['Components found', n], ...parts.slice(0, n).map((p, j) => [`Component ${j + 1}`, set([...p].sort())])]);
    if (part.length > 1) frames.push([graph({nodes: N, edges, done: old, hot: part[0], token: part[0], tags: tag()}) + known(i), `**${part[0]}** hasn't been reached yet, so start there.`]);
    part.forEach(v => names[v] = i + 1);
    frames.push([graph({nodes: N, edges, done: old, hot: part, tags: tag(), hotEdges: edges.filter(e => part.includes(e[0]))}) + known(i + 1),
      part.length > 1 ? `Everything we can reach from ${part[0]} is in the same component.` : `**${part[0]}** has no edges, so it is a component by itself. That makes **three**.`]);
  });
  animate('components', 'Finding connected components', frames);
}
{
  const N = {A: [110, 90], B: [560, 90], C: [560, 310], D: [110, 310]};
  const e = ['A>B', 'B>C', 'A>D', 'D>C'], more = [...e, 'C>A'];
  must(reachable(e, 'A').length === 4 && reachable(e, 'C').length === 1 && [...'ABCD'].every(v => reachable(more, v).length === 4), 'strong');
  animate('strong', 'Weakly and strongly connected', [
    [graph({nodes: N, edges: undirected(e)}) + panel([['Ignoring the arrows', 'connected']]), 'Ignore the arrows for a moment. The graph is connected, so we call it **weakly connected**.'],
    [graph({nodes: N, edges: e, hot: 'A', done: 'B C D', doneEdges: e}) + panel([['A can reach', 'B, C, D']]), 'With the arrows back, A can reach everything.'],
    [graph({nodes: N, edges: e, hot: 'C', dim: 'A B D'}) + panel([['A can reach', 'B, C, D'], ['C can reach', 'nothing else'], ['Strongly connected?', 'No']]), 'But C can\'t reach anything. The graph is **not strongly connected**.'],
    [graph({nodes: N, edges: more, hotEdges: 'C>A', done: 'A B C D'}) + panel([['Every vertex can reach', 'every other vertex'], ['Strongly connected?', 'Yes']]), 'Add C → A. Now there is a route from every vertex to every other, so it is **strongly connected**.']]);
}

// ================================================================== 4 Trees
{
  must(components(V, TREE).length === 1 && components(V, TREE.filter(e => e !== 'B-E')).length === 2, 'tree');
  const p = (e, c, y) => panel([['Vertices', 6], ['Edges', e], ['Connected?', c], ['Cycle?', y]]);
  animate('tree', 'A tree has exactly enough edges', [
    [graph({nodes: P, edges: TREE}) + p(5, 'Yes', 'No'), '**Connected** and **acyclic**: this is a tree. It has 6 vertices and 5 edges.'],
    [graph({nodes: P, edges: TREE, gone: 'B-E', hot: 'E F'}) + p(4, 'No', 'No'), 'Remove any edge, and it falls into two pieces.'],
    [graph({nodes: P, edges: [...TREE, 'D-E'], hotEdges: 'A-B B-E D-E A-D'}) + p(6, 'Yes', 'Yes'), 'Add any edge between two of its vertices, and you get a cycle.']]);
}
const ROOT_A = {A: [350, 50], B: [240, 150], D: [460, 150], C: [130, 250], E: [350, 250], F: [350, 350]};
{
  const ROOT_E = {E: [350, 50], B: [240, 150], F: [460, 150], A: [130, 250], C: [350, 250], D: [130, 350]};
  // in-between positions, so the tree looks like it's swinging into place
  const toA = {A: [250, 45], B: [190, 150], C: [90, 240], D: [400, 130], E: [300, 250], F: [410, 330]};
  const toE = {E: [430, 130], B: [210, 170], C: [290, 270], F: [470, 230], A: [250, 60], D: [120, 100]};
  const f = (nodes, root, who, cap) => [graph({nodes, edges: TREE, hot: root}) + panel(who), cap];
  animate('rooted', 'Hanging the same tree from different roots', [
    f(P, '', [['Root', 'none'], ['Parent of B', 'none']], 'A tree in graph theory has no top. Nobody is anyone\'s parent.'),
    f(toA, 'A', [['Root', 'A']], 'Pick up **A** and let everything else hang from it.'),
    f(ROOT_A, 'A', [['Root', 'A'], ['Parent of B', 'A'], ['Children of B', 'C, E']], 'Now there are parents and children. B\'s parent is **A**.'),
    f(toE, 'E', [['Root', 'E']], 'Pick up **E** instead.'),
    f(ROOT_E, 'E', [['Root', 'E'], ['Parent of B', 'E'], ['Children of B', 'A, C']], 'The edges are the same, but now B\'s parent is **E**, and A is its child.')]);
}
{
  const one = paths(TREE, 'A', 'F'), many = paths(E, 'A', 'F');
  must(one.length === 1 && many.length === 3, 'number of paths');
  const f = (edges, p, n, cap, what) => [graph({nodes: P, edges, done: p, hotEdges: links(p)}) + panel([['Graph', what], ['Path', p.join(' → ')], ['Paths found', n]]), cap];
  animate('many', 'Paths from A to F', [f(TREE, one[0], 1, 'In a tree, there is exactly **one** path between any two vertices.', 'tree'),
    ...[...many].sort((a, b) => a.length - b.length || (a.join() < b.join() ? -1 : 1)).map((p, i) => f(E, p, i + 1, ['In our full graph, the same path still works.', 'So does this one...', '...and this one. There are **three** ways to get to F, so we could arrive there three times.'][i], 'not a tree'))]);
}
// Depth-first traversal, recording a frame for every visit
const stackPanel = (stack, seen, label) => panel([{label: 'Call stack (newest last)', chips: [...stack], hot: stack.length - 1}, ...(seen ? [{label, chips: [...seen]}] : [])]);
{
  const frames = [], order = [], stack = [], kids = {A: 'BD', B: 'CE', C: '', D: '', E: 'F', F: ''};
  const lines = {A: 'Call visit(A).', B: 'visit(A) calls visit(B), its first child.', C: 'visit(B) calls visit(C).', E: 'C has no children, so it returns. Next, visit(B) calls visit(E).', F: 'visit(E) calls visit(F).', D: 'F, E, and B all return. Then visit(A) calls visit(D), and **we\'re done**. Every vertex was visited once.'};
  (function visit(v) {
    stack.push(v); order.push(v);
    frames.push([graph({nodes: ROOT_A, edges: TREE, done: order.filter(u => u !== v), hot: v, token: v, doneEdges: links(stack)}) + stackPanel(stack, order, 'Printed so far'), lines[v]]);
    for (const u of kids[v]) visit(u);
    stack.pop();
  })('A');
  must(order.join('') === 'ABCEFD', 'preorder');
  animate('recurse', 'Recursion on a tree', frames);
}
{
  const frames = [], stack = [], lines = ['Same code, but on a graph. Call visit(A).', 'A\'s first neighbor is B, so call visit(B).', 'B\'s first neighbor is **A**. Call visit(A) again.', 'A\'s first neighbor is B...', '...and B\'s first neighbor is A.', 'Nothing ever returns. The stack grows until the program **crashes**.'];
  let v = 'A';
  for (let i = 0; i < 6; i++) {
    const last = stack.at(-1);
    if (i < 5) stack.push(v); else for (let j = 0; j < 14; j++) { stack.push(v); v = neighbors(E, v)[0]; }
    const at = stack.at(-1);
    frames.push([graph({nodes: P, edges: E, hot: at, token: at, done: [...new Set(stack)].filter(u => u !== at), hotEdges: last ? 'A-B' : []}) + stackPanel(i < 5 ? stack : [...stack, '...'], null), lines[i]]);
    if (i < 5) v = neighbors(E, v)[0];
  }
  animate('runaway', 'Recursion on a graph with no visited set', frames);
}
{
  const frames = [], seen = [], stack = [], tree = [];
  const shot = (at, cap, extra) => frames.push([graph({nodes: P, edges: E, hot: at, token: at, done: seen.filter(u => u !== at), doneEdges: tree, ...extra}) + stackPanel(stack, seen, 'Visited'), cap]);
  let skipped = '';
  const lines = {A: 'Mark A as visited, **then** look at its neighbors: B, D.', B: 'B isn\'t visited, so go there and mark it. Its neighbors are A, C, E.', C: 'A is already visited, so **skip it**. C is new. Its neighbors are B, E.', E: 'Skip B. E is new. Its neighbors are B, C, D, F.', D: 'Skip B and C. D is new. Its neighbors are A, E.', F: 'Skip A and E, and return to E. Its last neighbor, F, is new.'};
  (function visit(v) {
    seen.push(v); stack.push(v);
    shot(v, lines[v], {hotEdges: links(stack.slice(-2))});
    for (const u of neighbors(E, v)) if (!seen.includes(u)) { tree.push(`${v}-${u}`); visit(u); }
    stack.pop();
  })('A');
  must(seen.join('') === 'ABCEDF', 'dfs order');
  stack.length = 0;
  shot('', 'Everything returns. We visited each vertex **once**, and the red edges form a tree.', {});
  animate('visited', 'Recursion with a visited set', frames);
}
{
  const N = {A: [50, 180], B: [150, 90], C: [150, 270], D: [250, 180], E: [350, 90], F: [350, 270], G: [450, 180], H: [550, 90], I: [550, 270], J: [650, 180]};
  const e = ['A>B', 'A>C', 'B>D', 'C>D', 'D>E', 'D>F', 'E>G', 'F>G', 'G>H', 'G>I', 'H>J', 'I>J'];
  const count = {};
  (function visit(v) { count[v] = (count[v] ?? 0) + 1; neighbors(e, v).forEach(visit); })('A');
  must(count.D === 2 && count.G === 4 && count.J === 8, 'diamonds');
  const total = Object.values(count).reduce((a, b) => a + b);
  animate('diamonds', 'Visits in a graph with no cycles and no visited set', ['A', 'ABCD', 'ABCDEFG', 'ABCDEFGHIJ'].map((s, i) => {
    const at = s.at(-1);
    return [graph({nodes: N, edges: e, done: [...s].filter(v => v !== at), hot: at, tags: Object.fromEntries([...s].map(v => [v, `${count[v]}×`])), doneEdges: e.filter(x => s.includes(x[0]) && s.includes(x[2]))}) + panel([['Diamonds', i], [`Visits to ${at}`, count[at]], ...(i === 3 ? [['Visits in total', `${total} for 10 vertices`]] : [])]),
      ['No cycles this time, so the recursion will end. We visit A once.', 'D is called from B **and** from C. That\'s **2** visits.', 'Each visit to D starts everything after it over again: **4** visits to G.', 'Every diamond doubles the work: **8** visits to J. After 30 diamonds, it\'s over a billion.'][i]];
  }));
}

// =========================================================== 5 Applications
const facts = (v, e, d, w) => panel([['Vertices', v], ['Edges', e], ['Directed?', d], ['Weighted?', w]]);
{
  const N = {Ana: [90, 200], Ben: [270, 80], Cal: [270, 320], Dee: [450, 160], Eli: [470, 320], Fay: [640, 230]}, labels = Object.fromEntries(Object.keys(N).map(k => [k, k]));
  const e = ['Ana-Ben', 'Ana-Cal', 'Ben-Dee', 'Cal-Dee', 'Cal-Eli', 'Eli-Fay'], fr = neighbors(e, 'Ana');
  const mutual = v => neighbors(e, v).filter(u => fr.includes(u));
  must(mutual('Dee').length === 2 && mutual('Eli').length === 1 && !mutual('Fay').length, 'mutual friends');
  const g = {nodes: N, labels, edges: e};
  animate('social', 'Suggesting a friend', [
    [graph(g) + facts('people', 'friendships', 'no, both agree', 'no'), 'Who should the app suggest as a new friend for Ana?'],
    [graph({...g, hot: 'Ana', done: fr, hotEdges: 'Ana-Ben Ana-Cal'}) + panel([['Ana\'s friends', fr.join(', ')]]), 'Start with her neighborhood: Ben and Cal.'],
    [graph({...g, hot: 'Dee Eli', done: ['Ana', ...fr], doneEdges: 'Ana-Ben Ana-Cal', hotEdges: 'Ben-Dee Cal-Dee Cal-Eli', tags: {Dee: '2 in common', Eli: '1 in common'}}) + panel([['Ana\'s friends', fr.join(', ')], ['Their friends', 'Dee, Eli']]), 'Look at **their** neighbors, and count how many friends they share with Ana.'],
    [graph({...g, hot: 'Dee', done: 'Ana', hotEdges: [], gone: [], edges: [...e, 'Ana-Dee'], doneEdges: 'Ana-Dee'}) + panel([['Suggestion', 'Dee'], ['Friends in common', mutual('Dee').join(', ')]]), 'Dee has two friends in common with her, so suggest **Dee**.']]);
}
{
  const N = {Home: [70, 200], Oak: [250, 80], Mill: [250, 320], Main: [450, 80], Park: [450, 320], Work: [640, 200]}, labels = Object.fromEntries(Object.keys(N).map(k => [k, k]));
  const e = ['Home-Oak:4', 'Home-Mill:6', 'Oak-Main:3', 'Mill-Park:5', 'Oak-Park:8', 'Main-Work:4', 'Park-Work:3'], jam = e.map(x => x === 'Oak-Main:3' ? 'Oak-Main:20' : x);
  const a = cheapest(e, 'Home', 'Work'), b = cheapest(jam, 'Home', 'Work');
  must(a.join() === 'Home,Oak,Main,Work' && cost(e, a) === 11 && b.join() === 'Home,Mill,Park,Work' && cost(jam, b) === 14, 'gps');
  const g = {nodes: N, labels};
  animate('gps', 'Changing a route when traffic changes', [
    [graph({...g, edges: e}) + facts('intersections', 'roads', 'yes, for one-way streets', 'yes, in minutes'), 'What is the fastest way to work? All of these roads go both ways.'],
    [graph({...g, edges: e, done: a, hotEdges: links(a)}) + panel([['Route', a.join(' → ')], ['Minutes', `4 + 3 + 4 = ${cost(e, a)}`]]), 'The cheapest path takes **11 minutes**.'],
    [graph({...g, edges: jam, done: a, hotEdges: 'Oak-Main', doneEdges: links(a)}) + panel([['Route', a.join(' → ')], ['Minutes', `4 + 20 + 4 = ${cost(jam, a)}`]]), 'There\'s a crash between Oak and Main. The road is still there, but its **weight** goes from 3 to 20.'],
    [graph({...g, edges: jam, done: b, hotEdges: links(b)}) + panel([['Route', b.join(' → ')], ['Minutes', `6 + 5 + 3 = ${cost(jam, b)}`]]), 'Run the same algorithm again. The new route takes **14 minutes**.']]);
}
{
  const N = {PC: [60, 200], R1: [210, 200], R2: [350, 80], R3: [350, 320], R4: [500, 200], Web: [650, 200]}, labels = Object.fromEntries(Object.keys(N).map(k => [k, k]));
  const e = ['PC-R1', 'R1-R2', 'R1-R3', 'R2-R4', 'R3-R4', 'R4-Web'], g = {nodes: N, labels, edges: e};
  const a = ['PC', 'R1', 'R2'], b = ['R2', 'R1', 'R3', 'R4', 'Web'];
  must(reachable(e.filter(x => x !== 'R2-R4'), 'PC').includes('Web') && !reachable(e.filter(x => x !== 'PC-R1'), 'PC').includes('Web'), 'network');
  const at = (v, from, cap, down) => [graph({...g, hot: v, token: v, hotEdges: from ? [`${from}-${v}`] : [], gone: down ? 'R2-R4' : []}) + panel([['Packet is at', v], ['Broken links', down ? 'R2 to R4' : 'none']]), cap];
  animate('network', 'Sending a packet around a broken link', [
    [graph(g) + facts('computers and routers', 'cables and radio links', 'usually no', 'yes, by speed'), 'How does a packet get from your PC to a web server?'],
    at('R1', 'PC', 'It goes to the first router...'), at('R2', 'R1', '...and on to R2.'),
    at('R2', '', 'The link from R2 to R4 goes down.', true), at('R1', 'R2', 'The routers find another path. In our example, the packet goes back to R1...', true),
    at('R3', 'R1', '...then to R3...', true), at('R4', 'R3', '...then to R4...', true), at('Web', 'R4', '...and arrives. A **second path** kept the network working.', true)]);
}
function layers(name, title, g, say, chipLabel, factsPanel, extra = []) {
  // take every vertex whose incoming arrows are all finished, one round at a time
  const frames = [[graph(g) + factsPanel, say[0]]], done = [];
  for (let r = 1; done.length < Object.keys(g.nodes).length; r++) {
    const now = Object.keys(g.nodes).filter(v => !done.includes(v) && g.edges.map(parse).every(e => e.b !== v || done.includes(e.a)));
    must(now.length, 'no cycle');
    frames.push([graph({...g, done: [...done], hot: now, doneEdges: g.edges.filter(e => done.includes(parse(e).a)), hotEdges: []}) +
      panel([[chipLabel, r], ['Now', now.map(v => g.labels[v]).join(', ')], ['Already done', done.length]]), say[r]]);
    done.push(...now);
  }
  must(frames.length === say.length, name + ' captions');
  animate(name, title, [...frames, ...extra]);
}
layers('courses', 'Planning courses by semester', {
  nodes: {P1: [100, 90], DM: [100, 300], P2: [290, 90], DS: [450, 200], AR: [500, 60], AL: [620, 320]},
  labels: {P1: 'Coding 1', P2: 'Coding 2', DM: 'Discrete', DS: 'Data Struct', AR: 'Hardware', AL: 'Algorithms'},
  edges: ['P1>P2', 'P2>DS', 'P2>AR', 'DS>AL', 'DM>AL', 'DM>DS']},
  ['An arrow means "take this one first." How many semesters do we need?', 'Take everything that has no prerequisites.', 'Coding 2 needed only Coding 1.', 'Data Structures needed Coding 2 **and** Discrete Math. Both are done.', 'Algorithms is last. **Four semesters**, because the longest chain has four courses.'],
  'Semester', facts('courses', 'prerequisites', 'yes', 'no'));
{
  const N = {SPS: [70, 210], DFW: [250, 210], DEN: [330, 70], ATL: [430, 330], ORD: [510, 170], MIA: [630, 330], SEA: [600, 60]}, labels = Object.fromEntries(Object.keys(N).map(k => [k, k]));
  const e = ['SPS-DFW', 'DFW-DEN', 'DFW-ATL', 'DFW-ORD', 'DEN-ORD', 'DEN-SEA', 'ATL-MIA', 'ATL-ORD'], g = {nodes: N, labels, edges: e};
  const ring = [['SPS']]; while (ring.flat().length < 7) ring.push([...new Set(ring.at(-1).flatMap(v => neighbors(e, v)))].filter(v => !ring.flat().includes(v)));
  must(ring.length === 4 && ring[3].length === 2, 'rings');
  const all = i => ring.slice(0, i).flat(), inside = i => e.filter(x => { const p = parse(x), a = all(i); return a.includes(p.a) && a.includes(p.b); });
  animate('airline', 'Counting flights from Wichita Falls', [
    [graph(g) + facts('airports', 'flights', 'usually both ways', 'yes, by price or time'), 'A made-up route map. How many flights does it take to get anywhere from SPS?'],
    ...[1, 2, 3].map(i => [graph({...g, done: all(i), hot: ring[i], hotEdges: inside(i + 1).filter(x => { const p = parse(x); return ring[i].includes(p.a) !== ring[i].includes(p.b); }), tags: Object.fromEntries(ring.slice(0, i + 1).flatMap((r, k) => r.map(v => [v, k])))}) + panel([['Flights', i], ['New airports', ring[i].join(', ')]]),
      ['One flight gets us only to **DFW**.', 'With two flights, we reach three more.', 'Three flights reach **everything** on the map.'][i - 1]]),
    [graph({...g, dim: 'DFW', hot: 'SPS', gone: e.filter(x => x.includes('DFW'))}) + panel([['Closed', 'DFW'], ['SPS can reach', 'nothing']]), 'A storm closes DFW. SPS is cut off, because its only neighbor was the **hub**.']]);
}
{
  const g = {nodes: {log: [90, 200], core: [240, 200], ui: [400, 80], db: [400, 320], app: [580, 200]}, labels: {log: 'log', core: 'core', ui: 'ui', db: 'db', app: 'app'}, edges: ['log>core', 'core>ui', 'core>db', 'ui>app', 'db>app']};
  const bad = [...g.edges, 'ui>log@60'];
  must(Object.keys(g.nodes).every(v => bad.some(e => parse(e).b === v)), 'deadlock');
  layers('build-order', 'Building a program in the right order', g,
    ['An arrow means "build this one first." What order works?', '**log** doesn\'t need anything, so build it.', '**core** needed only log.', '**ui** and **db** don\'t need each other, so we can build them at the same time.', '**app** goes last.'],
    'Step', facts('modules', 'dependencies', 'yes', 'no'),
    [[graph({...g, edges: bad, hotEdges: 'ui>log log>core core>ui'}) + panel([['Now log needs', 'ui'], ['Ready to build', 'nothing']]), 'Someone makes log depend on ui. Now everything is waiting for something else. **A cycle means there is no order that works.**']]);
}
{
  const map = ['S..#....', '.#.#.##.', '.#...#..', '.####.#.', '......#G'], S = 62, X = 90, Y = 32, cells = [];
  map.forEach((row, r) => [...row].forEach((c, k) => cells.push({r, k, c})));
  const open = (r, k) => map[r]?.[k] && map[r][k] !== '#', id = (r, k) => r * 8 + k, dist = {0: 0}, from = {}, q = [[0, 0]];
  for (const [r, k] of q) for (const [a, b] of [[r - 1, k], [r, k + 1], [r + 1, k], [r, k - 1]]) if (open(a, b) && dist[id(a, b)] === undefined) { dist[id(a, b)] = dist[id(r, k)] + 1; from[id(a, b)] = id(r, k); q.push([a, b]); }
  const goal = id(4, 7), route = [goal]; while (route[0]) route.unshift(from[route[0]]);
  const D = dist[goal]; must(D === 15 && route.length === 16, 'game distance ' + D);
  const xy = i => [X + (i % 8) * S + S / 2, Y + Math.floor(i / 8) * S + S / 2];
  const draw = ({upto = -1, net = false, path = false}) => {
    let s = '';
    for (const {r, k, c} of cells) {
      const d = dist[id(r, k)], x = X + k * S, y = Y + r * S, front = d === upto, on = path && route.includes(id(r, k));
      s += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${c === '#' ? INK : on || front ? GOLD : d <= upto ? PALE : '#fff'}" stroke="${GRAY}" stroke-width="1.5"/>`;
      if (c !== '#' && !net && !path && d <= upto) s += text(x + S / 2, y + 40, d, 24, front ? INK : GRAY);
      else if ('SG'.includes(c) && !net && !path) s += text(x + S / 2, y + 41, c, 28, WINE);
    }
    if (net) {
      for (const {r, k} of cells) if (open(r, k)) for (const [a, b] of [[r, k + 1], [r + 1, k]]) if (open(a, b)) { const [p, u] = xy(id(r, k)), [m, n] = xy(id(a, b)); s += `<path d="M${p} ${u}L${m} ${n}" stroke="${WINE}" stroke-width="4"/>`; }
      for (const {r, k} of cells) if (open(r, k)) { const [p, u] = xy(id(r, k)); s += `<circle cx="${p}" cy="${u}" r="11" fill="${GOLD}" stroke="${WINE}" stroke-width="3"/>`; }
    }
    if (path) s += `<path d="M${route.map(i => xy(i).join(' ')).join('L')}" fill="none" stroke="${WINE}" stroke-width="6" stroke-linejoin="round"/>` + text(xy(0)[0] - 20, xy(0)[1] - 8, 'S', 22, WINE) + text(xy(goal)[0] + 18, xy(goal)[1] + 25, 'G', 22, WINE);
    return s;
  };
  const p = n => panel([['Steps from S', n], ['Squares reached', Object.values(dist).filter(d => d <= n).length]]);
  animate('game', 'Finding a route on a game map', [
    [draw({}) + facts('open squares', 'neighboring squares', 'no', 'only if terrain varies'), 'A character has to get from S to G. Where\'s the graph?'],
    [draw({net: true}) + facts('open squares', 'neighboring squares', 'no', 'only if terrain varies'), 'Every open square is a vertex, with an edge to each open square beside it. **We never have to store the edges.**'],
    ...[1, 2, 4, 8, 12, 15].map(n => [draw({upto: n}) + p(n), {1: 'Spread out from S. These squares are **one** step away.', 2: 'Two steps.', 4: 'Four steps. The search goes in every direction at once.', 8: 'Eight steps. The search has split into two branches.', 12: 'Twelve steps. The lower branch hit a **dead end** at 10, but the upper one keeps going.', 15: 'We reach G after **15** steps.'}[n]]),
    [draw({path: true}) + panel([['Shortest route', '15 steps']]), 'Follow the numbers back from 15 to 0 to get the **shortest route**.']]);
}
{
  const N = {home: [90, 200], news: [280, 70], about: [280, 320], blog: [470, 70], team: [470, 320], jobs: [630, 200]}, labels = Object.fromEntries(Object.keys(N).map(k => [k, k]));
  const e = ['home>news', 'home>about', 'news>blog', 'blog>home', 'about>team', 'team>about@35', 'team>jobs', 'blog>jobs'];
  const g = {nodes: N, labels, edges: e}, seen = ['home'], q = ['home'], done = [], frames = [[graph(g) + facts('pages', 'links', 'yes', 'no'), 'How does a search engine find every page, starting from one?']];
  const caps = {home: 'Read **home**. It links to about and news, so add both to the queue.', about: 'Take **about** from the front. Its link to team is new.', news: 'Read **news**. It adds blog.', team: 'Read **team**. It links back to about, which we\'ve seen, so **skip it**. Add jobs.', blog: 'Read **blog**. It links to home and jobs, and we\'ve seen them both.', jobs: 'Read **jobs**. The queue is empty, so we\'re done: six pages, each read **once**.'};
  while (q.length) {
    const v = q.shift(), fresh = neighbors(e, v).filter(u => !seen.includes(u));
    seen.push(...fresh); q.push(...fresh);
    frames.push([graph({...g, hot: v, token: v, done: [...done], alt: [...q], hotEdges: e.filter(x => parse(x).a === v)}) + panel([['Reading', v], {label: 'Queue (front first)', chips: [...q]}, {label: 'Already read', chips: [...done]}]), caps[v]]);
    done.push(v);
  }
  must(done.join() === 'home,about,news,team,blog,jobs', 'crawl ' + done);
  animate('crawl', 'Crawling a website', frames);
}
tidy();
