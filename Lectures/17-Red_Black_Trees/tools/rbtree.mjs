// The same algorithm as examples/rb_tree.hpp, with a snapshot after each step, for the figures.
export class RBTree {
  root = null;
  steps = [];

  // spec: [key, 'R' or 'B', left, right]
  static from(spec) {
    const t = new RBTree();
    const build = (s, parent) => {
      if (!s) return null;
      const n = {key: s[0], red: s[1] === 'R', parent};
      n.left = build(s[2], n);
      n.right = build(s[3], n);
      return n;
    };
    t.root = build(spec, null);
    return t;
  }
  spec(n = this.root) { return n && [n.key, n.red ? 'R' : 'B', this.spec(n.left), this.spec(n.right)]; }
  text(n = this.root) {
    if (!n) return '.';
    const s = n.key + (n.red ? 'R' : 'B');
    return n.left || n.right ? `${s}(${this.text(n.left)} ${this.text(n.right)})` : s;
  }
  // short is [parent's key, side] when an empty spot is one black node short
  snap(what, marks = {}, short = null) { this.steps.push({what, short, tree: this.spec(), marks: Object.fromEntries(Object.entries(marks).filter(([, n]) => n).map(([k, n]) => [n.key, k]))}); }

  replace(a, b) {
    if (!a.parent) this.root = b;
    else if (a === a.parent.left) a.parent.left = b;
    else a.parent.right = b;
    if (b) b.parent = a.parent;
  }
  rotate(n, dir) {                               // dir is the side that n goes down to
    const other = dir === 'left' ? 'right' : 'left', up = n[other];
    n[other] = up[dir];
    if (up[dir]) up[dir].parent = n;
    this.replace(n, up);
    up[dir] = n;
    n.parent = up;
  }
  insert(key) {
    let parent = null;
    for (let n = this.root; n; n = key < n.key ? n.left : n.right) {
      if (n.key === key) return;
      parent = n;
    }
    const x = {key, red: true, parent, left: null, right: null};
    if (!parent) this.root = x;
    else parent[key < parent.key ? 'left' : 'right'] = x;
    this.fixInsert(x);
  }
  fixInsert(x) {
    const p = x.parent;
    if (!p) { x.red = false; this.snap('root'); return; }
    if (!p.red) { this.snap('black parent', {x, P: p}); return; }
    const g = p.parent, side = p === g.left ? 'left' : 'right', other = side === 'left' ? 'right' : 'left', u = g[other];
    if (u?.red) {
      this.snap('red uncle', {x, P: p, U: u, G: g});
      p.red = u.red = false;
      g.red = true;
      this.fixInsert(g);
      return;
    }
    let top = p;
    if (x === p[other]) {
      this.snap('bend', {x, P: p, U: u, G: g});
      this.rotate(p, side);
      top = x;
    }
    this.snap('line', {x: top === x ? p : x, P: top, U: u, G: g});
    top.red = false;
    g.red = true;
    this.rotate(g, other);
    this.snap('done');
  }
  erase(key) {
    let n = this.root;
    while (n && n.key !== key) n = key < n.key ? n.left : n.right;
    if (!n) return;
    if (n.left && n.right) {
      let pred = n.left;
      while (pred.right) pred = pred.right;
      n.key = pred.key;
      n = pred;
    }
    const child = n.left ?? n.right, parent = n.parent, side = parent && (n === parent.left ? 'left' : 'right');
    this.replace(n, child);
    if (!n.red) this.fixErase(child, parent, side);
    this.snap('done');
  }
  fixErase(x, p, side) {
    if (!p || x?.red) { if (x) x.red = false; return; }
    const other = side === 'left' ? 'right' : 'left';
    const gap = x ? null : [p.key, side];
    let s = p[other];
    if (s.red) {
      this.snap('red sibling', {P: p, S: s}, gap);
      s.red = false;
      p.red = true;
      this.rotate(p, side);
      s = p[other];
    }
    let near = s[side], far = s[other];
    if (!near?.red && !far?.red) {
      this.snap('nothing to borrow', {P: p, S: s}, gap);
      s.red = true;
      this.fixErase(p, p.parent, p.parent && (p === p.parent.left ? 'left' : 'right'));
      return;
    }
    if (!far?.red) {
      this.snap('inside', {P: p, S: s}, gap);
      near.red = false;
      s.red = true;
      this.rotate(s, other);
      far = s;
      s = near;
    }
    this.snap('outside', {P: p, S: s}, gap);
    s.red = p.red;
    p.red = far.red = false;
    this.rotate(p, side);
  }
}
