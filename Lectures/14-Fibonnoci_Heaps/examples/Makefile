#   make run    the lecture example, step by step
#   make race   Dijkstra's algorithm with a Fibonacci heap and a binary heap
#   make clean  delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2

all: fibheap dijkstra

fibheap: main.cpp fibonacci_heap.hpp
	$(CXX) $(CXXFLAGS) main.cpp -o fibheap

dijkstra: dijkstra.cpp fibonacci_heap.hpp
	$(CXX) $(CXXFLAGS) dijkstra.cpp -o dijkstra

run: fibheap
	./fibheap

race: dijkstra
	./dijkstra

clean:
	rm -f fibheap dijkstra

.PHONY: all run race clean
