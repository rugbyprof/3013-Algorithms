/**
 * graphviz.h - draw your data structures
 *
 * Everything is in this one file. Copy it next to your code and include it:
 *
 *      #include "graphviz.h"
 *
 *      GraphViz g;
 *      g.drawTree(root);          // or drawList, drawArray, drawHeap ...
 *      g.save("tree.dot");        // a file for the dot program
 *      cout << g.link() << endl;  // or a link that opens in your browser
 *
 * handouts/graphviz.md explains every function, with pictures.
 *
 * How it works: Graphviz draws pictures from a small language called DOT. This
 * class keeps a list of nodes and a list of edges, and toString() writes them
 * out as DOT. The draw functions just walk your structure, calling addNode and
 * addEdge as they go.
 *
 * Nodes are identified by their ADDRESS, not by the data in them. Two different
 * nodes that both hold 5 are drawn as two nodes.
 *
 * Needs C++17:   g++ -std=c++17 main.cpp
 */
#pragma once
#include <cstddef>
#include <filesystem>
#include <fstream>
#include <functional>
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <system_error>
#include <type_traits>
#include <utility>
#include <vector>

class GraphViz {
public:
    explicit GraphViz(const std::string &title = "");

    // ----- Draw a whole structure ------------------------------------------
    // The short versions expect members named data, left, right, next, prev.
    // If yours have other names, say what they are:
    //     g.drawList(head, &Node::Data, &Node::Next);

    template <typename P>
    void drawTree(const P &root);
    template <typename P, typename Data, typename Left, typename Right>
    void drawTree(const P &root, Data data, Left left, Right right);

    template <typename P>
    void drawList(const P &head);
    template <typename P, typename Data, typename Next>
    void drawList(const P &head, Data data, Next next);

    template <typename P>
    void drawDoubleList(const P &head);
    template <typename P, typename Data, typename Next, typename Prev>
    void drawDoubleList(const P &head, Data data, Next next, Prev prev);

    // Arrays can be plain arrays, pointers from new[], or vectors.
    template <typename A>
    void drawArray(const A &a, int count, const std::string &name = "array");

    // An array as the tree it represents. firstIndex is where the root is
    // stored: 0 or 1. The second version skips slots equal to empty.
    template <typename A>
    void drawHeap(const A &a, int count, int firstIndex = 0);
    template <typename A, typename T>
    void drawArrayTree(const A &a, int count, int firstIndex, const T &empty);

    // An array of list heads (hashing with chaining).
    template <typename A>
    void drawHashTable(const A &table, int count);
    template <typename A, typename Data, typename Next>
    void drawHashTable(const A &table, int count, Data data, Next next);

    // ----- Point things out ------------------------------------------------
    template <typename P>
    void pointTo(const std::string &name, const P &node); // "head" -> node
    void pointTo(const std::string &name, const std::string &arrayName, int index);
    template <typename K>
    void highlight(const K &node, const std::string &color = "gold");

    // ----- Build a drawing by hand -----------------------------------------
    // A node's key can be a pointer to it, a string, or a number.
    // An edge to nullptr is drawn as an arrow to a small dot.
    template <typename K>
    bool addNode(const K &key); // the key is also the label
    template <typename K, typename L>
    bool addNode(const K &key, const L &label);
    template <typename K1, typename K2>
    bool addEdge(const K1 &from, const K2 &to, const std::string &label = "");

    // Any attribute from https://graphviz.org/doc/info/attrs.html
    template <typename K>
    void styleNode(const K &key, const std::string &attribute, const std::string &value);
    template <typename K1, typename K2>
    void styleEdge(const K1 &from, const K2 &to, const std::string &attribute,
                   const std::string &value);
    void styleGraph(const std::string &attribute, const std::string &value);

    void setDirected(bool);    // false = lines instead of arrows
    void setMaxNodes(int);     // draw functions stop here, dots included (default 500)

    // ----- Output ----------------------------------------------------------
    std::string toString() const;             // the DOT text
    std::string link() const;                 // web address showing the picture
    bool save(const std::string &filename) const;
    friend std::ostream &operator<<(std::ostream &out, const GraphViz &g) {
        return out << g.toString();
    }

private:
    using Attributes = std::map<std::string, std::string>;

    struct GNode {
        std::string id;
        Attributes style;
    };
    struct GEdge {
        std::string from, fromPort; // a port is one cell of a boxed node
        std::string to, toPort;
        Attributes style;
    };

