<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: P03
name: P03
title: Find the Way
description: Routes on the real streets of Wichita Falls with BFS and Dijkstra, drawn
  with GeoJSON
category: Assignments
date_due:
  month: 5
  day: 5
  year: 2027
  hour: 2359
```

</details>

## P03 - Find the Way

#### Assigned: Wed Apr 14, 2027

#### Due: Wed May 5, 2027

- **Printout of your README:** turn it in at the **beginning of class** (3:30 p.m.).
- **Code and README:** commit and push them to your course repo by **11:59 p.m.**

**This is an individual program.**

## Overview

Your phone finds a route across town in less than a second. In this program you will do the same thing, on the real streets of Wichita Falls: 5,731 intersections and 8,503 streets.

You will:

1. Load the streets into a graph.
2. Find the best route three ways: the **fewest streets**, the **shortest distance**, and the **shortest time**.
3. Draw your routes on a real map.
4. Explain why the "best" route depends on what you ask for, using **your own numbers**.

Everyone gets the same map and three of the same trips, so your numbers for those should match everyone else's. The fourth trip is yours.

## Suggested Pace

Dijkstra's algorithm is on April 26, so have everything else working by then.

| By         | Have this working                                              |
| :--------- | :------------------------------------------------------------- |
| Mon Apr 19 | `addStreet`, `trace`, and `fewestStreets`                      |
| Mon Apr 26 | `toGeoJSON`, with a fewest-streets route you can see on a map  |
| Fri Apr 30 | `cheapest`. All 25 checks pass                                 |
| Wed May 5  | Trips, analysis, and a printed README                          |

## Starter Files

Get these from the [starter](./starter/) folder:

| File                         | What to do with it                                    |
| :--------------------------- | :---------------------------------------------------- |
| `StreetMap.hpp`              | Fill in every function marked `TODO`                  |
| `main.cpp`                   | Write the experiment described in Part 3              |
| `test_map.cpp`               | **Do not modify.** Your map must pass every check     |
| `nodes.csv`, `streets.csv`   | **Do not modify.** The map                            |
| `places.csv`                 | Intersection numbers for some places you know         |
| `MAP-DATA.md`                | Where the map came from. Keep it with the map files   |

Reading the files is done for you. The lecture folder has graph code you can read, but it works differently. Yours has to follow the rules here.

## Part 1: The Graph and the Searches

Intersections are numbered from 0. `leaving[v]` is the list of streets you can take from intersection `v`. That is an adjacency list.

**Streets**

- A two-way street is stored twice, once from each end. A one-way street is stored once.
- `seconds = meters / (mph * 0.44704)`
- Some streets curve. Their `bends` are the points along the way, in the order you drive past them. Going the other way, the order is reversed.

**Fewest streets (`fewestStreets`)**

- Breadth-first search. It doesn't care how long a street is.
- Look at the streets in the order they appear in `leaving[v]`.

**Shortest distance and shortest time (`cheapest`)**

- Dijkstra's algorithm with a `priority_queue`. The only difference between the two is which number you add up.
- The heap holds pairs of (cost so far, intersection), with the smallest on top.

**Both searches**

- Add an intersection to `route.visited` when it is **finished**: the first time it comes out of the queue or the heap.
- Stop when the intersection that comes out is `end`. Don't stop when you first *see* `end`.
- Remember how you got to each intersection, so `trace` can walk back from the end to the start.
- If there is no way to get there, leave `vertices` and `edges` empty.

**Testing.** Build and run the test program in the folder with the map files. It must print `25 passed, 0 failed`.

```bash
g++ -std=c++17 -O2 -Wall -o test_map test_map.cpp
./test_map
```

## Part 2: Drawing It

[GeoJSON](https://geojson.org) is a text format for things on a map. `toGeoJSON` returns one line for each route. Here is a file with one very short route in it:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {"name": "shortest time", "stroke": "#d62728", "stroke-width": 3},
      "geometry": {"type": "LineString", "coordinates": [[-98.521000, 33.874000], [-98.520500, 33.874600], [-98.519800, 33.875100]]}
    }
  ]
}
```

- Go through every intersection **and** every bend, in order.
- **Longitude goes first**, then latitude. If your route is missing, or down by the South Pole, you have them backward.
- Put a comma *between* items, but not after the last one.

