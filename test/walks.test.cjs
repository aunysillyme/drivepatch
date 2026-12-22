const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

for (const file of ['index.html','pets.js']) {
  test(file + ' lets a volunteer return one walk from either view', () => {
    const source = fs.readFileSync(require.resolve('../' + file), 'utf8');
    const code = source.slice(source.indexOf('function vPet('),source.indexOf('function foster('));
    const pet = { n: 'Ivy', walks: ['10 am', '2 pm'], traits: [] };
    const calls = [];
    const ctx = { PETNOW: pet, petFace: () => '', esc: String, render() {},
      setTimeout: fn => calls.push(fn), $: () => { throw Error('cancelled booking opened a dialog'); } };
    vm.runInNewContext(code, ctx);
    ctx.bookWalk('Ivy', '10 am');
    ctx.bookWalk('Ivy', '2 pm');
    for (const html of [ctx.vPet(), ctx.walkCard(pet)]) {
      assert.match(html, /Hand back/);
      assert.match(html, /returnWalk\('Ivy','10 am'\)/);
      assert.doesNotMatch(html, /disabled/);
    }
    ctx.returnWalk('Ivy', '10 am');
    calls[0]();
    assert.deepEqual(Object.keys(ctx.BOOKED), ['Ivy|2 pm']);
    for (const html of [ctx.vPet(), ctx.walkCard(pet)]) {
      assert.equal((html.match(/Hand back/g) || []).length, 1);
      assert.match(html, /bookWalk\('Ivy','10 am'\)/);
    }
  });
}
