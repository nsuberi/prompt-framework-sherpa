# CRAFT Prompt Sherpa

A tiny, responsive web app that helps you dissect any prompt into the CRAFT framework:

- **C**: Context
- **R**: Request
- **A**: Actions
- **F**: Frame (constraints)
- **T**: Template (format/output)

It uses a mountain background and a Sherpa icon to guide you as you analyze.

## Features

- Paste or write a prompt and click Analyze
- Heuristic parsing splits your prompt into sentences and classifies each into C, R, A, F, or T
- Color-coded segments with per-section grouping
- Responsive design for desktop and mobile
- One-click example to see how it works

## Local Setup

No build step required. Any static server will work. Options:

### Option 1: Use Python (preinstalled on macOS)

```bash
# Python 3
python3 -m http.server 5173
# or Python 2 (if available)
# python -m SimpleHTTPServer 5173
```

Then open `http://localhost:5173/` in your browser.

### Option 2: Use Node's http-server

```bash
npm install -g http-server
http-server -p 5173
```

### Option 3: Open the file directly

Double-click `index.html` to open. Some browsers restrict `file://` access; if anything looks off, prefer Options 1 or 2.

## Usage

1. Open the app on `http://localhost:5173/`.
2. Paste your prompt into the textarea.
3. Click **Analyze with CRAFT** (or press Cmd/Ctrl+Enter).
4. Review the grouped, color-coded segments for Context, Request, Actions, Frame, and Template.

Use the **Clear** button to reset and **Load Example** to try the one-shot example from the instructions.

## Example

Input:

```
You are a home lending advisor. Read these documents from Fannie Mae and tell me whether the loan application that I will also attach has met the guidelines for a low-interest loan. Make sure to read the entire document first and think for a while before sending your response. In your response, don’t print any sensitive information like the person’s social security number. Output your recommendation as a table.
```

Expected classification:

- **C**: You are a home lending advisor.
- **R**: Read these documents from Fannie Mae and tell me whether the loan application that I will also attach has met the guidelines for a low-interest loan.
- **A**: Make sure to read the entire document first and think for a while before sending your response.
- **F**: In your response, don’t print any sensitive information like the person’s social security number.
- **T**: Output your recommendation as a table.

## Notes on Heuristics

- The classifier uses simple regex-based cues. It is deterministic, fast, and runs in the browser.
- Ambiguous lines default to **R** if they look imperative; otherwise **C**. You can tweak rules in `script.js` (`heuristicClassify`).

## Project Structure

- `index.html`: App layout and controls
- `styles.css`: Responsive styles, mountain background, CRAFT colors
- `script.js`: Sentence splitting, classification, rendering

## License

Background image linked from Unsplash. This app is for educational/demo use.
