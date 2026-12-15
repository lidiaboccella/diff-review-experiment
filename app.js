"use strict";

const CONFIG = {
  VERSION: "2026-12-14",
  SHEET_URL: "https://script.google.com/macros/s/AKfycbxsVi0OCvseA_HYNsNc4tqo_kUBH79iPXxEqN0O07LnKYvzXDCGaSVTz78JxO5-44yE/exec",
  CONTACT_EMAIL: "",
  // No line of the materials wraps in either layout from 1080 px (Chrome); 1200 leaves a margin.
  MIN_WINDOW_WIDTH: 1200,
  STORAGE_KEY: "code-review-study-completed",
};

const QUESTION =
  "Does this modification implement the request without introducing any unintended changes?";

const MATERIALS = window.STUDY_MATERIALS.scenarios;
const PRACTICE = ["p01_fare", "p02_bakery"].map((id) => MATERIALS.find((s) => s.id === id));
const MEASURED = MATERIALS.filter((s) => !s.practice);
const HALF = MEASURED.length / 2;

// Counterbalancing: 4 sequences of two blocks; "split" = side-by-side.
const SEQUENCES = [
  { name: "A", blocks: [{ layout: "unified", set: "S1" }, { layout: "split", set: "S2" }] },
  { name: "B", blocks: [{ layout: "split", set: "S2" }, { layout: "unified", set: "S1" }] },
  { name: "C", blocks: [{ layout: "unified", set: "S2" }, { layout: "split", set: "S1" }] },
  { name: "D", blocks: [{ layout: "split", set: "S1" }, { layout: "unified", set: "S2" }] },
];
const LAYOUT_LABEL = { unified: "unified", split: "side-by-side" };

const params = new URLSearchParams(window.location.search);

const state = {
  pid: makeId(),
  startedAt: new Date().toISOString(),
  finishedAt: "",
  lab: params.get("lab") === "1",
  repeatBrowser: false,
  background: {},
  track: null,
  sequence: null,
  assignmentMethod: "",
  blocks: [],
  final: {},
  trials: [],
};

function randInt(n) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "CR-";
  for (let i = 0; i < 6; i++) id += chars[randInt(chars.length)];
  return id;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value === null || value === undefined) continue;
    if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of [].concat(children)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

const root = document.getElementById("app");

function Header(step) {
  return el("header", { class: "site-header" }, [
    el("div", { class: "header-inner" }, [
      el("span", { class: "study-label" }, "Code review study"),
      el("div", { class: "header-meta" }, [
        step ? el("span", {}, step) : null,
        el("span", { class: "id-badge" }, "ID " + state.pid),
      ]),
    ]),
  ]);
}

function show({ step = "", layout, content, progress = null }) {
  const parts = [Header(step)];
  if (progress !== null) {
    parts.push(
      el("div", { class: "progress-track" }, el("span", { style: `width:${progress * 100}%` })),
    );
  }
  parts.push(el("main", { class: layout }, content));
  root.replaceChildren(el("div", { class: "app-shell" }, parts));
  window.scrollTo(0, 0);
}

