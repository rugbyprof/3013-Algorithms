<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L09-Compression_Algorithms
name: L09-Compression_Algorithms
title: Data compression
description: Run-length encoding, Huffman coding, and LZW, traced by hand and measured
  on real files.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

<!-- <details>
<summary>⚙️ Metadata</summary>

~~~yaml
is_due: false
id: L00
name: Compression_Algorithms
title: Data compression
description: Run-length encoding, Huffman coding, and LZW, traced by hand and measured on real files.
category: Lectures
~~~
</details> -->

# Data compression

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

[Presentation](./slides.html) · [PDF](./slides.pdf) · [Slide source with speaker notes](./slides.md) · [C++ code](./examples/)

*War and Peace* is 3,293,338 bytes of plain text. The programs in this folder store it in 1,278,100 bytes, 39% of its original size, and get every character back. This lesson shows how, using data structures you already know: a heap, a binary tree, and a hash table.

After working through it you should be able to:

- explain what makes data compressible, and why some files can't be made smaller
- trace run-length encoding, Huffman coding, and LZW by hand
- build a Huffman tree, read its codes, and say why the codes are never ambiguous
- explain how an LZW decoder rebuilds a dictionary it was never sent
- choose an algorithm that suits a particular kind of data

## Contents

1. [The big picture](#the-big-picture)
2. [Run-length encoding](#run-length-encoding)
3. [Huffman coding](#huffman-coding)
4. [LZW](#lzw)
5. [Comparing the three](#comparing-the-three)
6. [Other methods to know about](#other-methods-to-know-about)
7. [Run the code](#run-the-code)
8. [Practice](#practice)
9. [What's in this folder](#whats-in-this-folder)

---

## The big picture

### Why compress?

Smaller files take less room on a disk and less time to send. The price is computing time to compress and decompress, and a file that you can't search or edit until you unpack it. Compressed data is also fragile. One wrong bit can garble everything after it.

### Lossless and lossy

|                     | Lossless                        | Lossy                 |
| ------------------- | ------------------------------- | --------------------- |
| After decompressing | Exactly the original            | Close to the original |
| Good for            | Text, source code, spreadsheets | Photos, music, video  |
| Examples            | ZIP, PNG, GIF                   | JPEG, MP3, H.264      |

You can lose a little color in a photo without noticing. You can't lose a digit in a bank balance. Everything in this lesson is lossless.

### Redundancy

Data can be compressed when it has a pattern that takes less space to describe than to write out. Each algorithm here looks for a different pattern.

| Pattern                           | Example             | Algorithm           |
| --------------------------------- | ------------------- | ------------------- |
| Long runs of one value            | `WWWWWWWW`          | Run-length encoding |
| Some symbols are much more common | E and Z in English  | Huffman coding      |
| Phrases repeat                    | `the`, `and`, `ing` | LZW                 |

### No algorithm can shrink every file

This isn't a matter of finding a cleverer method. Count the files. There are 2<sup>n</sup> different files that are *n* bits long, but only 2<sup>n</sup> − 1 files that are shorter. If every *n*-bit file got shorter, two of them would have to compress to the same thing, and the decompressor couldn't tell which one to give back.

So every lossless algorithm makes some files bigger. A good one makes the files people actually have smaller.

### Measuring it

In this lesson, sizes are given as a **percentage of the original**: compressed size ÷ original size × 100. Smaller is better, and anything over 100% means the file grew.

---

## Run-length encoding

Run-length encoding (RLE) replaces each run of equal values with a count and the value.

```text
WWWWWWWWBBBWWWW   ->   8W 3B 4W     15 bytes become 6
HELLO             ->   1H 1E 2L 1O   5 bytes become 8
```

Each run costs two bytes no matter how long it is. RLE pays off only when the average run is longer than two. That is true of simple images and scanned pages, and almost never true of text.

```cpp
while (i < text.size()) {
    size_t run = 1;
    while (i + run < text.size() && text[i + run] == text[i] && run < 255) {
        run++;
    }
    result += (char)run;
    result += text[i];
    i += run;
}
```

The count is stored in one byte, so a run stops at 255. A run of 300 is stored as 255 and then 45.

This is O(n), even though it has a loop inside a loop. The outer loop skips over everything the inner loop counted, so each character is counted once.

The full version is in [rle.hpp](./examples/rle.hpp).

---

## Huffman coding

### The idea

ASCII uses 7 bits for every character, because 2<sup>7</sup> = 128 characters. Files normally use 8. Either way, E costs as much as Z, even though E is far more common.

Huffman coding gives common symbols short codes and rare symbols long ones. Using a table of 26 letter frequencies in which E appears 120 times and Z appears twice, the results look like this:

| Word | 7 bits per letter | Huffman |
| ---- | ----------------: | ------: |
| ZULU |                28 |      22 |
| MEEK |                28 |      18 |

David Huffman found the method in 1951 as a student at MIT. His professor, Robert Fano, let the class choose between a final exam and a term paper on finding the most efficient code. Huffman chose the paper, and his answer was better than the one Fano himself had worked on. It was published in 1952.

### Prefix codes

Codes of different lengths can be ambiguous. Suppose **E = 0**, **T = 1**, and **A = 01**. Then `01` could mean A, or it could mean ET.

The trouble is that E's code is the start of A's code. A **prefix code** is one where no code is the start of another. With a prefix code, you can read the bits from left to right and always know when a letter has ended.

A binary tree gives you this for free. Put every letter in a **leaf**, and let its code be the path from the root, with 0 for left and 1 for right. For one code to be the start of another, its letter would have to sit on the path to the other one, and then it wouldn't be a leaf.

### Building the tree

1. Count how often each symbol appears.
2. Make a one-node tree for each symbol and put them all in a min-heap, ordered by count.
3. Remove the two smallest trees. Join them under a new node whose count is their sum, and put that back.
4. Repeat step 3 until one tree is left.

Here is a 65-letter message:

![Six letters with counts S 4, I 5, N 7, T 8, P 12, E 29](./images/huffman-0.svg)

**Merge 1.** The two smallest are 4 and 5. The new tree has count 9, so it goes between 8 and 12.

![S and I joined under a node with count 9](./images/huffman-1.svg)

**Merge 2.** Now the two smallest are 7 and 8, *not* the 9 we just made.

![N and T joined under a node with count 15](./images/huffman-2.svg)

**Merge 3.** 9 and 12 make 21. S and I move one level deeper.

![The tree with S and I joined with P under a node with count 21](./images/huffman-3.svg)

**Merge 4.** 15 and 21 make 36. E is still waiting by itself.

![Two subtrees joined under a node with count 36](./images/huffman-4.svg)

**Merge 5.** 29 and 36 make 65, the length of the message. The tree is finished. Six symbols always take five merges.

![The finished tree with each letter's code](./images/huffman-codes.svg)

| Letter | Count | Code      |   Bits used |
| ------ | ----: | --------- | ----------: |
| E      |    29 | 0         | 29 × 1 = 29 |
| P      |    12 | 111       | 12 × 3 = 36 |
| T      |     8 | 101       |  8 × 3 = 24 |
| N      |     7 | 100       |  7 × 3 = 21 |
| I      |     5 | 1101      |  5 × 4 = 20 |
| S      |     4 | 1100      |  4 × 4 = 16 |
|        |       | **Total** |     **146** |

The message takes 520 bits at 8 bits per letter, or 195 at 3 bits per letter, which is the least you can use for six letters if every code is the same length. Huffman uses 146.

There is a quick way to check your total: **add up the merges.** 9 + 15 + 21 + 36 + 65 = 146. Each merge pushes the letters below it one level deeper, which costs one more bit every time one of those letters appears.

#### Why your codes might not match someone else's

If you swap left and right at a node, or break a tie differently, you get different codes. The total number of bits is the same, so both answers are correct. This lesson always puts the first tree removed on the left. The older PowerPoint in this folder drew the same tree with E on the right, so its codes are E = 1, N = 000, and so on, and its total is also 146.

What does matter is that the encoder and decoder agree with each other. That's why `HuffmanNode` in the code has an `order` field: it makes ties come out the same way every time.

### Encoding and decoding

To encode, look up each letter and write its code. SENT becomes `1100 0 100 101`, or `11000100101`.

To decode, start at the root. Go left on 0 and right on 1. At a leaf, write the letter and return to the root.

```text
1 1 0 0 | 0 | 1 0 0 | 1 0 1
   S      E     N       T
```

### Is it the best possible?

If each symbol gets its own code made of whole bits, yes. No other code beats Huffman's total for the same counts. The method is **greedy**: it always merges the two smallest trees and never goes back. That works because some best tree has the two rarest symbols side by side at the very bottom.

Information theory puts a floor under any method that uses only symbol counts. It is called **entropy**, and for this message it is 2.22 bits per letter. Huffman uses 146 / 65 = 2.25. To do much better, you have to use some other pattern, which is what LZW does.

### The code

The core is short. The full version, with comments, is in [huffman.hpp](./examples/huffman.hpp).

```cpp
while (heap.size() > 1) {
    HuffmanNode *left = heap.top();    // smallest
    heap.pop();
    HuffmanNode *right = heap.top();   // second smallest
    heap.pop();
    heap.push(new HuffmanNode{0, left->freq + right->freq, order++, left, right});
}
```

`priority_queue` normally keeps the *largest* item on top. The `Compare` struct compares backwards to turn it into a min-heap.

For *n* characters and *k* different symbols:

| Step              | Cost                          |
| ----------------- | ----------------------------- |
| Count the symbols | O(n) table updates            |
| Build the tree    | O(k log k)                    |
| Write the codes   | O(size of the output in bits) |

There are at most 256 different bytes, so building the tree takes almost no time.

### Two things that trip people up

**A `'1'` is not a bit.** A `char` takes 8 bits, so writing codes as the characters `'0'` and `'1'` makes the file bigger. An earlier program in this folder does both, and you can see the difference:

| War and Peace               |      Bytes |
| --------------------------- | ---------: |
| Original                    |  3,293,338 |
| Codes written as characters | 15,206,503 |
| Codes packed into real bits |  1,900,813 |

[bits.hpp](./examples/bits.hpp) does the packing.

**The decoder needs the tree.** The bits mean nothing without it. Our format starts with a header listing each symbol and its count, and the decoder uses that to build the same tree. The header takes 5 bytes per symbol, which is nothing for a book and far too much for a 13-letter word. Real formats use a more compact header that stores only the length of each code.

---

## LZW

### The idea

Huffman looks at one letter at a time. It knows that T, H, and E are common, but not that they keep appearing *together*. LZW keeps a dictionary of phrases it has seen, and writes a phrase's number instead of the phrase.

Abraham Lempel and Jacob Ziv published the method it's based on in 1978. Terry Welch improved it in 1984, and the three initials give it its name. GIF images use LZW.

### Encoding

The dictionary starts with every single byte, numbered 0 to 255. In ASCII, A is 65, B is 66, D is 68, and N is 78. New phrases are numbered from 256.

1. Find the longest phrase in the dictionary that matches what comes next.
2. Output its number.
3. Add that phrase *plus the next letter* to the dictionary.
4. Continue from that next letter. It hasn't been output yet.

Here is BANANABANDANA. Gold is the match, and the dashed box is the next letter.

![Steps 1 to 5 of encoding BANANABANDANA](./images/lzw-encode-1.svg)

![Steps 6 to 9 of encoding BANANABANDANA](./images/lzw-encode-2.svg)

The first three steps save nothing, because everything is new. Step 4 is the first time one code covers two letters, and step 9 covers three. The longer the input, the longer the phrases get and the more each code is worth.

The output is `66 65 78 257 65 256 78 68 259`. Eight bits can't hold 256, so codes start out 9 bits wide. That makes 9 × 9 = 81 bits, compared with 13 × 8 = 104 for the original.

### Decoding

The dictionary is **never stored in the file**. The decoder starts with the same 256 single bytes and works out the rest.

It can do that because of what the encoder adds: a phrase plus the next letter. That next letter is the *first letter of the next phrase*. So after reading each code, the decoder adds **the previous phrase plus the first letter of the current one**.

![Steps 1 to 5 of decoding](./images/lzw-decode-1.svg)

![Steps 6 to 9 of decoding](./images/lzw-decode-2.svg)

Compare entries 256 through 263 with the encoder's. They match exactly. The decoder just learns each one a step later.

### The tricky case

Being a step behind causes one problem. ABABABA encodes to `65 66 256 258`:

| Read | Write | Add                             |
| ---: | ----- | ------------------------------- |
|   65 | A     |                                 |
|   66 | B     | 256 = AB                        |
|  256 | AB    | 257 = BA                        |
|  258 | ?     | 258 isn't in the dictionary yet |

The encoder created 258 and used it in the very next step. The decoder can still work it out. Entry 258 is the previous phrase, AB, plus the first letter of the current phrase. But the current phrase *is* 258, which starts with AB, so its first letter is A. That makes it AB + A = **ABA**.

In general, an unknown code means the previous phrase plus its own first letter.

### The code

```cpp
string phrase;
for (char ch : text) {
    if (dictionary.count(phrase + ch)) {
        phrase += ch;                         // keep growing the match
    } else {
        codes.push_back(dictionary[phrase]);  // output
        int next = dictionary.size();
        dictionary[phrase + ch] = next;       // learn
        phrase = ch;                          // start over
    }
}
if (!phrase.empty()) codes.push_back(dictionary[phrase]);
```

The last line matters. Without it, whatever phrase was still growing at the end of the file is lost.

The encoder looks things up by phrase, so its dictionary is an `unordered_map`. The decoder looks things up by number, so it needs only a `vector`.

The full version in [lzw.hpp](./examples/lzw.hpp) also handles two practical details:

- **Codes get wider as the dictionary grows,** from 9 bits up to 16. Both sides use the same rule, so they always agree on the width.
- **The dictionary stops growing at 65,536 entries.** Otherwise a large file would use up memory. Some programs start over with an empty dictionary instead, which helps when the data changes partway through.

---

## Comparing the three

These sizes came from running [main.cpp](./examples/main.cpp). They include headers, and the program decompresses every result to check it against the original.

| Input                                 |     Bytes |      RLE |    Huffman |        LZW |
| ------------------------------------- | --------: | -------: | ---------: | ---------: |
| War and Peace                         | 3,293,338 |   195.1% |      57.7% |  **38.8%** |
| Moby Dick                             | 1,240,037 |   195.4% |      56.6% |  **42.0%** |
| Picture of a circle, 1 byte per pixel |    40,000 | **1.8%** |      12.5% |   **1.8%** |
| Random bytes                          |    40,000 |   199.2% | **103.2%** |     145.0% |
| BANANABANDANA                         |        13 |   200.0% |     192.3% | **115.4%** |

- **Books:** some letters are more common than others, which helps Huffman. Whole words repeat too, which helps LZW more. There are almost no runs.
- **The circle:** it is nearly all long runs. Huffman gets stuck at 12.5% because it can't use less than 1 bit for each 8-bit pixel.
- **Random bytes:** there is no pattern, so everything grows. LZW does badly because it fills its dictionary with phrases that never come back.
- **The short word:** the 81 bits from our trace round up to 11 bytes, and the 4-byte header pushes it past the original 13.

For comparison, `gzip -9` gets War and Peace to 36.7%.

|                          | RLE           | Huffman              | LZW               |
| ------------------------ | ------------- | -------------------- | ----------------- |
| Looks for                | Runs          | Uneven symbol counts | Repeated phrases  |
| Data structure           | None          | Heap and binary tree | Hash table        |
| Passes over the input    | 1             | 2                    | 1                 |
| Must store with the data | Nothing extra | The counts or codes  | Nothing extra     |
| Good for                 | Simple images | Any uneven data      | Text, source code |

LZW can begin sending output before it has seen the whole input. Our Huffman program can't, because it has to count everything first.

### Real formats combine them

| Format         | What it uses                                                 |
| -------------- | ------------------------------------------------------------ |
| ZIP, gzip, PNG | LZ77 to replace repeated phrases, then Huffman on the result |
| GIF            | LZW                                                          |
| JPEG           | A lossy step, then run lengths of zeros, then Huffman        |
| MP3            | A lossy step, then Huffman                                   |

---

## Other methods to know about

- **LZ77** (1977) has no numbered dictionary. It points back into the text it has already seen: "copy 5 characters from 20 characters ago." Together with Huffman coding, it makes up DEFLATE, the method inside ZIP, gzip, and PNG.
- **LZ78** (1978) is the direct parent of LZW. It outputs pairs, a phrase number and the next character. Welch's change was to start with all the single characters in the dictionary, so that the numbers alone are enough.
- **Shannon–Fano coding** came before Huffman. It works from the top down, sorting the symbols by count and splitting them into two groups with totals as equal as possible, again and again. It is easy to understand, but it doesn't always find the best code.
- **Arithmetic coding** turns the whole message into one number between 0 and 1. It isn't limited to whole bits per symbol, so it gets closer to the entropy limit than Huffman can.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make run                    # trace the lecture examples, then compare the algorithms
./compress path/to/file     # compare them on a file of your own
```

Good files to try: a program you wrote, a PNG image, and a ZIP file. Predict the results first.

| File                                  | What it does                                      |
| ------------------------------------- | ------------------------------------------------- |
| [bits.hpp](./examples/bits.hpp)       | Packs single bits into bytes and reads them back  |
| [rle.hpp](./examples/rle.hpp)         | Run-length encoding                               |
| [huffman.hpp](./examples/huffman.hpp) | Huffman coding, with a header the decoder can use |
| [lzw.hpp](./examples/lzw.hpp)         | LZW                                               |
| [main.cpp](./examples/main.cpp)       | Traces and the comparison table                   |

---

## Common mistakes

- **Merging the tree you just made** instead of the two smallest in the heap.
- **Forgetting to put the merged tree back.** It has to compete with the others.
- **Writing `'0'` and `'1'` characters** and calling it compressed.
- **Reading leftover bits.** The last byte is padded with zeros, and the decoder may turn them into extra letters unless it knows how many to expect.
- **Forgetting the one-symbol file.** In `AAAA`, the root is a leaf, so its path is empty and its code would have no bits.
- **Dropping the last phrase in LZW,** or skipping past the next letter without encoding it.
- **Reading files in text mode** or with `>>`, which skips spaces and newlines. Open them with `ios::binary` and read every byte.

## Practice

1. Run-length encode `WWWWBWW`. Is it smaller?
2. Build a Huffman tree for `MISSISSIPPI`. How many bits does the message take?
3. Using the code E = 0, N = 100, T = 101, S = 1100, I = 1101, P = 111, decode `11110110001010`.
4. Encode `AAAAAA` with LZW. A is 65.
5. Decode the LZW codes `66 65 256 256`. What is in the dictionary at the end?
6. A file contains all 256 byte values, each exactly 1,000 times. How long is each Huffman code? Does the file shrink?
7. Why does zipping a ZIP file barely change its size?

<details>
<summary>Answers</summary>

1. `4W 1B 2W`, which is 6 bytes instead of 7.
2. The counts are M 1, P 2, I 4, S 4. The merges are 3, 7, and 11, so the total is **21 bits**. Your codes may differ, but the total shouldn't.
3. `111 101 100 0 101 0` spells **PTNETE**. (It doesn't have to be a word.)
4. `65 256 257`, for A, AA, and AAA. The decoder meets the tricky case twice.
5. `BABABA`, from B, A, BA, BA. The new entries are 256 = BA, 257 = AB, and 258 = BAB.
6. Every code is 8 bits, because the counts are all equal and the tree is perfectly balanced. The codes save nothing, and the header makes the file a little larger.
7. The first pass used up the patterns. What's left looks nearly random.

</details>

### Try it in code

1. Compute the entropy of a file and compare it with the average Huffman code length.
2. Run a file through RLE and then Huffman. When does the combination beat both?
3. Change `MAX_BITS` in `lzw.hpp` to 12 and compare the results on War and Peace. Why does a smaller dictionary hurt?
4. Shrink the Huffman header. The decoder needs only the *length* of each code if both sides assign codes in a standard order. Look up "canonical Huffman."

---

## What's in this folder

| Item                               | What it is                                                       |
| ---------------------------------- | ---------------------------------------------------------------- |
| [slides.md](./slides.md)           | The lecture, with speaker notes                                  |
| [examples/](./examples/)           | The programs used in this lesson                                 |
| [images/](./images/)               | Figures, generated by [tools/diagrams.mjs](./tools/diagrams.mjs) |
| [compression.md](./compression.md) | Earlier short overview of several algorithms                     |
| [Huffman/](./Huffman/)             | Earlier Huffman material, described below                        |

### Earlier Huffman programs

| Item                                                                                                         | Notes                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [huffman_coding/](./Huffman/huffman_coding/)                                                                 | Builds the tree with our own [Heap](./Huffman/huffman_coding/Heap.hpp) class instead of `priority_queue`, and reports code lengths. It analyzes a file but doesn't write a compressed one. |
| [huffman_w_dot.cpp](./Huffman/huffman_coding/huffman_w_dot.cpp)                                              | Prints the tree in Graphviz format so you can draw it                                                                                                                                      |
| [implementation_v1/](./Huffman/implementation_v1/)                                                           | The same class as `huffman_coding`, without the extras                                                                                                                                     |
| [implementation_v2/](./Huffman/implementation_v2/)                                                           | Compresses War and Peace both ways, as characters and as bits. Decompressing works only while the original file is still there, because the tree isn't saved.                              |
| [Huffman_lecture.ppt](./Huffman/Huffman_lecture.ppt), [Huffman_lecture2.ppt](./Huffman/Huffman_lecture2.ppt) | The original PowerPoints. The slides use their example.                                                                                                                                    |

### Rebuilding the slides

```bash
node tools/diagrams.mjs     # only if you change a figure
npm ci
npm run build               # writes slides.html and slides.pdf
```
