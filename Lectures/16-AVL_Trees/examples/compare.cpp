// Build twice. -DUSE_AVL selects the original word AVL, the default selects the BST.
// Use a short input for class. The original AVL repeatedly scans entire subtrees.
#include <algorithm>
#include <fstream>
#include <iostream>
#include <set>
#include <string>
#include <vector>
#ifdef USE_AVL
#include "../original/words/avlTree.h"
#else
#include "../original/words/bsTree.cpp"
#endif

int main(int argc, char** argv) {
    if (argc != 3 || (std::string(argv[2]) != "file" && std::string(argv[2]) != "sorted")) {
        std::cerr << "Usage: program WORD_FILE file|sorted\n";
        return 1;
    }
    std::ifstream in(argv[1]);
    if (!in) {
        std::cerr << "Cannot open " << argv[1] << '\n';
        return 1;
    }
    // Preserve the order of the first occurrence of each of the first 235 distinct keys.
    std::vector<std::string> words;
    std::set<std::string> seen;
    std::string word;
    while (words.size() < 235 && in >> word)
        if (seen.insert(word).second) words.push_back(word);
    if (std::string(argv[2]) == "sorted") std::sort(words.begin(), words.end());
#ifdef USE_AVL
    avlTree tree;
    const char* name = "AVL";
#else
    BSTree tree;
    const char* name = "BST";
#endif
    for (const auto& key : words) tree.insert(key);
#ifdef USE_AVL
    const int height = tree.treeHeight();
#else
    const int height = tree.height();
#endif
    std::cout << name << "  order=" << argv[2] << "  keys=" << words.size()
              << "  height=" << height << '\n';
}
