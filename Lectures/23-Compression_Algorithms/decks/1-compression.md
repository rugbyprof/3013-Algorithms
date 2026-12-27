---
marp: true
theme: msu
size: 16:9
paginate: true
title: Data compression
description: Run-length encoding, Huffman coding, and LZW, traced by hand and measured on real files.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-compression-dark.png)

<!-- _class: title -->

### Compression Algorithms

## Data compression

Run-length encoding, Huffman coding, and LZW

<!-- Huffman is the center of this lecture because it uses the binary tree and the heap we already know. RLE is the warm-up. LZW shows a different kind of redundancy. -->

---

## What is compression good for?

- **Files on disk:** the same drive holds more
- **Moving data:** fewer bytes to send, so less waiting

It isn't free:

- Compressing and decompressing take time
- You can't search or edit the file until you decompress it
- One damaged bit can ruin everything after it

> Compression trades computing time for space.

<!-- Ask for the downsides before showing them. The last one surprises people: in a variable-length code, one flipped bit can make the decoder lose its place. -->

---

## Lossless or lossy?

|                     | Lossless                 | Lossy                 |
| ------------------- | ------------------------ | --------------------- |
| After decompressing | Exactly the original     | Close to the original |
| Good for            | Text, code, spreadsheets | Photos, music, video  |
| Examples            | ZIP, PNG, GIF            | JPEG, MP3, H.264      |

Everything in this lecture is **lossless**.

<!-- You can lose a little color in a photo. You can't lose a digit in a bank balance. JPEG and MP3 are lossy overall, but both finish with a lossless Huffman step. -->

---

## Where does the saving come from?

Data shrinks when it has **redundancy**, a pattern we can describe in less space.

| Pattern                 | Example                 | Algorithm           |
| ----------------------- | ----------------------- | ------------------- |
| Runs of one value       | WWWWWWWW                | Run-length encoding |
| Some symbols are common | E far more often than Z | Huffman coding      |
| Phrases repeat          | the, and, ing           | LZW                 |

> No lossless algorithm can shrink every file.

<!-- Counting argument: there are 2^n files of n bits, but only 2^n - 1 files shorter than n bits. If every file got shorter, two would have to share the same compressed file, and we could not tell which one to restore. -->

---

## Warm-up: run-length encoding

Replace each run with a count and the value.

~~~text
WWWWWWWWBBBWWWW   ->   8W 3B 4W      15 bytes become 6
~~~

It works well on simple pictures. On text, it backfires:

~~~text
HELLO   ->   1H 1E 2L 1O             5 bytes become 8
~~~

> War and Peace grows to 195% of its size. A picture of a circle shrinks to 1.8%.

<!-- Those percentages come from examples/main.cpp. Each run costs two bytes, so RLE only helps when the average run is longer than 2. -->

---

## RLE in C++

~~~cpp
string result;
size_t i = 0;
while (i < text.size()) {
    size_t run = 1;
    while (i + run < text.size() && text[i + run] == text[i] && run < 255) {
        run++;
    }
    result += (char)run;
    result += text[i];
    i += run;
}
~~~

> Why stop at 255? The count has to fit in one byte.

<!-- Trace the bounds check. i + run < text.size() has to come first. Ask what happens to a run of 300: it becomes a run of 255 and a run of 45. This is O(n) even though there is a loop in a loop, because i jumps past everything run counted. -->

---

<!-- _class: dark -->

## Huffman coding

Give common letters short codes and rare letters long ones.

**1952:** David Huffman publishes the method. He found it as an MIT student, choosing a term paper for Robert Fano's class over the final exam.

<!-- Fano had worked on the same problem and had a good method (Shannon-Fano coding), but it was not always optimal. Huffman's is. -->

---

## Fixed-length codes ignore frequency

ASCII uses 7 bits for every letter, because 2⁷ = 128 characters.

| Word | Fixed length | With Huffman |
| ---- | -----------: | -----------: |
| ZULU |      28 bits |      22 bits |
| MEEK |      28 bits |      18 bits |

E is the most common letter in English and Z is one of the rarest. ASCII charges the same for both.

