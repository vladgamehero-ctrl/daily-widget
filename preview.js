// ПРЕВЬЮ: все картинки по очереди с датами. Запускать внутри Scriptable, только для проверки
const BASE = "https://raw.githubusercontent.com/vladgamehero-ctrl/daily-widget/main/";
const SECONDS = 10;

const cfg = await new Request(BASE + "config.json?t=" + Date.now()).loadJSON();
const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const [y, m, d] = cfg.start.split("-").map(Number);
const items = [];
for (let i = 0; i < cfg.count; i++) {
  const day = new Date(Date.UTC(y, m - 1, d + i));
  items.push({
    url: BASE + "images/" + String(i + 1).padStart(2, "0") + ".jpg?v=" + cfg.version,
    date: day.getUTCDate() + " " + MONTHS[day.getUTCMonth()],
  });
}

const html = `<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>
body{margin:0;height:100vh;background:#1b1a22;display:flex;flex-direction:column;align-items:center;justify-content:center;font:17px -apple-system,sans-serif;color:#fff;-webkit-user-select:none;touch-action:manipulation}
#w{position:relative;width:170px;height:170px;border-radius:30px;overflow:hidden}
#w img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s}
#w img.on{opacity:1}
#n{margin:22px 0 4px;font-size:22px;font-weight:600}
#c{margin:0;color:#b5b2c0}
#b{display:flex;gap:12px;margin-top:32px}
button{font:inherit;color:#fff;background:#383645;border:0;border-radius:14px;height:50px;min-width:64px;padding:0 18px}
#p{min-width:120px}
</style>
<div id="w">${items.map((x) => `<img src="${x.url}">`).join("")}</div>
<p id="n"></p><p id="c"></p>
<div id="b"><button id="l">←</button><button id="p"></button><button id="r">→</button></div>
<script>
const dates=${JSON.stringify(items.map((x) => x.date))};
const $=(id)=>document.getElementById(id),im=document.querySelectorAll("img");
let k=0,t=null;
function show(){im.forEach((e,i)=>e.className=i===k?"on":"");$("n").textContent=dates[k];$("c").textContent="Картинка "+(k+1)+" из "+im.length}
function go(s){k=(k+s+im.length)%im.length;show()}
function play(on){clearInterval(t);t=on?setInterval(()=>go(1),${SECONDS * 1000}):null;$("p").textContent=on?"Пауза":"Играть"}
$("l").onclick=()=>{go(-1);play(false)};
$("r").onclick=()=>{go(1);play(false)};
$("p").onclick=()=>play(!t);
show();play(true);
</script>`;

const view = new WebView();
await view.loadHTML(html);
await view.present(true);
Script.complete();
