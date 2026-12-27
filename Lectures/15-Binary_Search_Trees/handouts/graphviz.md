# Drawing data structures with graphviz.h

When a linked list or tree misbehaves, printing its values rarely tells you why. A picture of the actual pointers usually does. `graphviz.h` draws your structure for you, often with one line of code.

![A linked list with head and curr pointing at two of its nodes](../images/gv_list.svg)

## Quick start

1. Copy [graphviz.h](../examples/graphviz.h) into the folder with your code. That one file is all you need.
2. Include it, and draw something:

```cpp
#include "graphviz.h"
#include <iostream>
using namespace std;

struct Node {
    int data;
    Node *next;
};

int main() {
    Node c{9, nullptr}, b{4, &c}, a{7, &b};
    Node *head = &a;

    GraphViz g;
    g.drawList(head);
    cout << g.link() << endl;
}
```

3. Compile with C++17 and run it:

```bash
g++ -std=c++17 main.cpp -o main
./main
```

4. Open the link it prints. The drawing appears in your browser.

To see every kind of drawing on this page, run `make demo` in the `examples` folder. The code is in [graphviz_demo.cpp](../examples/graphviz_demo.cpp).

## Seeing the picture

Graphviz draws from a text language called DOT. `graphviz.h` writes the DOT, and you choose how to view it.