    std::vector<GNode> nodes; // in the order they were added
    std::vector<GEdge> edges;
    std::map<std::string, std::size_t> where; // node id -> position in nodes
    std::set<std::string> edgesByHand;        // so addEdge can refuse repeats
    std::set<std::string> unnamed;            // seen by addEdge, not yet by addNode
    std::map<const void *, std::string> pointerIds;
    std::vector<std::pair<std::string, std::string>> sameRank;
    Attributes graphStyle;
    bool directed = true;
    int maxNodes = 500;
    int counter = 0; // for making up unique ids

    // Turning things into text
    template <typename T>
    static std::string toText(const T &);
    static std::string quote(const std::string &);
    static std::string html(const std::string &);
    static std::string attributes(const Attributes &);

    // Turning keys into node ids
    template <typename P>
    static auto address(const P &);
    template <typename K>
    std::string idOf(const K &);
    std::string newId(const std::string &prefix);

    bool has(const std::string &id) const { return where.count(id) > 0; }
    bool full() const { return (int)nodes.size() >= maxNodes; }
    GNode &put(const std::string &id, const std::string &label);
    GEdge &connect(const std::string &from, const std::string &to);
    std::string putNull(const std::string &label);
    std::string putMore();

    template <typename N, typename Data, typename Left, typename Right>
    void treeNode(const N *, Data, Left, Right);
    template <typename N, typename Data, typename Next>
    void chain(const N *, Data, Next, bool isDouble);
    template <typename A, typename IsEmpty>
    void arrayTree(const A &, int count, int firstIndex, IsEmpty);
};

// ===========================================================================
// Text helpers
// ===========================================================================

// Anything that works with cout << can be turned into a label.
template <typename T>
std::string GraphViz::toText(const T &value) {
    if constexpr (std::is_convertible_v<T, const char *>) {
        const char *text = value;
        return text ? text : "NULL";
    } else {
        std::ostringstream out;
        out << value;
        return out.str();
    }
}

// Wrap text in double quotes for DOT. Without them, words like "node" and
// "edge" are DOT keywords, and spaces or dashes are syntax errors.
inline std::string GraphViz::quote(const std::string &text) {
    std::string result = "\"";
    for (char c : text) {
        if (c == '\n') {
            result += "\\n";
        } else if (c >= 0 && c < 32) {
            result += '?'; // unprintable, often uninitialized data
        } else {
            if (c == '"' || c == '\\') {
                result += '\\';
            }
            result += c;
        }
    }
    return result + "\"";
}

// Boxes with several cells are written as HTML tables, which have their own
// special characters.
inline std::string GraphViz::html(const std::string &text) {
    std::string result;
    for (char c : text) {
        if (c == '&') {
            result += "&amp;";
        } else if (c == '<') {
            result += "&lt;";
        } else if (c == '>') {
            result += "&gt;";
        } else if (c == '"') {
            result += "&quot;";
        } else if (c >= 0 && c < 32) {
            result += '?';
        } else {
            result += c;
        }
    }
    return result.empty() ? " " : result;
}

// Our own HTML labels are stored under the name "html".
inline std::string GraphViz::attributes(const Attributes &style) {
    if (style.empty()) {
        return "";
    }
    std::string result = " [";
    std::string separator;
    for (const auto &[name, value] : style) {
        result += separator;
        if (name == "html") {
            result += "label=<" + value + ">";
        } else {
            result += quote(name) + "=" + quote(value);
        }
        separator = ", ";
    }
    return result + "]";
}

// ===========================================================================
// Keys and ids
// ===========================================================================

// The plain address inside a pointer or a smart pointer.
template <typename P>
auto GraphViz::address(const P &pointer) {
    if constexpr (std::is_pointer_v<P>) {
        return pointer;
    } else {
        return pointer.get();
    }
}

// Strings and numbers are their own id. Pointers are numbered in the order we
// meet them (@1, @2, ...) because real addresses change on every run.
// The id of a null pointer is "".
template <typename K>
std::string GraphViz::idOf(const K &key) {
    if constexpr (std::is_same_v<K, std::nullptr_t>) {
        return "";
    } else if constexpr (std::is_convertible_v<K, std::string>) {
        return key;
    } else if constexpr (std::is_pointer_v<K>) {
        if (!key) {
            return "";
        }
        auto found = pointerIds.find(key);
        if (found == pointerIds.end()) {
            std::string id = "@" + std::to_string(pointerIds.size() + 1);
            found = pointerIds.emplace(key, id).first;
        }
        return found->second;
    } else {
        return toText(key);
    }
}

