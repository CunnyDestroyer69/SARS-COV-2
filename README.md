# Parallax

A 3D research facility for learning IB Physics SL and Math AA SL. Drive Newt the robot around the ring, stop at a station, run its experiment, then study and practice that topic for the exam.

## What is inside

- **42 stations**: 19 for physics topics A.1 to E.5, 22 covering all 51 Math AA SL subtopics, and one for measurement, data and the internal assessments.
- **An experiment at every station**, with live readings, a live graph and goals to reach.
- **A study console** at every station: notes, common mistakes, formulas, worked examples, practice questions, exam-style questions with markschemes, and flashcards.
- **Exam center**: timed Physics Paper 1 and 2 and Math Paper 1 and 2 (full, half or short), self-marking, a score by topic, a mixed drill, and a guide to paper formats and command terms.
- **Formula vault**: searchable, and it shows which formulas are not in the booklet.
- **Flashcards** that come back after 1, 3, 7, 16 and 35 days.

Progress is saved in your browser. The Progress page can create a code that moves it to another device.

## Put it online

There is no build step. In the repository settings open **Pages**, choose **Deploy from a branch**, pick the branch and the root folder, and save.

To run it on a computer:

```
node tests/serve.mjs        # then open http://localhost:8080
```

Opening `index.html` directly from disk does not work, because browsers block JavaScript modules on `file://` pages.

## Controls

| | Keyboard and mouse | Touch |
|---|---|---|
| Drive | W A S D or arrow keys, or click the floor or a station | Joystick, or tap the floor or a station |
| Look around | Drag | Drag |
| Zoom | Scroll | Pinch |
| Open the station you are at | Enter or E | Open station |
| Back | Escape | Back |

## Syllabus notes

- Physics follows the course first examined in 2025.
- Math AA SL follows the course first examined in 2021, which runs through November 2028. A revised course is planned for first exams in May 2029.
- All questions are original and written in exam style. They are not official IB questions. Check the guide your teacher gives you for the final word on what is examined.

This project is independent and is not endorsed by the International Baccalaureate Organization.

## Code map

| Path | Purpose |
|---|---|
| `js/world/` | The ring: building, driving, exhibits |
| `js/labs/` | The 42 experiments |
| `js/content/` | Notes, formulas, questions, flashcards, exam guide |
| `js/ui/` | Study console, exam center, vault, cards, progress |
| `js/core/` | Rendering, 3D parts, graphs, saved progress |
| `vendor/` | three.js, KaTeX and fonts, stored locally with their licenses |

## Tests

```
node tests/content.mjs      # syllabus coverage, formulas render, question generators
sh tests/labs.sh            # mounts and operates every experiment
node tests/app.cjs lab console exam     # user journeys (also: tools touch narrow portrait no3d every1 every2 every3)
```

The last two need Playwright with Chromium.
