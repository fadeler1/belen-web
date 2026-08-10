import fs from "fs";
import os from "os";
import path from "path";
import type { OmsOrder, OrderDraft } from "./types";

type GlobalDrafts = {
  __omsDrafts?: Map<string, OrderDraft>;
  __omsResults?: Map<string, OmsOrder>;
};

const g = globalThis as unknown as GlobalDrafts;

function draftsMem() {
  if (!g.__omsDrafts) g.__omsDrafts = new Map();
  return g.__omsDrafts;
}

function resultsMem() {
  if (!g.__omsResults) g.__omsResults = new Map();
  return g.__omsResults;
}

function storeDir() {
  const dir = path.join(os.tmpdir(), "belen-oms-drafts");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function draftPath(buyOrder: string) {
  const safe = buyOrder.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
  return path.join(storeDir(), `${safe}.json`);
}

function resultPath(buyOrder: string) {
  const safe = buyOrder.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
  return path.join(storeDir(), `${safe}.result.json`);
}

export function saveServerDraft(draft: OrderDraft): void {
  draftsMem().set(draft.buyOrder, draft);
  try {
    fs.writeFileSync(draftPath(draft.buyOrder), JSON.stringify(draft), "utf8");
  } catch (err) {
    console.error("[draftStore] save draft failed", err);
  }
}

export function loadServerDraft(buyOrder: string): OrderDraft | null {
  if (!buyOrder) return null;
  const fromMem = draftsMem().get(buyOrder);
  if (fromMem) return fromMem;
  try {
    const raw = fs.readFileSync(draftPath(buyOrder), "utf8");
    const draft = JSON.parse(raw) as OrderDraft;
    if (draft?.items?.length) {
      draftsMem().set(buyOrder, draft);
      return draft;
    }
  } catch {
    // miss
  }
  return null;
}

export function deleteServerDraft(buyOrder: string): void {
  if (!buyOrder) return;
  draftsMem().delete(buyOrder);
  try {
    fs.unlinkSync(draftPath(buyOrder));
  } catch {
    // ignore
  }
}

export function saveServerOmsResult(buyOrder: string, order: OmsOrder): void {
  if (!buyOrder) return;
  resultsMem().set(buyOrder, order);
  try {
    fs.writeFileSync(resultPath(buyOrder), JSON.stringify(order), "utf8");
  } catch (err) {
    console.error("[draftStore] save result failed", err);
  }
}

export function loadServerOmsResult(buyOrder: string): OmsOrder | null {
  if (!buyOrder) return null;
  const fromMem = resultsMem().get(buyOrder);
  if (fromMem) return fromMem;
  try {
    const raw = fs.readFileSync(resultPath(buyOrder), "utf8");
    const order = JSON.parse(raw) as OmsOrder;
    if (order) {
      resultsMem().set(buyOrder, order);
      return order;
    }
  } catch {
    // miss
  }
  return null;
}