> The Huffman codes here came from a table of 26 letter frequencies, where E appears 120 times and Z appears 2 times.

<!-- In that table E gets 3 bits (011) and Z gets 8 (01001000). Rare letters get longer than 7 bits. That is a good trade because we hardly ever pay it. In practice files store 8 bits per character. -->

---

## Codes of different lengths can be ambiguous

Try **E = 0**, **T = 1**, **A = 01**. What does this say?

~~~text
01
~~~

It could be **A**, or it could be **ET**.

The problem is that E's code is the *start* of A's code. In a **prefix code**, no code is the start of another, so there is never any doubt.

> Put every letter in a leaf of a binary tree, and you get a prefix code automatically.

<!-- Ask why. The code is the path from the root. For one code to be a prefix of another, its letter would have to sit on the path to the other letter, and then it would not be a leaf. -->

---

<!-- _class: walk -->

## Start with the letter counts

We will build a tree for a 65-letter message.

![Six letters with counts S 4, I 5, N 7, T 8, P 12, E 29](../images/huffman-0.svg)

Each letter starts as its own tree, in a **min-heap** ordered by count.

1. Remove the two smallest trees.
2. Join them under a new node. Its count is their sum.
3. Put the new tree back. Repeat until one tree is left.

<!-- Our rule for this lecture: the first tree removed goes on the left. Ask which two go first. -->

---

<!-- _class: walk -->

## Merge 1: 4 + 5 = 9

![S and I joined under a node with count 9](../images/huffman-1.svg)

Queue: 7, 8, **9**, 12, 29

The new tree goes back in the heap and sorts between 8 and 12.

<!-- S and I are the rarest letters, so they get pushed deepest in the tree. The figure shows the heap in sorted order. The real heap only promises that the smallest is on top. -->

---

<!-- _class: walk -->

## Merge 2: 7 + 8 = 15

![N and T joined under a node with count 15](../images/huffman-2.svg)

Queue: 9, 12, **15**, 29

<!-- Common mistake: merging 9 with 7 because 9 was just made. Always take the two smallest, wherever they came from. -->

---

<!-- _class: walk -->

## Merge 3: 9 + 12 = 21

![The tree with S and I joined with P under a node with count 21](../images/huffman-3.svg)

Queue: 15, **21**, 29

<!-- This is the first time a merged tree is merged again. S and I move one level deeper, so their codes get one bit longer. -->

---

<!-- _class: walk -->

## Merge 4: 15 + 21 = 36

![Two subtrees joined under a node with count 36, next to the letter E](../images/huffman-4.svg)

Queue: 29, **36**

<!-- E has waited alone the whole time. It is so common that it won't be merged until the end, which gives it the shortest code. -->

---

<!-- _class: walk -->

## Merge 5: 29 + 36 = 65

![The finished tree with root 65](../images/huffman-5.svg)

One tree is left, so we're done. The root is the length of the message.

<!-- n letters always take n - 1 merges. Six letters, five merges. -->

---

<!-- _class: walk -->

## Read the codes from the tree

