/* HomeHub: read receipts on this device (v0.16.0, docs/local-vault-plan.md phase 5). Free and private: the picture never
   leaves the phone or computer. Text is read with Tesseract (an open source reader, about 15 MB, fetched once and then
   cached by the browser), and receipt lines are picked out by simple rules: a name followed by a price. It is plainer
   than the cloud reader: it does not guess categories well and cannot read product pages, so every line still lands in
   To review. Returns the same JSON the app asks the cloud reader for. */
(function (root) {
  const TESS = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
  let worker = null;
  const load = () => new Promise((res, rej) => { if (root.Tesseract) return res(); const s = document.createElement("script"); s.src = TESS; s.onload = res; s.onerror = () => rej(new Error("the on device reader could not be loaded; check the connection once")); document.head.appendChild(s); });
  async function getWorker(onp) { if (worker) return worker; await load(); worker = await root.Tesseract.createWorker("eng", 1, { logger: (m) => onp && m.progress != null && onp(m) }); return worker; }
  const SKIP = /\b(sub ?total|total|tax|change|cash|visa|master ?card|amex|discover|debit|credit|balance|tender|savings?|discount|coupon|card|auth|approved|tip|amount due|due|payment|refund|you saved|points|rewards|member|ref ?#|trans|items? sold)\b/i;
  const FOOD = /\b(milk|eggs?|bread|cheese|chicken|beef|pork|turkey|fish|salmon|apple|banana|berr|grape|orange|lemon|lime|rice|pasta|juice|yogurt|yoghurt|butter|coffee|tea|cereal|oat|produce|fruit|veg|tomato|onion|potato|lettuce|spinach|carrot|avocado|cream|flour|sugar|salt|sauce|soup|beans|snack|chips|cookie|cracker|water|soda|seltzer|frozen|pizza|tortilla|bagel|ham|bacon|sausage|tofu|garlic|pepper|cucumber|broccoli|nuts?|peanut|almond|honey|jam|ketchup|mayo|mustard|oil)/i;
  const COLD = /\b(milk|eggs?|cheese|chicken|beef|pork|turkey|fish|salmon|yogurt|yoghurt|butter|cream|lettuce|spinach|berr|ham|bacon|sausage|tofu|juice|frozen|pizza)/i;
  const MED = /\b(tylenol|advil|ibuprofen|acetaminophen|aspirin|naproxen|aleve|allergy|claritin|zyrtec|benadryl|cough|cold|flu|antacid|tums|vitamin|supplement|melatonin|medicine|rx|pharm)/i;
  const CARE = /\b(bandage|band ?aid|cleanser|lotion|shampoo|conditioner|toothpaste|toothbrush|floss|sunscreen|spf|serum|moisturi[sz]er|deodorant|razor|soap bar|body wash|lip balm|tampon|pads?)/i;
  const HOME = /\b(paper towel|towels?|detergent|dish|soap|trash|garbage|bags?|sponge|bleach|cleaner|wipes|foil|wrap|batter(y|ies)|bulb|tissue|toilet|napkin|filter)/i;
  const title = (s) => s.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase());
  function parse(texts) {
    let store = null, date = null; const lines = [];
    texts.forEach((text, n) => {
      const L = String(text || "").split(/\r?\n/).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
      if (!store && n === 0) { const s = L.slice(0, 6).find((x) => (x.match(/[A-Za-z]/g) || []).length >= 4 && !/\d{3,}/.test(x) && !SKIP.test(x)); if (s) store = title(s.replace(/[^A-Za-z0-9&' ]/g, " ").replace(/\s+/g, " ").trim()).slice(0, 40); }
      if (!date) for (const x of L) { const m = x.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/); if (m) { let [mo, d, y] = [Number(m[1]), Number(m[2]), Number(m[3])]; if (y < 100) y += 2000; if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y >= 2000 && y <= 2100) { date = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`; break; } } }
      for (const x of L) {
        if (SKIP.test(x)) continue;
        const m = x.match(/^(.*?[A-Za-z].*?)\s+\$?\s?(\d{1,4})[.,](\d{2})\s*[A-Z*]{0,2}$/); if (!m) continue;
        let name = m[1], qty = 1; const q = name.match(/^(\d{1,2})\s*[@xX]\s+/); if (q) { qty = Number(q[1]); name = name.slice(q[0].length); }
        name = name.replace(/\b\d{5,}\b/g, " ").replace(/[^A-Za-z0-9&%.' ]/g, " ").replace(/\s+/g, " ").trim(); if ((name.match(/[A-Za-z]/g) || []).length < 3) continue;
        const cents = Number(m[2]) * 100 + Number(m[3]); if (!(cents > 0) || cents > 500000) continue;
        const med = MED.test(name), care = CARE.test(name), food = FOOD.test(name), home = HOME.test(name);
        const category = med || care ? "health_body" : food ? "grocery" : home ? "household" : "other";
        lines.push({ name: title(name).slice(0, 60), qty, unit: "unit", price_cents: cents, category, health_kind: med ? "medicine" : care ? "care" : null,
          shelf: category === "grocery" ? (COLD.test(name) ? "Fridge" : "Pantry") : null, match_item_id: null, store: null, date: null });
      }
    });
    return { kind: lines.length ? "receipt" : "other", store, date, lines, read_on: "this device" };
  }
  async function read(images, onp) {
    const w = await getWorker(onp); const texts = [];
    for (const im of images) { const { data } = await w.recognize(im); texts.push(data && data.text); }
    return JSON.stringify(parse(texts));
  }
  root.HomeHubReader = { read, parse };
})(typeof window !== "undefined" ? window : globalThis);