To see it, go to [geojson.io](https://geojson.io) and open your file, or paste the text into the panel on the right. Click a line to see its name.

Get this working early. If a route jumps across town in a straight line, or goes around the block for no reason, you'll see it right away.

## Part 3: The Trips

Write this in `main.cpp`. The starter file describes it in its comments. For each trip, find all three routes. Record the number of streets, the kilometers, the minutes, and how many intersections the search visited.

| Trip | From                        | To                          |
| :--: | :-------------------------- | :-------------------------- |
|  1   | Midwestern State University | Regional Airport Terminal   |
|  2   | Regional Airport Terminal   | Midwestern State University |
|  3   | Memorial Stadium            | World's Littlest Skyscraper |
|  4   | Your choice                 | Your choice                 |

That is 12 rows. Print a table, write the same numbers to `routes.csv`, and write one `.geojson` file for each trip.

Pick places for trip 4 where the three routes are different. Use `places.csv`, or look up a latitude and longitude in `nodes.csv`. **Don't use your home address.** Other people can see your repository.

```bash
g++ -std=c++17 -O2 -Wall -o main main.cpp
./main
```

## Part 4: The Analysis (README.md)

Write a `README.md` in your P03 folder. Include your table and a **screenshot of each trip's map**, then answer each question in a short paragraph. **Use your numbers in every answer.** Answers that could have been written without running the program will lose points.

1. **Three answers.** For trip 1, describe how the three routes are different, using street names. Why isn't the route with the fewest streets also the shortest?
2. **Far or fast?** For trip 3, how much farther do you drive on the fastest route than on the shortest one, and how much time does it save? What changed in your code between the two searches?
3. **There and back.** Trips 1 and 2 have the same two ends. Why aren't the distances the same? Find a place on your maps where the two trips have to split up.
4. **How much did it look at?** For trip 1, what percent of the map did each search visit? Why does Dijkstra's algorithm visit places in the wrong direction? Then explain why it has to wait until `end` comes *out* of the heap, instead of stopping the first time it sees `end`.
5. **What doesn't it know?** Look up trip 3 in a map app. How is its route or time different from yours? Name two things about real driving that our map leaves out. For one of them, explain how you could add it by changing only the weights.
6. **Your trip.** Why did you pick it? Which route would you really drive, and does the program agree with you?

### Bonus (+10): A*

Write `aStar`. It is Dijkstra's algorithm with one change: the heap is sorted by (cost so far + a guess of what's left). The guess is the straight-line distance to `end`. The test program will run three bonus checks. In your README, make a table of the intersections visited by each one for all four trips, and answer:

- For time, the guess is the straight-line distance divided by the fastest speed on the map. Why not use the average speed? Why does A* save less for time than it does for distance?

## Deliverables

- Create a folder called **P03** in the **Programs** folder of your course GitHub repository: `your_repository/Programs/P03`
- Put **all** files for this program in that folder:
  - `StreetMap.hpp`
  - `main.cpp`
  - `test_map.cpp`, the `.csv` map files, and `MAP-DATA.md` (unchanged)
  - `routes.csv` and your four `.geojson` files (from your own run)
  - your screenshots
  - `README.md` (how to build and run it, your table, your maps, and your answers)
- Commit and push your code by **11:59 p.m.** on the due date.
- Turn in a **printout of your README** at the **beginning of class** on the due date.
- `StreetMap.hpp` and `main.cpp` need a program header comment like the one below.
- Do not upload compiled programs (`main`, `test_map`, `a.out`, `.exe`).

```cpp
/*****************************************************************************
*
*  Author:           (your name)
*  Email:            (your email address)
*  Label:            P03
*  Title:            Find the Way
*  Course:           CMPS 3013
*  Semester:         Spring 2027
*
*  Description:
*        describe the program here
*
*  Usage:
*        how to build and run it
*
*  Files:            (list every file in the program)
*****************************************************************************/
```

## Working Alone, and AI Tools

Talk about ideas with anyone, but the code and the writing must be yours. Don't share code or copy someone else's.

You may use AI tools as the syllabus allows: to explain, debug, or help you understand. You are responsible for every line you submit, and **I may ask you to explain your `cheapest` or your `trace` in person**. Your analysis must be about your data and in your words.

## Grading

| Part                                                              |  Points |
| :---------------------------------------------------------------- | ------: |
| Map passes all 25 checks in `test_map.cpp`                        |      30 |
| Trips run and produce the table, `routes.csv`, and GeoJSON files  |      20 |
| Maps show all three routes, following the streets                 |      10 |
| Analysis questions (5 points each)                                |      30 |
| Program headers, comments, and formatting                         |      10 |
| **Total**                                                         | **100** |
| Bonus: A*                                                         |     +10 |

A program that does not compile earns no credit for Parts 1, 2, and 3 (see the syllabus: your programs must work).

<sub>Map data © OpenStreetMap contributors, available under the Open Database License.</sub>
