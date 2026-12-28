## CMPS 3013 — Tentative Schedule (Spring 2027)

> This schedule is **tentative**. Class questions and interests may change the order or pace (see *Teaching Approach* in the [README](./README.md)). Exam dates are firm unless announced in class. A study guide is posted before every exam.

- **Meets:** MW 3:30 – 4:50 p.m., BO 313 (29 class meetings)
- **No class:** Mon Jan 18 (MLK Day, before the semester starts) · Spring Break Mar 15 – 19
- **Last day for a "W":** Wed Apr 28
- **Final Exam:** Wed May 12, 5:45 – 7:45 p.m. (comprehensive)

**Algorithm strategies** are covered as they come up: *brute force* (wk 2), *recursion / divide & conquer* (wks 4–5), *greedy* (wks 12 and 14), *dynamic programming* and *backtracking* (wks 14–15).

>[!IMPORTANT]
> **Due-date rule:** everything is due on a **class day**, uploaded to your course repo by **11:59 p.m.** A week's worksheet is due the **following Tuesday**.
>
> **Programs (P01–P03):** bring a **printed copy of your program's README** to class on the due date. It must contain a detailed discussion of your solution and instructions for building and running it. Upload the code and README to your repo by 11:59 p.m. that day.
>
> **Quizzes** (when given) take the **last 10–15 minutes of class on Thursdays**, in weeks without an exam.
>
> This schedule is tentative. Class questions may change the pace; exam dates are firm once confirmed in class, and each exam has a study guide.


---

### Unit 1: Linear Structures, Complexity, Sorting

| Week | Date       | Topic                                                                                                                                                                                                                                     | Notes                                |
| ---: | :--------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------- |
|    1 | Wed Jan 20 | Course intro. Array-based vs list-based structures                                                                                                                                                                                        | W01 assigned                         |
|    2 | Mon Jan 25 | [Array-based implementations](https://opendatastructures.org/ods-cpp/2_Array_Based_Lists.html): ArrayStack, ArrayDeque, resizing, amortized cost                                                                                          | W01 due                              |
|      | Wed Jan 27 | Complexity intro: Big-O, Ω, Θ, counting operations, brute force as a baseline                                                                                                                                                             | P01 assigned · Quiz 1 · W02 assigned |
|    3 | Mon Feb 1  | Linked lists: [singly](https://opendatastructures.org/ods-cpp/3_1_Singly_Linked_List.html), [doubly](https://opendatastructures.org/ods-cpp/3_2_Doubly_Linked_List.html), [circular](https://www.geeksforgeeks.org/circular-linked-list/) | W02 due                              |
|      | Wed Feb 3  | Stack, Queue, Deque, Priority Queue (array vs list versions, and what each costs)                                                                                                                                                         | Quiz 2                               |
|    4 | Mon Feb 8  | Recursion. Array-based binary search (iterative and recursive), simple recurrences                                                                                                                                                        | P01 due                              |
|      | Wed Feb 10 | O(n²) sorts: bubble, selection, insertion                                                                                                                                                                                                 |                                      |
|    5 | Mon Feb 15 | O(n lg n) sorts: merge sort, quick sort (divide & conquer)                                                                                                                                                                                |                                      |
|      | Wed Feb 17 | Counting sort, radix sort. Why comparison sorts can't beat n lg n                                                                                                                                                                         |                                      |
|    6 | Mon Feb 22 | Review / catch-up                                                                                                                                                                                                                         | Study guide 1                        |
|      | Wed Feb 24 | **Exam 1**                                                                                                                                                                                                                                | Weeks 1–5                            |

### Unit 2: Trees

| Week | Date       | Topic                                                                                    | Notes         |
| ---: | :--------- | :--------------------------------------------------------------------------------------- | :------------ |
|    7 | Mon Mar 1  | Binary trees: components, terminology, traversals, array-based representation            |               |
|      | Wed Mar 3  | Binary heap (array-based): insert, extract, heapify. Heap sort. Priority queue as a heap |               |
|    8 | Mon Mar 8  | Binary search tree (list-based): search, insert, delete                                  |               |
|      | Wed Mar 10 | Balanced trees: why balance matters, AVL rotations                                       |               |
|    — | Mar 15–19  | *Spring Break*                                                                           |               |
|    9 | Mon Mar 22 | AVL insert and delete. Red-black trees (overview, if time)                               |               |
|      | Wed Mar 24 | Trie                                                                                     |               |
|   10 | Mon Mar 29 | Review / catch-up                                                                        | Study guide 2 |
|      | Wed Mar 31 | **Exam 2**                                                                               | Weeks 7–9     |

### Unit 3: Hashing and Graphs

| Week | Date       | Topic                                                                                                                                                              | Notes         |
| ---: | :--------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------ |
|   11 | Mon Apr 5  | [Hash tables](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html): hash functions, chaining, open addressing, load factor                                   |               |
|      | Wed Apr 7  | Graphs: terminology, adjacency matrix vs adjacency list, [basic algorithms](http://jeffe.cs.illinois.edu/teaching/algorithms/book/05-graphs.pdf)                   |               |
|   12 | Mon Apr 12 | [DFS](http://jeffe.cs.illinois.edu/teaching/algorithms/book/06-dfs.pdf), [BFS](https://opendatastructures.org/ods-cpp/12_3_Graph_Traversal.html), topological sort |               |
|      | Wed Apr 14 | [Minimum spanning trees](http://jeffe.cs.illinois.edu/teaching/algorithms/book/07-mst.pdf): union-find, Kruskal's, Prim's (greedy)                                 |               |
|   13 | Mon Apr 19 | Review / catch-up                                                                                                                                                  | Study guide 3 |
|      | Wed Apr 21 | **Exam 3**                                                                                                                                                         | Weeks 11–12   |

### Unit 4: Shortest Paths and Algorithm Strategies

| Week | Date       | Topic                                                                                                                          | Notes              |
| ---: | :--------- | :----------------------------------------------------------------------------------------------------------------------------- | :----------------- |
|   14 | Mon Apr 26 | [Shortest path](http://jeffe.cs.illinois.edu/teaching/algorithms/book/08-sssp.pdf): Dijkstra's (greedy + a heap). A* (if time) |                    |
|      | Wed Apr 28 | Dynamic programming: memoization vs tabulation (Fibonacci, knapsack or LCS)                                                    | Last day for a "W" |
|   15 | Mon May 3  | Backtracking (N-Queens, subsets). Comparing strategies: brute force, greedy, DP, backtracking                                  |                    |
|      | Wed May 5  | Final review                                                                                                                   | Final study guide  |
|    — | Wed May 12 | **Final Exam**, 5:45 – 7:45 p.m.                                                                                               | Comprehensive      |

---

### If We Fall Behind / Get Ahead

The review days in weeks 6, 10 and 13 absorb most slippage. After that, these topics are dropped first (or added if there is time):

- Fibonacci heap (would follow the binary heap in week 7)
- Red-black trees (week 9)
- A* search (week 14)

### Changes From the README Topic List

- **Moved sorting earlier** (weeks 4–5), so it goes with complexity and recursion and gives Exam 1 more content.
- **Added:** amortized cost (with array resizing), heap sort, BST delete, topological sort, union-find (Kruskal's needs it), dynamic programming and backtracking lectures.
- **Scheduled the algorithm strategies** from the README's category list, which had no slot.
- **Made "possibly" topics flex items:** Fibonacci heap, red-black trees, A*.
