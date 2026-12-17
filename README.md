# Experiment 2 - Diff Visualization

This repository contains the code of an experiment testing whether the layout
of a diff (unified vs. side-by-side) affects how accurately and how quickly
people identify unintended modifications. Participants review 16 short
modifications, 8 with each layout, in one of two tracks: short Python functions
(code track) or the same rules written in plain language (text track).

The study is a static web app (HTML, CSS and JavaScript, no framework and no
build step), published with GitHub Pages at
https://lidiaboccella.github.io/diff-review-experiment/.

## Files

| File | Content |
|---|---|
| `index.html` | Page shell |
| `style.css` | Styles of the app (both diff layouts share the same rules) |
| `app.js` | The whole study: screens, counterbalancing, timing, data saving |
| `scenarios.js` | Materials: 2 practice and 16 measured scenarios, each in a code and a text version |
| `apps-script.gs` | Google Apps Script that saves the data in a Google Sheet and assigns the sequences |
| `analysis/analysis.py` | Analysis script that produces all tables, tests and figures of the report |
| `requirements.txt` | Python packages needed by the analysis script |

## How to run
- **Online:** turn on GitHub Pages for this repository (Settings → Pages →
  deploy from the `main` branch, root folder).
- **In person:** open `index.html` in a browser and add `?lab=1` to the address.
- `?seq=A`, `B`, `C` or `D` forces one of the four counterbalancing sequences.
  Use it only for testing.

To save the data automatically:

1. Create a Google Sheet, open Extensions → Apps Script and paste `apps-script.gs`.
2. Deploy → New deployment → Web app, "Execute as: Me", "Who has access: Anyone".
3. Copy the web app URL (ending in `/exec`) into `CONFIG.SHEET_URL` in `app.js`.

If the URL is empty or saving fails, participants can download their data at the end.

> **Warning:** every complete run of the study adds 18 rows to the Google Sheet.

## Output
Each participant adds 18 rows to the sheet `data` (one per answered task,
practice included). The main columns are:

| Column | Meaning |
|---|---|
| `participant_id` | Random anonymous ID |
| `track` | `code` or `text`, from the participant's answer to the track question |
| `sequence` | Counterbalancing sequence (A–D) |
| `phase` | `practice` or `task` |
| `block` | 1 or 2 (first or second part) |
| `scenario_id`, `set` | Scenario shown and its set (S1 or S2) |
| `layout` | `unified` or `side-by-side` |
| `correct_answer`, `response`, `correct` | Expected answer, given answer, 1 if correct |
| `rt_ms` | Time from the display of the task to the click on Yes or No, in ms |
| `focus_losses`, `unfocused_ms` | How often and how long the participant left the page during the task |
| `wrapped_lines`, `window_width` | Wrapped lines in the diff (always 0) and window width |
| `repeat_browser`, `interrupted` | Study already completed in this browser; self-reported interruptions |

The other columns contain the background answers, the preferred layout, an
optional comment, the browser and the start and end time.

## Data
The raw data are **not** in this repository: participants were told that their
data would be used only for this course project. They are submitted on iCorsi
in the reproduction package:

- `data/data.csv`: raw data of all 29 participants (522 rows).
- `data/pilot.csv`: raw data of the pilot (one participant per track), kept for
  transparency and excluded from the analysis.

## Analysis
Put `data.csv` in a folder `data/`. Then, with Python 3 and the packages
listed in `requirements.txt`:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python analysis/analysis.py
```

This produces `analysis/results.md` (all numbers of the report),
`analysis/descriptives_accuracy.csv`, `analysis/descriptives_rt.csv`,
`analysis/per_participant.csv` and the figures in `figures/`.

## Experimental setup
- Within-subjects design: each participant reviews 8 tasks with each layout,
  in two blocks separated by a short break; each block starts with one
  practice task with feedback.
- Four sequences counterbalance the order of the layouts and of the two sets
  of scenarios: A = unified·S1 then side-by-side·S2, B = side-by-side·S2 then
  unified·S1, C = unified·S2 then side-by-side·S1, D = side-by-side·S1 then
  unified·S2. Participants are assigned in rotation, separately per track.
- The 8 tasks of a block are shown in random order.
- Each set contains 4 correct and 4 incorrect modifications.
- Response times are measured in the browser with `performance.now()`.
- The browser window must be at least 1200 px wide, so that no line wraps.
- Exclusion rules (applied by the analysis script): incomplete sessions,
  submissions after the end of data collection (16 Dec 2026, 18:15),
  AI agents ("Claude/" in the user agent) and median response time below 2 s.
