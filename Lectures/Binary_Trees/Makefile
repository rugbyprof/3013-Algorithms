# Builds the binary search tree example.
#
#   make        compile the program
#   make run    compile (if needed) and run it
#   make clean  delete everything the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -g -O1
TARGET   = bst

all: $(TARGET)

$(TARGET): main.o graphviz.o
	$(CXX) $(CXXFLAGS) main.o graphviz.o -o $(TARGET)

# Bst.hpp is a template, so it has no .o of its own. It is compiled as part
# of main.cpp, which is why it is listed as a dependency here.
main.o: main.cpp Bst.hpp graphviz.h json.hpp
	$(CXX) $(CXXFLAGS) -c main.cpp

graphviz.o: graphviz.cpp graphviz.h json.hpp
	$(CXX) $(CXXFLAGS) -c graphviz.cpp

run: $(TARGET)
	./$(TARGET)

clean:
	rm -f *.o $(TARGET)
	rm -rf output

.PHONY: all run clean
