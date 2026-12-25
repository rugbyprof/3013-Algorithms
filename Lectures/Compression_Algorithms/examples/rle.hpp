/**
 * rle.hpp - run-length encoding
 *
 * Each run of equal bytes becomes two bytes: a count, then the byte.
 */
#pragma once
#include <stdexcept>
#include <string>

using namespace std;

inline string rleCompress(const string &text) {
    string result;
    size_t i = 0;
    while (i < text.size()) {
        size_t run = 1;
        while (i + run < text.size() && text[i + run] == text[i] && run < 255) {
            run++; // stop at 255 because the count has to fit in one byte
        }
        result += (char)run;
        result += text[i];
        i += run;
    }
    return result;
}

inline string rleDecompress(const string &data) {
    if (data.size() % 2 != 0) {
        throw runtime_error("RLE data is damaged");
    }
    string result;
    for (size_t i = 0; i < data.size(); i += 2) {
        result += string((unsigned char)data[i], data[i + 1]);
    }
    return result;
}