![The finished tree with each letter's code: E 0, N 100, T 101, S 1100, I 1101, P 111](../images/huffman-codes.svg)

Left is **0** and right is **1**. The path to a letter is its code.

<!-- If you swap left and right at any node you get different codes with the same lengths, so the message is the same size. Both are correct Huffman codes. The older PowerPoint drew this tree with E on the right, so its codes differ from these: E = 1, N = 000, and so on. -->

---

## Encode and decode SENT

| S    | E   | N   | T   |
| ---- | --- | --- | --- |
| 1100 | 0   | 100 | 101 |

SENT becomes **11000100101**, which is 11 bits.

To decode, start at the root and follow the bits. At a leaf, write the letter and go back to the root.

~~~text
1 1 0 0 | 0 | 1 0 0 | 1 0 1
   S      E     N       T
~~~

<!-- Do the decode on the tree from the previous slide, one bit at a time. Point out that we never need a separator: the leaf tells us the code is finished. -->

---

## What did we save?

| Encoding                                | Bits for all 65 letters |
| --------------------------------------- | ----------------------: |
| 8 bits per letter                       |            65 × 8 = 520 |
| 3 bits per letter, enough for 6 letters |            65 × 3 = 195 |
| **Huffman**                             |                 **146** |

~~~text
E: 29×1   N: 7×3   T: 8×3   P: 12×3   S: 4×4   I: 5×4
   29   +   21   +   24   +   36    +   16   +   20    = 146
~~~

> Shortcut: add the merges. 9 + 15 + 21 + 36 + 65 = 146

<!-- Why the shortcut works: each merge pushes every letter below it one level deeper, which adds one bit for each time those letters appear. That is exactly the count in the new node. -->

---

## Can we do better than 146?

Not with one whole-bit code per letter. Huffman is **optimal** for that job.

The two rarest letters belong at the bottom of the tree. Merging them first is a greedy choice that never has to be undone.

Information theory gives a lower limit called **entropy**. For these counts it is 2.22 bits per letter. Huffman uses 146 / 65 = **2.25**.

> To beat Huffman, you have to use something other than letter counts.

<!-- Entropy is the sum of -p log2 p. The gap is there because Huffman has to use whole numbers of bits. Arithmetic coding closes that gap. LZW takes a different route by looking at phrases. -->

---

## The node and the min-heap

~~~cpp
struct HuffmanNode {
    unsigned char ch;      // only meaningful in a leaf
    long freq;
    int order;             // breaks ties
    HuffmanNode *left, *right;
};
struct Compare {
    bool operator()(const HuffmanNode *a, const HuffmanNode *b) const {
        if (a->freq != b->freq) return a->freq > b->freq;
        return a->order > b->order;
    }
};
~~~

> <code>priority_queue</code> keeps the largest on top, so we compare backwards.

<!-- The tie-break is not decoration. The decoder rebuilds the tree, and if it breaks a tie differently it gets different codes and prints garbage. -->

---

## Build the tree

~~~cpp
for (auto [ch, count] : freq)
    heap.push(new HuffmanNode{ch, count, order++, nullptr, nullptr});

while (heap.size() > 1) {
    HuffmanNode *left = heap.top();    // smallest
    heap.pop();
    HuffmanNode *right = heap.top();   // second smallest
    heap.pop();
    heap.push(new HuffmanNode{0, left->freq + right->freq,
                              order++, left, right});
}
return heap.top();
~~~

With *k* different symbols, this makes *k* − 1 merges at O(log *k*) each.

<!-- For a text of n characters: O(n) to count, O(k log k) to build, then output proportional to the compressed size. k is at most 256 for bytes, so building the tree is nearly free. The original Huffman.hpp does the same thing with our own Heap class. -->

---

## Turn paths into codes

~~~cpp
void generateCodes(HuffmanNode *node, const string &path,
                   map<unsigned char, string> &codes) {
    if (!node) return;
    if (!node->left && !node->right) {
        codes[node->ch] = path.empty() ? "0" : path;
        return;
    }
    generateCodes(node->left,  path + "0", codes);
    generateCodes(node->right, path + "1", codes);
}
~~~

> When is <code>path</code> empty at a leaf? When the file has only one symbol, like AAAA.

<!-- This is a preorder traversal that carries the path along. Without the special case, AAAA would compress to zero bits. -->

---

<!-- _class: compact -->

## A '1' is not a bit

An earlier version wrote each code as the *characters* <code>'0'</code> and <code>'1'</code>.

| War and Peace                |      Bytes |
| ---------------------------- | ---------: |
| Original                     |  3,293,338 |
| "Compressed" with characters | 15,206,503 |
| Compressed with real bits    |  1,900,813 |

A <code>char</code> is 8 bits, so we have to pack 8 code bits into each one:

~~~cpp
if (used == 8) { bytes += '\0'; used = 0; }       // start a new byte
if (bit) bytes.back() |= 1 << (7 - used);         // fill from the left
used++;
~~~

<!-- The files are compressed.bin and war_and_peace.bin in .archive/Huffman/implementation_v2. 15,206,503 / 8 rounds up to 1,900,813. -->

---

## The decoder needs the tree too

The bits mean nothing without the codes, so the file starts with a header:

~~~text
number of symbols | each symbol and its count | code bits ...
~~~

The decoder rebuilds the same tree from the counts.

- **Small files can grow.** BANANABANDANA goes from 13 bytes to 25.
- **The last byte is padded with zeros.** The counts tell the decoder how many letters to expect, so it knows when to stop.

<!-- Our header uses 5 bytes per symbol. Real formats store only the code lengths, which is much smaller. This is called canonical Huffman. -->

---

<!-- _class: dark -->

## LZW

Huffman sees letters one at a time. It has no idea that **T**, **H**, and **E** keep showing up together.

LZW gives a number to every phrase it meets, and uses that number the next time.

**1984:** Terry Welch improves a 1978 method by Abraham Lempel and Jacob Ziv.

<!-- LZW became famous through GIF and the Unix compress command. Its patents, now expired, are the reason PNG was created. -->

---

## The LZW rule

The dictionary starts with every single character. Codes 0 to 255 are the bytes themselves, so A is 65. New phrases start at **256**.

1. Find the **longest phrase** in the dictionary that matches what comes next.
2. **Output** its code.
3. **Add** that phrase plus the next letter to the dictionary.
4. Continue from that next letter.

> The dictionary is never stored in the file. The decoder can rebuild it.

<!-- The last line should sound impossible. Come back to it at the decoding slides. Codes start out 9 bits wide, since 8 bits can't hold 256. -->

---

<!-- _class: walk -->

## LZW encoding: learning phrases

![Steps 1 to 5 of encoding BANANABANDANA](../images/lzw-encode-1.svg)

Gold is the match and the dashed box is the next letter. In step 4 we use **257**, a phrase we learned in step 2.

<!-- Step 1: B is known, BA is not. Output B, learn BA, and continue from A. Note that the next letter is not used up. It begins the following match. Step 4 is the first saving: one code covers two letters. -->

---

<!-- _class: walk -->

## LZW encoding: phrases pay off

![Steps 6 to 9 of encoding BANANABANDANA](../images/lzw-encode-2.svg)

The last step covers three letters with one code, 259.

> 13 letters × 8 bits = 104 bits. 9 codes × 9 bits = 81 bits.

<!-- Full output: 66 65 78 257 65 256 78 68 259. Phrases grow by one letter each time they are reused, so savings increase with longer input. -->

---

## LZW encoding in C++

~~~cpp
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
~~~

> Forgetting the last line loses the end of the file.

<!-- dictionary is an unordered_map from string to int. Why store size in next first? In C++14 and earlier, dictionary[x] = dictionary.size() might insert x before or after asking for the size. The full version also stops adding at 65,536 phrases. -->

---

<!-- _class: walk -->

## LZW decoding: rebuild the dictionary

![Steps 1 to 5 of decoding](../images/lzw-decode-1.svg)

After each code, add **the previous phrase + the first letter of this one**.

<!-- The encoder added phrase + next letter. That next letter is the first letter of whatever the decoder reads next. So the decoder learns the same phrases with the same numbers, one step late. -->

---

<!-- _class: walk -->

## LZW decoding: the text comes back

![Steps 6 to 9 of decoding](../images/lzw-decode-2.svg)

The decoder now has the same phrases, with the same numbers, as the encoder.

<!-- Compare 256 to 263 with the encoding slides. They are identical. -->

---

## One tricky case

Encode **ABABABA** and you get **65 66 256 258**.

|    Read | Write | Add                             |
| ------: | ----- | ------------------------------- |
|      65 | A     |                                 |
|      66 | B     | 256 = AB                        |
|     256 | AB    | 257 = BA                        |
| **258** | **?** | 258 isn't in the dictionary yet |

The encoder made 258 and used it right away. It must be the previous phrase plus its own first letter: AB + A = **ABA**.

<!-- 258 = previous phrase + first letter of the new phrase. But the new phrase IS 258, and it starts with the previous phrase, so its first letter is the previous phrase's first letter: A. -->

---

## LZW decoding in C++

~~~cpp
string entry;
if (code < dictionary.size())
    entry = dictionary[code];
else                                          // the tricky case
    entry = previous + previous[0];

if (!previous.empty())
    dictionary.push_back(previous + entry[0]);
previous = entry;
text += entry;
~~~

The encoder looks up phrases, so it uses a hash table. The decoder looks up numbers, so a <code>vector</code> is enough.

<!-- lzw.hpp also rejects codes that are too large to be the tricky case, because a damaged file could contain anything. -->

---

<!-- _class: compact -->

## How do they compare?

Compressed size as a percentage of the original. Smaller is better.

| Input               |     Bytes |      RLE |    Huffman |        LZW |
| ------------------- | --------: | -------: | ---------: | ---------: |
| War and Peace       | 3,293,338 |   195.1% |      57.7% |  **38.8%** |
| Moby Dick           | 1,240,037 |   195.4% |      56.6% |  **42.0%** |
| Picture of a circle |    40,000 | **1.8%** |      12.5% |   **1.8%** |
| Random bytes        |    40,000 |   199.2% | **103.2%** |     145.0% |
| BANANABANDANA       |        13 |   200.0% |     192.3% | **115.4%** |

Measured with <code>examples/main.cpp</code>, headers included.

<!-- Have students explain each row. Text: letters are uneven (Huffman) and phrases repeat (LZW). Circle: long runs. The picture has only two symbols, so Huffman can't go below 1 bit per 8-bit pixel, or 12.5%. Random: nothing to exploit. The 13-letter word: headers cost more than we saved. For reference, gzip -9 gets War and Peace to 36.7%. -->

---

## Which one should you use?

|                       | RLE           | Huffman         | LZW              |
| --------------------- | ------------- | --------------- | ---------------- |
| Uses                  | Runs          | Letter counts   | Repeated phrases |
| Data structure        | None          | Heap and tree   | Hash table       |
| Passes over the input | 1             | 2               | 1                |
| Must store            | Nothing extra | Counts or codes | Nothing extra    |
| Best on               | Simple images | Uneven symbols  | Text, code       |

> LZW can start sending before it has seen the whole file. Our Huffman can't, because it has to count first.

<!-- Follow-up question: which would you use for a live stream? -->

---

## Real formats combine them

| Format         | What it uses                                        |
| -------------- | --------------------------------------------------- |
| ZIP, gzip, PNG | LZ77 for repeated phrases, then Huffman             |
| GIF            | LZW                                                 |
| JPEG           | Lossy step, then run lengths of zeros, then Huffman |
| MP3            | Lossy step, then Huffman                            |

LZ77 is a relative of LZW. It says "copy 5 letters from 20 back" instead of using a numbered dictionary.

> One algorithm removes the repeats. Huffman squeezes what is left.

<!-- DEFLATE is the name of the LZ77 + Huffman combination in ZIP, gzip and PNG. -->

---

<!-- _class: dark -->

## Try these by hand

1. Build a Huffman tree for **MISSISSIPPI**. How many bits is the message?
2. Encode **AAAAAA** with LZW. A is 65.
3. Decode the LZW codes **66 65 256 256**.
4. When does RLE make a file larger?
5. Why does compressing a ZIP file again barely help?

<!-- 1: counts M1 P2 I4 S4. Merges 3, 7, 11, total 21 bits. 2: 65 256 257 (A, AA, AAA). 3: B, A, BA, BA = BABABA. Dictionary: 256 = BA, 257 = AB, 258 = BAB. 4: When runs average fewer than 2 symbols. 5: The patterns are already gone, so what's left looks random. -->

---

<!-- _class: dark -->

## What to Remember

- Compression needs **redundancy**. No lossless method shrinks every file.
- **RLE** counts runs. **Huffman** gives common symbols shorter codes. **LZW** numbers repeated phrases.
- In a prefix code, no code is the **start** of another, so the bits can be read only one way.
- Huffman's decoder needs the **tree**. LZW's decoder **rebuilds** its dictionary.

<!-- Ask which of the three would do best on a log file, where the same phrases keep coming back. LZW. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

What pattern would you look for in your own data?
