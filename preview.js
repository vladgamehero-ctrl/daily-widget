// Просмотр всех картинок подряд, по 10 секунд (только для проверки, запускать в Scriptable)
const BASE = "https://raw.githubusercontent.com/vladgamehero-ctrl/daily-widget/main/";
const SECONDS = 10;

const cfg = await new Request(BASE + "config.json?t=" + Date.now()).loadJSON();
const urls = [];
for (let i = 1; i <= cfg.count; i++) urls.push(BASE + "images/" + String(i).padStart(2, "0") + ".jpg?v=" + cfg.version);

const html = `<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{margin:0;height:100vh;background:#1b1a22;display:flex;flex-direction:column;align-items:center;justify-content:center;font:17px -apple-system,sans-serif;color:#fff}
#w{position:relative;width:170px;height:170px;border-radius:27px;overflow:hidden}
#w img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s}
#w img.on{opacity:1}
p{margin:20px 0 0}
</style>
<div id="w">${urls.map((u) => `<img src="${u}">`).join("")}</div><p id="n"></p>
<script>
const im=document.querySelectorAll("img");let k=0;
function show(){im.forEach((e,i)=>e.className=i===k?"on":"");document.getElementById("n").textContent=(k+1)+" / "+im.length}
function next(){k=(k+1)%im.length;show()}
show();let t=setInterval(next,${SECONDS * 1000});
document.body.onclick=()=>{clearInterval(t);next();t=setInterval(next,${SECONDS * 1000})};
</script>`;

const view = new WebView();
await view.loadHTML(html);
await view.present(true);
Script.complete();