function ChoiceGroup(name, legend, options, onChange, extra = null) {
  const group = el("fieldset", { class: "form-group" }, [el("legend", {}, legend), extra]);
  const grid = el("div", { class: "choice-grid" });
  for (const [value, label, detail] of options) {
    const input = el("input", { type: "radio", name, value });
    const card = el("label", { class: "choice-card" }, [
      input,
      el("span", {}, [el("strong", {}, label), detail ? el("small", {}, detail) : null]),
    ]);
    input.addEventListener("change", () => {
      grid.querySelectorAll(".choice-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      onChange();
    });
    grid.append(card);
  }
  group.append(grid);
  return group;
}

function readRadio(name) {
  const checked = document.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : "";
}

function warnBeforeLeaving(on) {
  window.onbeforeunload = on
    ? (event) => {
        event.preventDefault();
        event.returnValue = "";
      }
    : null;
}

const focus = { active: false, losses: 0, unfocusedMs: 0, since: null };

function onLeave() {
  if (focus.active && focus.since === null) {
    focus.losses += 1;
    focus.since = performance.now();
  }
}
function onReturn() {
  if (focus.active && focus.since !== null) {
    focus.unfocusedMs += performance.now() - focus.since;
    focus.since = null;
  }
}
window.addEventListener("blur", onLeave);
window.addEventListener("focus", onReturn);
document.addEventListener("visibilitychange", () => (document.hidden ? onLeave() : onReturn()));

function startFocusTracking() {
  focus.active = true;
  focus.losses = 0;
  focus.unfocusedMs = 0;
  focus.since = null;
  if (!document.hasFocus()) onLeave();
}
function stopFocusTracking() {
  onReturn();
  focus.active = false;
  return { losses: focus.losses, unfocusedMs: focus.unfocusedMs };
}

function changedLines(scenario) {
  const v = scenario.code;
  return v.before.filter((line, i) => line !== v.after[i]).length;
}

function DiffLine(number, marker, text, kind) {
  return el("div", { class: `diff-line ${kind}` }, [
    el("span", { class: "line-number" }, String(number)),
    el("span", { class: "marker" }, marker),
    el("span", {}, text),
  ]);
}

function DiffView(scenario, layout, track) {
  const fontClass = track === "code" ? "code-font" : "text-font";
  const { before, after } = scenario[track];

  if (layout === "split") {
    const left = el("div", { class: "diff-column" });
    const right = el("div", { class: "diff-column" });
    before.forEach((line, i) => {
      const changed = line !== after[i];
      left.append(DiffLine(i + 1, changed ? "−" : " ", line, changed ? "removed" : ""));
      right.append(DiffLine(i + 1, changed ? "+" : " ", after[i], changed ? "added" : ""));
    });
    return el("div", { class: `diff-panel ${fontClass}` }, [
      el("div", { class: "diff-heading split-heading" }, [el("span", {}, "Before"), el("span", {}, "After")]),
      el("div", { class: "split-diff" }, [left, right]),
    ]);
  }

  const lines = [];
  before.forEach((line, i) => {
    if (line === after[i]) {
      lines.push(DiffLine(i + 1, " ", line, ""));
    } else {
      lines.push(DiffLine(i + 1, "−", line, "removed"));
      lines.push(DiffLine(i + 1, "+", after[i], "added"));
    }
  });
  return el("div", { class: `diff-panel ${fontClass}` }, [
    el("div", { class: "diff-heading" }, "Changes"),
    el("div", { class: "unified-diff" }, lines),
  ]);
}

function countWrappedLines() {
  let count = 0;
  for (const text of document.querySelectorAll(".diff-panel .diff-line > span:last-child")) {
    const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
    if (text.getBoundingClientRect().height > lineHeight * 1.5) count += 1;
  }
  return count;
}

function buildBlocks(sequence) {
  return SEQUENCES[sequence].blocks.map((block) => ({
    layout: block.layout,
    set: block.set,
    tasks: shuffle(MEASURED.filter((s) => s.set === block.set)),
  }));
}

// POST is sent as text/plain: Apps Script cannot answer the CORS preflight of application/json.
async function callSheet(options, query, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(CONFIG.SHEET_URL + query, { ...options, signal: controller.signal });
    return response.ok ? await response.json() : null;
  } finally {
    clearTimeout(timer);
  }
}

async function assignSequence(track) {
  const forced = SEQUENCES.findIndex((s) => s.name === params.get("seq"));
  if (forced >= 0) return { sequence: forced, method: "url" };
  if (CONFIG.SHEET_URL) {
    try {
      const answer = await callSheet({ method: "GET" }, `?action=assign&track=${track}`, 10000);
      if (answer && answer.ok && Number.isInteger(answer.sequence)) {
        return { sequence: answer.sequence % SEQUENCES.length, method: "sheet" };
      }
    } catch (error) {}
  }
  return { sequence: randInt(SEQUENCES.length), method: "random" };
}

