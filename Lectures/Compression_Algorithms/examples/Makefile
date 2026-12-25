#   make        compile
#   make run    compile (if needed) and run
#   make clean  delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2

compress: main.cpp bits.hpp rle.hpp huffman.hpp lzw.hpp
	$(CXX) $(CXXFLAGS) main.cpp -o compress

run: compress
	./compress

clean:
	rm -f compress

.PHONY: run clean
