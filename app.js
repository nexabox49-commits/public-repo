"use strict";
const $ = id => document.getElementById(id);
const original = $("original"), revised = $("revised");
const dialog = document.querySelector("dialog");
let state = { text: "", history: [] };
let pending, timer;

function render(target, result, marks) {
  const fragment = document.createDocumentFragment();
  for (const {type, text} of result.runs) {
    const node = document.createElement({same:"span", added:"ins", removed:"del"}[type]);
    node.textContent = marks
      ? text.replaceAll(" ", "·").replaceAll("\t", "⇥").replaceAll("\n", "↵\n")
      : text;
    fragment.append(node);
  }
  target.replaceChildren(fragment);
}
function update(message = "") {
  clearTimeout(timer);
  $("notice").textContent = message;
  const a = Lens.analyze(original.value), b = Lens.analyze(revised.value);
  const stats = x => x.words + (x.words === 1 ? " word" : " words") +
    "   ·   " + x.characters + (x.characters === 1 ? " character" : " characters");
  $("before").textContent = stats(a);
  $("after").textContent = stats(b);
  $("undo").disabled = !state.history.length;
  $("duplicate").disabled = !original.value;
  $("copy").disabled = !revised.value;
  const result = Lens.compare(a.tokens,b.tokens);
  const counts = $("counts");
  counts.replaceChildren();
  for (const key of ["added","removed"]) {
    const badge = document.createElement("span");
    badge.className = key;
    badge.textContent = result[key] + (result[key] === 1 ? " word " : " words ") + key;
    counts.append(badge);
  }
  const same = original.value === revised.value;
  $("warning").textContent = result.coarse
    ? "Large edit. The entire changed middle is counted as replaced. Compare shorter sections for finer detail."
    : !same && !result.added && !result.removed
    ? "Only non-word changes detected. Show whitespace to see spacing changes." : "";
  const diff = $("diff");
  diff.classList.toggle("empty", same);
  if (same) diff.textContent = original.value ? "Both drafts are identical." : "Your changes will appear here as you type.";
  else render(diff, result, $("marks").checked);
}
function reset(a,b) {
  if ((original.value || revised.value) && !confirm("Replace both drafts and clear cleanup history?")) return;
  original.value = a;
  revised.value = b;
  pending = undefined;
  state = {text:b, history:[]};
  update();
}
if (typeof Lens === "undefined") {
  $("unsupported").hidden = false;
  document.querySelectorAll("button").forEach(button => button.disabled = true);
} else {
  for (const field of [original,revised]) field.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => update(),150);
  };
  $("marks").onchange = () => update();
  $("sample").onclick = () => reset("Meet me at the station at six.\nकल मिलते हैं।",
    "Meet me  at the library at five.\nकल सुबह मिलते हैं।");
  $("clear").onclick = () => reset("","");
  $("duplicate").onclick = () => {
    if (revised.value && !confirm("Replace the revision and clear cleanup history?")) return;
    revised.value = original.value;
    state = {text:revised.value,history:[]};
    update();
    revised.focus();
  };
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(revised.value);
      $("notice").textContent = "Revision copied.";
    } catch {
      revised.focus();
      revised.select();
      $("notice").textContent = "Use your device’s Copy command to copy the selected revision.";
    }
  };
  $("preview").onclick = () => {
    const current = {...state,text:revised.value};
    const key = $("action").value;
    pending = Lens.apply(current,key);
    if (pending === current) {
      update(current.text ? "This cleanup would make no changes." : "Enter revised text first.");
      return;
    }
    const result = Lens.compare(Lens.analyze(current.text).tokens,Lens.analyze(pending.text).tokens);
    $("hint").textContent = {
      edges:"Remove spaces and tabs from both ends of each line.",
      spaces:"Replace each run of two or more spaces or tabs with one space.",
      blanks:"Keep at most one blank line between paragraphs."
    }[key] + (result.coarse ? " Large edit shown as a block replacement." : "");
    render($("changes"),result,true);
    dialog.showModal();
  };
  dialog.onclose = () => {
    pending = undefined;
    $("changes").replaceChildren();
  };
  $("cancel").onclick = () => dialog.close();
  $("apply").onclick = () => {
    state = pending;
    revised.value = state.text;
    dialog.close();
    update("Cleanup applied to revised text.");
  };
  $("undo").onclick = () => {
    if (state.text !== revised.value && !confirm("Undo cleanup and discard edits made since then?")) return;
    state = Lens.undo(state);
    revised.value = state.text;
    update("Restored the previous revision.");
  };
  update();
}
