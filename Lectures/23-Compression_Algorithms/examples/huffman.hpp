/**
 * huffman.hpp - Huffman coding, with real bits and a file the decoder can use
 *
 * Common bytes get short codes and rare bytes get long ones.
 *
 * Compressed layout:
 *      number of different bytes     16 bits
 *      each byte and its count       8 + 32 bits
 *      the codes, one after another
 *
 * The decoder rebuilds the same tree from the counts.
 */
#pragma once
#include "bits.hpp"
#include <map>
#include <queue>
#include <stdexcept>
#include <string>
#include <vector>

using namespace std;

struct HuffmanNode {
    unsigned char ch; // only meaningful in a leaf
    long freq;
    int order; // when it was created, used to break ties
    HuffmanNode *left;
    HuffmanNode *right;
};

// priority_queue puts the LARGEST on top, so we compare backwards to get a
// min-heap. The tie-break matters: the encoder and decoder must build exactly
// the same tree.
struct Compare {
    bool operator()(const HuffmanNode *a, const HuffmanNode *b) const {
        if (a->freq != b->freq) {
            return a->freq > b->freq;
        }
        return a->order > b->order;
    }
};

inline map<unsigned char, long> countBytes(const string &text) {
    map<unsigned char, long> freq;
    for (unsigned char ch : text) {
        freq[ch]++;
    }
    return freq;
}

inline HuffmanNode *buildHuffmanTree(const map<unsigned char, long> &freq) {
    priority_queue<HuffmanNode *, vector<HuffmanNode *>, Compare> heap;
    int order = 0;

    for (auto [ch, count] : freq) {
        heap.push(new HuffmanNode{ch, count, order++, nullptr, nullptr});
    }
    if (heap.empty()) {
        return nullptr;
    }
    while (heap.size() > 1) {
        HuffmanNode *left = heap.top(); // smallest
        heap.pop();
        HuffmanNode *right = heap.top(); // second smallest
        heap.pop();
        heap.push(new HuffmanNode{0, left->freq + right->freq, order++, left, right});
    }
    return heap.top();
}

inline void freeTree(HuffmanNode *node) {
    if (node) {
        freeTree(node->left);
        freeTree(node->right);
        delete node;
    }
}

// The path from the root to a leaf is that leaf's code.
inline void generateCodes(HuffmanNode *node, const string &path,
                          map<unsigned char, string> &codes) {
    if (!node) {
        return;
    }
    if (!node->left && !node->right) {
        codes[node->ch] = path.empty() ? "0" : path; // a file with only one symbol
        return;
    }
    generateCodes(node->left, path + "0", codes);
    generateCodes(node->right, path + "1", codes);
}

inline string huffmanCompress(const string &text) {
    map<unsigned char, long> freq = countBytes(text);
    HuffmanNode *root = buildHuffmanTree(freq);
    map<unsigned char, string> codes;
    generateCodes(root, "", codes);
    freeTree(root);

    BitWriter out;
    out.writeNumber(freq.size(), 16);
    for (auto [ch, count] : freq) {
        out.writeNumber(ch, 8);
        out.writeNumber(count, 32);
    }
    for (unsigned char ch : text) {
        for (char bit : codes[ch]) {
            out.writeBit(bit == '1');
        }
    }
    return out.data();
}

inline string huffmanDecompress(const string &data) {
    BitReader in(data);
    map<unsigned char, long> freq;
    long total = 0;
    long symbols = in.readNumber(16);
    for (long i = 0; i < symbols; i++) {
        long ch = in.readNumber(8);
        long count = in.readNumber(32);
        if (count <= 0) {
            throw runtime_error("Huffman data is damaged");
        }
        freq[ch] = count;
        total += count;
    }

    HuffmanNode *root = buildHuffmanTree(freq);
    string text;
    // Count letters instead of reading to the end: the last byte may have
    // leftover zeros that aren't part of the message.
    while ((long)text.size() < total) {
        HuffmanNode *node = root;
        do {
            int bit = in.readBit();
            if (bit < 0) {
                freeTree(root);
                throw runtime_error("Huffman data is damaged");
            }
            if (node->left) { // false only when the root is also a leaf
                node = bit ? node->right : node->left;
            }
        } while (node->left);
        text += (char)node->ch;
    }
    freeTree(root);
    return text;
}