inline std::string GraphViz::newId(const std::string &prefix) {
    return "@" + prefix + std::to_string(++counter);
}

// ===========================================================================
// Nodes and edges
// ===========================================================================

inline GraphViz::GraphViz(const std::string &title) {
    if (!title.empty()) {
        graphStyle["label"] = title;
        graphStyle["labelloc"] = "t";
    }
}

inline GraphViz::GNode &GraphViz::put(const std::string &id, const std::string &label) {
    where[id] = nodes.size();
    nodes.push_back({id, {{"label", label}}});
    return nodes.back();
}

inline GraphViz::GEdge &GraphViz::connect(const std::string &from, const std::string &to) {
    edges.push_back({from, "", to, "", {}});
    return edges.back();
}

// Every null gets its own node. If they shared one, all the arrows would meet.
inline std::string GraphViz::putNull(const std::string &label) {
    std::string id = newId("null");
    put(id, label).style["shape"] = label.empty() ? "point" : "plaintext";
    return id;
}

// Shows that we stopped early because of maxNodes.
inline std::string GraphViz::putMore() {
    std::string id = newId("more");
    put(id, "...").style["shape"] = "plaintext";
    return id;
}

template <typename K>
bool GraphViz::addNode(const K &key) {
    return addNode(key, key);
}

template <typename K, typename L>
bool GraphViz::addNode(const K &key, const L &label) {
    std::string id = idOf(key);
    if (id.empty()) {
        return false;
    }
    if (unnamed.erase(id)) { // an edge got here first, so it only needs a label
        nodes[where[id]].style["label"] = toText(label);
        return true;
    }
    if (has(id)) {
        return false;
    }
    put(id, toText(label));
    return true;
}

template <typename K1, typename K2>
bool GraphViz::addEdge(const K1 &from, const K2 &to, const std::string &label) {
    std::string a = idOf(from);
    std::string b = idOf(to);
    if (a.empty()) {
        return false; // nothing to draw the arrow from
    }
    if (!has(a)) {
        put(a, a);
        unnamed.insert(a);
    }
    if (b.empty()) {
        b = putNull("");
    } else {
        // The same edge twice is refused. Without arrows, a-b is also b-a.
        bool flip = !directed && b < a;
        std::string name = quote(flip ? b : a) + quote(flip ? a : b) + label;
        if (!edgesByHand.insert(name).second) {
            return false;
        }
        if (!has(b)) {
            put(b, b);
            unnamed.insert(b);
        }
    }
    GEdge &edge = connect(a, b);
    if (!label.empty()) {
        edge.style["label"] = label;
    }
    return true;
}

template <typename K>
void GraphViz::styleNode(const K &key, const std::string &attribute, const std::string &value) {
    auto found = where.find(idOf(key));
    if (found != where.end()) {
        nodes[found->second].style[attribute] = value;
    }
}

template <typename K1, typename K2>
void GraphViz::styleEdge(const K1 &from, const K2 &to, const std::string &attribute,
                         const std::string &value) {
    std::string a = idOf(from);
    std::string b = idOf(to);
    for (GEdge &edge : edges) {
        if ((edge.from == a && edge.to == b) || (!directed && edge.from == b && edge.to == a)) {
            edge.style[attribute] = value;
        }
    }
}

inline void GraphViz::styleGraph(const std::string &attribute, const std::string &value) {
    graphStyle[attribute] = value;
}

inline void GraphViz::setDirected(bool d) {
    directed = d;
}

inline void GraphViz::setMaxNodes(int n) {
    maxNodes = n;
}

template <typename K>
void GraphViz::highlight(const K &node, const std::string &color) {
    styleNode(node, "style", "filled");
    styleNode(node, "fillcolor", color);
    styleNode(node, "fontcolor", "black");
}

