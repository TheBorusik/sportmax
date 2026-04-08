/**
 * Generates diagrams.net XML for SportMax CRUD models (table shape = Пример.drawio style).
 * Usage: node scripts/generate-sportmax-crud-drawio.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MD_PATH = path.join(ROOT, "docs", "CRUD_MODELS_BACKEND.md");
const OUT_PATH = path.join(ROOT, "docs", "SPORTMAX_CRUD_MODELS_UML.drawio");

const FK_BY_PROP = {
  UserId: "User",
  PlanId: "SubscriptionPlan",
  TrainerId: "Trainer",
  SlotId: "ScheduleSlot",
  OrderId: "Order",
  ItemId: "ShopItem",
  WorkoutTypeId: "WorkoutType",
  RoomId: "Room",
};

// Как в экспорте diagrams.net после правки линий: светлая тема — чёрный контур, тёмная — белый.
const STROKE_ADAPTIVE = "strokeColor=light-dark(#000000,#FFFFFF)";

const TABLE_STYLE = `shape=table;startSize=50;container=1;collapsible=1;childLayout=tableLayout;fixedRows=1;rowLines=0;fontStyle=1;align=center;resizeLast=1;html=1;${STROKE_ADAPTIVE};`;

// Связи на уровне целых таблиц (без entryX/Y). Стиль как в сохранённом SPORTMAX_CRUD_MODELS_UML.drawio.
const EDGE_STYLE = `edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;${STROKE_ADAPTIVE};strokeWidth=2;fillColor=none;gradientColor=none;startArrow=classic;endArrow=none;startFill=1;curved=1;`;

function readModels() {
  const md = fs.readFileSync(MD_PATH, "utf8");
  const start = md.indexOf("```json");
  const end = md.indexOf("```", start + 7);
  if (start < 0 || end < 0) throw new Error("Could not find JSON block in CRUD_MODELS_BACKEND.md");
  const raw = md.slice(start + 7, end).trim();
  return JSON.parse(raw);
}

function escAttr(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function tableId(name) {
  return `sm-${name}`;
}

function fkTarget(prop, modelNames) {
  const t = prop.Type?.replace("?", "") ?? "";
  if (t !== "long") return null;
  const n = prop.Name;
  if (!n.endsWith("Id") || n === "Id") return null;
  const target = FK_BY_PROP[n];
  if (!target || !modelNames.includes(target)) return null;
  return target;
}

function emitPartialRect({ parent, id, w, x, y, leftVal, rightKind, fieldName, rowBottom, fkBottom }) {
  const alt = "            <mxRectangle height=\"30\" width=\"30\" as=\"alternateBounds\" />\n";
  const altR = `            <mxRectangle height=\"30\" width=\"${w - 30}\" as=\"alternateBounds\" />\n`;

  if (leftVal === "PKFK") {
    return [
      `        <mxCell id="${id}-l" parent="${parent}" style="shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=1;right=0;fontStyle=1;overflow=hidden;whiteSpace=wrap;html=1;${STROKE_ADAPTIVE};" value="&lt;b&gt;PK&lt;/b&gt;&lt;br&gt;&lt;b&gt;FK&lt;/b&gt;" vertex="1">`,
      `          <mxGeometry height="30" width="30" as="geometry">`,
      alt,
      `          </mxGeometry>`,
      `        </mxCell>`,
      `        <mxCell id="${id}-r" parent="${parent}" style="shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=1;right=0;align=left;spacingLeft=6;overflow=hidden;whiteSpace=wrap;html=1;${STROKE_ADAPTIVE};" value="&lt;b&gt;&lt;u&gt;${escAttr(
        fieldName,
      )}&lt;/u&gt;&lt;/b&gt;" vertex="1">`,
      `          <mxGeometry height="30" width="${w - 30}" x="30" as="geometry">`,
      altR,
      `          </mxGeometry>`,
      `        </mxCell>`,
    ].join("\n");
  }

  if (leftVal === "PK") {
    return [
      `        <mxCell id="${id}-l" parent="${parent}" style="shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=0;right=0;fontStyle=1;overflow=hidden;whiteSpace=wrap;html=1;${STROKE_ADAPTIVE};" value="PK" vertex="1">`,
      `          <mxGeometry height="30" width="30" as="geometry">`,
      alt,
      `          </mxGeometry>`,
      `        </mxCell>`,
      `        <mxCell id="${id}-r" parent="${parent}" style="shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=0;right=0;align=left;spacingLeft=6;fontStyle=5;overflow=hidden;whiteSpace=wrap;html=1;${STROKE_ADAPTIVE};" value="${escAttr(
        fieldName,
      )}" vertex="1">`,
      `          <mxGeometry height="30" width="${w - 30}" x="30" as="geometry">`,
      altR,
      `          </mxGeometry>`,
      `        </mxCell>`,
    ].join("\n");
  }

  const bottomL = fkBottom ? "bottom=1" : "bottom=0";
  const bottomR = fkBottom ? "bottom=1" : "bottom=0";

  if (rightKind === "fk") {
    return [
      `        <mxCell id="${id}-l" parent="${parent}" style="shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;${bottomL};right=0;editable=1;overflow=hidden;whiteSpace=wrap;html=1;${STROKE_ADAPTIVE};" value="&lt;b&gt;FK&lt;/b&gt;" vertex="1">`,
      `          <mxGeometry height="30" width="30" as="geometry">`,
      alt,
      `          </mxGeometry>`,
      `        </mxCell>`,
      `        <mxCell id="${id}-r" parent="${parent}" style="shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;${bottomR};right=0;align=left;spacingLeft=6;overflow=hidden;whiteSpace=wrap;html=1;${STROKE_ADAPTIVE};" value="&lt;b&gt;&lt;u&gt;${escAttr(
        fieldName,
      )}&lt;/u&gt;&lt;/b&gt;" vertex="1">`,
      `          <mxGeometry height="30" width="${w - 30}" x="30" as="geometry">`,
      altR,
      `          </mxGeometry>`,
      `        </mxCell>`,
    ].join("\n");
  }

  return [
    `        <mxCell id="${id}-l" parent="${parent}" style="shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=0;right=0;editable=1;overflow=hidden;whiteSpace=wrap;html=1;${STROKE_ADAPTIVE};" value="" vertex="1">`,
    `          <mxGeometry height="30" width="30" as="geometry">`,
    alt,
    `          </mxGeometry>`,
    `        </mxCell>`,
    `        <mxCell id="${id}-r" parent="${parent}" style="shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=0;right=0;align=left;spacingLeft=6;overflow=hidden;whiteSpace=wrap;html=1;${STROKE_ADAPTIVE};" value="${escAttr(
      fieldName,
    )}" vertex="1">`,
    `          <mxGeometry height="30" width="${w - 30}" x="30" as="geometry">`,
    altR,
    `          </mxGeometry>`,
    `        </mxCell>`,
  ].join("\n");
}

function emitTable(model, geom, modelNames) {
  const tid = tableId(model.Name);
  const w = 320;
  const keyName = model.KeyName ?? "Id";
  const keyType = model.KeyType ?? "long";
  const propsAll = model.Properties ?? [];
  const props = propsAll.filter((p) => p.Name !== keyName);
  const rowCount = 1 + props.length;
  const height = 50 + rowCount * 30;
  const { x, y } = geom;

  const headerValue = `&lt;font style=&quot;font-size: 36px;&quot;&gt;${escAttr(model.Name)}&lt;/font&gt;`;

  const rows = [];

  const pkRowId = `${tid}-pk`;
  const pkRowStyle = `shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;swimlaneBody=0;fillColor=none;collapsible=0;dropTarget=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;top=0;left=0;right=0;bottom=1;${STROKE_ADAPTIVE};`;

  const pkAsFkTarget = fkTarget({ Name: keyName, Type: keyType }, modelNames);
  const pkLeftVal = pkAsFkTarget ? "PKFK" : "PK";

  rows.push(
    `        <mxCell id="${pkRowId}" parent="${tid}" style="${pkRowStyle}" value="" vertex="1">`,
    `          <mxGeometry height="30" width="${w}" y="50" as="geometry" />`,
    `        </mxCell>`,
  );
  rows.push(
    emitPartialRect({
      parent: pkRowId,
      id: pkRowId,
      w,
      x: 0,
      y: 0,
      leftVal: pkLeftVal,
      rightKind: "pk",
      fieldName: keyName,
      rowBottom: 1,
      fkBottom: false,
    }),
  );

  let py = 80;
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    const rid = `${tid}-r-${p.Name}`;
    const target = fkTarget(p, modelNames);
    const isFk = !!target;
    const rowBottom = i === 0 ? 0 : 0;
    const rowStyle = `shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;swimlaneBody=0;fillColor=none;collapsible=0;dropTarget=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;top=0;left=0;right=0;bottom=0;${STROKE_ADAPTIVE};`;
    rows.push(
      `        <mxCell id="${rid}" parent="${tid}" style="${rowStyle}" value="" vertex="1">`,
      `          <mxGeometry height="30" width="${w}" y="${py}" as="geometry" />`,
      `        </mxCell>`,
    );
    rows.push(
      emitPartialRect({
        parent: rid,
        id: rid,
        w,
        leftVal: null,
        rightKind: isFk ? "fk" : "plain",
        fieldName: p.Name,
        fkBottom: isFk,
      }),
    );
    py += 30;
  }

  const geoInner = `            <mxRectangle height="50" width="${w}" x="${x}" y="${y}" as="alternateBounds" />\n`;

  const tableOpen =
    model.Name === "User"
      ? [
          `        <object label="${headerValue}" id="${tid}">`,
          `          <mxCell parent="1" style="${TABLE_STYLE}" vertex="1">`,
          `            <mxGeometry height="${height}" width="${w}" x="${x}" y="${y}" as="geometry">`,
          geoInner,
          `            </mxGeometry>`,
          `          </mxCell>`,
          `        </object>`,
        ].join("\n")
      : [
          `        <mxCell id="${tid}" parent="1" style="${TABLE_STYLE}" value="${headerValue}" vertex="1">`,
          `          <mxGeometry height="${height}" width="${w}" x="${x}" y="${y}" as="geometry">`,
          geoInner,
          `          </mxGeometry>`,
          `        </mxCell>`,
        ].join("\n");

  return { xml: [tableOpen, ...rows].join("\n"), height, pkRowId, tid, props };
}

function tableHeight(model) {
  const keyName = model.KeyName ?? "Id";
  const props = (model.Properties ?? []).filter((p) => p.Name !== keyName);
  return 50 + (1 + props.length) * 30;
}

/** Слои по FK: родитель выше, потомки ниже — меньше пересечений связей. */
function layoutLayered(models, names) {
  const nameToIndex = Object.fromEntries(models.map((m, i) => [m.Name, i]));
  const incoming = Object.fromEntries(models.map((m) => [m.Name, []]));
  for (const m of models) {
    for (const p of m.Properties ?? []) {
      const parent = fkTarget(p, names);
      if (parent) incoming[m.Name].push(parent);
    }
    const kn = m.KeyName ?? "Id";
    const keyParent = fkTarget({ Name: kn, Type: m.KeyType ?? "long" }, names);
    if (keyParent && !incoming[m.Name].includes(keyParent)) incoming[m.Name].push(keyParent);
  }
  const level = Object.fromEntries(models.map((m) => [m.Name, 0]));
  for (let iter = 0; iter < models.length + 8; iter++) {
    let changed = false;
    for (const m of models) {
      const inc = incoming[m.Name];
      const nv = inc.length === 0 ? 0 : 1 + Math.max(...inc.map((par) => level[par]));
      if (level[m.Name] !== nv) {
        level[m.Name] = nv;
        changed = true;
      }
    }
    if (!changed) break;
  }
  const byLevel = {};
  for (const m of models) {
    const lv = level[m.Name];
    if (!byLevel[lv]) byLevel[lv] = [];
    byLevel[lv].push(m);
  }
  const levelKeys = Object.keys(byLevel)
    .map(Number)
    .sort((a, b) => a - b);

  const cellW = 380;
  const padX = 40;
  const padY = 40;
  const rowGap = 64;

  const positions = new Array(models.length);
  let y = padY;
  let maxRight = padX;

  for (const lv of levelKeys) {
    const group = byLevel[lv].sort((a, b) => a.Name.localeCompare(b.Name));
    const maxH = Math.max(...group.map(tableHeight));
    let x = padX;
    for (const m of group) {
      positions[nameToIndex[m.Name]] = { x, y };
      x += cellW;
    }
    maxRight = Math.max(maxRight, x);
    y += maxH + rowGap;
  }

  const pageWidth = Math.min(6000, Math.ceil(maxRight + padX));
  const pageHeight = Math.ceil(y + padY);
  return { positions, pageWidth, pageHeight };
}

