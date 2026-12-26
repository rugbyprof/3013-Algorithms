/**
 * bits.hpp - read and write single bits
 *
 * Files are made of bytes, so eight bits have to be packed into each char.
 * Writing the characters '0' and '1' instead makes the output 8 times too big.
 */
#pragma once
#include <string>

using namespace std;

class BitWriter {
    string bytes;
    int used = 8; // bits used in the last byte (8 = full, start a new one)

public:
    void writeBit(int bit) {
        if (used == 8) {
            bytes += '\0';
            used = 0;
        }
        if (bit) {
            bytes.back() |= 1 << (7 - used); // fill from the left
        }
        used++;
    }

    // Write the lowest `count` bits of value, highest one first.
    void writeNumber(unsigned value, int count) {
        for (int i = count - 1; i >= 0; i--) {
            writeBit((value >> i) & 1);
        }
    }

    // Unused bits in the last byte are left as zeros.
    const string &data() const { return bytes; }
};

class BitReader {
    const string &bytes; // must outlive the reader
    size_t position = 0; // counted in bits

public:
    BitReader(const string &data) : bytes(data) {}

    // Returns 0 or 1, or -1 when there is nothing left.
    int readBit() {
        if (position / 8 >= bytes.size()) {
            return -1;
        }
        int bit = (bytes[position / 8] >> (7 - position % 8)) & 1;
        position++;
        return bit;
    }

    // Returns -1 if the data ends before we have `count` bits.
    long readNumber(int count) {
        long value = 0;
        for (int i = 0; i < count; i++) {
            int bit = readBit();
            if (bit < 0) {
                return -1;
            }
            value = value * 2 + bit;
        }
        return value;
    }
};
