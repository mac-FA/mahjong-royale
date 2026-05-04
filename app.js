"use strict";

const DOT_SERIES = [
  ["pearl", "●", "Perle"],
  ["ring", "○", "Ring"],
  ["target", "◉", "Ziel"],
  ["double", "◎", "Doppel"],
  ["dotted", "◌", "Kranz"],
  ["half-left", "◐", "Halb"],
  ["half-right", "◑", "Spiegel"],
  ["quarter", "◒", "Bogen"],
  ["diamond", "◈", "Diamant"],
];

const BAMBOO_SERIES = [
  ["stalk", "竹", "Bambus"],
  ["leaf", "葉", "Blatt"],
  ["branch", "枝", "Ast"],
  ["shoot", "笋", "Spross"],
  ["grove", "林", "Hain"],
  ["forest", "森", "Wald"],
  ["vine", "藤", "Ranke"],
  ["node", "節", "Knoten"],
  ["sprout", "苗", "Keim"],
];

const CHARACTER_SERIES = [
  ["sun", "日", "Sonne"],
  ["moon", "月", "Mond"],
  ["star", "星", "Stern"],
  ["mountain", "山", "Berg"],
  ["river", "川", "Fluss"],
  ["fire", "火", "Feuer"],
  ["water", "水", "Wasser"],
  ["earth", "土", "Erde"],
  ["gold", "金", "Gold"],
];

const TILE_TYPES = [
  ...DOT_SERIES.map(([key, glyph, name]) => tile(`dots-${key}`, "dots", "K", glyph, name)),
  ...BAMBOO_SERIES.map(([key, glyph, name]) => tile(`bamboo-${key}`, "bamboo", "B", glyph, name)),
  ...CHARACTER_SERIES.map(([key, glyph, name]) => tile(`character-${key}`, "character", "Z", glyph, name)),
  tile("east", "wind", "O", "東", "Ost"),
  tile("south", "wind", "S", "南", "Süd"),
  tile("west", "wind", "W", "西", "West"),
  tile("north", "wind", "N", "北", "Nord"),
  tile("red", "dragon-red", "D", "中", "Rot"),
  tile("green", "dragon-green", "D", "發", "Grün"),
  tile("white", "dragon-white", "D", "白", "Weiß"),
  tile("flower-1", "flower", "F", "梅", "Blüte", "flowers"),
  tile("flower-2", "flower", "F", "蘭", "Blüte", "flowers"),
  tile("flower-3", "flower", "F", "菊", "Blüte", "flowers"),
  tile("flower-4", "flower", "F", "竹", "Blüte", "flowers"),
  tile("season-1", "season", "J", "春", "Jahr", "seasons"),
  tile("season-2", "season", "J", "夏", "Jahr", "seasons"),
  tile("season-3", "season", "J", "秋", "Jahr", "seasons"),
  tile("season-4", "season", "J", "冬", "Jahr", "seasons"),
];

