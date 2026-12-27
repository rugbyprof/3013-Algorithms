// An R-tree of rectangles, each with an int id. It splits full nodes with Guttman's quadratic method.
#pragma once
#include <algorithm>
#include <cmath>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

struct Rect {
    double x1, y1, x2, y2;                       // x1 <= x2 and y1 <= y2
    double area() const { return (x2 - x1) * (y2 - y1); }
    bool overlaps(const Rect &o) const { return x1 <= o.x2 && o.x1 <= x2 && y1 <= o.y2 && o.y1 <= y2; }
    bool covers(const Rect &o) const { return x1 <= o.x1 && y1 <= o.y1 && x2 >= o.x2 && y2 >= o.y2; }
    bool operator==(const Rect &o) const { return x1 == o.x1 && y1 == o.y1 && x2 == o.x2 && y2 == o.y2; }
};
// The smallest rectangle around both.
inline Rect around(const Rect &a, const Rect &b) {
    return {std::min(a.x1, b.x1), std::min(a.y1, b.y1), std::max(a.x2, b.x2), std::max(a.y2, b.y2)};
}
// How much bigger `box` has to get to hold `r`.
inline double growth(const Rect &box, const Rect &r) { return around(box, r).area() - box.area(); }

class RTree {
    struct Node;
    struct Entry {
        Rect box;
        Node *kid;                               // nullptr in a leaf
        int id;                                  // used only in a leaf
    };
    struct Node {
        bool leaf;
        std::vector<Entry> entries;
        ~Node() { for (Entry &e : entries) delete e.kid; }
    };
    Node *root = new Node{true, {}};
    size_t most, fewest;
    int count = 0;