template <typename P>
void GraphViz::pointTo(const std::string &name, const P &node) {
    std::string target;
    if constexpr (!std::is_same_v<P, std::nullptr_t>) {
        target = idOf(address(node));
    }
    if (!has(target)) { // null, or a node that isn't in the drawing
        target = putNull(target.empty() ? "NULL" : "?");
    }
    std::string id = newId("name");
    GNode &label = put(id, name);
    label.style["shape"] = "plaintext";
    label.style["fontcolor"] = "darkgreen";
    connect(id, target).style["color"] = "darkgreen";
    sameRank.push_back({id, target}); // keep the name right beside its node
}

inline void GraphViz::pointTo(const std::string &name, const std::string &arrayName, int index) {
    std::string id = newId("name");
    GNode &label = put(id, name);
    label.style["shape"] = "plaintext";
    label.style["fontcolor"] = "darkgreen";
    GEdge &edge = connect(id, arrayName);
    edge.toPort = "c" + std::to_string(index);
    edge.style["color"] = "darkgreen";
}

// ===========================================================================
// Trees
// ===========================================================================

template <typename P>
void GraphViz::drawTree(const P &root) {
    drawTree(
        root, [](const auto &n) -> const auto & { return n.data; },
        [](const auto &n) { return address(n.left); },
        [](const auto &n) { return address(n.right); });
}

template <typename P, typename Data, typename Left, typename Right>
void GraphViz::drawTree(const P &root, Data data, Left left, Right right) {
    if (address(root)) {
        treeNode(address(root), data, left, right);
    } else {
        putNull("empty tree");
    }
}

// A preorder traversal. std::invoke(left, *node) means node->left when left
// is &Node::left, and left(*node) when it is a function.
template <typename N, typename Data, typename Left, typename Right>
void GraphViz::treeNode(const N *node, Data data, Left left, Right right) {
    std::string id = idOf(node);
    if (has(id)) {
        return; // already drawn: two parents share a child, or there's a loop
    }
    put(id, toText(std::invoke(data, *node))).style["ordering"] = "out"; // left child on the left

    const N *children[] = {address(std::invoke(left, *node)), address(std::invoke(right, *node))};
    const char *colors[] = {"blue", "red"};

    if (!children[0] && !children[1]) { // leaf: white text on black
        styleNode(node, "style", "filled");
        styleNode(node, "fillcolor", "black");
        styleNode(node, "fontcolor", "white");
        return;
    }

    for (int i = 0; i < 2; i++) {
        if (!children[i]) {
            // Mark the missing child so you can see which side the other is on.
            std::string dot = putNull("");
            connect(id, dot);
        } else if (full() && !has(idOf(children[i]))) {
            std::string more = putMore();
            connect(id, more);
        } else {
            connect(id, idOf(children[i])).style["color"] = colors[i];
            treeNode(children[i], data, left, right);
        }
    }
}

// ===========================================================================
// Linked lists
// ===========================================================================

template <typename P>
void GraphViz::drawList(const P &head) {
    drawList(
        head, [](const auto &n) -> const auto & { return n.data; },
        [](const auto &n) { return address(n.next); });
}

template <typename P, typename Data, typename Next>
void GraphViz::drawList(const P &head, Data data, Next next) {
    graphStyle["rankdir"] = "LR"; // left to right
    if (address(head)) {
        chain(address(head), data, next, false);
    } else {
        putNull("empty list");
    }
}

template <typename P>
void GraphViz::drawDoubleList(const P &head) {
    drawDoubleList(
        head, [](const auto &n) -> const auto & { return n.data; },
        [](const auto &n) { return address(n.next); },
        [](const auto &n) { return address(n.prev); });
}

template <typename P, typename Data, typename Next, typename Prev>
void GraphViz::drawDoubleList(const P &head, Data data, Next next, Prev prev) {
    graphStyle["rankdir"] = "LR";
    if (!address(head)) {
        putNull("empty list");
        return;
    }
    chain(address(head), data, next, true);

    // Now the prev arrows, following next again. Each one is drawn from what
    // prev really holds, so a wrong or forgotten prev shows up in the picture.
    std::set<std::string> visited;
    auto node = address(head);
    while (node && has(idOf(node)) && visited.insert(idOf(node)).second) {
        auto before = address(std::invoke(prev, *node));
        std::string target = idOf(before);
        if (!before) {
            target = putNull("NULL");
        } else if (!has(target)) {
            target = putNull("?"); // points at something outside this list
        }
        if (before) {
            // Run underneath the boxes, out of the way of the next arrows.
            GEdge &edge = connect(idOf(node), target);
            edge.fromPort = "prev:s";
            if (has(idOf(before))) {
                edge.toPort = "data:s";
            }
            edge.style = {{"color", "red"}, {"constraint", "false"}};
        } else {
            // Graphviz puts the start of an edge on the left. We want this
            // NULL on the left, so store the edge backwards and flip the arrow.
            GEdge &edge = connect(target, idOf(node));
            edge.toPort = "prev";
            edge.style = {{"color", "red"}, {"dir", "back"}};
        }
        node = address(std::invoke(next, *node));
    }
}

