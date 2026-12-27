---
marp: true
theme: msu
size: 16:9
paginate: true
title: R-trees
description: A B-tree for things on a map.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013 / B-TREES AND R-TREES 3 OF 3

# R-trees

Which coffee shops are on your screen right now?

<!-- Last of three decks. It follows R-Tree.ppt, and uses the same letters: A to J in P1 to P4, then X, Y, K, and W. The coordinates are mine. make rtree prints the same trees. Invented by Antonin Guttman in 1984. -->

---

<!-- _class: walk -->

## Sorting doesn't work

![The search window is small, but the strip with the same x values runs from the top of the map to the bottom.](../images/sorted.svg)

Sort by x, and you still have to check the whole **strip**. Sort by y, and it's the same problem sideways.

<!-- A B-tree needs one order for everything. On a map, things that are close in x can be far apart in y. With millions of shops, the strip has thousands in it. -->

---

<!-- _class: walk -->

## Put a box around it

![A lake, a road, and an L-shaped building, each in the smallest upright rectangle that holds it.](../images/mbr.svg)

A **minimum bounding rectangle** is just four numbers. If the box doesn't touch your window, the shape doesn't either.

<!-- It doesn't work the other way: the box can touch when the shape doesn't, as in the empty corner of the building. So you check the real shape at the end, for the few that are left. Games use the same trick for collisions. -->

---

<!-- _class: walk -->

## Then put boxes around the boxes

![P1 is the box around A, B, and C. P2 is around D and E, P3 around F and G, and P4 around H, I, and J.](../images/r-tree.svg)

Things that are near each other share a node. Each entry in a parent is **a box and a link**.

<!-- Leaves hold the things. The nodes above hold the boxes around their children. In the tree, P1 is an entry in the root, and the link goes to the leaf. -->

---

<!-- _class: dark -->

## The rules

1. Every node but the root has from **m** to **M** entries.
2. The root has at least 2, unless it's a leaf.
3. Each box is the **smallest** one that holds everything below it.
4. All of the leaves are on the **same level**.

Three of these come straight from the B-tree. One node is still one disk page.

What's **missing**?

<!-- Order. There's no rule that says boxes can't overlap, and that's Guttman's main idea. In our example M is 4 and m is 2. m can be at most half of M, so that a split can always make two legal nodes. -->

---

<!-- _class: walk -->

## Search the window

![The window touches P3 and P4. Nothing in P3 touches it. In P4, H does.](../images/r-search.svg)

The window touches **P3** and **P4**, so look in both. P3 was a waste. P4 has **H**.

<!-- P1 and P2 are skipped without looking at A to E. In a B-tree you follow exactly one child. Here you follow every one whose box touches the window. That could be all of them, so the worst case is O(n). Most of the time it's a few. -->

---

<!-- _class: compact -->

## Searching, in code

```cpp
void search(Node *n, Rect window, vector<int> &found) {
    for (Entry &e : n->entries)
        if (e.box.overlaps(window)) {
            if (n->leaf) found.push_back(e.id);
            else search(e.kid, window, found);
        }
}
```

Two boxes overlap if they overlap in **x** and in **y**:

```cpp
x1 <= o.x2 && o.x1 <= x2 && y1 <= o.y2 && o.y1 <= y2
```

<!-- Four comparisons. It's easier to see from the other side: they don't overlap if one is completely left, right, above, or below the other. Each thing is in exactly one leaf, so nothing is found twice. -->

---

<!-- _class: walk -->

## Insert X

![X is inside P4 already, and P4 has room.](../images/r-x.svg)

X is already inside **P4**. No box has to change.

<!-- The easy case. P4 has four entries now, so it's full. -->

---

<!-- _class: walk -->

## Insert Y: where?

![Y is outside every box. P1 would grow by 836, P2 by 548, P3 by 424, and P4 by 584.](../images/r-y1.svg)

Y isn't inside any box. Pick the one that has to **grow the least**.

<!-- The numbers are area, in map units. If two are tied, take the smaller box. Why do we want small boxes? Big ones touch more windows, so more searches go into them for nothing. -->

---

<!-- _class: walk -->

## Insert Y: grow the box

![Y went into P3, and the box of P3 grew.](../images/r-y2.svg)

**P3** grew to fit. If there were more levels, the boxes above might have to grow too.

<!-- P3 comes very close to P1 and P4 now, and it's a lot of empty space. Boxes get worse as things are added. The order you insert things in matters a lot. -->

---

<!-- _class: walk -->

## Insert K, then W

![A, B, C, K, and W are all in P1. A node holds four at most.](../images/r-w1.svg)

K fit in P1. W goes there too, and that makes **five**. Split it.

