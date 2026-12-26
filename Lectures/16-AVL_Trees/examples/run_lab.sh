#!/usr/bin/env bash
# Run from any directory. Build artifacts stay separate from the supplied files.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build
compiler="${CXX:-c++}"
"$compiler" -std=c++17 -Wall -Wextra -pedantic examples/avl_demo.cpp -o build/demo
"$compiler" -std=c++17 examples/compare.cpp -o build/bst
"$compiler" -std=c++17 -DUSE_AVL examples/compare.cpp original/words/avlTree.cpp -o build/avl
./build/demo | tee build/actual.txt
diff -u examples/trace.txt build/actual.txt
for order in file sorted; do
    for tree in bst avl; do
        "./build/$tree" "${1:-original/words/word_files/animals.txt}" "$order"
    done
done
