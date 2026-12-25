"use strict";
const Lens = (() => {
  const word = new Intl.Segmenter("en", { granularity: "word" });
  const character = new Intl.Segmenter("en", { granularity: "grapheme" });
  function analyze(text) {
    const tokens = Array.from(word.segment(text), part => ({
      text: part.segment, word: part.isWordLike
    }));
    let characters = 0;
    for (const part of character.segment(text)) characters++;
    return { tokens, characters, words: tokens.filter(t => t.word).length };
  }

  function compare(a, b) {
    const runs = [];
    const counts = { added: 0, removed: 0 };
    function emit(type, token) {
      if (type !== "same" && token.word) counts[type]++;
      if (runs.at(-1)?.type === type) runs.at(-1).text += token.text;
      else runs.push({ type, text: token.text });
    }
    let i = 0, m = a.length, n = b.length;
    while (i < m && i < n && a[i].text === b[i].text) emit("same", a[i++]);
    while (m > i && n > i && a[m-1].text === b[n-1].text) {
      m--; n--;
    }
    let j = i;
    const width = n - i + 1;
    const cells = (m - i + 1) * width;
    const coarse = cells > 2000000 && i < m && j < n;
    if (!coarse && i < m && j < n) {
      // Weighted longest common subsequence favors matching words over spaces.
      const score = new Uint32Array(cells);
      const index = (x, y) => (x - start) * width + y - start;
      const start = i;
      for (let x = m-1; x >= start; x--) {
        for (let y = n-1; y >= start; y--) {
          const k = index(x,y);
          score[k] = a[x].text === b[y].text
            ? score[k+width+1] + (a[x].word ? 4 : 1)
            : Math.max(score[k+width], score[k+1]);
        }
      }
      while (i < m && j < n) {
        const k = index(i,j);
        if (a[i].text === b[j].text) {
          emit("same", a[i++]);
          j++;
        } else if (score[k+width] >= score[k+1]) emit("removed", a[i++]);
        else emit("added", b[j++]);
      }
    }
    while (i < m) emit("removed", a[i++]);
    while (j < n) emit("added", b[j++]);
    while (i < a.length) emit("same", a[i++]);
    return { runs, ...counts, coarse };
  }

  const actions = {
    edges: text => text.replace(/^[ \t]+|(?<![ \t])[ \t]+$/gm, ""),
    spaces: text => text.replace(/[ \t]{2,}/g, " "),
    blanks: text => text.replace(/(\r?\n)(?:[ \t]*\r?\n){2,}/g, "$1$1")
  };
  function apply(state, key) {
    const next = actions[key](state.text);
    if (next === state.text) return state;
    return { text: next, history: [...state.history.slice(-19), state.text] };
  }
  function undo(state) {
    return state.history.length
      ? { text: state.history.at(-1), history: state.history.slice(0,-1) }
      : state;
  }
  return { analyze, compare, apply, undo };
})();
if (typeof module !== "undefined") module.exports = Lens;
