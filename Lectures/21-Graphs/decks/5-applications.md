---
marp: true
theme: msu
size: 16:9
paginate: true
title: Graphs in the real world
description: Eight problems, and how to turn each one into a graph.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-graphs-dark.png)

<!-- _class: title -->

### GRAPHS 5 OF 5

## Graphs in the real world

What are the vertices, and what are the edges?

<!-- For each example, ask the class to name the vertices and edges before you show the first frame. The maps, routes, and names are made up. -->

---

## Four questions to ask

1. What are the **vertices**?
2. What are the **edges**?
3. Do the edges have a **direction**?
4. Do they have a **weight**?

Then ask what you want to know. A path? The cheapest path? An order? A group?

> Once a problem is a graph, somebody has probably already solved it.

<!-- That's the main idea of this deck. Eight different problems use only a few algorithms. -->

---

<!-- _class: walk -->

## Social networks

![Suggesting a friend, step 1 of 4](../images/social-1.svg)

Who should the app suggest as a new friend for Ana?

<!-- Following someone, as opposed to being friends, would be a directed edge. -->

---

<!-- _class: walk -->

## Social networks

![Suggesting a friend, step 2 of 4](../images/social-2.svg)

Start with her neighborhood: Ben and Cal.

---

<!-- _class: walk -->

## Social networks

![Suggesting a friend, step 3 of 4](../images/social-3.svg)

Look at **their** neighbors, and count how many friends they share with Ana.

---

<!-- _class: walk -->

## Social networks

![Suggesting a friend, step 4 of 4](../images/social-4.svg)

Dee has two friends in common with her, so suggest **Dee**.

<!-- The number in common is the number of paths of length 2 from Ana. Real apps use many other signals too. -->

---

<!-- _class: walk -->

## GPS and road networks

![Changing a route when traffic changes, step 1 of 4](../images/gps-1.svg)

What is the fastest way to work? All of these roads go both ways.

<!-- The weight could also be miles, or tolls. -->

---

<!-- _class: walk -->

## GPS and road networks

![Changing a route when traffic changes, step 2 of 4](../images/gps-2.svg)

The cheapest path takes **11 minutes**.

---

<!-- _class: walk -->

## GPS and road networks

![Changing a route when traffic changes, step 3 of 4](../images/gps-3.svg)

There's a crash between Oak and Main. The road is still there, but its **weight** goes from 3 to 20.

---

<!-- _class: walk -->

## GPS and road networks

![Changing a route when traffic changes, step 4 of 4](../images/gps-4.svg)

Run the same algorithm again. The new route takes **14 minutes**.

<!-- The graph didn't change. Only one weight did. This is Dijkstra's algorithm, which we'll study soon. -->

---

<!-- _class: walk -->

## Computer networks

![Sending a packet around a broken link, step 1 of 8](../images/network-1.svg)

How does a packet get from your PC to a web server?

<!-- Each router decides where to send a packet next. -->

---

<!-- _class: walk -->

## Computer networks

![Sending a packet around a broken link, step 2 of 8](../images/network-2.svg)

It goes to the first router...

---

<!-- _class: walk -->

## Computer networks

![Sending a packet around a broken link, step 3 of 8](../images/network-3.svg)

...and on to R2.

---

<!-- _class: walk -->

## Computer networks

![Sending a packet around a broken link, step 4 of 8](../images/network-4.svg)

The link from R2 to R4 goes down.

---

<!-- _class: walk -->

## Computer networks

![Sending a packet around a broken link, step 5 of 8](../images/network-5.svg)

The routers find another path. In our example, the packet goes back to R1...

---

<!-- _class: walk -->

## Computer networks

![Sending a packet around a broken link, step 6 of 8](../images/network-6.svg)

...then to R3...

---

<!-- _class: walk -->

## Computer networks

![Sending a packet around a broken link, step 7 of 8](../images/network-7.svg)

...then to R4...

---

<!-- _class: walk -->

## Computer networks

![Sending a packet around a broken link, step 8 of 8](../images/network-8.svg)

...and arrives. A **second path** kept the network working.

