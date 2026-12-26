// An ordered, singly linked list of people, sorted by name.
#pragma once
#include <iostream>
#include <string>
#include <utility>

struct Person {
    std::string name;
    int age = 0;
};

class OrderedList {
    struct Node {
        Person data;
        Node *next;
    };
    Node *head = nullptr;
    Node *tail = nullptr;
    int count = 0;

public:
    OrderedList() = default;
    ~OrderedList() {
        while (head) {
            Node *old = head;
            head = old->next;
            delete old;
        }
    }
    OrderedList(const OrderedList &other) {
        for (Node *p = other.head; p; p = p->next)
            insert(p->data);           // already in order, so each one is O(1)
    }
    OrderedList &operator=(OrderedList other) {
        std::swap(head, other.head);
        std::swap(tail, other.tail);
        std::swap(count, other.count);
        return *this;
    }

    int size() const { return count; }

    // Add a person in order. People with the same name stay in the order
    // they were added.
    void insert(const Person &person) {
        Node **link = &head;           // the pointer we might change
        if (tail && !(person.name < tail->data.name))
            link = &tail->next;        // goes at the back: no walking
        else
            while (*link && !(person.name < (*link)->data.name))
                link = &(*link)->next;

        *link = new Node{person, *link};
        if (!(*link)->next) tail = *link;
        count++;
    }

    // Returns null if nobody has this name. Adds the number of nodes it
    // looked at to *looked.
    const Person *find(const std::string &name, int *looked = nullptr) const {
        for (Node *p = head; p; p = p->next) {
            if (looked) ++*looked;
            if (p->data.name == name) return &p->data;
            if (name < p->data.name) return nullptr;    // we've gone past it
        }
        return nullptr;
    }

    // Remove the first person with this name.
    bool remove(const std::string &name) {
        Node *prev = nullptr, *p = head;
        while (p && p->data.name < name) {
            prev = p;
            p = p->next;
        }
        if (!p || p->data.name != name) return false;
        (prev ? prev->next : head) = p->next;
        if (p == tail) tail = prev;
        delete p;
        count--;
        return true;
    }

    void print() const {
        for (Node *p = head; p; p = p->next)
            std::cout << p->data.name << " " << p->data.age << " -> ";
        std::cout << "null (" << count << ")\n";
    }
};
