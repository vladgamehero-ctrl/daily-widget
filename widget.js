// Картинка дня для маленького виджета (Scriptable)
const BASE = "https://raw.githubusercontent.com/vladgamehero-ctrl/daily-widget/main/";

const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), "daily-widget");
if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
const at = (name) => fm.joinPath(dir, name);

// Номер картинки на дату: до старта первая, после последней снова по кругу
function pick(date, cfg) {
  const [y, m, d] = cfg.start.split("-").map(Number);
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const day = Math.max(0, Math.round((today - Date.UTC(y, m - 1, d)) / 86400000));
  return (day % cfg.count) + 1;
}

async function loadConfig() {
  const file = at("config.json");
  try {
    const r = new Request(BASE + "config.json?t=" + Date.now());
    r.timeoutInterval = 10;
    const cfg = await r.loadJSON();
    if (!cfg.start || !(cfg.count >= 0)) throw new Error("bad config");
    fm.writeString(file, JSON.stringify(cfg));
    return cfg;
  } catch (e) {
    return fm.fileExists(file) ? JSON.parse(fm.readString(file)) : null;
  }
}

async function loadImage(n, cfg) {
  const name = String(n).padStart(2, "0") + ".jpg";
  const file = at("v" + cfg.version + "-" + name);
  if (fm.fileExists(file)) return fm.readImage(file);
  const r = new Request(BASE + "images/" + name + "?v=" + cfg.version);
  r.timeoutInterval = 15;
  const img = await r.loadImage();
  if (r.response.statusCode !== 200) throw new Error("no image");
  fm.writeImage(file, img);
  return img;
}

async function build() {
  const w = new ListWidget();
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 1);
  w.refreshAfterDate = midnight;
  w.backgroundColor = new Color("#2b2233");
  const last = at("last.jpg");
  try {
    const cfg = await loadConfig();
    if (!cfg || !cfg.count) throw new Error("empty");
    const img = await loadImage(pick(now, cfg), cfg);
    w.backgroundImage = img;
    fm.writeImage(last, img);
    // Завтрашняя картинка заранее, чтобы сменилась и без интернета
    try { await loadImage(pick(midnight, cfg), cfg); } catch (e) {}
  } catch (e) {
    w.refreshAfterDate = new Date(now.getTime() + 30 * 60000);
    if (fm.fileExists(last)) w.backgroundImage = fm.readImage(last);
    else {
      const t = w.addText("Скоро ♥");
      t.textColor = Color.white();
      t.font = Font.mediumSystemFont(18);
      t.centerAlignText();
    }
  }
  return w;
}

const widget = await build();
if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentSmall();
Script.complete();
