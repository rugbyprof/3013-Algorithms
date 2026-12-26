// Read people from a file into an ordered list, then use it.
#include "ordered_list.hpp"
#include <fstream>
using namespace std;

int main(int argc, char *argv[]) {
    const char *filename = argc > 1 ? argv[1] : "../data.txt";
    ifstream in(filename);
    if (!in) {
        cerr << "Can't open " << filename << "\n";
        return 1;
    }
    int expected;
    in >> expected;                    // the file says how many. We don't need it.

    OrderedList people;
    Person person;
    while (in >> person.name >> person.age)      // stops when a read fails
        people.insert(person);
    people.print();

    for (string name : {"Echo", "Frank", "Zelda"}) {
        int looked = 0;
        const Person *found = people.find(name, &looked);
        cout << name << ": " << (found ? "found" : "not found") << ", looked at " << looked << "\n";
    }

    people.insert({"Chuck", 40});      // a second Chuck goes after the first
    people.insert({"Abby", 21});       // the same name as the head
    people.insert({"Aaron", 50});      // a new head
    people.insert({"Zelda", 33});      // a new tail
    people.print();

    people.remove("Aaron");
    people.remove("Zelda");
    people.remove("Donnie");
    cout << "remove Frank: " << (people.remove("Frank") ? "yes" : "not found") << "\n";
    people.insert({"Yuri", 29});       // tail has to be right for this to work
    people.print();

    OrderedList copy = people;
    copy.remove("Abby");
    people = copy;
    people.print();
}
