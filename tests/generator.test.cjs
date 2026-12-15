const assert = require("node:assert/strict");
const { webcrypto } = require("node:crypto");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const source = readFileSync(path.join(__dirname, "../src/generator.js"), "utf8");
function loadGenerator(crypto = webcrypto) {
  return vm.runInNewContext(source + "\n({ usableSets, randomInt, buildPassword })", { crypto });
}

test("custom sets contain unique whole Unicode code points", () => {
  const { usableSets } = loadGenerator();
  const [symbols] = usableSets(["🚀⭐🚀\ud800O0"], true);
  assert.equal(symbols.join(""), "🚀⭐");
});

test("generation preserves the Unicode prefix and contributes one of each set", () => {
  const { usableSets, buildPassword } = loadGenerator();
  const prefix = "⭐";
  const sets = usableSets(["A", "a", "9", "🚀"], false);
  const password = buildPassword(prefix, 4, sets, sets.flat());
  assert.equal([...password].length, 5);
  assert.ok(password.startsWith(prefix));
  assert.deepEqual([...password.slice(prefix.length)].sort(), ["A", "a", "9", "🚀"].sort());
});

test("sampling discards a value in the modulo-bias tail", () => {
  const samples = [0xFFFFFFFF, 2];
  const { randomInt } = loadGenerator({
    getRandomValues(output) {
      assert.ok(samples.length);
      output[0] = samples.shift();
    },
  });
  assert.equal(randomInt(3), 2);
  assert.equal(samples.length, 0);
});