| Code | What you get |
|---|---|
| `cout << g.link();` | A link that opens the drawing in Graphviz Online. Nothing to install. Best for small drawings, because the whole picture is packed into the link. |
| `g.save("list.dot");` | A file. Paste its contents into [Graphviz Online](https://dreampuf.github.io/GraphvizOnline/), or use the command below. |
| `cout << g;` | The DOT text on the screen. |

If you have [Graphviz installed](https://graphviz.org/download/), this turns a saved file into an image:

```bash
dot -Tpng list.dot -o list.png
```

`save` creates the folder if it doesn't exist. It returns `false` and prints a message if the file can't be written.

## Which function do I need?

| I have | Call |
|---|---|
| A binary tree | `g.drawTree(root)` |
| A singly linked list, stack, or queue | `g.drawList(head)` |
| A doubly linked list | `g.drawDoubleList(head)` |
| An array or vector | `g.drawArray(a, count, "a")` |
| A heap stored in an array | `g.drawHeap(a, count)` |
| A binary tree stored in an array, with empty slots | `g.drawArrayTree(a, count, firstIndex, empty)` |
| A hash table with chaining | `g.drawHashTable(table, size)` |
| Anything else | [Build it by hand](#building-a-drawing-by-hand) |

These functions only read your structure. They never change it.

## Naming your members

The short calls expect your struct to use the names `data`, `left`, `right`, `next`, and `prev`. If yours are different, pass them in:

```cpp
g.drawList(head, &Node::Data, &Node::Next);
g.drawTree(root, &Node::value, &Node::leftChild, &Node::rightChild);
g.drawDoubleList(head, &Node::item, &Node::next, &Node::previous);
```

`&Node::Next` means "the member called `Next` in any `Node`". For a template, include the type: `&Node<int>::Next`.

### When the data is a struct

The label has to be something `cout <<` can print. If your data isn't, pass a small function that returns what you want to see:

```cpp
struct Person { string name; int age; };
struct PersonNode { Person Data; PersonNode *Next; };

g.drawList(head, [](const PersonNode &n) { return n.Data.name; }, &PersonNode::Next);
```

![A list showing the names Ada and Grace](../images/gv_names.svg)

This also lets you show more than one thing. In an AVL tree you might return `to_string(n.data) + " h=" + to_string(n.height)`.

### When root or head is private

`main` can't reach a private pointer, so do the drawing in a method of your class:

```cpp
class List {
    Node *head;
public:
    void Draw(const string &filename) const {
        GraphViz g;
        g.drawList(head);
        g.pointTo("head", head);
        g.save(filename);
    }
};
```

[Bst.hpp](../examples/Bst.hpp) does the same thing in `BuildGraphViz`.

## Linked structures

### Trees

```cpp
GraphViz g("Searching for 60");   // the title is optional
g.drawTree(root);
```

![A tree with the path from 50 to 70 to 60 highlighted](../images/gv_tree.svg)

- Blue arrows go to left children and red arrows go to right children.
- Leaves are black.
- When a node has only one child, a small dot marks the missing one, so you can tell which side the child is on.

### Linked lists

`drawList` draws each node as two boxes, one for the data and one for the pointer. The picture at the top of this page came from this:

```cpp
g.drawList(head);
g.pointTo("head", head);
g.pointTo("curr", curr);
g.highlight(curr);
```

Notice that two of its nodes hold 7. They are separate boxes because they are separate nodes. Nodes are told apart by address, not by value.

### Doubly linked lists

![A doubly linked list with blue next arrows and red prev arrows](../images/gv_double.svg)

`next` arrows are blue and `prev` arrows are red. Each red arrow shows what `prev` really holds, so if you forget to update one, you will see it pointing at the wrong place.

### Hash tables

`drawHashTable` takes an array of list heads. A slash marks an empty bucket.

```cpp
Node *table[5];
g.drawHashTable(table, 5);
```

![A table with five buckets, two of which hold chains](../images/gv_hash.svg)

If your node's members have other names, pass them after the size, as with `drawList`.

## Array-based structures

### Arrays

The third argument is a name. It labels the drawing, and `pointTo` uses it to find the right array.

```cpp
int a[] = {3, 8, 12, 21, 35, 40, 58};

g.drawArray(a, 7, "a");
g.pointTo("low", "a", 0);
g.pointTo("mid", "a", 3);
g.pointTo("high", "a", 6);
```

![An array with low, mid, and high pointing at indexes 0, 3, and 6](../images/gv_array.svg)

This works for an array-based stack (`g.pointTo("top", "stack", top)`) or queue (`front` and `rear`) as well. The index must be one of the cells you drew.

### Heaps

```cpp
vector<int> heap = {2, 5, 3, 9, 6, 8};
g.drawHeap(heap, heap.size());
```

![The heap drawn as a tree, with each value's index in brackets](../images/gv_heap.svg)

The number in brackets is the index. If your heap leaves slot 0 unused and starts at index 1, say so with a third argument. The count is the number of *values*, so don't include the unused slot:

```cpp
g.drawHeap(h, size, 1);
```

### Trees with empty slots

An array-based binary search tree usually has gaps, marked with a value that can't be real data. Pass the count, the index of the root, and the value that means empty:

```cpp
int bst[] = {-1, 50, 30, 70, -1, 40, 60, -1};
g.drawArrayTree(bst, 7, 1, -1);     // slots 1 through 7
```

![A tree drawn from an array, skipping the empty slots](../images/gv_array_tree.svg)

## Pointing things out

| Code | Effect |
|---|---|
| `g.pointTo("curr", curr);` | Adds a green label with an arrow to that node |
| `g.pointTo("mid", "a", 3);` | Adds a green label pointing at cell 3 of the array named `a` |
| `g.highlight(curr);` | Fills the node with gold |
| `g.highlight(curr, "tomato");` | Fills it with another [color](https://graphviz.org/doc/info/colors.html) |

**Draw first, then point.** These functions only work on nodes that are already in the drawing.

## Watching an algorithm run

A `GraphViz` object is a snapshot. It doesn't update when your structure changes. To see each step, make a new one each time:

```cpp
int step = 1;
for (int value : {50, 30, 70, 20}) {
    insert(root, value);

    GraphViz g("After inserting " + to_string(value));
    g.drawTree(root);
    g.save("steps/" + to_string(step++) + ".dot");
}
```

## Building a drawing by hand

For anything the draw functions don't cover, such as graphs, tries, or trees with many children, add the nodes and edges yourself.

```cpp
GraphViz g;
g.setDirected(false);               // lines instead of arrows
g.styleGraph("rankdir", "LR");      // left to right instead of top to bottom
g.addEdge("Dallas", "Austin", "195");
g.addEdge("Dallas", "Houston", "239");
g.addEdge("Austin", "Houston", "165");
g.addEdge("Wichita Falls", "Dallas", "141");
g.styleEdge("Wichita Falls", "Dallas", "color", "red");
g.styleNode("Wichita Falls", "shape", "box");
```

![Four Texas cities connected by lines labeled with distances](../images/gv_graph.svg)

| Function | What it does |
|---|---|
| `addNode(key, label)` | Adds a node. Without a label, the key is the label. |
| `addEdge(from, to, label)` | Adds an edge. The label is optional. Nodes that don't exist yet are created. |
| `styleNode(key, attribute, value)` | Changes how one node looks |
| `styleEdge(from, to, attribute, value)` | Changes how one edge looks |
| `styleGraph(attribute, value)` | Changes the whole drawing |

`addNode` and `addEdge` return `false` if the node or edge was already there. The [Graphviz attribute list](https://graphviz.org/doc/info/attrs.html) shows everything you can style.

### Use pointers as keys

A key can be a string, a number, or a pointer. **For linked nodes, use the pointer.** If you use the data, two nodes holding the same value turn into one.

This draws a tree in which each node has a vector of children:

```cpp
void Draw(GraphViz &g, Node *node) {
    g.addNode(node, node->data);         // key, label
    for (Node *child : node->children) {
        g.addEdge(node, child);
        Draw(g, child);
    }
}
```

Pass the `GraphViz` by reference. Without the `&`, each call draws on its own copy and the result is lost. An edge to `nullptr` is drawn as an arrow to a small dot.

## Finding bugs with a drawing

| What you see | Likely cause |
|---|---|
| An arrow going back to an earlier list node | A loop. The last node's `next` was never set to `nullptr`. |
| Fewer nodes than you inserted | A link was overwritten, or you changed a copy of a pointer. |
| Two arrows into the same tree node | Two parents share a child, often after a rotation or delete that missed a link. |
| A red `prev` arrow that skips a node or goes to `NULL` | An insert or delete updated `next` but not `prev`. |
| `?` where a node should be | The pointer leads to a node outside the drawing. |

This is the loop. Printing the list would run forever, but the drawing stops when it reaches a node it has already seen:

![A list whose last node points back to its second node](../images/gv_loop.svg)

One bug it can't catch is a pointer to memory that was already deleted, or one that was never initialized. Following it may crash the drawing just as it would crash your own code. If that happens, check that every constructor sets its pointers to `nullptr`.

## If something goes wrong

| Problem | Fix |
|---|---|
| Errors mentioning `if constexpr`, `is_convertible_v`, or `filesystem` | Compile with `-std=c++17`. |
| `no member named 'data'` (or `next`, `left`, ...) | Your members have different names. [Pass them in](#naming-your-members). |
| `invalid operands to binary expression` or `no match for 'operator<<'` | Your data can't be printed. [Pass a function](#when-the-data-is-a-struct). |
| `'head' is a private member` | [Draw from inside the class](#when-root-or-head-is-private). |
| The drawing ends with `...` | It reached the 500-node limit, which includes the dots and NULLs. Draw something smaller, or call `g.setMaxNodes(2000)` before drawing. |
| The drawing is out of date | Make a new `GraphViz` after changing the structure. |
| A list and a tree in one drawing look odd | A drawing has one direction, and lists switch it to left to right. Use a separate `GraphViz` for each. |