function WelcomeScreen() {
  try {
    state.repeatBrowser = !state.lab && localStorage.getItem(CONFIG.STORAGE_KEY) === "1";
  } catch (error) {
    state.repeatBrowser = false;
  }

  const start = el(
    "button",
    { class: "primary-button", disabled: true, onclick: () => checkWidth(BackgroundScreen) },
    "I agree, start",
  );
  const box = el("input", { type: "checkbox" });
  box.addEventListener("change", () => (start.disabled = !box.checked));

  show({
    layout: "welcome-layout",
    content: [
      el("div", { class: "eyebrow" }, "University research study"),
      el("h1", {}, "Reviewing changes to information"),
      el(
        "p",
        { class: "lead" },
        "This study examines how people review changes. You will answer a few background questions and then review 16 short modifications in two parts, each starting with a practice example.",
      ),
      el("div", { class: "consent-card" }, [
        el("div", {}, [el("span", { class: "meta-label" }, "Estimated time"), el("strong", {}, "About 10 minutes")]),
        el("div", {}, [el("span", { class: "meta-label" }, "Your privacy"), el("strong", {}, "Your responses are anonymous")]),
      ]),
      el(
        "p",
        { class: "consent-copy tight" },
        "The study is part of the course Experimentation & Evaluation at USI (Università della Svizzera italiana). No programming knowledge is required.",
      ),
      el(
        "p",
        { class: "consent-copy tight" },
        "We record your answers, how long each answer takes, whether you switch to another window during a task, your browser window size and type, and your answers to the background questions. Your name, e-mail address and IP address are not recorded: you are identified only by the anonymous ID shown at the top of the page. The data are saved at the end of the study in a private Google Sheet that only the researcher can access, used only for this course project, and reported only as group results.",
      ),
      el(
        "p",
        { class: "consent-copy" },
        "Participation is voluntary. You may close this page at any time; if you close it before the end, nothing is saved." +
          (CONFIG.CONTACT_EMAIL ? ` Questions: ${CONFIG.CONTACT_EMAIL}.` : ""),
      ),
      state.repeatBrowser
        ? el(
            "div",
            { class: "notice" },
            "This study has already been completed in this browser. If you have already taken part, please do not take part again. If you are a different person, you are welcome to continue.",
          )
        : null,
      el("label", { class: "consent-check" }, [
        box,
        el("span", {}, "I am 18 or older, I understand the study description, and I agree to take part."),
      ]),
      start,
    ],
  });
}

function checkWidth(next) {
  if (window.innerWidth >= CONFIG.MIN_WINDOW_WIDTH) return next();
  show({
    layout: "center-layout",
    content: [
      el("div", { class: "eyebrow" }, "Screen size"),
      el("h1", {}, "Please use a larger window"),
      el(
        "p",
        { class: "lead" },
        `This study needs a browser window at least ${CONFIG.MIN_WINDOW_WIDTH} pixels wide. Please use a laptop or desktop computer and make the browser window as large as possible. Your window is currently ${window.innerWidth} pixels wide.`,
      ),
      el("button", { class: "primary-button", onclick: () => checkWidth(next) }, "Check again"),
    ],
  });
}

function BackgroundScreen() {
  const fields = ["age", "gender", "occupation", "experience", "familiarity", "reads_code"];
  const next = el("button", { class: "primary-button", disabled: true }, "Continue");
  const update = () => (next.disabled = !fields.every(readRadio));

  next.addEventListener("click", async () => {
    for (const name of fields) state.background[name] = readRadio(name);
    state.track = state.background.reads_code === "yes" ? "code" : "text";
    next.disabled = true;
    const assigned = await assignSequence(state.track);
    state.sequence = assigned.sequence;
    state.assignmentMethod = assigned.method;
    state.blocks = buildBlocks(state.sequence);
    PracticeScreen(0);
  });

  const snippet = el(
    "pre",
    { class: "code-sample" },
    "def delivery_cost(total, member):\n    if member:\n        return 0\n    if total >= 50:\n        return 0\n    return 7",
  );

  show({
    step: "Background · 1 of 2",
    layout: "form-layout",
    content: [
      el("div", { class: "page-intro" }, [
        el("div", { class: "eyebrow" }, "Before you begin"),
        el("h1", {}, "Your background"),
        el("p", {}, "These questions help us provide an appropriate set of tasks. There are no right or wrong answers."),
      ]),
      el("div", { class: "anonymous-id" }, [
        el("span", { class: "meta-label" }, "Your anonymous participant ID"),
        el("strong", {}, state.pid),
      ]),
      ChoiceGroup("age", "How old are you?", [
        ["18-24", "18–24"],
        ["25-34", "25–34"],
        ["35-44", "35–44"],
        ["45-54", "45–54"],
        ["55+", "55 or older"],
        ["na", "Prefer not to say"],
      ], update),
      ChoiceGroup("gender", "What is your gender?", [
        ["woman", "Woman"],
        ["man", "Man"],
        ["non-binary", "Non-binary"],
        ["na", "Prefer not to say"],
      ], update),
      ChoiceGroup("occupation", "What best describes your current occupation?", [
        ["student-cs", "Student", "Computer science or related"],
        ["student-other", "Student", "Other field"],
        ["work-software", "Working", "Software or IT"],
        ["work-other", "Working", "Other field"],
        ["other", "Other"],
      ], update),
      ChoiceGroup("experience", "How would you describe your programming experience?", [
        ["none", "None"],
        ["basic", "Basic"],
        ["intermediate", "Intermediate"],
        ["advanced", "Advanced"],
      ], update),
      ChoiceGroup("familiarity", "How familiar are you with diff or change-comparison tools?", [
        ["never", "Never used them"],
        ["sometimes", "Sometimes"],
        ["often", "Often"],
      ], update),
      ChoiceGroup(
        "reads_code",
        "Can you comfortably read simple code like this?",
        [
          ["yes", "Yes"],
          ["no", "No"],
          ["not-sure", "Not sure"],
        ],
        update,
        snippet,
      ),
      el("div", { class: "form-action" }, next),
    ],
  });
}