const SOLITAIRE_LAYOUTS = {
  turtle: {
    name: "Schildkröte",
    make() {
      const c = [];
      centeredRows(c, [4, 8, 10, 12, 12, 10, 8, 4], 0, 0);
      centeredRows(c, [4, 6, 6, 4], 1, 2);
      centeredRows(c, [2, 4, 4, 2], 2, 3);
      centeredRows(c, [2, 2], 3, 4);
      c.push({ x: 5, y: 4, z: 4 }, { x: 6, y: 4, z: 4 });
      c.push({ x: -1, y: 3, z: 0 }, { x: -1, y: 4, z: 0 }, { x: 12, y: 3, z: 0 }, { x: 12, y: 4, z: 0 });
      return normalize(c);
    },
  },
  dragon: {
    name: "Drache",
    make() {
      const c = [];
      centeredRows(c, [2, 4, 8, 10, 12, 12, 10, 8, 4, 2], 0, 0);
      centeredRows(c, [2, 6, 8, 8, 6, 2], 1, 2);
      centeredRows(c, [4, 6, 6, 4], 2, 3);
      centeredRows(c, [2, 2], 3, 4);
      c.push({ x: 2, y: 1, z: 1 }, { x: 9, y: 8, z: 1 }, { x: 4, y: 4, z: 4 }, { x: 7, y: 5, z: 4 });
      return normalize(c);
    },
  },
  fortress: {
    name: "Festung",
    make() {
      const c = [];
      rectFrame(c, 12, 8, 0, 0, 0);
      rectFrame(c, 10, 6, 1, 1, 1);
      rectFrame(c, 8, 4, 2, 2, 2);
      c.push(...rect(4, 3, 4, 2, 3));
      c.push(...rect(2, 1, 5, 3, 4));
      return normalize(c);
    },
  },
  bridge: {
    name: "Brücke",
    make() {
      const c = [];
      c.push(...rect(5, 8, 0, 0, 0));
      c.push(...rect(5, 8, 8, 0, 0));
      c.push(...rect(8, 2, 3, 3, 1));
      c.push(...rect(6, 2, 4, 3, 2));
      c.push(...rect(4, 2, 5, 3, 3));
      c.push({ x: 6, y: 3, z: 4 }, { x: 7, y: 4, z: 4 });
      return normalize(c);
    },
  },
  pyramid: {
    name: "Pyramide",
    make() {
      const c = [];
      for (let z = 0; z < 5; z += 1) {
        c.push(...rect(12 - z * 2, 8 - z * 2, z, z, z));
      }
      return normalize(c);
    },
  },
  arena: {
    name: "Arena",
    make() {
      const c = [];
      rectFrame(c, 14, 8, 0, 0, 0);
      c.push(...rect(10, 2, 2, 1, 0));
      c.push(...rect(10, 2, 2, 5, 0));
      c.push(...rect(8, 4, 3, 2, 1));
      c.push(...rect(6, 2, 4, 3, 2));
      c.push(...rect(4, 2, 5, 3, 3));
      return normalize(c);
    },
  },
  towers: {
    name: "Türme",
    make() {
      const c = [];
      [[0, 0], [7, 0], [0, 5], [7, 5]].forEach(([x, y]) => {
        c.push(...rect(5, 3, x, y, 0));
        c.push(...rect(3, 3, x + 1, y, 1));
        c.push({ x: x + 2, y: y + 1, z: 2 });
      });
      c.push(...rect(4, 2, 4, 3, 1));
      c.push(...rect(2, 2, 5, 3, 2));
      return normalize(c);
    },
  },
  garden: {
    name: "Garten",
    make() {
      const c = [];
      centeredRows(c, [6, 10, 12, 12, 10, 6], 0, 0);
      c.push(...rect(3, 3, 1, 1, 1), ...rect(3, 3, 8, 1, 1));
      c.push(...rect(4, 2, 4, 2, 2));
      c.push({ x: 5, y: 2, z: 3 }, { x: 6, y: 3, z: 3 });
      return normalize(c);
    },
  },
};

const RIVER_LAYOUTS = {
  rivers10x6: { name: "Rivers 10 × 6", cols: 10, rows: 6 },
  rivers12x8: { name: "Rivers 12 × 8", cols: 12, rows: 8 },
  rivers14x8: { name: "Rivers 14 × 8", cols: 14, rows: 8 },
  rivers16x9: { name: "Rivers 16 × 9", cols: 16, rows: 9 },
};

const state = {
  mode: "solitaire",
  layout: "turtle",
  tiles: [],
  selectedId: null,
  moves: 0,
  history: [],
  seconds: 0,
  timerId: null,
  started: false,
  hintIds: [],
  message: "",
};