<!-- This is simplified. In a real network, a router that learns about a broken link updates its table, and later packets don't make the detour to R2. If the link from the PC to R1 broke, there would be no second path. -->

---

<!-- _class: walk -->

## Course prerequisites

![Planning courses by semester, step 1 of 5](../images/courses-1.svg)

An arrow means "take this one first." How many semesters do we need?

<!-- An arrow from Coding 1 to Coding 2 means Coding 1 comes first. This isn't an official degree plan. -->

---

<!-- _class: walk -->

## Course prerequisites

![Planning courses by semester, step 2 of 5](../images/courses-2.svg)

Take everything that has no prerequisites.

---

<!-- _class: walk -->

## Course prerequisites

![Planning courses by semester, step 3 of 5](../images/courses-3.svg)

Coding 2 needed only Coding 1.

---

<!-- _class: walk -->

## Course prerequisites

![Planning courses by semester, step 4 of 5](../images/courses-4.svg)

Data Structures needed Coding 2 **and** Discrete Math. Both are done.

---

<!-- _class: walk -->

## Course prerequisites

![Planning courses by semester, step 5 of 5](../images/courses-5.svg)

Algorithms is last. **Four semesters**, because the longest chain has four courses.

<!-- The number of semesters is the number of vertices on the longest path, if there's no limit on courses per semester. If the graph had a cycle, nobody could graduate. -->

---

<!-- _class: walk -->

## Airline routes

![Counting flights from Wichita Falls, step 1 of 5](../images/airline-1.svg)

A made-up route map. How many flights does it take to get anywhere from SPS?

<!-- These airports are real but the routes are made up. Each number is the fewest flights from SPS. -->

---

<!-- _class: walk -->

## Airline routes

![Counting flights from Wichita Falls, step 2 of 5](../images/airline-2.svg)

One flight gets us only to **DFW**.

---

<!-- _class: walk -->

## Airline routes

![Counting flights from Wichita Falls, step 3 of 5](../images/airline-3.svg)

With two flights, we reach three more.

---

<!-- _class: walk -->

## Airline routes

![Counting flights from Wichita Falls, step 4 of 5](../images/airline-4.svg)

Three flights reach **everything** on the map.

---

<!-- _class: walk -->

## Airline routes

![Counting flights from Wichita Falls, step 5 of 5](../images/airline-5.svg)

A storm closes DFW. SPS is cut off, because its only neighbor was the **hub**.

<!-- DFW is a cut vertex: removing it disconnects the graph. A hub is efficient, but the whole network depends on it. -->

---

<!-- _class: walk -->

## Dependency management

![Building a program in the right order, step 1 of 6](../images/build-order-1.svg)

An arrow means "build this one first." What order works?

<!-- This is what make, npm, and pip have to work out. -->

---

<!-- _class: walk -->

## Dependency management

![Building a program in the right order, step 2 of 6](../images/build-order-2.svg)

**log** doesn't need anything, so build it.

---

<!-- _class: walk -->

## Dependency management

![Building a program in the right order, step 3 of 6](../images/build-order-3.svg)

**core** needed only log.

---

<!-- _class: walk -->

## Dependency management

![Building a program in the right order, step 4 of 6](../images/build-order-4.svg)

**ui** and **db** don't need each other, so we can build them at the same time.

---

<!-- _class: walk -->

## Dependency management

![Building a program in the right order, step 5 of 6](../images/build-order-5.svg)

**app** goes last.

---

<!-- _class: walk -->

## Dependency management

![Building a program in the right order, step 6 of 6](../images/build-order-6.svg)

Someone makes log depend on ui. Now everything is waiting for something else. **A cycle means there is no order that works.**

<!-- It's the same algorithm as course planning. Compare this with C++ headers that include each other. -->

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 1 of 9](../images/game-1.svg)

A character has to get from S to G. Where's the graph?

<!-- A grid is a graph that nobody had to draw. -->

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 2 of 9](../images/game-2.svg)

Every open square is a vertex, with an edge to each open square beside it. **We never have to store the edges.**

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 3 of 9](../images/game-3.svg)