    static Rect cover(const Node *n) {
        Rect r = n->entries[0].box;
        for (const Entry &e : n->entries) r = around(r, e.box);
        return r;
    }
    // The child that grows the least. If there's a tie, the smallest one.
    static size_t choose(const Node *n, const Rect &r) {
        size_t best = 0;
        for (size_t i = 1; i < n->entries.size(); i++) {
            const Rect &a = n->entries[i].box, &b = n->entries[best].box;
            if (std::make_pair(growth(a, r), a.area()) < std::make_pair(growth(b, r), b.area())) best = i;
        }
        return best;
    }
    // n has one entry too many. Keep some, and return a new node with the rest.
    Node *split(Node *n) const {
        std::vector<Entry> all = std::move(n->entries);
        // Seeds: the two that would waste the most space together.
        size_t s1 = 0, s2 = 1;
        double worst = -1e300;
        for (size_t i = 0; i < all.size(); i++)
            for (size_t j = i + 1; j < all.size(); j++) {
                double waste = around(all[i].box, all[j].box).area() - all[i].box.area() - all[j].box.area();
                if (waste > worst) { worst = waste; s1 = i; s2 = j; }
            }
        Node *a = n, *b = new Node{n->leaf, {}};
        a->entries = {all[s1]};
        b->entries = {all[s2]};
        Rect ra = all[s1].box, rb = all[s2].box;
        all.erase(all.begin() + s2);
        all.erase(all.begin() + s1);
        while (!all.empty()) {
            // If one group needs everything that's left to be big enough, it gets everything.
            if (a->entries.size() + all.size() == fewest) { a->entries.insert(a->entries.end(), all.begin(), all.end()); break; }
            if (b->entries.size() + all.size() == fewest) { b->entries.insert(b->entries.end(), all.begin(), all.end()); break; }
            // Next: the one that cares the most about which group it's in.
            size_t next = 0;
            double most = -1;
            for (size_t i = 0; i < all.size(); i++) {
                double d = std::abs(growth(ra, all[i].box) - growth(rb, all[i].box));
                if (d > most) { most = d; next = i; }
            }
            Entry e = all[next];
            all.erase(all.begin() + next);
            auto cost = [&](const Rect &r, const Node *n) { return std::make_pair(growth(r, e.box), std::make_pair(r.area(), n->entries.size())); };
            if (cost(ra, a) <= cost(rb, b)) { a->entries.push_back(e); ra = around(ra, e.box); }
            else { b->entries.push_back(e); rb = around(rb, e.box); }
        }
        return b;
    }
    // Returns a new node if n had to split.
    Node *insert(Node *n, const Entry &e) {
        if (n->leaf) n->entries.push_back(e);
        else {
            size_t i = choose(n, e.box);
            Node *extra = insert(n->entries[i].kid, e);
            n->entries[i].box = cover(n->entries[i].kid);
            if (extra) n->entries.push_back({cover(extra), extra, 0});
        }
        return n->entries.size() > most ? split(n) : nullptr;
    }
    void add(const Entry &e) {
        if (Node *extra = insert(root, e)) {
            Node *old = root;
            root = new Node{false, {{cover(old), old, 0}, {cover(extra), extra, 0}}};
        }
    }
    void search(const Node *n, const Rect &window, std::vector<int> &found, long long *visited) const {
        if (visited) ++*visited;
        for (const Entry &e : n->entries)
            if (e.box.overlaps(window)) {
                if (n->leaf) found.push_back(e.id);
                else search(e.kid, window, found, visited);
            }
    }
    // Move every rectangle under n into out.
    static void empty(Node *n, std::vector<Entry> &out) {
        for (Entry &e : n->entries) if (n->leaf) out.push_back(e); else empty(e.kid, out);
    }
    bool erase(Node *n, const Rect &r, int id, std::vector<Entry> &orphans) {
        for (size_t i = 0; i < n->entries.size(); i++) {
            Entry &e = n->entries[i];
            if (n->leaf ? !(e.id == id && e.box == r) : !(e.box.covers(r) && erase(e.kid, r, id, orphans))) continue;
            if (!n->leaf && e.kid->entries.size() >= fewest) { e.box = cover(e.kid); return true; }
            if (!n->leaf) { empty(e.kid, orphans); delete e.kid; }          // too small: take it apart
            n->entries.erase(n->entries.begin() + i);
            return true;
        }
        return false;
    }
    int check(const Node *n) const {
        auto need = [](bool ok, const char *what) { if (!ok) throw std::logic_error(what); };
        need(n->entries.size() <= most, "too many entries");
        need(n->entries.size() >= (n == root ? (n->leaf ? 0 : 2) : fewest), "too few entries");
        if (n->leaf) return 1;
        int levels = 0;
        for (const Entry &e : n->entries) {
            need(e.box == cover(e.kid), "a box doesn't fit its children exactly");
            int below = check(e.kid);
            need(!levels || levels == below, "leaves at different levels");
            levels = below;
        }
        return levels + 1;
    }
    static int leaves(const Node *n) {
        if (n->leaf) return 1;
        int sum = 0;
        for (const Entry &e : n->entries) sum += leaves(e.kid);
        return sum;
    }
    // Each id is printed as a capital letter, so this is only for small examples.
    static std::string text(const Node *n) {
        std::string s = "(";
        for (const Entry &e : n->entries) s += (s.size() > 1 ? " " : "") + (n->leaf ? std::string(1, 'A' + e.id) : text(e.kid));
        return s + ")";
    }

public:
    // Each node except the root has from `fewest` to `most` entries.
    explicit RTree(size_t most = 4, size_t fewest = 2) : most(most), fewest(fewest) {
        if (fewest < 1 || fewest > (most + 1) / 2 || most < 2) throw std::invalid_argument("bad node size");
    }
    ~RTree() { delete root; }
    RTree(const RTree &) = delete;
    RTree &operator=(const RTree &) = delete;

    int size() const { return count; }
    void insert(const Rect &r, int id) { add({r, nullptr, id}); count++; }

    // The ids of every rectangle that touches the window.
    std::vector<int> search(const Rect &window, long long *visited = nullptr) const {
        std::vector<int> found;
        search(root, window, found, visited);
        return found;
    }
    bool erase(const Rect &r, int id) {
        std::vector<Entry> orphans;
        if (!erase(root, r, id, orphans)) return false;
        while (!root->leaf && root->entries.size() < 2) {
            Node *old = root;
            root = old->entries.empty() ? new Node{true, {}} : old->entries[0].kid;
            old->entries.clear();
            delete old;
        }
        for (const Entry &e : orphans) add(e);
        count--;
        return true;
    }
    int height() const { return check(root); }
    int leaves() const { return leaves(root); }
    std::string text() const { return text(root); }
};
