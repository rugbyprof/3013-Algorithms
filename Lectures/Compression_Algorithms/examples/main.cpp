/**
 * main.cpp - trace small examples, then compare three algorithms
 *
 *      make run                 the traces and the comparison
 *      ./compress some_file     compare the algorithms on your own file
 */
#include "huffman.hpp"
#include "lzw.hpp"
#include "rle.hpp"
#include <fstream>
#include <iomanip>
#include <iostream>
#include <iterator>
#include <random>
#include <string>

using namespace std;

void TraceHuffman() {
    cout << "=== Huffman: the lecture example ===\n";
    map<unsigned char, long> freq = {{'S', 4}, {'I', 5}, {'N', 7}, {'T', 8}, {'P', 12}, {'E', 29}};
    HuffmanNode *root = buildHuffmanTree(freq);
    map<unsigned char, string> codes;
    generateCodes(root, "", codes);
    freeTree(root);

    long bits = 0;
    for (auto [ch, code] : codes) {
        cout << ch << "  count " << setw(2) << freq[ch] << "  code " << code << "\n";
        bits += freq[ch] * (long)code.size();
    }
    cout << "Message: " << bits << " bits\nSENT = ";
    for (unsigned char ch : string("SENT")) {
        cout << codes[ch] << " ";
    }
    cout << "\n\n";
}

void TraceLzw(const string &text) {
    cout << "=== LZW: " << text << " ===\ncodes: ";
    vector<int> codes = lzwEncode(text);
    for (int code : codes) {
        cout << code << " ";
    }
    cout << "\ndecoded: " << lzwDecode(codes) << "\n\n";
}

void PrintResult(const string &compressed, const string &decompressed, const string &original) {
    double percent = original.empty() ? 0 : 100.0 * compressed.size() / original.size();
    cout << setw(11) << compressed.size() << " (" << setw(5) << fixed << setprecision(1) << percent << "%)";
    if (decompressed != original) {
        cout << " WRONG";
    }
}

// Every result is decompressed and checked against the original.
void CompareRow(const string &name, const string &text) {
    cout << left << setw(16) << name << right << setw(9) << text.size();
    string data = rleCompress(text);
    PrintResult(data, rleDecompress(data), text);
    data = huffmanCompress(text);
    PrintResult(data, huffmanDecompress(data), text);
    data = lzwCompress(text);
    PrintResult(data, lzwDecompress(data), text);
    cout << "\n";
}

bool CompareFile(const string &name, const string &path) {
    ifstream fin(path, ios::binary);
    if (!fin) {
        cout << "Could not open " << path << "\n";
        return false;
    }
    string text((istreambuf_iterator<char>(fin)), istreambuf_iterator<char>());
    CompareRow(name, text);
    return true;
}

// A 200 x 200 picture of a black circle, one byte per pixel.
string Circle() {
    string pixels;
    for (int y = -100; y < 100; y++) {
        for (int x = -100; x < 100; x++) {
            pixels += (x * x + y * y < 80 * 80) ? 'B' : 'W';
        }
    }
    return pixels;
}

string RandomBytes(int count) {
    mt19937 generator(3013);
    string bytes;
    for (int i = 0; i < count; i++) {
        bytes += (char)(generator() % 256);
    }
    return bytes;
}

int main(int argc, char *argv[]) {
    if (argc == 1) {
        TraceHuffman();
        TraceLzw("BANANABANDANA");
        TraceLzw("ABABABA");
    }

    cout << "Sizes in bytes, and as a percentage of the original (smaller is better)\n";
    cout << left << setw(16) << "input" << right << setw(9) << "original" << setw(20) << "RLE"
         << setw(20) << "Huffman" << setw(20) << "LZW" << "\n";
    if (argc > 1) {
        return CompareFile("your file", argv[1]) ? 0 : 1;
    }
    CompareFile("War and Peace", "../Huffman/implementation_v2/war_and_peace.txt");
    CompareFile("Moby Dick", "../Huffman/huffman_coding/data.txt");
    CompareRow("circle picture", Circle());
    CompareRow("random bytes", RandomBytes(40000));
    CompareRow("BANANABANDANA", "BANANABANDANA");
}
