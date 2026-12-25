import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import gifenc from "gifenc";
import pngjs from "pngjs";

const { GIFEncoder, applyPalette, quantize } = gifenc;
const { PNG } = pngjs;

const PORT = 4174;
const W = 960;
const H = 700;
const NAMES = [
  "Rick Sanchez",
  "Morty Smith",
  "Summer Smith",
  "Beth Smith",
  "Jerry Smith",
  "Abadango Cluster Princess",
  "Birdperson",
  "Squanchy",
  "Mr. Meeseeks",
  "Evil Morty",
];
const name = (id) =>
  NAMES[(id - 1) % NAMES.length] +
  (id > NAMES.length ? ` ${Math.ceil(id / NAMES.length)}` : "");

const avatar = (id) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="hsl(${(id * 47) % 360} 45% 55%)"/><text x="150" y="190" font-size="120" text-anchor="middle" fill="white" font-family="sans-serif">${name(id)[0]}</text></svg>`;

const server = spawn(
  "npx",
  ["vite", "preview", "--port", String(PORT), "--strictPort"],
  { stdio: "ignore" },
);
const stop = () => server.kill();
process.on("exit", stop);

for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(`http://localhost:${PORT}/`)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
let blocked = 0;
await page.route("**/*", async (route) => {
  const url = route.request().url();
  if (url.startsWith(`http://localhost:${PORT}`) || url.startsWith("data:"))
    return route.continue();
  if (url.includes("/graphql")) {
    const { operationName, variables } = route.request().postDataJSON();
    if (operationName === "GetCharacters") {
      const first = variables.page === 1;
      const ids = first
        ? Array.from({ length: 30 }, (_, i) => i + 1)
        : [31, 32];
      return route.fulfill({
        json: {
          data: {
            characters: {
              __typename: "Characters",
              info: {
                __typename: "Info",
                count: 32,
                pages: 2,
                next: first ? 2 : null,
                prev: first ? null : 1,
              },
              results: ids.map((id) => ({
                __typename: "Character",
                id: String(id),
                name: name(id),
                species: id % 3 ? "Human" : "Alien",
              })),
            },
          },
        },
      });
    }
    if (operationName === "GetCharacterDetails") {
      const id = Number(variables.id);
      return route.fulfill({
        json: {
          data: {
            character: {
              __typename: "Character",
              id: String(id),
              name: name(id),
              species: "Human",
              status: "Alive",
              gender: "Male",
              origin: { __typename: "Location", name: "Earth (C-137)" },
              location: { __typename: "Location", name: "Citadel of Ricks" },
              image: `https://demo.invalid/avatar/${id}.svg`,
              episode: [
                "Pilot",
                "Lawnmower Dog",
                "Anatomy Park",
                "M. Night Shaym-Aliens!",
                "Meeseeks and Destroy",
              ].map((n, i) => ({
                __typename: "Episode",
                id: String(i + 1),
                name: n,
                episode: `S01E0${i + 1}`,
              })),
            },
          },
        },
      });
    }
  }
  const m = url.match(/avatar\/(\d+)\.svg/);
  if (m)
    return route.fulfill({
      contentType: "image/svg+xml",
      body: avatar(Number(m[1])),
    });
  blocked++;
  return route.abort();
});

const frames = [];
const snap = async (ms) => frames.push({ png: await page.screenshot(), ms });
const settle = () => page.waitForTimeout(250);

await page.goto(`http://localhost:${PORT}/`);
await page.getByText("Rick Sanchez", { exact: true }).waitFor();
await snap(900);
await page
  .locator(".sidebar")
  .evaluate((el) => el.scrollTo({ top: el.scrollHeight / 2 }));
await settle();
await snap(600);
await page
  .locator(".sidebar")
  .evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
await page.getByText("You've reached the end of the list!").waitFor();
await settle();
await snap(900);
await page.locator(".sidebar").evaluate((el) => el.scrollTo({ top: 0 }));
await page.getByText("Morty Smith", { exact: true }).click();
await page
  .getByRole("region", { name: "Character details" })
  .getByRole("heading", { level: 2, name: "Morty Smith" })
  .waitFor();
await settle();
await snap(1200);
const light = await page.screenshot();
await page.getByRole("button", { name: "Toggle theme" }).click();
await settle();
await snap(1200);
const dark = await page.screenshot();
await page.getByText("Summer Smith", { exact: true }).click();
await page
  .getByRole("region", { name: "Character details" })
  .getByRole("heading", { level: 2, name: "Summer Smith" })
  .waitFor();
await settle();
await snap(1500);

writeFileSync("docs/media/screenshot-light.png", light);
writeFileSync("docs/media/screenshot-dark.png", dark);

const SCALE = 2;
const gif = GIFEncoder();
for (const { png, ms } of frames) {
  const { data, width, height } = PNG.sync.read(png);
  const w = Math.floor(width / SCALE),
    h = Math.floor(height / SCALE);
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const s = (y * SCALE * width + x * SCALE) * 4,
        d = (y * w + x) * 4;
      rgba.set(data.subarray(s, s + 4), d);
    }
  const palette = quantize(rgba, 128);
  gif.writeFrame(applyPalette(rgba, palette), w, h, { palette, delay: ms });
}
gif.finish();
writeFileSync("docs/media/demo.gif", gif.bytes());
await browser.close();
stop();
const total = frames.reduce((a, f) => a + f.ms, 0);
console.log(
  `demo.gif ${(gif.bytes().length / 1e6).toFixed(2)} MB, ${total / 1000}s, blocked external requests: ${blocked}`,
);