const els = {
  board: document.querySelector("#board"),
  modeSelect: document.querySelector("#modeSelect"),
  layoutSelect: document.querySelector("#layoutSelect"),
  themeSelect: document.querySelector("#themeSelect"),
  largeTiles: document.querySelector("#largeTiles"),
  newGame: document.querySelector("#newGameBtn"),
  undo: document.querySelector("#undoBtn"),
  hint: document.querySelector("#hintBtn"),
  shuffle: document.querySelector("#shuffleBtn"),
  remaining: document.querySelector("#remainingCount"),
  moves: document.querySelector("#moveCount"),
  timer: document.querySelector("#timer"),
  openPairs: document.querySelector("#openPairs"),
  modeLabel: document.querySelector("#modeLabel"),
  notice: document.querySelector("#notice"),
};

init();

function init() {
  const savedTheme = localStorage.getItem("mahjong-theme") || "jade";
  const large = localStorage.getItem("mahjong-large") !== "false";
  document.body.dataset.theme = savedTheme;
  document.body.dataset.large = String(large);
  els.themeSelect.value = savedTheme;
  els.largeTiles.checked = large;

  els.modeSelect.addEventListener("change", () => {
    state.mode = els.modeSelect.value;
    state.layout = state.mode === "solitaire" ? "turtle" : "rivers12x8";
    populateLayouts();
    newGame();
  });
  els.layoutSelect.addEventListener("change", () => {
    state.layout = els.layoutSelect.value;
    newGame();
  });
  els.themeSelect.addEventListener("change", () => {
    document.body.dataset.theme = els.themeSelect.value;
    localStorage.setItem("mahjong-theme", els.themeSelect.value);
  });
  els.largeTiles.addEventListener("change", () => {
    document.body.dataset.large = String(els.largeTiles.checked);
    localStorage.setItem("mahjong-large", String(els.largeTiles.checked));
  });
  els.newGame.addEventListener("click", newGame);
  els.undo.addEventListener("click", undo);
  els.hint.addEventListener("click", showHint);
  els.shuffle.addEventListener("click", shuffleLiveTiles);
  els.board.addEventListener("click", onBoardClick);

  populateLayouts();
  newGame();
}

function populateLayouts() {
  const layouts = state.mode === "solitaire" ? SOLITAIRE_LAYOUTS : RIVER_LAYOUTS;
  els.layoutSelect.replaceChildren(
    ...Object.entries(layouts).map(([key, layout]) => {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = layout.name;
      return option;
    }),
  );
  els.layoutSelect.value = state.layout;
  els.modeLabel.textContent = state.mode === "solitaire" ? "Solitaire" : "Shisen-Sho";
}

function newGame() {
  stopTimer();
  state.selectedId = null;
  state.moves = 0;
  state.history = [];
  state.seconds = 0;
  state.started = false;
  state.hintIds = [];

  if (state.mode === "solitaire") {
    const coords = SOLITAIRE_LAYOUTS[state.layout].make();
    state.tiles = assignFaces(coords, true);
  } else {
    const layout = RIVER_LAYOUTS[state.layout];
    state.tiles = assignFaces(riverCoords(layout.cols, layout.rows));
  }

  state.message = "Bereit.";
  render();
}

function onBoardClick(event) {
  const button = event.target.closest(".tile");
  if (!button) return;
  const tileId = button.dataset.id;
  const current = getTile(tileId);
  if (!current || current.removed) return;
  if (!isSelectable(current)) {
    flashMessage("Dieser Stein ist blockiert.");
    return;
  }

  startTimer();
  clearHints();

  if (state.selectedId === tileId) {
    state.selectedId = null;
    render();
    return;
  }

  if (!state.selectedId) {
    state.selectedId = tileId;
    render();
    return;
  }

  const first = getTile(state.selectedId);
  if (!first || first.removed) {
    state.selectedId = tileId;
    render();
    return;
  }

  if (canMatch(first, current)) {
    removePair(first, current);
  } else {
    state.selectedId = tileId;
    flashMessage("Kein Paar.");
    render();
  }
}

