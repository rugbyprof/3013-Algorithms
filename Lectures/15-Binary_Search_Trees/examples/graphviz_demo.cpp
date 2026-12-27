/**
 * graphviz_demo.cpp - one small example of everything graphviz.h can draw
 *
 * Build and run:   make demo
 * The pictures are explained in handouts/graphviz.md.
 */
#include "graphviz.h"
#include <iostream>
#include <string>
#include <vector>

using namespace std;

struct ListNode {
    int data;
    ListNode *next;
};

struct DNode {
    string data;
    DNode *next;
    DNode *prev;
};

struct TreeNode {
    int data;
    TreeNode *left;
    TreeNode *right;
};

// A node whose members have different names, holding a struct.
struct Person {
    string name;
    int age;
};
struct PersonNode {
    Person Data;
    PersonNode *Next;
};

void Lists() {
    // Two nodes hold 7. They are drawn separately because they are
    // different nodes.
    ListNode d{9, nullptr}, c{7, &d}, b{4, &c}, a{7, &b};
    ListNode *head = &a;
    ListNode *curr = &c;

    GraphViz g;
    g.drawList(head);
    g.pointTo("head", head);
    g.pointTo("curr", curr);
    g.highlight(curr);
    g.save("output/gv_list.dot");

    // A bug: the last node points back into the list.
    d.next = &b;
    GraphViz loop;
    loop.drawList(head);
    loop.save("output/gv_loop.dot");
}

void DoubleList() {
    DNode a{"ant", nullptr, nullptr}, b{"bee", nullptr, &a}, c{"cat", nullptr, &b};
    a.next = &b;
    b.next = &c;

    GraphViz g;
    g.drawDoubleList(&a);
    g.save("output/gv_double.dot");
}

void OtherNames() {
    PersonNode b{{"Grace", 45}, nullptr}, a{{"Ada", 36}, &b};

    GraphViz g;
    g.drawList(&a, [](const PersonNode &n) { return n.Data.name; }, &PersonNode::Next);
    g.save("output/gv_names.dot");
}

void Tree() {
    TreeNode n60{60, nullptr, nullptr}, n20{20, nullptr, nullptr};
    TreeNode n70{70, &n60, nullptr}, n30{30, &n20, nullptr};
    TreeNode n50{50, &n30, &n70};

    GraphViz g("Searching for 60");
    g.drawTree(&n50);
    g.highlight(&n50);
    g.highlight(&n70);
    g.highlight(&n60);
    g.save("output/gv_tree.dot");
}

void Arrays() {
    int a[] = {3, 8, 12, 21, 35, 40, 58};

    GraphViz g;
    g.drawArray(a, 7, "a");
    g.pointTo("low", "a", 0);
    g.pointTo("mid", "a", 3);
    g.pointTo("high", "a", 6);
    g.save("output/gv_array.dot");

    vector<int> heap = {2, 5, 3, 9, 6, 8};
    GraphViz h;
    h.drawHeap(heap, heap.size());
    h.save("output/gv_heap.dot");

    // The root is at index 1, and -1 means the slot is empty.
    int bst[] = {-1, 50, 30, 70, -1, 40, 60, -1};
    GraphViz t;
    t.drawArrayTree(bst, 7, 1, -1);
    t.save("output/gv_array_tree.dot");
}

void HashTable() {
    // The hash function is key % 5, so 7, 12 and 22 share bucket 2.
    ListNode n22{22, nullptr}, n12{12, &n22}, n7{7, &n12}, n4{4, nullptr}, n14{14, &n4};
    ListNode *table[5] = {nullptr, nullptr, &n7, nullptr, &n14};

    GraphViz g;
    g.drawHashTable(table, 5);
    g.save("output/gv_hash.dot");
}

void ByHand() {
    GraphViz g;
    g.setDirected(false);
    g.styleGraph("rankdir", "LR");
    g.addEdge("Dallas", "Austin", "195");
    g.addEdge("Dallas", "Houston", "239");
    g.addEdge("Austin", "Houston", "165");
    g.addEdge("Wichita Falls", "Dallas", "141");
    g.styleEdge("Wichita Falls", "Dallas", "color", "red");
    g.styleNode("Wichita Falls", "shape", "box");
    g.save("output/gv_graph.dot");

    cout << "Open this link to see the last drawing:\n" << g.link() << endl;
}

int main() {
    Lists();
    DoubleList();
    OtherNames();
    Tree();
    Arrays();
    HashTable();
    ByHand();
    cout << "\nThe drawings are in the output folder." << endl;
}