template <typename N, typename Data, typename Next>
void GraphViz::chain(const N *node, Data data, Next next, bool isDouble) {
    while (node && !has(idOf(node))) { // a node we've seen means a loop
        std::string id = idOf(node);
        std::string cells = "<TD PORT=\"data\">" + html(toText(std::invoke(data, *node))) +
                            "</TD><TD PORT=\"next\">  </TD>";
        if (isDouble) {
            cells = "<TD PORT=\"prev\">  </TD>" + cells;
        }
        GNode &box = put(id, "");
        box.style.erase("label");
        box.style["shape"] = "plain";
        box.style["html"] = "<TABLE BORDER=\"0\" CELLBORDER=\"1\" CELLSPACING=\"0\" "
                            "CELLPADDING=\"6\"><TR>" + cells + "</TR></TABLE>";

        const N *after = address(std::invoke(next, *node));
        std::string target = idOf(after);
        if (!after) {
            target = putNull("NULL");
        } else if (full() && !has(target)) {
            target = putMore();
            after = nullptr;
        }
        GEdge &edge = connect(id, target);
        edge.fromPort = "next";
        if (isDouble) {
            edge.style["color"] = "blue";
        }
        node = after;
    }
}

// ===========================================================================
// Arrays
// ===========================================================================

template <typename A>
void GraphViz::drawArray(const A &a, int count, const std::string &name) {
    int shown = count < maxNodes ? count : maxNodes;
    std::string values, indexes;
    for (int i = 0; i < shown; i++) {
        std::string n = std::to_string(i);
        values += "<TD BORDER=\"1\" PORT=\"c" + n + "\">" + html(toText(a[i])) + "</TD>";
        indexes += "<TD><FONT POINT-SIZE=\"10\" COLOR=\"gray40\">" + n + "</FONT></TD>";
    }
    if (shown < count) {
        values += "<TD>...</TD>";
        indexes += "<TD> </TD>";
    }
    if (!has(name)) {
        put(name, "");
    }
    GNode &box = nodes[where[name]];
    box.style.erase("label");
    box.style["shape"] = "plain";
    box.style["html"] = "<TABLE BORDER=\"0\" CELLBORDER=\"0\" CELLSPACING=\"0\" CELLPADDING=\"6\">"
                        "<TR><TD>" + html(name) + "</TD>" + values + "</TR>"
                        "<TR><TD> </TD>" + indexes + "</TR></TABLE>";
}

template <typename A>
void GraphViz::drawHeap(const A &a, int count, int firstIndex) {
    arrayTree(a, count, firstIndex, [](const auto &) { return false; });
}

template <typename A, typename T>
void GraphViz::drawArrayTree(const A &a, int count, int firstIndex, const T &empty) {
    arrayTree(a, count, firstIndex, [&](const auto &value) { return value == empty; });
}

// With the root at index 0, the children of i are at 2i+1 and 2i+2.
// With the root at index 1, they are at 2i and 2i+1.
template <typename A, typename IsEmpty>
void GraphViz::arrayTree(const A &a, int count, int firstIndex, IsEmpty isEmpty) {
    std::string prefix = newId("slot") + "_";
    int end = firstIndex + count; // one past the last slot in use
    bool drewAny = false;

    for (int i = firstIndex; i < end; i++) {
        if (isEmpty(a[i])) {
            continue;
        }
        if (full()) {
            putMore();
            break;
        }
        drewAny = true;
        std::string id = prefix + std::to_string(i);
        std::string label = toText(a[i]) + "\n[" + std::to_string(i) + "]";

        int parent = firstIndex == 0 ? (i - 1) / 2 : i / 2;
        std::string parentId = prefix + std::to_string(parent);
        if (i == firstIndex || !has(parentId)) {
            put(id, label).style["ordering"] = "out";
            continue;
        }

        int left = firstIndex == 0 ? 2 * parent + 1 : 2 * parent;
        int right = left + 1;
        bool isLeft = i == left;
        // An only child gets a dot on its other side, just like drawTree.
        // Graphviz places children in the order we add them, so a dot on the
        // left has to be added before the child.
        if (!isLeft && isEmpty(a[left])) {
            std::string dot = putNull("");
            connect(parentId, dot);
        }
        put(id, label).style["ordering"] = "out";
        connect(parentId, id).style["color"] = isLeft ? "blue" : "red";
        if (isLeft && (right >= end || isEmpty(a[right]))) {
            std::string dot = putNull("");
            connect(parentId, dot);
        }
    }
    if (!drewAny) {
        putNull("empty tree");
    }
}

