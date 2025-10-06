// CRAFT Prompt Sherpa - parsing and UI interactions

const ids = {
  prompt: 'promptText',
  analyze: 'analyzeBtn',
  clear: 'clearBtn',
  example: 'exampleBtn',
  results: 'results'
};

const craftSections = [
  { key: 'C', name: 'Context', className: 'c' },
  { key: 'R', name: 'Request', className: 'r' },
  { key: 'A', name: 'Actions', className: 'a' },
  { key: 'F', name: 'Frame', className: 'f' },
  { key: 'T', name: 'Template', className: 't' },
];

function getElement(id){
  return document.getElementById(id);
}

function setResults(contentNode){
  const results = getElement(ids.results);
  results.innerHTML = '';
  results.appendChild(contentNode);
}

function createEmptyState(message){
  const wrap = document.createElement('div');
  wrap.className = 'empty-state';
  wrap.innerHTML = `<p>${message}</p>`;
  return wrap;
}

function renderCRAFT(sections){
  const container = document.createElement('div');
  container.className = 'results-grid';

  sections.forEach(section => {
    const panel = document.createElement('div');
    panel.className = 'section';

    const header = document.createElement('div');
    header.className = 'section-header';
    const badge = document.createElement('span');
    badge.className = `badge ${section.className}`;
    badge.textContent = section.key;
    const title = document.createElement('h3');
    title.className = 'section-title';
    title.textContent = `${section.name}`;

    header.appendChild(badge);
    header.appendChild(title);
    panel.appendChild(header);

    if(section.segments.length === 0){
      const seg = document.createElement('div');
      seg.className = `segment ${section.className}`;
      const p = document.createElement('div');
      p.className = 'segment-text';
      p.textContent = '(none detected)';
      seg.appendChild(p);
      panel.appendChild(seg);
    }else{
      section.segments.forEach((text, idx) => {
        const seg = document.createElement('div');
        seg.className = `segment ${section.className}`;
        const p = document.createElement('div');
        p.className = 'segment-text';
        p.textContent = text.trim();
        const meta = document.createElement('div');
        meta.className = 'segment-meta';
        meta.textContent = `Segment ${idx+1}`;
        seg.appendChild(p);
        seg.appendChild(meta);
        panel.appendChild(seg);
      });
    }

    container.appendChild(panel);
  });

  return container;
}

function splitIntoSentences(text){
  // Simple sentence splitter; preserves punctuation
  const parts = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z"\[])|(?<=[.!?]\)")\s+|\s*\n\s*/g)
    .map(s => s.trim())
    .filter(Boolean);
  if(parts.length === 0 && text.trim()) return [text.trim()];
  return parts;
}

function heuristicClassify(sentence){
  const s = sentence.trim();
  const lower = s.toLowerCase();

  // T - Template (format/output)
  const tPatterns = [
    /output (it|the|your|my)?\s*(response|result|recommendation|answer)?\s*(as|in)\b/, 
    /format\b/,
    /return\s+(a|the)\s+(table|json|list|bullets?|markdown|code)\b/,
    /deliver\b/,
    /template\b/,
    /use (headings|h2|h3|bullets|table)/,
  ];
  if(tPatterns.some(rx => rx.test(lower))) return 'T';

  // F - Frame (constraints)
  const fPatterns = [
    /do not\b|don't\b|avoid\b|never\b|only\b|exclude\b|without\b|must not\b/,
    /constraint|limit|restriction|redact|sensitive|private|personally identifiable|pii|no\s+disclaimer/,
    /keep\s+it\s+(short|brief)/,
  ];
  if(fPatterns.some(rx => rx.test(lower))) return 'F';

  // A - Actions (steps/instructions)
  const aPatterns = [
    /step\s+\d+|^\d+\./,
    /first,?\s|then\s|next\s|after that\s|finally\s/,
    /make sure to\b|ensure\b|follow\b|consider\b|provide\b|include\b|analyze\b|summarize\b|compare\b|classify\b|extract\b/,
    /think (step by step|carefully|for a while)/,
    /read the entire|use chain of thought|breakdown|bullet points/,
  ];
  if(aPatterns.some(rx => rx.test(lower))) return 'A';

  // C - Context (role/persona/tone/audience)
  const cPatterns = [
    /^you are\b|^act as\b|^assume the role\b|^pretend to be\b|^become\b/,
    /in the style of\b|tone\b|audience\b|for (kids|children|experts|executives)/,
    /as an?\s+([\w-]+\s+){0,4}(expert|engineer|writer|advisor|coach|doctor|lawyer|teacher|analyst)\b/,
  ];
  if(cPatterns.some(rx => rx.test(lower))) return 'C';

  // R - Request (task/goal)
  const rPatterns = [
    /your task is\b|please\b|i want you to\b|write\b|create\b|build\b|generate\b|tell me\b|explain\b|classify\b|summarize\b|decide\b|design\b|develop\b/,
    /goal\b|objective\b|purpose\b/,
  ];
  if(rPatterns.some(rx => rx.test(lower))) return 'R';

  // Fallback: Request if imperative verb at start, else Context
  if(/^[a-z]+\b/.test(lower)) return 'R';
  return 'C';
}

function analyzePrompt(text){
  const sentences = splitIntoSentences(text);
  const buckets = { C: [], R: [], A: [], F: [], T: [] };

  sentences.forEach(s => {
    const label = heuristicClassify(s);
    buckets[label].push(s);
  });

  return craftSections.map(s => ({...s, segments: buckets[s.key]}));
}

function handleAnalyze(){
  const prompt = getElement(ids.prompt).value;
  if(!prompt.trim()){
    setResults(createEmptyState('Please enter a prompt to analyze.'));
    return;
  }
  const sections = analyzePrompt(prompt);
  setResults(renderCRAFT(sections));
}

function handleClear(){
  getElement(ids.prompt).value = '';
  setResults(createEmptyState('Cleared. Paste a prompt and analyze again.'));
}

function loadExample(){
  const example = `You are a home lending advisor. Read these documents from Fannie Mae and tell me whether the loan application that I will also attach has met the guidelines for a low-interest loan. Make sure to read the entire document first and think for a while before sending your response. In your response, don’t print any sensitive information like the person’s social security number. Output your recommendation as a table.`;
  getElement(ids.prompt).value = example;
  handleAnalyze();
}

function wireEvents(){
  getElement(ids.analyze).addEventListener('click', handleAnalyze);
  getElement(ids.clear).addEventListener('click', handleClear);
  getElement(ids.example).addEventListener('click', loadExample);

  // Keyboard shortcut: Cmd/Ctrl+Enter to analyze
  getElement(ids.prompt).addEventListener('keydown', (e) => {
    if((e.metaKey || e.ctrlKey) && e.key === 'Enter'){
      e.preventDefault();
      handleAnalyze();
    }
  });
}

window.addEventListener('DOMContentLoaded', wireEvents);
