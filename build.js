import { context } from "esbuild";
import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
for (let f of [
  "src/index.html",
  "style.css",
  "story.html",
  "node_modules/three/LICENSE",
])
  copyFileSync(f, "dist/" + f.split("/").pop());
const ctx = await context({
  entryPoints: ["src/main.js"],
  bundle: true,
  loader: { ".mp3": "dataurl" },
  format: "esm",
  minify: true,
  outfile: "dist/game.js",
});
await ctx.rebuild();
if (process.argv.includes("--serve")) {
  await ctx.watch();
  await ctx.serve({ host: "127.0.0.1", port: 5173, servedir: "dist" });
  console.log("http://127.0.0.1:5173");
} else await ctx.dispose();
if (!process.argv.includes("--serve")) {
  const { readFileSync, writeFileSync } = await import("node:fs");
  const read = (name) => readFileSync("dist/" + name, "utf8");
  const script = read("game.js").replaceAll("</script", "<\\/script");
  const page = read("index.html")
    .replace(
      '<link rel="stylesheet" href="./style.css">',
      () => "<style>" + read("style.css") + "</style>",
    )
    .replace(
      ' src="./game.js">',
      () =>
        ">const novel=URL.createObjectURL(new Blob([" +
        JSON.stringify(read("story.html")).replaceAll("<", "\\u003c") +
        '],{type:"text/html;charset=utf-8"}));' +
        script.replaceAll("./story.html", "__NOVEL__") +
        ';new MutationObserver(()=>{for(const a of document.querySelectorAll("a[href=__NOVEL__]"))a.href=novel}).observe(document.body,{subtree:true,childList:true});document.querySelector("nav a").href=novel;',
    );
  writeFileSync("小小幸福世界.html", page + "<!-- " + read("LICENSE") + " -->");
  copyFileSync("小小幸福世界.html", "index.html");
  copyFileSync("index.html", "dist/index.html");
}
