import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { NUDGE_CODES } from "./nudges";

test("the app offers exactly the sentences the database accepts", () => {
  const sql = readFileSync("supabase/migrations/20261213100000_create_nudges.sql", "utf8");
  const allowed = /message_code in \(([^)]*)\)/.exec(sql)?.[1].match(/'([^']+)'/g)?.map((s) => s.slice(1, -1));
  assert.deepEqual([...NUDGE_CODES].sort(), [...(allowed ?? [])].sort());
});
