// A trie for words made of the letters A to Z. Lowercase letters are treated as uppercase.
// Anything else, such as an apostrophe, isn't stored: insert returns false.
#pragma once
#include <string>
#include <vector>

class Trie {
    struct Node {
        Node *child[26] = {};                    // all empty
        bool isWord = false;                     // does a word end here?
        ~Node() { for (Node *c : child) delete c; }
    };
    Node root;                                   // stands for the empty string
    int words = 0;

    // 0 to 25, or -1 if it isn't a letter.
    static int slot(char c) {
        if (c >= 'A' && c <= 'Z') return c - 'A';
        if (c >= 'a' && c <= 'z') return c - 'a';
        return -1;
    }
    // Follow the letters of s from the root. Returns nullptr if the path runs out.
    const Node *walk(const std::string &s) const {
        const Node *n = &root;
        for (char c : s) {
            int i = slot(c);
            if (i < 0 || !n->child[i]) return nullptr;
            n = n->child[i];
        }
        return n;
    }
    static void collect(const Node *n, std::string &word, std::vector<std::string> &out, size_t limit) {
        if (out.size() == limit) return;
        if (n->isWord) out.push_back(word);
        for (int i = 0; i < 26; i++)
            if (n->child[i]) {
                word.push_back('A' + i);
                collect(n->child[i], word, out, limit);
                word.pop_back();
            }
    }
    static void match(const Node *n, const std::string &pattern, size_t at, std::string &word, std::vector<std::string> &out) {
        if (at == pattern.size()) {
            if (n->isWord) out.push_back(word);
            return;
        }
        for (int i = 0; i < 26; i++)
            if (n->child[i] && (pattern[at] == '.' || slot(pattern[at]) == i)) {
                word.push_back('A' + i);
                match(n->child[i], pattern, at + 1, word, out);
                word.pop_back();
            }
    }
    static bool empty(const Node *n) {
        for (const Node *c : n->child) if (c) return false;
        return true;
    }
    // Unmarks the word, then removes nodes that nobody needs on the way back up.
    static bool erase(Node *n, const std::string &word, size_t at) {
        if (at == word.size()) {
            bool was = n->isWord;
            n->isWord = false;
            return was;
        }
        int i = slot(word[at]);
        if (i < 0 || !n->child[i] || !erase(n->child[i], word, at + 1)) return false;
        if (!n->child[i]->isWord && empty(n->child[i])) {
            delete n->child[i];
            n->child[i] = nullptr;
        }
        return true;
    }
    static std::string upper(std::string s) {
        for (char &c : s) if (slot(c) >= 0) c = 'A' + slot(c);
        return s;
    }

public:
    Trie() = default;
    Trie(const Trie &) = delete;
    Trie &operator=(const Trie &) = delete;

    int size() const { return words; }

    bool insert(const std::string &word) {
        for (char c : word) if (slot(c) < 0) return false;
        Node *n = &root;
        for (char c : word) {
            Node *&next = n->child[slot(c)];
            if (!next) next = new Node;
            n = next;
        }
        if (n->isWord) return false;             // already here
        n->isWord = true;
        words++;
        return true;
    }
    bool contains(const std::string &word) const {
        const Node *n = walk(word);
        return n && n->isWord;
    }
    bool startsWith(const std::string &prefix) const { return walk(prefix); }

    bool erase(const std::string &word) {
        bool gone = erase(&root, word, 0);
        words -= gone;
        return gone;
    }
    // Words that start with prefix, in alphabetical order, up to a limit.
    std::vector<std::string> complete(const std::string &prefix, size_t limit = -1) const {
        std::vector<std::string> out;
        std::string word = upper(prefix);
        if (const Node *n = walk(prefix)) collect(n, word, out, limit);
        return out;
    }
    // Words that fit a pattern. A dot stands for any one letter.
    std::vector<std::string> match(const std::string &pattern) const {
        std::vector<std::string> out;
        std::string word;
        match(&root, pattern, 0, word, out);
        return out;
    }
    // The longest stored word that text starts with, or "" if there isn't one.
    std::string longestPrefix(const std::string &text) const {
        const Node *n = &root;
        size_t best = 0;
        for (size_t at = 0; at < text.size(); at++) {
            int i = slot(text[at]);
            if (i < 0 || !n->child[i]) break;
            n = n->child[i];
            if (n->isWord) best = at + 1;
        }
        return upper(text.substr(0, best));
    }
    // How many nodes there are, by number of children: shape()[1] have exactly one.
    std::vector<int> shape() const {
        std::vector<int> counts(27);
        shape(&root, counts);
        return counts;
    }
    // Nodes that only pass the walk along: one child, and no word ends there.
    int chains() const { return chains(&root) - (root.isWord ? 0 : only(&root)); }
    static size_t nodeBytes() { return sizeof(Node); }

private:
    static bool only(const Node *n) {
        int kids = 0;
        for (const Node *c : n->child) kids += c != nullptr;
        return kids == 1;
    }
    static int chains(const Node *n) {
        int count = !n->isWord && only(n);
        for (const Node *c : n->child) if (c) count += chains(c);
        return count;
    }
    static void shape(const Node *n, std::vector<int> &counts) {
        int kids = 0;
        for (const Node *c : n->child) if (c) { kids++; shape(c, counts); }
        counts[kids]++;
    }
};