function removePair(first, second) {
  state.history.push({
    ids: [first.id, second.id],
    moves: state.moves,
    seconds: state.seconds,
  });
  first.removed = true;
  second.removed = true;
  state.selectedId = null;
  state.moves += 1;
  state.message = `${first.name} entfernt.`;
  render();
  checkGameState();
}

function undo() {
  const last = state.history.pop();
  if (!last) {
    flashMessage("Kein Zug zum Zurücknehmen.");
    return;
  }
  if (last.faces) {
    last.faces.forEach(([id, face]) => {
      const tileToRestore = getTile(id);
      if (tileToRestore) {
        tileToRestore.face = face;
        applyFace(tileToRestore, face);
      }
    });
  } else {
    last.ids.forEach((id) => {
      const tileToRestore = getTile(id);
      if (tileToRestore) tileToRestore.removed = false;
    });
  }
  state.selectedId = null;
  state.moves = last.moves;
  state.seconds = last.seconds;
  state.message = "Zug zurückgenommen.";
  render();
}

function showHint() {
  const pair = findAvailablePair();
  if (!pair) {
    flashMessage("Kein offenes Paar.");
    return;
  }
  state.hintIds = pair.map((t) => t.id);
  state.message = `Hinweis: ${pair[0].name}.`;
  render();
}

function shuffleLiveTiles() {
  const live = state.tiles.filter((t) => !t.removed);
  if (live.length < 4) {
    flashMessage("Zu wenige Steine zum Mischen.");
    return;
  }
  const faces = shuffle(live.map((t) => t.face));
  state.history.push({
    ids: [],
    faces: live.map((t) => [t.id, t.face]),
    moves: state.moves,
    seconds: state.seconds,
  });
  live.forEach((t, index) => {
    t.face = faces[index];
    applyFace(t, t.face);
  });
  state.selectedId = null;
  state.moves += 1;
  state.message = "Steine gemischt.";
  render();
}

function render() {
  const live = state.tiles.filter((t) => !t.removed);
  const selectableIds = new Set(state.tiles.filter((t) => !t.removed && isSelectable(t)).map((t) => t.id));
  const hintIds = new Set(state.hintIds);

  const maxX = Math.max(...state.tiles.map((t) => t.x), 1);
  const maxY = Math.max(...state.tiles.map((t) => t.y), 1);
  els.board.style.setProperty("--cols", String(maxX + 1));
  els.board.style.setProperty("--rows", String(maxY + 1));

  const existing = new Map([...els.board.children].map((node) => [node.dataset.id, node]));

  state.tiles.forEach((tileData) => {
    let node = existing.get(tileData.id);
    if (!node) {
      node = document.createElement("button");
      node.type = "button";
      node.className = "tile";
      node.dataset.id = tileData.id;
      node.innerHTML = '<span class="tile-corner"></span><span class="tile-glyph"></span><span class="tile-name"></span>';
      els.board.appendChild(node);
    }

    node.style.setProperty("--x", String(tileData.x));
    node.style.setProperty("--y", String(tileData.y));
    node.style.setProperty("--z", String(tileData.z));
    node.querySelector(".tile-corner").textContent = tileData.mark;
    node.querySelector(".tile-glyph").textContent = tileData.glyph;
    node.querySelector(".tile-name").textContent = tileData.shortName;
    node.setAttribute("aria-label", tileData.name);
    node.disabled = tileData.removed;
    node.className = [
      "tile",
      `suit-${tileData.suit}`,
      tileData.removed ? "removed" : "",
      selectableIds.has(tileData.id) ? "free" : "locked",
      state.selectedId === tileData.id ? "selected" : "",
      hintIds.has(tileData.id) ? "hint" : "",
    ].filter(Boolean).join(" ");
  });

  els.remaining.textContent = String(live.length);
  els.moves.textContent = String(state.moves);
  els.timer.textContent = formatTime(state.seconds);
  els.openPairs.textContent = String(countAvailablePairs());
  els.notice.textContent = state.message;
  els.undo.disabled = state.history.length === 0;
}