function presentTask(scenario, { phase, layout, block, index, total, onAnswer }) {
  const yes = el("button", { class: "answer-button", disabled: true }, "Yes");
  const no = el("button", { class: "answer-button", disabled: true }, "No");
  const question = el("section", { class: phase === "task" ? "question-block task-question" : "question-block" }, [
    el("h2", {}, QUESTION),
    el("div", { class: "answer-buttons" }, [yes, no]),
    phase === "task" ? el("p", { class: "keyboard-note" }, "Choose the answer that best matches your review.") : null,
  ]);
  const taskContent = [
    el("section", { class: "request-box" }, [el("span", {}, "Change request"), el("strong", {}, scenario.request)]),
    DiffView(scenario, layout, state.track),
    question,
  ];

  if (phase === "practice") {
    const intro =
      index === 1
        ? el("div", { class: "page-intro compact" }, [
            el("div", { class: "eyebrow" }, "How it works"),
            el("h1", {}, "Review each modification"),
            el(
              "p",
              {},
              "Read the request, then compare the previous and updated information. Lines marked − in red are the old version, lines marked + in green are the new version. Answer Yes if the modification makes the requested change and nothing else; answer No if it also changes something that was not requested.",
            ),
            el(
              "p",
              {},
              "The study has two parts, and each part shows the changes in a different format. Each part starts with one practice example, which tells you whether your answer was correct; the review tasks do not. Please answer as accurately and as quickly as you can.",
            ),
          ])
        : el("div", { class: "page-intro compact" }, [
            el("div", { class: "eyebrow" }, "Second part"),
            el("h1", {}, "A different format"),
            el(
              "p",
              {},
              "In this part the changes are shown in a different format. Here is one practice example first; it tells you whether your answer was correct, the review tasks do not.",
            ),
          ]);
    show({
      step: index === 1 ? "Instructions · 2 of 2" : "Part 2 of 2 · practice",
      layout: "content-layout",
      content: [intro, el("div", { class: "practice-label" }, `Practice example · part ${index} of ${total}`), ...taskContent],
    });
  } else {
    show({
      step: `Task ${index} of ${total}`,
      layout: "task-layout",
      progress: index / total,
      content: [
        el("div", { class: "task-meta" }, [
          el("div", {}, [el("div", { class: "eyebrow" }, "Review task"), el("h1", {}, `Task ${index} of ${total}`)]),
          el("span", {}, `${index} / ${total}`),
        ]),
        ...taskContent,
      ],
    });
  }

  // The clock starts when the task has actually been drawn on screen.
  let startedAt = null;
  let wrapped = 0;
  const shownAt = new Date().toISOString();
  startFocusTracking();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      startedAt = performance.now();
      wrapped = countWrappedLines();
      yes.disabled = false;
      no.disabled = false;
    }),
  );

  function answer(response, button) {
    if (startedAt === null) return;
    const rt = performance.now() - startedAt;
    const away = stopFocusTracking();
    yes.disabled = true;
    no.disabled = true;
    button.classList.add("chosen");

    state.trials.push({
      phase,
      trial: index,
      block,
      scenario_id: scenario.id,
      set: scenario.set,
      layout: LAYOUT_LABEL[layout],
      requested_changes: scenario.requested_changes,
      unintended_where: scenario.unintended ? scenario.unintended.where : "none",
      unintended_kind: scenario.unintended ? scenario.unintended.kind : "none",
      changed_lines: changedLines(scenario),
      correct_answer: scenario.answer,
      response,
      correct: response === scenario.answer ? 1 : 0,
      rt_ms: Math.round(rt),
      focus_losses: away.losses,
      unfocused_ms: Math.round(away.unfocusedMs),
      wrapped_lines: wrapped,
      window_width: window.innerWidth,
      window_height: window.innerHeight,
      shown_at: shownAt,
    });
    onAnswer(response === scenario.answer, question);
  }

  yes.addEventListener("click", () => answer("yes", yes));
  no.addEventListener("click", () => answer("no", no));
}

