const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../assets/progress.js'), 'utf8');
function load({store = new Map(), broken = false, pathname = '/class/01_Mision_Juniverse/index.html'} = {}) {
  const timers = new Map(), frames = new Map(), events = new Map();
  let nextId = 0;
  const context = {
    setTimeout: fn => {const id = ++nextId; timers.set(id, fn); return id;},
    clearTimeout: id => timers.delete(id),
    requestAnimationFrame: fn => {const id = ++nextId; frames.set(id, fn); return id;},
    cancelAnimationFrame: id => frames.delete(id),
    addEventListener: (name, fn) => events.set(name, fn),
    location: {pathname},
    localStorage: {
      getItem: key => {if (broken) throw Error('Blocked'); return store.get(key) || null;},
      setItem: (key, value) => {if (broken) throw Error('Quota'); store.set(key, value);}
    },
    document: {addEventListener() {}, dispatchEvent() {}},
    CustomEvent: class {constructor(type) {this.type = type;}}
  };
  context.window = context;
  vm.runInNewContext(source, context);
  return {lab: context.CloudLab, store, timers, frames, events};
}
test('an untouched activity is not a completed attempt', () => {
  const {lab} = load(); assert.equal(lab.attempts.length, 0); assert.equal(lab.catalog.length, 12);
});
test('correct and incorrect answers are counted once per question', () => {
  const {lab} = load(); lab.record('one', 1); lab.record('one', 1); lab.record('two', 0); lab.finish();
  assert.equal(lab.totals().correct, 1); assert.equal(lab.totals().total, 2);
  assert.equal(lab.summary(lab.catalog[0].id).best, 50);
});
test('matrix cells contribute their real denominator', () => {
  const {lab} = load(); lab.record('row', 2, 3); lab.finish(); assert.equal(lab.totals().total, 3); assert.equal(lab.totals().correct, 2);
});
test('repeating completion does not duplicate an attempt', () => {
  const {lab} = load(); lab.record('one', 1); lab.finish(); lab.finish(); assert.equal(lab.attempts.length, 1);
});
test('identical validated configurations are deduplicated', () => {
  const {lab} = load();
  lab.finish({correct: 3, total: 8, signature: 'a'}); lab.finish({correct: 3, total: 8, signature: 'a'});
  assert.equal(lab.attempts.length, 1);
  lab.finish({correct: 8, total: 8, signature: 'b'});
  assert.equal(lab.attempts.length, 2); assert.equal(lab.summary(lab.catalog[0].id).best, 100);
});
test('a new explicit attempt may reuse the same answers', () => {
  const {lab} = load(); lab.finish({correct: 1, total: 1, signature: 'a'}); lab.begin(); lab.finish({correct: 1, total: 1, signature: 'a'});
  assert.equal(lab.attempts.length, 2);
});
test('partial responses persist after navigation', () => {
  const {lab, store} = load(); lab.record('first', 0); lab.flush();
  const reloaded = load({store}).lab;
  assert.equal(reloaded.attempts.length, 1); assert.equal(reloaded.attempts[0].completed, false); assert.equal(reloaded.totals().total, 1);
});
test('simulation indices and open work do not inflate accuracy', () => {
  const {lab} = load(); lab.finish({kind: 'simulation', metric: 88}); lab.begin(); lab.finish({kind: 'open'});
  assert.equal(lab.totals().total, 0); assert.equal(lab.summary(lab.catalog[0].id).completed.length, 2); assert.equal(lab.summary(lab.catalog[0].id).best, null);
});
test('blocked storage falls back to in-memory results', () => {
  const {lab} = load({broken: true}); lab.record('one', 1); lab.finish();
  assert.equal(lab.available, false); assert.equal(lab.totals().correct, 1);
});
test('malformed or stale local data never crashes the app', () => {
  for (const value of ['{', '{"version":2}', '{"version":1,"attempts":[null,{},true]}']) {
    const {lab} = load({store: new Map([['cloud-lab.progress.v1', value]])});
    assert.equal(lab.attempts.length, 0); lab.record('a', 1); lab.finish(); assert.equal(lab.totals().correct, 1);
  }
});
test('history is bounded and reset clears persisted data', () => {
  const {lab, store} = load(); for (let i = 0; i < 310; i++) {lab.begin(); lab.finish();}
  assert.equal(lab.attempts.length, 300); lab.reset(); lab.flush(); assert.equal(load({store}).lab.attempts.length, 0);
});
test('invalid answers are ignored and the portal cannot start an activity', () => {
  const {lab} = load(); lab.record('a', NaN); lab.record('b', 3, 1); assert.equal(lab.attempts.length, 0);
  const home = load({pathname: '/class/index.html'}).lab; home.begin(); home.finish(); assert.equal(home.attempts.length, 0);
});
test('every activity loads shared assets and each local link resolves', () => {
  const root = path.join(__dirname, '..');
  const files = ['index.html', 'estadisticas.html', ...load().lab.catalog.map(c => `${c.id}/index.html`)];
  for (const name of files) {
    const file = path.join(root, name), html = fs.readFileSync(file, 'utf8');
    assert.match(html, /assets\/shared\.css/); assert.match(html, /assets\/progress\.js/);
    for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      if (!/^[a-z]+:/.test(match[1])) assert.ok(fs.existsSync(path.resolve(path.dirname(file), match[1].split('?')[0])), `${name}: ${match[1]}`);
    }
    for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(match[1], {filename: name});
  }
});
test('storage is not rewritten merely by loading a page', () => {
  const {store, timers} = load(); assert.equal(store.size, 0); assert.equal(timers.size, 0);
});
test('a burst of progress changes is saved in one deferred write', () => {
  const {lab, store, timers} = load(); lab.begin(); for (let i=0;i<7;i++) lab.record(i, 1); lab.finish();
  assert.equal(store.size, 0); assert.equal(timers.size, 1); assert.equal(lab.totals().correct, 7);
  lab.flush(); assert.equal(timers.size, 0); assert.equal(load({store}).lab.totals().correct, 7);
});
test('pagehide flushes queued results before leaving the activity', () => {
  const {lab, store, events} = load(); lab.record('first', 1); events.get('pagehide')();
  assert.equal(load({store}).lab.totals().correct, 1);
});
test('a deferred write failure keeps the in-memory result usable', () => {
  const store = new Map(); store.set = () => {throw Error('Full');};
  const {lab} = load({store}); lab.record('first', 1); lab.flush();
  assert.equal(lab.available, false); assert.equal(lab.totals().correct, 1);
});
test('cached activity summaries are invalidated after every result/reset', () => {
  const {lab} = load(), id = lab.catalog[0].id;
  const initial = lab.summary(id); assert.equal(lab.summary(id), initial);
  lab.record(0, 1); lab.finish(); assert.notEqual(lab.summary(id), initial); assert.equal(lab.summary(id).best, 100);
  lab.reset(); assert.equal(lab.summary(id).best, null);
});
test('frame tasks coalesce events, use latest input and support cancellation/flush', () => {
  const {lab, frames} = load(), values = [];
  const schedule = lab.frameTask(value => values.push(value));
  for(let i=0;i<100;i++) schedule(i);
  assert.equal(frames.size, 1); const [id, run] = [...frames.entries()][0]; frames.delete(id); run();
  assert.deepEqual(values, [99]); schedule(100); schedule.cancel(); assert.equal(frames.size, 0);
  schedule(101); schedule.flush(); assert.equal(frames.size, 0); assert.deepEqual(values, [99, 101]);
});
test('all twelve activity documents have a menu without executing JavaScript', () => {
  for(const c of load().lab.catalog){
    const html = fs.readFileSync(path.join(__dirname, '..', c.id, 'index.html'), 'utf8');
    assert.match(html, /<nav class="lab-nav"[\s\S]*?href="\.\.\/index\.html"[\s\S]*?Menú principal[\s\S]*?<\/nav>/);
    assert.match(html, /<main id="activity-content"/);
  }
});
