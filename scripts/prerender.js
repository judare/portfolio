// Puts the classic page's HTML into dist/index.html, so it reads (and ranks) without JavaScript.
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { render } from "../dist-ssr/entry-server.js";

const file = new URL("../dist/classic/index.html", import.meta.url);
const html = readFileSync(file, "utf8");
if (!html.includes("<!--app-->")) throw new Error("dist/classic/index.html has no <!--app--> placeholder");
writeFileSync(file, html.replace("<!--app-->", render()));
rmSync(new URL("../dist-ssr", import.meta.url), { recursive: true, force: true });
console.log("prerendered dist/classic/index.html");