// ===========================================================================
// Hash tables
// ===========================================================================

template <typename A>
void GraphViz::drawHashTable(const A &table, int count) {
    drawHashTable(
        table, count, [](const auto &n) -> const auto & { return n.data; },
        [](const auto &n) { return address(n.next); });
}

template <typename A, typename Data, typename Next>
void GraphViz::drawHashTable(const A &table, int count, Data data, Next next) {
    graphStyle["rankdir"] = "LR";
    std::string id = newId("table");
    std::string rows;
    for (int i = 0; i < count; i++) {
        std::string n = std::to_string(i);
        // An empty bucket shows a slash, the usual shorthand for null.
        rows += "<TR><TD BORDER=\"0\">" + n + "</TD><TD PORT=\"c" + n + "\"> " +
                (address(table[i]) ? " " : "/") + " </TD></TR>";
    }
    GNode &box = put(id, "");
    box.style.erase("label");
    box.style["shape"] = "plain";
    box.style["html"] = "<TABLE BORDER=\"0\" CELLBORDER=\"1\" CELLSPACING=\"0\" "
                        "CELLPADDING=\"8\">" + rows + "</TABLE>";
    for (int i = 0; i < count; i++) {
        auto head = address(table[i]);
        if (head) {
            std::string target = full() && !has(idOf(head)) ? putMore() : idOf(head);
            GEdge &edge = connect(id, target);
            edge.fromPort = "c" + std::to_string(i);
            if (target == idOf(head)) {
                chain(head, data, next, false);
            }
        }
    }
}

// ===========================================================================
// Output
// ===========================================================================

inline std::string GraphViz::toString() const {
    std::string dot = directed ? "digraph G {\n" : "graph G {\n";
    std::string arrow = directed ? " -> " : " -- ";

    for (const auto &[name, value] : graphStyle) {
        dot += "    " + quote(name) + "=" + quote(value) + ";\n";
    }
    for (const GNode &node : nodes) {
        dot += "    " + quote(node.id) + attributes(node.style) + ";\n";
    }
    for (const GEdge &edge : edges) {
        dot += "    " + quote(edge.from) + (edge.fromPort.empty() ? "" : ":" + edge.fromPort);
        dot += arrow;
        dot += quote(edge.to) + (edge.toPort.empty() ? "" : ":" + edge.toPort);
        dot += attributes(edge.style) + ";\n";
    }
    for (const auto &[a, b] : sameRank) {
        dot += "    {rank=same; " + quote(a) + "; " + quote(b) + ";}\n";
    }
    return dot + "}\n";
}

// The whole drawing is packed into the web address, after the #.
inline std::string GraphViz::link() const {
    const char *hex = "0123456789ABCDEF";
    std::string url = "https://dreampuf.github.io/GraphvizOnline/#";
    for (unsigned char c : toString()) {
        if ((c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') ||
            c == '-' || c == '_' || c == '.') {
            url += (char)c;
        } else {
            url += '%';
            url += hex[c / 16];
            url += hex[c % 16];
        }
    }
    return url;
}

// Creates the folder if it needs to.
inline bool GraphViz::save(const std::string &filename) const {
    std::filesystem::path folder = std::filesystem::path(filename).parent_path();
    if (!folder.empty()) {
        std::error_code ignored; // if this fails, opening the file fails too
        std::filesystem::create_directories(folder, ignored);
    }
    std::ofstream fout(filename);
    fout << toString();
    fout.close();
    if (!fout) {
        std::cerr << "GraphViz: could not write " << filename << std::endl;
        return false;
    }
    return true;
}