function PracticeScreen(b) {
  const scenario = PRACTICE[b];
  presentTask(scenario, {
    phase: "practice",
    layout: state.blocks[b].layout,
    block: b + 1,
    index: b + 1,
    total: state.blocks.length,
    onAnswer: (right, question) => {
      question.append(
        el("div", { class: `feedback ${right ? "correct" : "incorrect"}`, role: "status" }, [
          el("strong", {}, right ? "Correct." : "Not quite."),
          el("span", {}, scenario.feedback || ""),
        ]),
      );
      const next = el(
        "button",
        {
          class: "primary-button",
          onclick: () =>
            checkWidth(() => {
              warnBeforeLeaving(true);
              TaskScreen(b * HALF);
            }),
        },
        "Begin the review tasks",
      );
      question.after(el("div", { class: "practice-action" }, next));
    },
  });
}

function TaskScreen(i) {
  const b = Math.floor(i / HALF);
  const block = state.blocks[b];
  presentTask(block.tasks[i % HALF], {
    phase: "task",
    layout: block.layout,
    block: b + 1,
    index: i + 1,
    total: MEASURED.length,
    onAnswer: () => {
      if (i + 1 === HALF) BreakScreen();
      else if (i + 1 === MEASURED.length) FinalQuestionsScreen();
      else TaskScreen(i + 1);
    },
  });
}

function BreakScreen() {
  show({
    step: `${HALF} of ${MEASURED.length} completed`,
    layout: "center-layout",
    content: [
      el("div", { class: "pause-mark", "aria-hidden": "true" }, [el("span"), el("span")]),
      el("div", { class: "eyebrow" }, "Halfway point"),
      el("h1", {}, "Take a short break"),
      el(
        "p",
        { class: "lead" },
        `You have completed the first part (${HALF} of ${MEASURED.length} tasks). Pause for a moment and continue when you feel ready. The second part shows the changes in a different format and starts with one practice example.`,
      ),
      el("div", { class: "halfway-progress" }, el("span")),
      el("button", { class: "primary-button", onclick: () => PracticeScreen(1) }, "Continue to the second part"),
    ],
  });
}

function FinalQuestionsScreen() {
  const comment = el("textarea", { class: "comment-box", rows: 3, maxlength: 500 });
  const done = el("button", { class: "primary-button", disabled: true }, "Finish");
  const update = () => (done.disabled = !(readRadio("preferred") && readRadio("interrupted")));
  done.addEventListener("click", () => {
    state.final = {
      preferred: readRadio("preferred"),
      interrupted: readRadio("interrupted"),
      comment: comment.value.trim(),
    };
    finish();
  });

  show({
    step: "Almost done",
    layout: "form-layout",
    content: [
      el("div", { class: "page-intro" }, [
        el("div", { class: "eyebrow" }, "Almost done"),
        el("h1", {}, "Two last questions"),
        el("p", {}, "There are no right or wrong answers."),
      ]),
      ChoiceGroup("preferred", "Which format for showing changes did you prefer?", [
        ["unified", "One column", "Old and new lines one below the other"],
        ["side-by-side", "Two columns", "Before on the left, after on the right"],
        ["none", "No preference"],
      ], update),
      ChoiceGroup("interrupted", "Were you interrupted or distracted during the tasks?", [
        ["no", "No"],
        ["a-little", "Yes, a little"],
        ["a-lot", "Yes, a lot"],
      ], update),
      el("fieldset", { class: "form-group" }, [el("legend", {}, "Any comments? (optional)"), comment]),
      el("div", { class: "form-action" }, done),
    ],
  });
}

