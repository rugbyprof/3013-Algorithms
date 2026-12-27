// What a trie can do with a real dictionary.
#include <fstream>
#include <iostream>
#include <numeric>
#include "trie.hpp"
using namespace std;

void show(const string &what, const vector<string> &words) {
    cout << what << ":";
    for (const string &w : words) cout << " " << w;
    cout << (words.empty() ? " nothing\n" : "\n");
}

int main() {
    ifstream in("../dictionary.txt");
    if (!in) { cout << "Can't open ../dictionary.txt\n"; return 1; }
    Trie t;
    string word;
    int skipped = 0, letters = 0;
    while (in >> word) {
        if (t.insert(word)) letters += word.size();
        else if (!t.contains(word)) skipped++;
    }
    vector<int> shape = t.shape();
    int nodes = accumulate(shape.begin(), shape.end(), 0);
    cout << t.size() << " words with " << letters << " letters fit in " << nodes << " nodes.\n";
    cout << skipped << " lines weren't stored, because they have something other than A to Z.\n";
    cout << shape[1] << " nodes have exactly one child, and " << shape[0] << " have none.\n";
    cout << t.chains() << " have one child and don't end a word, so a compressed trie could leave them out.\n\n";

    show("Starts with TAO", t.complete("tao"));
    show("First five that start with ALG", t.complete("alg", 5));
    show("Starts with QXZ", t.complete("qxz"));
    show("Fits Q...K", t.match("Q...K"));
    show("Fits .RIE", t.match(".rie"));
    cout << "MOLDE is " << (t.contains("molde") ? "" : "not ") << "a word, and it is " << (t.startsWith("molde") ? "" : "not ") << "the start of one\n";
    cout << "Longest word at the start of CARTOONISHLY: " << t.longestPrefix("cartoonishly") << "\n";
}