function build(models) {
  const names = models.map((m) => m.Name);
  const { positions, pageWidth, pageHeight: layeredH } = layoutLayered(models, names);
  const meta = [];

  const parts = [
    `<mxfile host="app.diagrams.net">`,
    `  <diagram name="SportMax CRUD Models (full)" id="sportmax-crud-uml-full">`,
    `    <mxGraphModel dx="1600" dy="900" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="$PAGEW$" pageHeight="$PAGEH$" math="0" shadow="0">`,
    `      <root>`,
    `        <mxCell id="0" />`,
    `        <mxCell id="1" parent="0" />`,
  ];

  for (let i = 0; i < models.length; i++) {
    const { xml, height, pkRowId, tid, props } = emitTable(models[i], positions[i], names);
    parts.push(xml);
    meta.push({ model: models[i], pkRowId, tid, props, positions: positions[i], height });
  }

  let edgeSeq = 0;
  const emitted = new Set();
  const edgeKey = (from, to) => `${from}|${to}`;
  for (const m of meta) {
    const model = m.model;
    const keyName = model.KeyName ?? "Id";
    const keyProp = { Name: keyName, Type: model.KeyType ?? "long" };
    const keyTgt = fkTarget(keyProp, names);
    if (keyTgt) {
      const k = edgeKey(keyTgt, model.Name);
      if (!emitted.has(k)) {
        emitted.add(k);
        const eid = `sm-edge-${edgeSeq++}`;
        parts.push(
          `        <mxCell id="${eid}" edge="1" parent="1" source="${tableId(keyTgt)}" style="${EDGE_STYLE}" target="${m.tid}">`,
          `          <mxGeometry relative="1" as="geometry" />`,
          `        </mxCell>`,
        );
      }
    }
    for (let pi = 0; pi < m.props.length; pi++) {
      const p = m.props[pi];
      const tgt = fkTarget(p, names);
      if (!tgt) continue;
      const k = edgeKey(tgt, model.Name);
      if (emitted.has(k)) continue;
      emitted.add(k);
      const srcTable = tableId(tgt);
      const dstTable = m.tid;
      const eid = `sm-edge-${edgeSeq++}`;
      parts.push(
        `        <mxCell id="${eid}" edge="1" parent="1" source="${srcTable}" style="${EDGE_STYLE}" target="${dstTable}">`,
        `          <mxGeometry relative="1" as="geometry" />`,
        `        </mxCell>`,
      );
    }
  }

  const maxY = Math.max(...meta.map((m) => m.positions.y + m.height), layeredH, 800);
  const pageH = Math.max(3400, Math.ceil(maxY + 200));
  const text = parts.join("\n").replace("$PAGEW$", String(pageWidth)).replace("$PAGEH$", String(pageH));

  return (
    text +
    `
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`
  );
}

const models = readModels();
const out = build(models);
fs.writeFileSync(OUT_PATH, out, "utf8");
console.log("Wrote", OUT_PATH, `(${models.length} models)`);