function checkGameState() {
  const live = state.tiles.filter((t) => !t.removed);
  if (live.length === 0) {
    stopTimer();
    state.message = `Gewonnen in ${state.moves} Zügen.`;
    render();
    return;
  }
  if (!findAvailablePair()) {
    state.message = "Keine offenen Paare mehr.";
    render();
  }
}

function canMatch(a, b) {
  if (a.id === b.id) return false;
  if (a.matchKey !== b.matchKey) return false;
  if (state.mode === "rivers") return hasRiverPath(a, b);
  return isSelectable(a) && isSelectable(b);
}

function isSelectable(tileData) {
  if (tileData.removed) return false;
  if (state.mode === "rivers") return true;
  return isSolitaireFree(tileData, state.tiles);
}

function isSolitaireFree(tileData, tiles) {
  const live = tiles.filter((t) => !t.removed);
  const hasAbove = live.some((t) => t.z > tileData.z && overlaps(t, tileData));
  if (hasAbove) return false;
  const leftBlocked = live.some((t) => t.z === tileData.z && t.y === tileData.y && t.x === tileData.x - 1);
  const rightBlocked = live.some((t) => t.z === tileData.z && t.y === tileData.y && t.x === tileData.x + 1);
  return !leftBlocked || !rightBlocked;
}

function overlaps(a, b) {
  return Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;
}

function hasRiverPath(a, b) {
  const occupied = new Set(state.tiles.filter((t) => !t.removed && t.id !== a.id && t.id !== b.id).map(posKey));
  const minX = -1;
  const minY = -1;
  const maxX = Math.max(...state.tiles.map((t) => t.x)) + 1;
  const maxY = Math.max(...state.tiles.map((t) => t.y)) + 1;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const queue = [{ x: a.x, y: a.y, dir: -1, turns: 0 }];
  const seen = new Set([`${a.x},${a.y},-1,0`]);

  while (queue.length) {
    const item = queue.shift();
    if (item.x === b.x && item.y === b.y) return true;
    dirs.forEach(([dx, dy], dirIndex) => {
      const next = {
        x: item.x + dx,
        y: item.y + dy,
        dir: dirIndex,
        turns: item.dir === -1 || item.dir === dirIndex ? item.turns : item.turns + 1,
      };
      if (next.turns > 2) return;
      if (next.x < minX || next.x > maxX || next.y < minY || next.y > maxY) return;
      if (occupied.has(`${next.x},${next.y}`)) return;
      const key = `${next.x},${next.y},${next.dir},${next.turns}`;
      if (seen.has(key)) return;
      seen.add(key);
      queue.push(next);
    });
  }
  return false;
}

function findAvailablePair() {
  const open = state.tiles.filter((t) => !t.removed && isSelectable(t));
  for (let i = 0; i < open.length; i += 1) {
    for (let j = i + 1; j < open.length; j += 1) {
      if (canMatch(open[i], open[j])) return [open[i], open[j]];
    }
  }
  return null;
}

function countAvailablePairs() {
  let pairs = 0;
  const open = state.tiles.filter((t) => !t.removed && isSelectable(t));
  for (let i = 0; i < open.length; i += 1) {
    for (let j = i + 1; j < open.length; j += 1) {
      if (canMatch(open[i], open[j])) pairs += 1;
    }
  }
  return pairs;
}

function assignFaces(coords, solvable = false) {
  const evenCoords = coords.length % 2 === 0 ? coords : coords.slice(0, -1);
  const deck = buildDeck(evenCoords.length);
  const placedFaces = solvable ? buildSolvableFaceMap(evenCoords) : null;
  return evenCoords.map((coord, index) => {
    const face = placedFaces?.get(index) || deck[index];
    const data = {
      id: `t-${index}`,
      x: coord.x,
      y: coord.y,
      z: coord.z,
      removed: false,
      face,
    };
    applyFace(data, face);
    return data;
  });
}