const PARTICIPANT_COLUMNS = [
  "participant_id", "app_version", "track", "sequence", "assignment_method", "lab_session",
  "repeat_browser", "started_at", "finished_at", "age_range", "gender", "occupation",
  "programming_experience", "diff_tool_familiarity", "can_read_simple_code", "preferred_layout",
  "interrupted", "comment", "user_agent",
];
const TRIAL_COLUMNS = [
  "phase", "trial", "block", "scenario_id", "set", "layout", "requested_changes",
  "unintended_where", "unintended_kind", "changed_lines", "correct_answer", "response", "correct",
  "rt_ms", "focus_losses", "unfocused_ms", "wrapped_lines", "window_width", "window_height",
  "shown_at",
];

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = "'" + text; // keep spreadsheet programs from running formulas
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function buildTable() {
  const b = state.background;
  const participant = {
    participant_id: state.pid,
    app_version: CONFIG.VERSION,
    track: state.track,
    sequence: SEQUENCES[state.sequence].name,
    assignment_method: state.assignmentMethod,
    lab_session: state.lab ? 1 : 0,
    repeat_browser: state.repeatBrowser ? 1 : 0,
    started_at: state.startedAt,
    finished_at: state.finishedAt,
    age_range: b.age,
    gender: b.gender,
    occupation: b.occupation,
    programming_experience: b.experience,
    diff_tool_familiarity: b.familiarity,
    can_read_simple_code: b.reads_code,
    preferred_layout: state.final.preferred,
    interrupted: state.final.interrupted,
    comment: state.final.comment,
    user_agent: navigator.userAgent,
  };
  const header = [...PARTICIPANT_COLUMNS, ...TRIAL_COLUMNS];
  const rows = state.trials.map((trial) =>
    [...PARTICIPANT_COLUMNS.map((c) => participant[c]), ...TRIAL_COLUMNS.map((c) => trial[c])].map(
      (value) => String(value ?? ""),
    ),
  );
  return { header, rows };
}

function toCSV({ header, rows }) {
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

function csvFileName() {
  return `${state.track}_${state.pid}.csv`;
}

function downloadCSV(csv) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = el("a", { href: url, download: csvFileName() });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// The script ignores a participant it already has, so retrying cannot create duplicate rows.
async function uploadTable(table) {
  if (!CONFIG.SHEET_URL) return "disabled";
  const body = JSON.stringify({ participant_id: state.pid, track: state.track, ...table });
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const answer = await callSheet(
        { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body },
        "",
        20000,
      );
      if (answer && answer.ok) return "saved";
    } catch (error) {}
    await sleep(1500 * attempt);
  }
  return "failed";
}

async function finish() {
  state.finishedAt = new Date().toISOString();
  warnBeforeLeaving(false);
  const table = buildTable();
  const csv = toCSV(table);
  if (!state.lab) {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEY, "1");
    } catch (error) {}
  }

  show({
    layout: "center-layout",
    content: [
      el("div", { class: "eyebrow" }, "Saving"),
      el("h1", {}, "Saving your answers…"),
      el("p", { class: "lead" }, "Please wait a moment and do not close this page."),
    ],
  });
  const status = await uploadTable(table);

  const contact = CONFIG.CONTACT_EMAIL ? ` to ${CONFIG.CONTACT_EMAIL}` : " to the researcher";
  const message = {
    saved: "Your responses have been saved. You can close this page.",
    failed: `Your responses could not be saved automatically. Please download your data below and send the file${contact}.`,
    disabled: `Please download your data below and send the file${contact}.`,
  }[status];
  const download = el("button", { class: "secondary-button", onclick: () => downloadCSV(csv) }, [
    el("span", { "aria-hidden": "true" }, "↓"),
    " Download my data",
  ]);
  const next = state.lab
    ? el("button", { class: "primary-button", onclick: () => window.location.reload() }, "Next participant")
    : null;

  show({
    layout: "center-layout",
    content: [
      el("div", { class: "completion-mark", "aria-hidden": "true" }, "✓"),
      el("div", { class: "eyebrow" }, "Study complete"),
      el("h1", {}, "Thank you for taking part"),
      el("p", { class: "lead" }, message),
      el("div", { class: "button-row" }, [download, next]),
      el("p", { class: "download-note" }, "CSV file · one row per task, including accuracy and response time"),
    ],
  });
}

function materialsAreValid() {
  const ok =
    PRACTICE.every(Boolean) &&
    MEASURED.length === 16 &&
    ["S1", "S2"].every((set) =>
      ["yes", "no"].every(
        (answer) => MEASURED.filter((s) => s.set === set && s.answer === answer).length === 4,
      ),
    );
  if (!ok) {
    show({
      layout: "center-layout",
      content: [el("h1", {}, "The study materials are incomplete"), el("p", { class: "lead" }, "Check scenarios.js.")],
    });
  }
  return ok;
}

if (materialsAreValid()) WelcomeScreen();
