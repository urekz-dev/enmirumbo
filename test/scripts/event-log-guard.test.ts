import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it } from "vite-plus/test";
import { filesUnder, ROOT } from "./source-files.ts";

it("only the event-log module writes Analytics Engine points", () => {
  const callers = ["src", "scripts"]
    .flatMap((folder) => filesUnder(join(ROOT, folder)))
    .filter((file) => /\bwriteDataPoint\b/.test(readFileSync(file, "utf8")))
    .map((file) => relative(ROOT, file));
  expect(callers).toEqual(["src/lib/event-log.ts"]);
});