function buildSolvableFaceMap(coords) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const tempTiles = coords.map((coord, index) => ({
      id: `draft-${index}`,
      index,
      x: coord.x,
      y: coord.y,
      z: coord.z,
      removed: false,
    }));
    const pairs = [];

    while (tempTiles.some((t) => !t.removed)) {
      const free = shuffle(tempTiles.filter((t) => !t.removed && isSolitaireFree(t, tempTiles)));
      if (free.length < 2) break;
      const a = free[0];
      const b = free[1];
      a.removed = true;
      b.removed = true;
      pairs.push([a.index, b.index]);
    }

    if (pairs.length * 2 === coords.length) {
      const faceMap = new Map();
      const pairFaces = buildPairFaces(pairs.length);
      pairs.forEach(([a, b], index) => {
        faceMap.set(a, pairFaces[index]);
        faceMap.set(b, pairFaces[index]);
      });
      return faceMap;
    }
  }
  return null;
}

function buildDeck(count) {
  return shuffle(buildPairFaces(count / 2).flatMap((face) => [face, face]));
}

function buildPairFaces(pairsNeeded) {
  const faces = [];
  const shuffledTypes = shuffle(TILE_TYPES);
  let typeIndex = 0;
  while (faces.length < pairsNeeded) {
    faces.push(shuffledTypes[typeIndex % shuffledTypes.length]);
    typeIndex += 1;
  }
  return faces;
}

function applyFace(target, face) {
  target.key = face.key;
  target.matchKey = face.matchKey;
  target.suit = face.suit;
  target.mark = face.mark;
  target.glyph = face.glyph;
  target.shortName = face.shortName;
  target.name = face.name;
}

function riverCoords(cols, rows) {
  const coords = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      coords.push({ x, y, z: 0 });
    }
  }
  return coords;
}

function centeredRows(coords, lengths, z, yOffset) {
  const max = Math.max(...lengths);
  lengths.forEach((length, row) => {
    const start = Math.floor((max - length) / 2);
    for (let x = 0; x < length; x += 1) {
      coords.push({ x: start + x, y: yOffset + row, z });
    }
  });
}

function rect(width, height, startX, startY, z) {
  const coords = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      coords.push({ x: startX + x, y: startY + y, z });
    }
  }
  return coords;
}

function rectFrame(coords, width, height, startX, startY, z) {
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (y === 0 || y === height - 1 || x === 0 || x === width - 1) {
        coords.push({ x: startX + x, y: startY + y, z });
      }
    }
  }
}

function normalize(coords) {
  const unique = new Map();
  coords.forEach((coord) => unique.set(`${coord.x},${coord.y},${coord.z}`, { ...coord }));
  const values = [...unique.values()];
  const minX = Math.min(...values.map((c) => c.x));
  const minY = Math.min(...values.map((c) => c.y));
  return values.map((c) => ({ x: c.x - minX, y: c.y - minY, z: c.z }));
}

function clearHints() {
  state.hintIds = [];
}

function flashMessage(message) {
  state.message = message;
  render();
}

function getTile(id) {
  return state.tiles.find((t) => t.id === id);
}

function posKey(t) {
  return `${t.x},${t.y}`;
}

function startTimer() {
  if (state.started) return;
  state.started = true;
  state.timerId = window.setInterval(() => {
    state.seconds += 1;
    els.timer.textContent = formatTime(state.seconds);
  }, 1000);
}

function stopTimer() {
  if (state.timerId) window.clearInterval(state.timerId);
  state.timerId = null;
  state.started = false;
}

function formatTime(total) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function tile(key, suit, mark, glyph, shortName, matchKey = key) {
  return {
    key,
    suit,
    mark,
    glyph,
    shortName,
    matchKey,
    name: shortName,
  };
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
