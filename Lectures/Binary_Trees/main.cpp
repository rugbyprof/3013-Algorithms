/**
 * Binary Search Tree Example
 *
 * A guided tour of Bst.hpp. Each part below matches a section in README.md.
 *
 *   Part 1  build a small tree, traverse it, search it
 *   Part 2  delete a leaf, a node with one child, a node with two children
 *   Part 3  same values, different insertion order, very different tree
 *   Part 4  load a dictionary of 128,325 words
 *
 * Build and run:   make run
 */
#include "Bst.hpp" // Bring in our BST
#include <algorithm>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

/**
 * @brief  Search for a key and report how many nodes we had to look at.
 */
template <typename T>
void ShowFind(const Bst<T> &tree, const T &key) {
    int visited;
    bool found = tree.Find(key, visited);
    cout << "Find " << key << ": " << (found ? "found" : "not found")
         << ", visited " << visited << " nodes" << endl;
}

/**
 * @brief  Save a drawing of the tree in the output folder.
 */
template <typename T>
void SaveDrawing(const Bst<T> &tree, const string &name) {
    string path = "output/" + name + ".dot";
    if (tree.SaveGraphViz(path)) {
        cout << "Saved " << path << endl;
    } else {
        cout << "Could not write " << path << endl;
    }
}

void Part1_SmallTree() {
    cout << "\n=== Part 1: a small tree ===\n";

    Bst<int> tree({50, 30, 70, 20, 40, 60, 80});

    cout << "Size " << tree.Size() << ", height " << tree.Height() << endl;

    cout << "Preorder:  ";
    tree.PreOrder();
    cout << "Inorder:   ";
    tree.InOrder();
    cout << "Postorder: ";
    tree.PostOrder();

    ShowFind(tree, 60);
    ShowFind(tree, 65);

    cout << "Insert 40 again: " << (tree.Insert(40) ? "inserted" : "duplicate, ignored") << endl;

    SaveDrawing(tree, "1_small_tree");
}

void Part2_Delete() {
    cout << "\n=== Part 2: deleting ===\n";

    Bst<int> tree({50, 30, 70, 20, 40, 60, 80, 65});
    cout << "Start:                    ";
    tree.PreOrder();
    SaveDrawing(tree, "2a_before_delete");

    tree.Delete(20);
    cout << "Delete 20 (leaf):         ";
    tree.PreOrder();
    SaveDrawing(tree, "2b_deleted_leaf");

    tree.Delete(30);
    cout << "Delete 30 (one child):    ";
    tree.PreOrder();
    SaveDrawing(tree, "2c_deleted_one_child");

    tree.Delete(50);
    cout << "Delete 50 (two children): ";
    tree.PreOrder();
    SaveDrawing(tree, "2d_deleted_two_children");

    cout << "Still sorted?             ";
    tree.InOrder();
    cout << "Delete 99: " << (tree.Delete(99) ? "deleted" : "not in the tree") << endl;
}

void Part3_InsertionOrder() {
    cout << "\n=== Part 3: insertion order matters ===\n";

    Bst<int> bushy({4, 2, 6, 1, 3, 5, 7});
    Bst<int> chain({1, 2, 3, 4, 5, 6, 7});

    cout << "Insert 4 2 6 1 3 5 7: height " << bushy.Height() << endl;
    cout << "Insert 1 2 3 4 5 6 7: height " << chain.Height() << endl;
    ShowFind(bushy, 7);
    ShowFind(chain, 7);

    SaveDrawing(bushy, "3a_bushy");
    SaveDrawing(chain, "3b_chain");
}

void Part4_Dictionary(const string &filename) {
    cout << "\n=== Part 4: a dictionary ===\n";

    ifstream fin(filename);
    if (!fin) {
        cout << "Could not open " << filename << ". Run the program from its own folder." << endl;
        return;
    }

    // Read in the loop condition so the loop stops when a read fails.
    // while (!fin.eof()) can process the last word twice.
    vector<string> words;
    string word;
    while (fin >> word) {
        words.push_back(word);
    }

    Bst<string> tree(words);
    cout << "File order:   " << tree.Size() << " words, height " << tree.Height() << endl;
    ShowFind(tree, string("duck"));
    ShowFind(tree, string("zebra"));
    ShowFind(tree, string("duckzilla"));

    // Sorted input is the worst case: every word goes right. We only use 5,000
    // words because building a chain takes O(n^2) time.
    vector<string> some(words.begin(), words.begin() + min<size_t>(5000, words.size()));
    Bst<string> before(some);
    sort(some.begin(), some.end());
    Bst<string> after(some);
    cout << "First " << some.size() << " words, file order: height " << before.Height() << endl;
    cout << "Same words, sorted first:    height " << after.Height() << endl;
}

int main() {
    filesystem::create_directories("output");

    Part1_SmallTree();
    Part2_Delete();
    Part3_InsertionOrder();
    Part4_Dictionary("dictionary_balanced.txt");
}