<!-- In a B-tree, we'd cut the sorted keys in the middle. There's no order here, so how should we choose the two groups? -->

---

<!-- _class: compact -->

## How do you split a node?

You want two **small** boxes. Trying every way to do it takes too long: 5 things is easy, but 50 isn't.

The **quadratic** method:

1. Pick two **seeds**: the pair that would waste the most space in one box.
2. Take the thing that cares most about which group it's in, and put it where the box **grows less**.
3. Repeat, but make sure that each group gets at least **m**.

<!-- Quadratic because step 1 looks at every pair. The PowerPoint lists others: linear, which picks seeds faster, and exponential, which tries everything, about 2 to the M minus 1 ways. Here the seeds are A and K, in opposite corners. W and B end up with A, and C with K. -->

---

<!-- _class: walk -->

## P1 splits

![P1 now holds A, B, and W. P5 holds C and K. The root has five entries.](../images/r-w2.svg)

**P1** has A, B, W, and **P5** has C, K. But that's five boxes in the root.

<!-- Same as a B-tree: the parent gets one more entry, and now it's too full. -->

---

<!-- _class: walk -->

## The root splits

![Q1 holds P1 and P5. Q2 holds P2, P3, and P4. The tree has three levels.](../images/r-w3.svg)

A new root with **Q1** and **Q2**. The tree grew from the top, as a B-tree does.

<!-- The same split method, this time on boxes P1 to P5. Q1 and Q2 overlap a little, right around K and Y. That's allowed. -->

---

<!-- _class: walk -->

## Remove D

![E would be alone in P2, so P2 is taken apart. E is inserted again, into P4.](../images/r-del.svg)

This goes back to the first tree. E would be alone, so take P2 apart, and **insert E again**.

<!-- No borrowing here. Inserting again is simpler, and it gives E a chance to find a better place. In this case the result isn't great: P4 is much bigger. If a box only loses something, it shrinks to fit. When a whole inner node is taken apart, our code puts everything in it back one at a time. -->

---

## Is it worth it?

100,000 small rectangles, one search at a time:

| Window | Found | Nodes visited | R-tree | Check them all |
| --- | ---: | ---: | ---: | ---: |
| 1% of the width | 12 | 16 | **0.001 ms** | 0.21 ms |
| 10% of the width | 1,017 | 160 | **0.010 ms** | 0.31 ms |

The tree has more than 9,000 leaves. The small search looked at 16 nodes.

<!-- Averages over 1,000 random windows, on one Mac, with up to 16 entries in a node and 5 levels. That's 150 times faster for the small window, and 30 for the large one. In a very large window, checking everything would win. -->

---

## Better versions, and where they are

- **R\*-tree**: works harder to keep boxes small and square, and reinserts things before it splits.
- **R+-tree**: no overlap allowed. A thing might be stored in more than one leaf.
- **Hilbert R-tree**: visits the map along a curve, so that it has an order again.

You'll find them in **PostGIS** and **SQLite**, for maps, and in games and design tools. They work in 3D, too.

<!-- R*-trees are the usual choice. SQLite has an R*-tree module. PostGIS builds an R-tree-like index on top of PostgreSQL's GiST. Finding the nearest thing uses the same tree: visit the closest box first, with a priority queue, and stop when no box could be closer. -->

---

<!-- _class: compact -->

## Your turn

Use the first map, with P1 to P4:

1. A window from (55, 20) to (65, 40) touches which boxes? What does it find?
2. A new thing Z goes from (54, 8) to (58, 12). Which leaf does it go in?
3. Why can a search in an R-tree be slow, when a search in a B-tree can't?

| P1 | P2 | P3 | P4 | H |
| --- | --- | --- | --- | --- |
| (4, 4) to (30, 30) | (60, 6) to (94, 22) | (30, 36) to (52, 60) | (62, 34) to (90, 62) | (62, 34) to (70, 46) |

<!-- 1. P2 and P4. In P2, D ends at y = 14 and E starts at x = 80, so nothing. In P4, H. So three nodes, and one found. 2. P2. It grows by 96: from 34 by 16 to 40 by 16. P1 would grow by 728. 3. Boxes can overlap, so a search might have to go down several paths. In a B-tree there's only one place a key can be. -->

---

<!-- _class: dark -->

## What to Remember

- Store **boxes around boxes**.
- Search every child whose box **touches** the window.
- Insert where the box **grows the least**. Split when it's too full.
- The height is O(log n), but a search can take **several paths**.

Next: **tries**. The path through the tree spells the word.

<!-- Good last question: B-tree or R-tree, for phone numbers, for bus stops, for dates? B, R, B. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