Spread out from S. These squares are **one** step away.

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 4 of 9](../images/game-4.svg)

Two steps.

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 5 of 9](../images/game-5.svg)

Four steps. The search goes in every direction at once.

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 6 of 9](../images/game-6.svg)

Eight steps. The search has split into two branches.

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 7 of 9](../images/game-7.svg)

Twelve steps. The lower branch hit a **dead end** at 10, but the upper one keeps going.

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 8 of 9](../images/game-8.svg)

We reach G after **15** steps.

---

<!-- _class: walk -->

## Game maps

![Finding a route on a game map, step 9 of 9](../images/game-9.svg)

Follow the numbers back from 15 to 0 to get the **shortest route**.

<!-- This is breadth-first search. It works because every step costs the same. If swamps were slower to cross, we'd need weights and Dijkstra's algorithm, or A*. -->

---

<!-- _class: walk -->

## Web crawling

![Crawling a website, step 1 of 7](../images/crawl-1.svg)

How does a search engine find every page, starting from one?

<!-- A queue makes this breadth-first search. Navy pages are waiting in the queue. -->

---

<!-- _class: walk -->

## Web crawling

![Crawling a website, step 2 of 7](../images/crawl-2.svg)

Read **home**. It links to about and news, so add both to the queue.

---

<!-- _class: walk -->

## Web crawling

![Crawling a website, step 3 of 7](../images/crawl-3.svg)

Take **about** from the front. Its link to team is new.

---

<!-- _class: walk -->

## Web crawling

![Crawling a website, step 4 of 7](../images/crawl-4.svg)

Read **news**. It adds blog.

---

<!-- _class: walk -->

## Web crawling

![Crawling a website, step 5 of 7](../images/crawl-5.svg)

Read **team**. It links back to about, which we've seen, so **skip it**. Add jobs.

---

<!-- _class: walk -->

## Web crawling

![Crawling a website, step 6 of 7](../images/crawl-6.svg)

Read **blog**. It links to home and jobs, and we've seen them both.

---

<!-- _class: walk -->

## Web crawling

![Crawling a website, step 7 of 7](../images/crawl-7.svg)

Read **jobs**. The queue is empty, so we're done: six pages, each read **once**.

<!-- Without the "seen" check, home and blog would send the crawler around in circles forever. It's the same bug as in the last deck. -->

---

<!-- _class: compact -->

## Eight problems, a few algorithms

| Problem               | Directed   | Weighted  | What we asked for      |
| --------------------- | ---------- | --------- | ---------------------- |
| Social network        | no         | no        | neighbors of neighbors |
| Roads                 | sometimes  | yes       | cheapest path          |
| Computer network      | usually no | yes       | any working path       |
| Prerequisites, builds | yes        | no        | an order (needs a DAG) |
| Airline               | usually no | yes       | fewest edges           |
| Game map              | no         | sometimes | shortest path          |
| Web                   | yes        | no        | everything reachable   |

<style scoped>table td, table th { padding: 11px 16px; }</style>

<!-- Next we'll write these algorithms: BFS, DFS, Dijkstra, and minimum spanning trees. -->

---

<!-- _class: dark -->

## Try these by hand

What are the vertices and edges? Is the graph directed? Weighted?

1. Who **follows** whom on a social app
2. Plane tickets, when the price can differ in each direction
3. Scheduling final exams so that no student has two at once
4. Why does a set of prerequisites have to be a DAG?

<!-- 1: people, follows, directed, not weighted. 2: airports, flights, directed because the prices differ, weighted by price. 3: courses, with an edge when two courses share a student. Undirected, not weighted. Courses that are adjacent need different times. 4: With a cycle, every course in it would have to come before itself. -->

---

<!-- _class: dark -->

## What to Remember

- First ask: what are the **vertices**, and what are the **edges**?
- Then ask whether it's **directed**, and whether it's **weighted**.
- Then ask what you **want**: a path, an order, or everything you can reach.
- Very different problems turn out to be the **same graph problem**.

<!-- Have students take a problem of their own through these questions. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### NEXT: GRAPH ALGORITHMS

# Questions?

What would you model as a graph?
