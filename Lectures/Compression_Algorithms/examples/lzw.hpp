/**
 * lzw.hpp - Lempel-Ziv-Welch compression
 *
 * Phrases that repeat are replaced by their number in a dictionary. The
 * dictionary is never stored. The decoder rebuilds it while it reads.
 *
 * Codes 0-255 are the single bytes. New phrases are numbered from 256.
 * Codes are written with 9 bits at first, and more as the dictionary grows.
 */
#pragma once
#include "bits.hpp"
#include <algorithm>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <vector>

using namespace std;

const int MIN_BITS = 9;
const int MAX_BITS = 16;
const int MAX_CODES = 1 << MAX_BITS; // stop adding phrases when we reach this

// How many bits it takes to write any number from 0 to largest.
inline int bitsFor(int largest) {
    int bits = MIN_BITS;
    while (bits < MAX_BITS && (largest >> bits) > 0) {
        bits++;
    }
    return bits;
}

// The algorithm itself: text in, list of codes out.
inline vector<int> lzwEncode(const string &text) {
    unordered_map<string, int> dictionary;
    for (int i = 0; i < 256; i++) {
        dictionary[string(1, (char)i)] = i;
    }

    vector<int> codes;
    string phrase;
    for (char ch : text) {
        if (dictionary.count(phrase + ch)) {
            phrase += ch; // still a known phrase, keep growing it
        } else {
            codes.push_back(dictionary[phrase]);
            if ((int)dictionary.size() < MAX_CODES) {
                int next = dictionary.size();
                dictionary[phrase + ch] = next;
            }
            phrase = ch; // start over with the letter that didn't fit
        }
    }
    if (!phrase.empty()) {
        codes.push_back(dictionary[phrase]);
    }
    return codes;
}

// Decodes one code at a time, building the same dictionary one step behind.
class LzwDecoder {
    vector<string> dictionary;
    string previous;

public:
    LzwDecoder() {
        for (int i = 0; i < 256; i++) {
            dictionary.push_back(string(1, (char)i));
        }
    }

    int size() const { return dictionary.size(); }

    string next(int code) {
        string entry;
        if (code < size()) {
            entry = dictionary[code];
        } else if (code == size() && !previous.empty()) {
            // The encoder used a phrase it had only just added. It must start
            // and end with the same letter, so we can work out what it is.
            entry = previous + previous[0];
        } else {
            throw runtime_error("LZW data is damaged");
        }
        if (!previous.empty() && size() < MAX_CODES) {
            dictionary.push_back(previous + entry[0]);
        }
        previous = entry;
        return entry;
    }
};

inline string lzwDecode(const vector<int> &codes) {
    LzwDecoder decoder;
    string text;
    for (int code : codes) {
        text += decoder.next(code);
    }
    return text;
}

// Pack the codes into bits. The number of codes goes first.
inline string lzwCompress(const string &text) {
    vector<int> codes = lzwEncode(text);
    BitWriter out;
    out.writeNumber(codes.size(), 32);
    for (size_t i = 0; i < codes.size(); i++) {
        // After i codes the encoder has added i phrases.
        int largest = min<size_t>(255 + i, MAX_CODES - 1);
        out.writeNumber(codes[i], bitsFor(largest));
    }
    return out.data();
}

inline string lzwDecompress(const string &data) {
    BitReader in(data);
    long count = in.readNumber(32);
    LzwDecoder decoder;
    string text;
    for (long i = 0; i < count; i++) {
        int largest = min<size_t>(255 + i, MAX_CODES - 1); // same rule as above
        long code = in.readNumber(bitsFor(largest));
        if (code < 0) {
            throw runtime_error("LZW data is damaged");
        }
        text += decoder.next(code);
    }
    return text;
}
