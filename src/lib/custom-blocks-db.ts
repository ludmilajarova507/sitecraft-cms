import "server-only";

import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { CustomChromeBlock } from "@/types/project";

interface LocalDbShape {
  customBlocks: CustomChromeBlock[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "cms-db.json");

async function ensureDbFile(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(DB_FILE, "utf8");
  } catch {
    const initial: LocalDbShape = { customBlocks: [] };
    await writeFile(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

async function readDb(): Promise<LocalDbShape> {
  await ensureDbFile();
  const raw = await readFile(DB_FILE, "utf8");
  try {
    const parsed = JSON.parse(raw) as Partial<LocalDbShape>;
    return {
      customBlocks: Array.isArray(parsed.customBlocks) ? parsed.customBlocks : [],
    };
  } catch {
    return { customBlocks: [] };
  }
}

async function writeDb(db: LocalDbShape): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

export async function listCustomBlocks(): Promise<CustomChromeBlock[]> {
  const db = await readDb();
  return [...db.customBlocks].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function getCustomBlockById(
  id: string
): Promise<CustomChromeBlock | null> {
  const db = await readDb();
  return db.customBlocks.find((b) => b.id === id) ?? null;
}

export async function saveCustomBlock(
  block: CustomChromeBlock
): Promise<CustomChromeBlock> {
  const db = await readDb();
  const existingIdx = db.customBlocks.findIndex((b) => b.id === block.id);
  if (existingIdx >= 0) {
    db.customBlocks[existingIdx] = block;
  } else {
    db.customBlocks.unshift(block);
  }
  await writeDb(db);
  return block;
}

export async function deleteCustomBlock(id: string): Promise<boolean> {
  const db = await readDb();
  const nextBlocks = db.customBlocks.filter((b) => b.id !== id);
  if (nextBlocks.length === db.customBlocks.length) {
    return false;
  }
  db.customBlocks = nextBlocks;
  await writeDb(db);
  return true;
}
