/*****************************************************************************
*
*  P02 test program. DO NOT MODIFY THIS FILE.
*
*  Build and run:
*        g++ -std=c++17 -Wall -o test_trees test_trees.cpp
*        ./test_trees
*
*  Every check should print PASS. Your tree must pass all of them.
*  The bonus checks run only if you wrote AVL removal.
*****************************************************************************/
#include "SearchTree.hpp"

#include <iostream>
#include <random>
#include <set>
#include <stdexcept>
#include <string>
#include <vector>

using namespace std;

int passed = 0;
int failed = 0;

void check(bool condition, const string &label) {
    if (condition) {
        passed++;
        cout << "PASS  " << label << endl;
    } else {
        failed++;
        cout << "FAIL  " << label << endl;
    }
}

// Insert each letter of `letters` as its own one-letter key.
void fill(SearchTree &t, const string &letters) {
    for (char c : letters) t.insert(string(1, c));
}

// The keys joined together, so a whole shape fits in one string.
string join(const vector<string> &keys) {
    string all;
    for (const string &k : keys) all += k;
    return all;
}

// Build an AVL tree from three letters and check its shape and rotations.
void rotationCheck(const string &letters, int rotations, const string &name) {
    SearchTree t(TreeKind::AVL);
    fill(t, letters);
    check(join(t.preorder()) == "BAC" && t.rotationCount() == rotations && t.valid(),
          name + ": insert " + letters + ", " + to_string(rotations) + " rotation(s)");
}

// Random inserts and removes, compared with std::set after every step.
bool matchesSet(TreeKind kind, bool removing) {
    SearchTree t(kind);
    set<string> expected;
    mt19937 random(3013);
    for (int i = 0; i < 4000; i++) {
        string key = "k" + to_string(random() % 500);
        bool same;
        if (removing && random() % 2) same = t.remove(key) == (expected.erase(key) == 1);
        else same = t.insert(key) == expected.insert(key).second;
        if (!same || t.size() != (int)expected.size() || !t.valid()) return false;
    }
    return t.inorder() == vector<string>(expected.begin(), expected.end());
}

int main() {
    // 1. An empty tree
    {
        SearchTree t(TreeKind::PLAIN);
        check(t.size() == 0 && t.height() == 0, "new tree is empty, with height 0");
        check(!t.contains("A") && !t.remove("A"), "find and remove on an empty tree return false");
    }

    // 2. Plain insert and find
    {
        SearchTree t(TreeKind::PLAIN);
        fill(t, "FBGADICEH");
        check(join(t.inorder()) == "ABCDEFGHI", "inorder visits the keys in order");
        check(join(t.preorder()) == "FBADCEGIH", "plain insert builds the right shape");
        check(t.size() == 9 && t.height() == 4, "size is 9 and height is 4");
        check(t.contains("E") && t.contains("F") && !t.contains("Z"), "contains finds only what is there");
        check(!t.insert("D") && t.size() == 9, "inserting a duplicate changes nothing");
        check(t.valid(), "stored heights are right in a plain tree");
    }

    // 3. Counting comparisons
    {
        SearchTree t(TreeKind::PLAIN);
        fill(t, "FBGADICEH");
        check(t.comparisonCount() == 17, "9 inserts = 17 comparisons");
        t.resetCounters();
        t.contains("F");
        check(t.comparisonCount() == 1, "finding the root = 1 comparison");
        t.resetCounters();
        t.contains("E");
        check(t.comparisonCount() == 4, "finding E = 4 comparisons");
        t.resetCounters();
        t.contains("Z");
        check(t.comparisonCount() == 3, "looking for Z = 3 comparisons");
    }

    // 4. Plain remove
    {
        SearchTree t(TreeKind::PLAIN);
        fill(t, "FBGADICEH");
        check(t.remove("A") && join(t.preorder()) == "FBDCEGIH" && t.leafRemovals() == 1, "remove a leaf");
        check(t.remove("G") && join(t.preorder()) == "FBDCEIH" && t.oneChildRemovals() == 1,
              "remove a node with one child");
        check(t.remove("F") && join(t.preorder()) == "HBDCEI" && t.twoChildRemovals() == 1,
              "remove the root, with two children");
        check(!t.remove("Z") && t.size() == 6, "removing a missing key changes nothing");
        check(t.valid(), "still a valid tree after removing");
        for (char c : string("HBDCEI")) t.remove(string(1, c));
        check(t.size() == 0 && t.height() == 0, "remove everything, down to an empty tree");
    }

    // 5. The four AVL cases
    rotationCheck("CBA", 1, "left-left");
    rotationCheck("ABC", 1, "right-right");
    rotationCheck("CAB", 2, "left-right");
    rotationCheck("ACB", 2, "right-left");

    // 6. Larger AVL trees
    {
        SearchTree t(TreeKind::AVL);
        fill(t, "ABCDEFG");
        check(join(t.preorder()) == "DBACFEG" && t.rotationCount() == 4, "A to G in order: a perfect tree");
    }
    {
        SearchTree avl(TreeKind::AVL), plain(TreeKind::PLAIN);
        for (int i = 1000; i < 2000; i++) {
            avl.insert(to_string(i));
            plain.insert(to_string(i));
        }
        check(avl.height() == 10 && avl.valid(), "1,000 sorted keys: AVL height is 10");
        check(plain.height() == 1000 && plain.rotationCount() == 0,
              "1,000 sorted keys: plain height is 1,000, with no rotations");
    }

    // 7. Lots of random work, checked against std::set
    check(matchesSet(TreeKind::PLAIN, true), "plain tree matches std::set, with removes");
    check(matchesSet(TreeKind::AVL, false), "AVL tree matches std::set, inserts only");

    // 8. Memory
    {
        int before = Node::alive;
        {
            SearchTree t(TreeKind::PLAIN);
            fill(t, "FBGADICEH");
            t.remove("F");
            t.remove("A");
            check(Node::alive == before + 7, "remove deletes the node it takes out");
        }
        check(Node::alive == before, "the destructor deletes every node");
    }

    cout << "\n" << passed << " passed, " << failed << " failed\n";
    bool allPassed = failed == 0;

    // Bonus: AVL remove
    cout << "\nBonus\n";
    try {
        SearchTree t(TreeKind::AVL);
        fill(t, "DBFACEGH");
        t.resetCounters();
        t.remove("A");
        t.remove("C");
        t.remove("B");
        check(t.valid() && t.size() == 5 && t.rotationCount() > 0, "removing one side makes the tree rotate");
        check(matchesSet(TreeKind::AVL, true), "AVL tree matches std::set, with removes");
    } catch (const logic_error &) {
        cout << "SKIP  AVL remove (you haven't written it)\n";
    }
    return allPassed ? 0 : 1;
}
