const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readDocument } = require("@lonyi/lloom-core");
const { compileScene, createSceneIndex } = require("@lonyi/lloom-scene");

test("scene index reports world-space bounds and source addresses", () => {
  const scene = compileScene(readDocument(`
    region Page (120, 80) {
      layer Main {
        group offset (10, 12) { rect card (0, 0, 40, 20) }
      }
      portal Overlay (100, 10, 30, 20) { circle dot (5, 5, 4) }
    }
  `));
  const index = createSceneIndex(scene);

  assert.deepEqual(scene.bounds, [0, 0, 120, 80]);
  assert.deepEqual(index.getWorldBounds("Page.Main.offset.card"), [10, 12, 40, 20]);
  assert.equal(index.hitTest([20, 20]).source, "Page.Main.offset.card");
});
