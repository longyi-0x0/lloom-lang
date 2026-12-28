const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const {
  check,
  inspect,
  layoutRegion,
  readDocument,
  readDocuments,
  readSourceRegions,
  resolveEvents,
  revision,
  writeDocument,
} = require("@lonyi/lloom-core");
const { compileScene } = require("@lonyi/lloom-scene");

const examples = resolve(__dirname, "../examples");

function readExample(name) {
  return readFileSync(resolve(examples, name), "utf8");
}

test("core parses, inspects and writes a document without losing language metadata", () => {
  const source = `/// Home screen
@page("Home") region Home (240, 160) {
    prop title = "Welcome"
    slot Content
    layer Main {
        text heading (16, 24) title
        Content body (16, 56, toEnd(16), 80)
    }
    on click Main.body -> open
}`;
  const document = readDocument(source);

  assert.equal(document.id, "Home");
  assert.deepEqual({ ...document.slots }, { Content: null });
  assert.equal(document.events[0].alias, "open");
  assert.deepEqual(inspect(document, "Home.Main.body").coords, [16, 56, 208, 80]);
  assert.deepEqual(check(document), []);
  assert.equal(readDocument(writeDocument(document)).id, "Home");
  assert.equal(readSourceRegions(source)[0].annotations[0].name, "page");
});

test("core resolves imports and inherited sizes through the host contract", () => {
  const source = 'import { Tile } from "./tile.lloom"\nregion Page (200, 100) { layer Main { Tile item (0, 0, 120, 40) } }';
  const document = readDocument(source, undefined, {
    id: "page.lloom",
    resolveImport(specifier) {
      assert.equal(specifier, "./tile.lloom");
      return { id: "tile.lloom", source: 'region Tile { layer Main { rect box (0, 0, 100%, 100%) } }' };
    },
    resolveRegionSize(region, moduleId) {
      assert.equal(moduleId, "tile.lloom");
      assert.equal(region.id, "Tile");
      return { width: 100, height: 40 };
    },
  });

  assert.equal(document.regions.find(region => region.id === "Tile").width, 100);
  assert.equal(document.layers[0].elements[0].coords[2], 120);
  assert.deepEqual(readDocuments(source, {
    id: "page.lloom",
    resolveImport: () => ({ id: "tile.lloom", source: "region Tile (100, 40) { layer Main {} }" }),
  }).map(item => item.id), ["Page"]);
});

test("responsive coordinates remain editable after layout", () => {
  const source = readExample("07-responsive.lloom");
  const document = readDocument(source);
  const laidOut = layoutRegion(document, 541, document.height);
  assert.ok(laidOut.width === 541);
  assert.ok(laidOut.layers.flatMap(layer => layer.elements).some(element => element.coordRules));
  assert.equal(readDocument(writeDocument(laidOut)).id, document.id);
});

test("scene compiles nested instances and portals into a platform-neutral snapshot", () => {
  const document = readDocument(`
    region Page (100, 60) {
      layer Main {
        Menu menu (5, 6, 40, 30) { state: "Open" }
      }
    }
    region Menu (20, 10) {
      layer Base { rect bg (0, 0, 100%, 100%) }
      portal Pop (2, 12, 40, 20) { circle dot (5, 5, 2) }
      state Open { Base Pop }
    }
  `);
  const scene = compileScene(document);

  assert.equal(scene.children[0].children[0].source, "Page.Main.menu");
  assert.equal(scene.portals[0].ownerId, scene.children[0].children[0].id);
  assert.equal(scene.portals[0].children[0].source, "Menu.Pop.dot");
  assert.deepEqual(JSON.parse(JSON.stringify(scene)), scene);
});

test("event conditions and examples use the same public parser", async () => {
  const source = readExample("09-events.lloom");
  const document = readDocument(source);
  assert.ok(resolveEvents(document).length > 0);
  assert.deepEqual(readDocument(writeDocument(document)).events, document.events);
  assert.equal(typeof (await revision(source)), "string");
});

test("group children use escaped paths and canvas coordinates for queries and local coordinates for patches", async () => {
  const { query, outline, proposePatch } = require("@lonyi/lloom-core");
  const source = `region Card (200,120) {
    layer Main { group @"a.b" (50,10) { group Box (8,3) { text (10,10) "山林笔记" } } }
  }`;
  const doc = readDocument(source);
  const target = "Card.Main.a%2Eb.Box.@0";
  assert.deepEqual(outline(doc, {}).map(row => row.target), ["Card"]);
  assert.ok(outline(doc, { depth: 2 }).some(row => row.target === target));
  assert.equal(query(doc, { name: "山林笔记", area: [65,20,10,10] })[0].target, target);
  assert.equal(query(doc, { name: "山林笔记", area: [5,5,10,10] }).length, 0);
  const { after } = await proposePatch({ source, baseRevision: await revision(source),
    operations: [{ op: "update", target, dx: 1 }] });
  assert.deepEqual(inspect(readDocument(after), target).coords, [11, 10]);
});

test("slot defaults and explicit fills count as separate references at inspectable owners", () => {
  const { referenceMap } = require("@lonyi/lloom-core");
  const doc = readDocument(readExample("11-slots.lloom"));
  const sites = referenceMap(doc).references.filter(site => site.to === "Action");
  assert.deepEqual(sites.map(site => site.kind).sort(), ["fill", "slot-default"]);
  assert.equal(inspect(doc, "Action").definitionReferences, 2);
  for (const site of sites) assert.equal(inspect(doc, site.target).target, site.target);
});
