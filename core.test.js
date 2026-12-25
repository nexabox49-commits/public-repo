const test = require("node:test");
const assert = require("node:assert/strict");
const {analyze,compare,apply,undo} = require("./core");
const diff = (a,b) => compare(analyze(a).tokens,analyze(b).tokens);
test("mixed languages and graphemes", () => {
  assert.equal(analyze("Hello दुनिया नमस्ते!").words,3);
  assert.equal(analyze("👩🏽‍💻e\u0301कि").characters,3);
  const d = diff("Hello दुनिया","Hello नई दुनिया");
  assert.deepEqual([d.added,d.removed],[1,0]);
});
test("formatting is visible but adds no words", () => {
  const d = diff("a b.","a  b!");
  assert.equal(d.added+d.removed,0);
  assert.ok(d.runs.some(r=>r.type==="removed"));
});
test("repeated words, case and replacement", () => {
  const d = diff("go go home","go Home");
  assert.deepEqual([d.added,d.removed],[1,2]);
});
test("either draft can be reconstructed exactly", () => {
  const cases = [""," ","हिंदी","a b a","a a b","\t\n","👋","مرحبا","<script>","é","e\u0301"];
  for(const a of cases) for(const b of cases) {
    const {runs} = diff(a,b);
    const without = type => runs.filter(r=>r.type!==type).map(r=>r.text).join("");
    assert.equal(without("added"),a);
    assert.equal(without("removed"),b);
  }
});
test("large replacements use bounded comparison", () => {
  const d = diff("one ".repeat(900),"two ".repeat(900));
  assert.ok(d.coarse);
  assert.equal(d.added,900);
});
test("cleanup preserves line endings, script and nonbreaking spaces", () => {
  const s = {text:"  नमस्ते  world\t\r\n\t\r\n\r\nA\u00a0 ",history:[]};
  const a = apply(s,"edges"), b = apply(a,"spaces"), c = apply(b,"blanks");
  assert.equal(c.text,"नमस्ते world\r\n\r\nA\u00a0");
  assert.equal(apply(c,"blanks"),c);
  assert.deepEqual(undo(undo(undo(c))),s);
  assert.equal(undo(s),s);
});
test("history retains the most recent twenty snapshots", () => {
  let s = {history:[]};
  for(let i=0;i<25;i++) s=apply({...s,text:i+" "},"edges");
  assert.equal(s.history.length,20);
  assert.equal(s.history[0],"5 ");
});
