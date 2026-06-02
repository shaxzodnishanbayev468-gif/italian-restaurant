/* =========================================================
   PARLO — Italyan tili tutori (o'zbekcha)
   tutor.js · ES module, build qadami yo'q.

   Bu modul: kurs ma'lumotlari, ovozli talaffuz (Web Speech
   TTS), nutqni tanish (STT), so'z kartalari (oraliqli takror),
   Speaking tahlili va localStorage'dagi jarayonni boshqaradi.
   Brauzer imkoniyatini topa olmasa — chiroyli "degrade" qiladi.
   ========================================================= */

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

/* =========================================================
   Matn yordamchilari (talaffuz tahlili uchun)
   ========================================================= */
function norm(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // diakritik belgilarni olib tashlash
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/'/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function lev(a, b) {
  a = a || ""; b = b || "";
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
  return d[m][n];
}
const sayText = (s) => s.replace(/\s*\/\s*/g, ", ").replace(/…/g, "").trim();
const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/* =========================================================
   Kurs ma'lumotlari — 1-oy (A1) darslari
   ========================================================= */
const LESSONS = [
  {
    id: "l1", emoji: "👋", level: "A1",
    it: "Saluti", uz: "Salomlashish",
    blurb: "Salom berish, rahmat aytish va xayrlashish — eng birinchi qadam.",
    vocab: [
      { it: "Ciao", uz: "Salom / Xayr", phon: "chao" },
      { it: "Buongiorno", uz: "Xayrli kun", phon: "buon-jorno" },
      { it: "Buonasera", uz: "Xayrli kech", phon: "buona-sera" },
      { it: "Arrivederci", uz: "Ko'rishguncha", phon: "arrive-derchi" },
      { it: "Grazie", uz: "Rahmat", phon: "grat-sie" },
      { it: "Prego", uz: "Arzimaydi / Marhamat", phon: "prego" },
      { it: "Per favore", uz: "Iltimos", phon: "per favore" },
      { it: "Scusa", uz: "Kechirasiz (norasmiy)", phon: "skuza" },
      { it: "Come stai?", uz: "Qalaysan?", phon: "kome stay" }
    ],
    phrases: [
      { it: "Ciao, come stai?", uz: "Salom, qalaysan?" },
      { it: "Bene, grazie! E tu?", uz: "Yaxshi, rahmat! Sen-chi?" },
      { it: "Buongiorno, signora!", uz: "Xayrli kun, xonim!" }
    ],
    note: "Do'stona muloqotda <strong>ciao</strong> (salom/xayr) ishlatiladi. Rasmiy holatda esa <strong>buongiorno</strong> (kunduzi) yoki <strong>buonasera</strong> (kechqurun). &laquo;Qalaysan?&raquo; — norasmiy <strong>come stai?</strong>, rasmiy esa <strong>come sta?</strong>.",
    quiz: { q: "&laquo;Rahmat&raquo; italyancha qanday?", opts: ["Prego", "Grazie", "Scusa", "Ciao"], a: 1,
      ok: "Esatto! ✅ Grazie = rahmat. Javoban &laquo;prego&raquo; (arzimaydi) deyiladi.",
      no: "Yaqin! To'g'risi — Grazie. &laquo;Prego&raquo; esa &laquo;arzimaydi&raquo; degani." }
  },
  {
    id: "l2", emoji: "🔢", level: "A1",
    it: "I numeri 0–20", uz: "Raqamlar 0–20",
    blurb: "Sanash, narx so'rash va yoshni aytish uchun kerakli raqamlar.",
    vocab: [
      { it: "zero", uz: "0", phon: "dzero" },
      { it: "uno", uz: "1", phon: "uno" },
      { it: "due", uz: "2", phon: "due" },
      { it: "tre", uz: "3", phon: "tre" },
      { it: "quattro", uz: "4", phon: "kuattro" },
      { it: "cinque", uz: "5", phon: "chinkue" },
      { it: "sei", uz: "6", phon: "sey" },
      { it: "sette", uz: "7", phon: "sette" },
      { it: "otto", uz: "8", phon: "otto" },
      { it: "nove", uz: "9", phon: "nove" },
      { it: "dieci", uz: "10", phon: "dyechi" },
      { it: "undici", uz: "11", phon: "undichi" },
      { it: "dodici", uz: "12", phon: "dodichi" },
      { it: "venti", uz: "20", phon: "venti" }
    ],
    phrases: [
      { it: "Ho due fratelli.", uz: "Mening ikkita akam/ukam bor." },
      { it: "Un caffè e due cornetti, per favore.", uz: "Bitta kofe va ikkita kruassan, iltimos." },
      { it: "Quanto? Dieci euro.", uz: "Qancha? O'n yevro." }
    ],
    note: "11–16 oxiri <em>-dici</em> bilan tugaydi (undici, dodici…). Diqqat: <strong>c</strong> harfi <em>e/i</em> oldidan &laquo;ch&raquo; o'qiladi — <strong>cinque</strong> = &laquo;chinkue&raquo;, <strong>dieci</strong> = &laquo;dyechi&raquo;.",
    quiz: { q: "<strong>cinque</strong> — bu qaysi raqam?", opts: ["3", "4", "5", "7"], a: 2,
      ok: "Bravo! ✅ cinque = 5 (&laquo;chinkue&raquo;).",
      no: "Yo'q — cinque = 5. &laquo;chinkue&raquo; deb o'qiladi." }
  },
  {
    id: "l3", emoji: "🧩", level: "A1",
    it: "Essere e Avere", uz: "Bo'lmoq va Ega bo'lmoq",
    blurb: "Italyan tilining ikki eng muhim fe'li — gaplarning poydevori.",
    vocab: [
      { it: "io sono", uz: "men ...man", phon: "io sono" },
      { it: "tu sei", uz: "sen ...san", phon: "tu sey" },
      { it: "lui/lei è", uz: "u ...dir", phon: "lui/ley e" },
      { it: "noi siamo", uz: "biz ...miz", phon: "noy syamo" },
      { it: "voi siete", uz: "sizlar ...siz", phon: "voy syete" },
      { it: "loro sono", uz: "ular ...dir", phon: "loro sono" },
      { it: "io ho", uz: "menda bor", phon: "io o" },
      { it: "tu hai", uz: "senda bor", phon: "tu ay" },
      { it: "lui/lei ha", uz: "unda bor", phon: "a" },
      { it: "noi abbiamo", uz: "bizda bor", phon: "abbyamo" },
      { it: "loro hanno", uz: "ularda bor", phon: "anno" }
    ],
    phrases: [
      { it: "Io sono uzbeko.", uz: "Men o'zbekman. (erkak)" },
      { it: "Ho vent'anni.", uz: "Men yigirma yoshdaman." },
      { it: "Lei è italiana.", uz: "U (ayol) italiyalik." }
    ],
    note: "<strong>essere</strong> = bo'lmoq, <strong>avere</strong> = ega bo'lmoq. Yoshni aytishda <em>avere</em> ishlatiladi: <strong>Ho vent'anni</strong> (so'zma-so'z: &laquo;menda 20 yil bor&raquo;). Muhim: <strong>ho, hai, ha, hanno</strong> da <em>h</em> yoziladi, lekin <u>o'qilmaydi</u>.",
    quiz: { q: "&laquo;Men o'zbekman&raquo; — qaysi to'g'ri?", opts: ["Io ho uzbeko", "Io sono uzbeko", "Io sei uzbeko", "Tu sono uzbeko"], a: 1,
      ok: "Esatto! ✅ Io sono uzbeko — &laquo;sono&raquo; = men ...man (essere).",
      no: "To'g'risi: Io sono uzbeko. &laquo;sono&raquo; = men ...man." }
  },
  {
    id: "l4", emoji: "👨‍👩‍👧", level: "A1",
    it: "La famiglia", uz: "Oila",
    blurb: "Oila a'zolari va aniqlik artikllari (il / la).",
    vocab: [
      { it: "la famiglia", uz: "oila", phon: "la familya" },
      { it: "la madre / la mamma", uz: "ona / oyi", phon: "madre / mamma" },
      { it: "il padre / il papà", uz: "ota / dada", phon: "padre / papa" },
      { it: "il fratello", uz: "aka / uka", phon: "fratello" },
      { it: "la sorella", uz: "opa / singil", phon: "sorella" },
      { it: "il figlio", uz: "o'g'il", phon: "filyo" },
      { it: "la figlia", uz: "qiz", phon: "filya" },
      { it: "i genitori", uz: "ota-ona", phon: "jenitori" },
      { it: "il nonno / la nonna", uz: "bobo / buvi", phon: "nonno / nonna" }
    ],
    phrases: [
      { it: "Questa è mia madre.", uz: "Bu mening onam." },
      { it: "Ho un fratello e una sorella.", uz: "Mening bitta akam va bitta opam bor." },
      { it: "Mio padre si chiama Karim.", uz: "Otamning ismi Karim." }
    ],
    note: "Aniqlik artikllari: <strong>il</strong> (erkak), <strong>la</strong> (ayol). Egalik olmoshi: <strong>mio</strong> (erkak), <strong>mia</strong> (ayol) — &laquo;mening&raquo;. Talaffuz: <em>figlio</em> &laquo;filyo&raquo;, <em>famiglia</em> &laquo;familya&raquo; (gl = &laquo;ly&raquo;).",
    quiz: { q: "<strong>la sorella</strong> — bu kim?", opts: ["aka/uka", "opa/singil", "ona", "buvi"], a: 1,
      ok: "Brava! ✅ sorella = opa/singil.",
      no: "sorella = opa/singil. (aka/uka = fratello)" }
  },
  {
    id: "l5", emoji: "☕", level: "A1",
    it: "Al bar", uz: "Kafeda buyurtma",
    blurb: "Kofe buyurtma qilish — eng &laquo;italyancha&raquo; vaziyat!",
    vocab: [
      { it: "un caffè", uz: "bitta kofe (espresso)", phon: "un kaffe" },
      { it: "un cappuccino", uz: "kapuchino", phon: "kappuchino" },
      { it: "un tè", uz: "choy", phon: "te" },
      { it: "un cornetto", uz: "kruassan", phon: "kornetto" },
      { it: "il conto", uz: "hisob (chek)", phon: "il konto" },
      { it: "Vorrei…", uz: "…xohlardim", phon: "vorrey" },
      { it: "Quanto costa?", uz: "Qancha turadi?", phon: "kuanto kosta" },
      { it: "il menù", uz: "menyu", phon: "menu" }
    ],
    phrases: [
      { it: "Vorrei un caffè, per favore.", uz: "Bitta kofe bo'lsa, iltimos." },
      { it: "Quanto costa un cappuccino?", uz: "Kapuchino qancha turadi?" },
      { it: "Il conto, per favore.", uz: "Hisobni bering, iltimos." }
    ],
    note: "<strong>un / uno / una / un'</strong> = &laquo;bitta / bir&raquo;. Eng foydali muloyim ibora — <strong>Vorrei…</strong> (xohlardim). Restoranda doim oxiriga <strong>per favore</strong> (iltimos) qo'shing — italyaliklar buni juda qadrlaydi.",
    quiz: { q: "Eng muloyim buyurtma qaysi?", opts: ["Caffè!", "Vorrei un caffè, per favore.", "Dammi un caffè", "Caffè adesso"], a: 1,
      ok: "Perfetto! ✅ &laquo;Vorrei… per favore&raquo; — eng muloyim va tabiiy shakl.",
      no: "Eng muloyimi: Vorrei un caffè, per favore." }
  },
  {
    id: "l6", emoji: "🎨", level: "A1",
    it: "Colori e giorni", uz: "Ranglar va kunlar",
    blurb: "Ranglar va hafta kunlari — kundalik mayda suhbatlar uchun.",
    vocab: [
      { it: "rosso", uz: "qizil", phon: "rosso" },
      { it: "verde", uz: "yashil", phon: "verde" },
      { it: "bianco", uz: "oq", phon: "byanko" },
      { it: "nero", uz: "qora", phon: "nero" },
      { it: "giallo", uz: "sariq", phon: "jallo" },
      { it: "blu", uz: "ko'k", phon: "blu" },
      { it: "lunedì", uz: "dushanba", phon: "lunedi" },
      { it: "martedì", uz: "seshanba", phon: "martedi" },
      { it: "venerdì", uz: "juma", phon: "venerdi" },
      { it: "oggi / domani", uz: "bugun / ertaga", phon: "oji / domani" }
    ],
    phrases: [
      { it: "Oggi è lunedì.", uz: "Bugun dushanba." },
      { it: "Il mio colore preferito è il verde.", uz: "Mening sevimli rangim — yashil." },
      { it: "Domani è venerdì!", uz: "Ertaga juma!" }
    ],
    note: "Hafta kunlarining ko'pi <em>-dì</em> bilan tugaydi va urg'u oxirgi bo'g'inga tushadi: lune<strong>dì</strong>. Italiya bayrog'i ranglari: <strong>verde, bianco, rosso</strong> 🇮🇹. <em>gi</em> = &laquo;ji&raquo; (giallo = &laquo;jallo&raquo;).",
    quiz: { q: "<strong>rosso</strong> — qaysi rang?", opts: ["yashil", "qizil", "ko'k", "sariq"], a: 1,
      ok: "Sì! ✅ rosso = qizil.",
      no: "rosso = qizil. (yashil = verde)" }
  },
  {
    id: "l7", emoji: "🗣️", level: "A1",
    it: "Il presente", uz: "Hozirgi zamon (fe'llar)",
    blurb: "Fe'llarni tuslash — gap tuzishning kaliti (-are guruhi).",
    vocab: [
      { it: "parlare", uz: "gapirmoq", phon: "parlare" },
      { it: "io parlo", uz: "men gapiraman", phon: "parlo" },
      { it: "tu parli", uz: "sen gapirasan", phon: "parli" },
      { it: "lui/lei parla", uz: "u gapiradi", phon: "parla" },
      { it: "noi parliamo", uz: "biz gapiramiz", phon: "parlyamo" },
      { it: "voi parlate", uz: "sizlar gapirasiz", phon: "parlate" },
      { it: "loro parlano", uz: "ular gapiradi", phon: "parlano" },
      { it: "abitare", uz: "yashamoq", phon: "abitare" },
      { it: "lavorare", uz: "ishlamoq", phon: "lavorare" }
    ],
    phrases: [
      { it: "Parlo un po' di italiano.", uz: "Men ozgina italyancha gapiraman." },
      { it: "Dove abiti?", uz: "Qayerda yashaysan?" },
      { it: "Abito a Tashkent.", uz: "Men Toshkentda yashayman." }
    ],
    note: "Fe'llar 3 guruhga bo'linadi: <strong>-are</strong> (parlare), <strong>-ere</strong> (prendere), <strong>-ire</strong> (dormire). <em>-are</em> guruhi qo'shimchalari: <strong>-o, -i, -a, -iamo, -ate, -ano</strong> → parl<u>o</u>, parl<u>i</u>, parl<u>a</u>…",
    quiz: { q: "&laquo;Men italyancha gapiraman&raquo;", opts: ["Io parla italiano", "Io parlo italiano", "Io parli italiano", "Tu parlo italiano"], a: 1,
      ok: "Bravo! ✅ Io parlo — &laquo;-o&raquo; qo'shimchasi &laquo;men&raquo;ni bildiradi.",
      no: "To'g'risi: Io parlo italiano." }
  },
  {
    id: "l8", emoji: "🧭", level: "A1",
    it: "Chiedere la strada", uz: "Yo'l so'rash",
    blurb: "Adashib qolsang — qanday so'rash kerak? Sayohat uchun zarur.",
    vocab: [
      { it: "Dov'è…?", uz: "…qayerda?", phon: "dove" },
      { it: "a destra", uz: "o'ngga", phon: "a destra" },
      { it: "a sinistra", uz: "chapga", phon: "a sinistra" },
      { it: "sempre dritto", uz: "to'g'riga", phon: "sempre dritto" },
      { it: "vicino / lontano", uz: "yaqin / uzoq", phon: "vichino / lontano" },
      { it: "la stazione", uz: "vokzal / bekat", phon: "statsyone" },
      { it: "il bagno", uz: "hojatxona", phon: "banyo" },
      { it: "Scusi…", uz: "Kechirasiz (rasmiy)", phon: "skuzi" }
    ],
    phrases: [
      { it: "Scusi, dov'è la stazione?", uz: "Kechirasiz, vokzal qayerda?" },
      { it: "È sempre dritto, poi a destra.", uz: "To'g'riga, keyin o'ngga." },
      { it: "Dov'è il bagno, per favore?", uz: "Hojatxona qayerda, iltimos?" }
    ],
    note: "Notanish odamdan so'rashda <strong>Scusi</strong> (rasmiy &laquo;kechirasiz&raquo;) bilan boshlang. <strong>Dov'è…?</strong> = &laquo;…qayerda?&raquo;. Yo'nalishlar: <strong>a destra</strong> (o'ng), <strong>a sinistra</strong> (chap), <strong>dritto</strong> (to'g'ri).",
    quiz: { q: "&laquo;O'ngga&raquo; italyancha?", opts: ["a sinistra", "dritto", "a destra", "vicino"], a: 2,
      ok: "Esatto! ✅ a destra = o'ngga.",
      no: "&laquo;O'ngga&raquo; = a destra. (chapga = a sinistra)" }
  }
];

/* Daraja aniqlash testi */
const LEVEL_QUIZ = [
  { q: "Italyancha &laquo;Salom&raquo; qanday?", opts: ["Ciao", "Gracias", "Bonjour", "Hola"], a: 0 },
  { q: "&laquo;Grazie&raquo; nimani anglatadi?", opts: ["Iltimos", "Rahmat", "Kechirasiz", "Xayr"], a: 1 },
  { q: "&laquo;Io ___ italiano&raquo; (men gapiraman) — qaysi to'g'ri?", opts: ["parla", "parlo", "parli", "parlare"], a: 1 },
  { q: "&laquo;Ho vent'anni&raquo; nimani bildiradi?", opts: ["Yigirma yoshdaman", "Soat yigirma", "Yigirmata uy", "Yigirma kun"], a: 0 },
  { q: "&laquo;Ieri sono andato al mare&raquo; — bu qaysi zamon?", opts: ["Hozirgi", "O'tgan", "Kelasi", "Shartli"], a: 1 }
];

/* Speaking mashqlari */
const SPEAKING = [
  { role: "Salomlashish", it: "Ciao, come stai?", uz: "Salom, qalaysan?" },
  { role: "Tanishish", it: "Mi chiamo Aziz, piacere.", uz: "Mening ismim Aziz, tanishganimdan xursandman." },
  { role: "Tanishish", it: "Sono uzbeko e parlo un po' di italiano.", uz: "Men o'zbekman va ozgina italyancha gapiraman." },
  { role: "Kafeda", it: "Vorrei un caffè, per favore.", uz: "Bitta kofe bo'lsa, iltimos." },
  { role: "Kafeda", it: "Quanto costa un cappuccino?", uz: "Kapuchino qancha turadi?" },
  { role: "Yo'l so'rash", it: "Scusi, dov'è la stazione?", uz: "Kechirasiz, vokzal qayerda?" },
  { role: "Kundalik", it: "Oggi è una bella giornata.", uz: "Bugun chiroyli kun." },
  { role: "Kundalik", it: "Mi piace molto la cucina italiana.", uz: "Menga italyan oshxonasi juda yoqadi." },
  { role: "Reja", it: "Domani vado a lavorare.", uz: "Ertaga ishga boraman." },
  { role: "Tanishish", it: "Ho venticinque anni e abito a Tashkent.", uz: "Men yigirma besh yoshdaman va Toshkentda yashayman." }
];

/* Kartalar to'plami — barcha darslar lug'atidan (takrorsiz) */
const DECK = (() => {
  const seen = new Set(); const out = [];
  LESSONS.forEach((L) => L.vocab.forEach((v) => {
    const key = norm(v.it);
    if (key && !seen.has(key)) { seen.add(key); out.push(v); }
  }));
  return out;
})();

/* =========================================================
   localStorage — jarayon
   ========================================================= */
const KEY = "parlo:v1";
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      lessonsDone: s.lessonsDone || [],
      cards: s.cards || {},
      speaking: s.speaking || [],
      streak: s.streak || { count: 0, last: null },
      level: s.level || null
    };
  } catch (e) {
    return { lessonsDone: [], cards: {}, speaking: [], streak: { count: 0, last: null }, level: null };
  }
}
let state = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

const todayStr = () => new Date().toISOString().slice(0, 10);
function touchStreak() {
  const t = todayStr();
  const s = state.streak;
  if (s.last !== t) {
    const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    s.count = s.last === y ? s.count + 1 : 1;
    s.last = t;
    save();
  }
}

/* =========================================================
   Ovozli talaffuz (Web Speech — TTS)
   ========================================================= */
const TTS = (() => {
  const synth = window.speechSynthesis;
  const supported = !!synth;
  let voice = null;
  function pick() {
    if (!synth) return;
    const vs = synth.getVoices() || [];
    voice = vs.find((v) => /^it[-_]/i.test(v.lang)) ||
            vs.find((v) => (v.lang || "").toLowerCase().startsWith("it")) || null;
  }
  if (synth) { pick(); synth.addEventListener && synth.addEventListener("voiceschanged", pick); synth.onvoiceschanged = pick; }
  function speak(text, { rate = 0.9, onstart, onend } = {}) {
    if (!synth) { onend && onend(); return false; }
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "it-IT"; u.rate = rate; u.pitch = 1;
      if (voice) u.voice = voice;
      if (onstart) u.onstart = onstart;
      u.onend = () => onend && onend();
      u.onerror = () => onend && onend();
      synth.speak(u);
      return true;
    } catch (e) { onend && onend(); return false; }
  }
  return { supported, speak, hasItalian: () => !!voice };
})();

/* Barcha [data-say] tugmalari uchun — delegatsiya */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-say]");
  if (!b) return;
  const text = b.getAttribute("data-say");
  if (!text) return;
  $$(".is-playing").forEach((x) => x.classList.remove("is-playing"));
  b.classList.add("is-playing");
  TTS.speak(text, { onend: () => b.classList.remove("is-playing") });
});

/* =========================================================
   Nutqni tanish (Web Speech — STT)
   ========================================================= */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const STT_SUPPORTED = !!SR;

/* =========================================================
   Toast
   ========================================================= */
let toastEl, toastTimer;
function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  requestAnimationFrame(() => toastEl.classList.add("is-show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
}

/* =========================================================
   Talaffuz tahlili
   ========================================================= */
function analyze(target, heard) {
  const nt = norm(target), nh = norm(heard);
  const tWords = nt.split(" ").filter(Boolean);
  const hWords = nh.split(" ").filter(Boolean);
  const hSet = new Set(hWords);
  const missed = [];
  let matched = 0;
  tWords.forEach((w) => {
    const ok = hSet.has(w) || hWords.some((h) => h.length > 2 && w.length > 2 && lev(h, w) <= 1);
    if (ok) matched++; else missed.push(w);
  });
  const coverage = tWords.length ? matched / tWords.length : 0;
  const maxLen = Math.max(nt.length, nh.length, 1);
  const charSim = Math.max(0, 1 - lev(nt, nh) / maxLen);
  const score = Math.round(Math.min(100, (0.55 * coverage + 0.45 * charSim) * 100));
  return { score, missed, empty: !nh };
}

/* =========================================================
   1) Daraja aniqlash testi
   ========================================================= */
function renderLevel() {
  const box = $("#levelBox");
  if (!box) return;
  let i = 0, correct = 0;

  const showQ = () => {
    const item = LEVEL_QUIZ[i];
    box.innerHTML = `
      <div class="quiz__progress"><span style="width:${(i / LEVEL_QUIZ.length) * 100}%"></span></div>
      <p class="quiz__sub">Savol ${i + 1} / ${LEVEL_QUIZ.length}</p>
      <p class="quiz__q">${item.q}</p>
      <div class="quiz__opts">
        ${item.opts.map((o, k) => `<button class="opt" data-k="${k}"></button>`).join("")}
      </div>
      <p class="quiz__feedback"></p>`;
    const opts = $$(".opt", box);
    opts.forEach((btn, k) => { btn.textContent = item.opts[k]; });
    const fb = $(".quiz__feedback", box);
    opts.forEach((btn) => btn.addEventListener("click", () => {
      const k = +btn.dataset.k;
      opts.forEach((b) => { b.disabled = true; });
      if (k === item.a) {
        correct++;
        btn.classList.add("is-correct");
        fb.textContent = "To'g'ri! ✅"; fb.className = "quiz__feedback ok";
      } else {
        btn.classList.add("is-wrong");
        opts[item.a].classList.add("is-correct");
        fb.textContent = "Hechqisi yo'q — eslab qolamiz. 🙂"; fb.className = "quiz__feedback no";
      }
      setTimeout(() => { i++; (i < LEVEL_QUIZ.length) ? showQ() : showResult(); }, 1100);
    }));
  };

  const showResult = () => {
    let label, msg;
    if (correct <= 1) { label = "A0"; msg = "Ajoyib boshlanish! Biz toza noldan, sekin va mazza qilib boshlaymiz. Hech narsa bilmaslik — eng yaxshi start."; }
    else if (correct <= 3) { label = "A1"; msg = "Bir nimalarni bilarkansan! Poydevor bor — A1 darslaridan ishonch bilan davom etamiz."; }
    else if (correct === 4) { label = "A1+"; msg = "Zo'r! Asoslar mustahkam. Tezroq A2 sari ketamiz, ko'proq gapirishga urg'u beramiz."; }
    else { label = "A2"; msg = "Vaa, bravo! 👏 Allaqachon yaxshi bilasan. Endi asosiy e'tibor — Speaking va ravonlik."; }
    state.level = label; save();
    box.innerHTML = `
      <div class="level__result">
        <div class="level__badge">${label}</div>
        <h3>Sening darajang: ${label}</h3>
        <p>${msg}</p>
        <div class="hero__actions" style="justify-content:center">
          <a href="#lessons" class="btn btn--gold" data-cursor="link"><span>Darslarni boshlash</span></a>
          <button class="btn btn--ghost" id="lvRetry" data-cursor="link"><span>Qayta urinish</span></button>
        </div>
      </div>`;
    $("#lvRetry", box)?.addEventListener("click", () => { i = 0; correct = 0; showQ(); });
    renderProgress();
  };

  // Avval natija bo'lsa — qisqa xulosa, lekin qayta topshirish mumkin
  if (state.level) {
    box.innerHTML = `
      <div class="level__result">
        <div class="level__badge">${state.level}</div>
        <h3>Joriy darajang: ${state.level}</h3>
        <p>Xohlasang qayta tekshirib ko'ramiz, yoki to'g'ri darslarga o'tamiz.</p>
        <div class="hero__actions" style="justify-content:center">
          <a href="#lessons" class="btn btn--gold" data-cursor="link"><span>Darslarga o'tish</span></a>
          <button class="btn btn--ghost" id="lvStart" data-cursor="link"><span>Qaytadan aniqlash</span></button>
        </div>
      </div>`;
    $("#lvStart", box)?.addEventListener("click", () => { i = 0; correct = 0; showQ(); });
  } else {
    showQ();
  }
}

/* =========================================================
   2) Darslar — grid + modal
   ========================================================= */
let modal;
function buildModal() {
  modal = document.createElement("div");
  modal.className = "lmodal";
  modal.innerHTML = `
    <div class="lmodal__panel" role="dialog" aria-modal="true">
      <div class="lmodal__head">
        <h3 class="lmodal__title" id="lmTitle"></h3>
        <button class="lmodal__close" id="lmClose" aria-label="Yopish">✕</button>
      </div>
      <div class="lmodal__body" id="lmBody"></div>
    </div>`;
  document.body.appendChild(modal);
  const close = () => { modal.classList.remove("is-open"); document.body.style.overflow = ""; };
  $("#lmClose", modal).addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

function openLesson(id) {
  const L = LESSONS.find((x) => x.id === id);
  if (!L) return;
  if (!modal) buildModal();
  $("#lmTitle", modal).innerHTML = `${L.emoji} ${L.it}<span>${L.uz}</span>`;
  const body = $("#lmBody", modal);
  body.innerHTML = `
    <h4>📚 Yangi so'zlar</h4>
    <div>${L.vocab.map((v) => `
      <div class="vrow">
        <button class="say" data-say="${escAttr(sayText(v.it))}" aria-label="Eshitish">🔊</button>
        <span class="vrow__it">${v.it}<small>${v.phon}</small></span>
        <span class="vrow__uz">${v.uz}</span>
      </div>`).join("")}</div>

    <h4>💬 Misol gaplar</h4>
    <div>${L.phrases.map((p) => `
      <div class="prow">
        <button class="say" data-say="${escAttr(sayText(p.it))}" aria-label="Eshitish">🔊</button>
        <div class="prow__main"><span class="it">${p.it}</span><span class="uz">${p.uz}</span></div>
      </div>`).join("")}</div>

    <h4>🧭 O'zbekcha izoh</h4>
    <div class="note">${L.note}</div>

    <h4>✍️ Kichik mashq</h4>
    <div class="lquiz">
      <p class="quiz__q">${L.quiz.q}</p>
      <div class="lquiz__opts">${L.quiz.opts.map((o, k) => `<button class="opt" data-k="${k}"></button>`).join("")}</div>
      <p class="quiz__feedback"></p>
    </div>

    <div class="lmodal__foot">
      <span class="pill pill--${state.lessonsDone.includes(L.id) ? "done" : "a1"}">${state.lessonsDone.includes(L.id) ? "✓ Tugatilgan" : L.level + " · daraja"}</span>
      <button class="btn btn--gold" id="lmDone" data-cursor="link"><span>Darsni tugatdim ✓</span></button>
    </div>`;

  // lug'at + ibora variantlari uchun "opt" matni
  const qOpts = $$(".lquiz__opts .opt", body);
  qOpts.forEach((btn, k) => { btn.textContent = L.quiz.opts[k]; });
  const fb = $(".lquiz .quiz__feedback", body);
  qOpts.forEach((btn) => btn.addEventListener("click", () => {
    const k = +btn.dataset.k;
    qOpts.forEach((b) => { b.disabled = true; });
    if (k === L.quiz.a) { btn.classList.add("is-correct"); fb.innerHTML = L.quiz.ok; fb.className = "quiz__feedback ok"; }
    else { btn.classList.add("is-wrong"); qOpts[L.quiz.a].classList.add("is-correct"); fb.innerHTML = L.quiz.no; fb.className = "quiz__feedback no"; }
  }));

  $("#lmDone", body).addEventListener("click", () => {
    if (!state.lessonsDone.includes(L.id)) { state.lessonsDone.push(L.id); save(); }
    toast("Zo'r! Dars belgilandi ✓ Davom etamiz 💪");
    renderLessons(); renderProgress();
    modal.classList.remove("is-open"); document.body.style.overflow = "";
  });

  modal.classList.add("is-open");
  document.body.style.overflow = "hidden";
  $(".lmodal__panel", modal).scrollTop = 0;
}

function renderLessons() {
  const grid = $("#lessonsGrid");
  if (!grid) return;
  grid.innerHTML = LESSONS.map((L, i) => {
    const done = state.lessonsDone.includes(L.id);
    return `
      <button class="lcard ${done ? "is-done" : ""}" data-lesson="${L.id}" data-cursor="link">
        <span class="lcard__tick">✓</span>
        <div class="lcard__top"><span class="lcard__num">Dars ${i + 1}</span><span class="lcard__emoji">${L.emoji}</span></div>
        <h3>${L.it}<span>${L.uz}</span></h3>
        <p>${L.blurb}</p>
        <div class="lcard__foot">
          <span class="lcard__count">${L.vocab.length} so'z · ${L.phrases.length} ibora</span>
          <span class="lcard__open">Ochish →</span>
        </div>
      </button>`;
  }).join("");
  grid.querySelectorAll(".lcard").forEach((c) =>
    c.addEventListener("click", () => openLesson(c.dataset.lesson)));
}

/* =========================================================
   3) Kartalar — oraliqli takror (Leitner-soddalashtirilgan)
   ========================================================= */
function renderFlashcards() {
  const stage = $("#cardsStage");
  if (!stage) return;

  stage.innerHTML = `
    <div class="fcard" id="fcard" data-cursor="link" tabindex="0" role="button" aria-label="Kartani aylantirish">
      <div class="fcard__inner">
        <div class="fcard__face fcard__face--front">
          <span class="fcard__lang">🇮🇹 Italiano</span>
          <span class="fcard__word" id="fcWord"></span>
          <span class="fcard__phon" id="fcPhon"></span>
          <span class="fcard__hint">Kartani bos — tarjimasi 🔄</span>
        </div>
        <div class="fcard__face fcard__face--back">
          <span class="fcard__lang">🇺🇿 O'zbekcha</span>
          <span class="fcard__word" id="fcUz"></span>
          <span class="fcard__hint">Bilarmiding?</span>
        </div>
      </div>
    </div>
    <div class="fcard__controls">
      <button class="chip chip--speak" id="fcSay">🔊 Eshitish</button>
      <button class="btn btn--again btn--sm" id="fcAgain">↻ Takror</button>
      <button class="btn btn--know btn--sm" id="fcKnow">✓ Bilaman</button>
    </div>
    <div class="cards__meta"><span id="cardsLeft"></span><span id="cardsLearned"></span></div>
    <div class="cards__bar"><span id="cardsBarFill"></span></div>`;

  const fcard = $("#fcard", stage);
  const elWord = $("#fcWord", stage), elPhon = $("#fcPhon", stage), elUz = $("#fcUz", stage);
  const elLeft = $("#cardsLeft", stage), elLearned = $("#cardsLearned", stage), elFill = $("#cardsBarFill", stage);
  const btnSay = $("#fcSay", stage), btnAgain = $("#fcAgain", stage), btnKnow = $("#fcKnow", stage);

  let queue = DECK.map((c, i) => ({ i, box: (state.cards[norm(c.it)]?.box) || 0 }))
    .sort((a, b) => a.box - b.box).map((x) => x.i);
  let cur = null;

  const learnedCount = () => DECK.filter((c) => (state.cards[norm(c.it)]?.box || 0) >= 2).length;

  const updateMeta = () => {
    elLearned.textContent = `O'rganildi: ${learnedCount()} / ${DECK.length}`;
    elFill.style.width = (learnedCount() / DECK.length) * 100 + "%";
  };

  const show = () => {
    fcard.classList.remove("is-flipped");
    if (!queue.length) {
      stage.querySelector(".fcard__controls").style.visibility = "hidden";
      elWord.textContent = "🎉 Tayyor!";
      elPhon.textContent = "";
      elLeft.textContent = "Bu sessiya tugadi";
      stage.querySelector(".fcard__face--front .fcard__hint").textContent = "Hammasini takrorlading!";
      // restart tugmasi
      if (!$("#fcRestart", stage)) {
        const r = document.createElement("button");
        r.id = "fcRestart"; r.className = "btn btn--gold btn--sm"; r.style.marginTop = "0.6rem";
        r.innerHTML = "<span>Yana takrorlash ↻</span>";
        r.addEventListener("click", () => {
          queue = DECK.map((c, i) => i);
          stage.querySelector(".fcard__controls").style.visibility = "";
          r.remove(); show();
        });
        stage.querySelector(".cards__meta").before(r);
      }
      updateMeta();
      return;
    }
    cur = DECK[queue[0]];
    stage.querySelector(".fcard__face--front .fcard__hint").textContent = "Kartani bos — tarjimasi 🔄";
    elWord.textContent = cur.it;
    elPhon.textContent = "[" + cur.phon + "]";
    elUz.textContent = cur.uz;
    elLeft.textContent = `Navbatda: ${queue.length} ta`;
    updateMeta();
  };

  const setBox = (delta) => {
    const key = norm(cur.it);
    const box = Math.max(0, Math.min(5, ((state.cards[key]?.box) || 0) + delta));
    state.cards[key] = { box };
    save();
  };

  fcard.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    fcard.classList.toggle("is-flipped");
  });
  fcard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fcard.classList.toggle("is-flipped"); }
  });
  btnSay.addEventListener("click", () => {
    btnSay.classList.add("is-playing");
    TTS.speak(sayText(cur.it), { onend: () => btnSay.classList.remove("is-playing") });
  });
  btnKnow.addEventListener("click", () => {
    setBox(+1); queue.shift(); show(); renderProgress();
  });
  btnAgain.addEventListener("click", () => {
    setBox(-1);
    const idx = queue.shift();
    queue.splice(Math.min(3, queue.length), 0, idx); // tez orada qaytadi
    show();
  });

  show();
}

/* =========================================================
   4) Speaking & Fluency
   ========================================================= */
function renderSpeaking() {
  const panel = $("#speakPanel");
  if (!panel) return;

  panel.innerHTML = `
    <div class="speak__nav">
      <button class="chip" id="spPrev" data-cursor="link">← Oldingi</button>
      <span id="spCount"></span>
      <button class="chip" id="spNext" data-cursor="link">Keyingi →</button>
    </div>
    <div class="speak__target">
      <div class="speak__role" id="spRole"></div>
      <div class="speak__it" id="spIt"></div>
      <div class="speak__uz" id="spUz"></div>
    </div>
    <div class="speak__controls">
      <button class="chip chip--speak" id="spListen" data-cursor="link">🔊 Eshit (sekin)</button>
      <button class="mic" id="spMic" data-cursor="link">🎤 Gapir</button>
    </div>
    <div class="speak__heard" hidden id="spHeardWrap">
      <div class="speak__heard-label">Men eshitganim:</div>
      <div class="speak__heard-text" id="spHeard"></div>
    </div>
    <div id="spAnalysis"></div>
    <p class="speak__hint" id="spHint"></p>`;

  let i = 0, rec = null, recording = false;
  const elRole = $("#spRole", panel), elIt = $("#spIt", panel), elUz = $("#spUz", panel);
  const elCount = $("#spCount", panel), elHeardWrap = $("#spHeardWrap", panel), elHeard = $("#spHeard", panel);
  const elAnalysis = $("#spAnalysis", panel), elHint = $("#spHint", panel);
  const btnListen = $("#spListen", panel), btnMic = $("#spMic", panel);

  if (!STT_SUPPORTED) {
    btnMic.innerHTML = "✓ Aytdim, keyingisi";
    elHint.textContent = "Eslatma: nutqni avtomatik tanish faqat Chrome/Edge brauzerlarida ishlaydi. Hozircha: 🔊 eshit, ovoz chiqarib takrorla, keyin tugmani bos.";
  } else if (!TTS.supported) {
    elHint.textContent = "Eslatma: brauzeringizda ovoz chiqarish o'chiq bo'lishi mumkin.";
  }

  const showPhrase = () => {
    const p = SPEAKING[i];
    elRole.textContent = "🎭 " + p.role;
    elIt.textContent = p.it;
    elUz.textContent = p.uz;
    elCount.textContent = `${i + 1} / ${SPEAKING.length}`;
    elHeardWrap.hidden = true; elHeard.textContent = "";
    elAnalysis.innerHTML = "";
  };

  const giveFeedback = (heard) => {
    const p = SPEAKING[i];
    const { score, missed, empty } = analyze(p.it, heard);
    elHeardWrap.hidden = false;
    elHeard.textContent = empty ? "— (ovoz eshitilmadi)" : heard;

    let cls, verdict, tips = [];
    if (empty) {
      cls = "low"; verdict = "Ovoz eshitilmadi 🎤";
      tips.push("Mikrofonga yaqinroq va biroz balandroq gapir.");
      tips.push("Avval 🔊 tugmasini bosib meni eshit, keyin takrorla.");
    } else if (score >= 85) {
      cls = "ok"; verdict = "Bravissimo! 🎉 Talaffuzing juda tabiiy.";
      tips.push("Endi biroz tezroq, bir nafasda aytishga harakat qil.");
    } else if (score >= 60) {
      cls = "mid"; verdict = "Yaxshi urinish! 👍 Ozgina sayqal kerak.";
      if (missed.length) tips.push("Quyidagi so'zlarni aniqroq ayt (🔊 bilan eshit):");
      tips.push("Italyanchada urg'u odatda oxiridan oldingi bo'g'inga tushadi.");
    } else {
      cls = "low"; verdict = "Yaxshi, harakat qilyapsan! 💪 Birga mashq qilamiz.";
      tips.push("Sekinroq, bo'g'inlab ayt: avval 🔊 eshit, keyin takrorla.");
      if (missed.length) tips.push("Diqqat qil — bu so'zlar tushib qoldi:");
    }

    const missedHtml = missed.length
      ? `<div style="margin-top:.5rem;display:flex;flex-wrap:wrap;gap:.4rem">
           ${missed.map((w) => `<button class="chip chip--speak" data-say="${escAttr(w)}">🔊 ${w}</button>`).join("")}
         </div>` : "";

    elAnalysis.innerHTML = `
      <div class="analysis">
        <div class="analysis__score">
          <div class="analysis__ring" style="--p:${score}"><i>${score}%</i></div>
          <div class="analysis__verdict ${cls}">${verdict}</div>
        </div>
        <ul>${tips.map((t) => `<li>${t}</li>`).join("")}</ul>
        ${missedHtml}
        <ul style="margin-top:.6rem"><li>Tabiiy variant: <strong>${p.it}</strong> — <button class="chip chip--speak" data-say="${escAttr(sayText(p.it))}">🔊 yana eshit</button></li></ul>
      </div>`;

    // mashq qilingan ibora sifatida belgilash
    if (!state.speaking.includes(i)) { state.speaking.push(i); save(); renderProgress(); }
  };

  const stopRec = () => { recording = false; btnMic.classList.remove("is-rec"); btnMic.innerHTML = "🎤 Gapir"; };

  const startRec = () => {
    if (recording) { try { rec && rec.stop(); } catch (e) {} return; }
    rec = new SR();
    rec.lang = "it-IT"; rec.interimResults = false; rec.maxAlternatives = 3;
    recording = true; btnMic.classList.add("is-rec"); btnMic.innerHTML = "● Eshityapman… (to'xtatish)";
    elHint.textContent = "Gapir… tugagach yana tugmani bosishing mumkin.";
    let got = false;
    rec.onresult = (ev) => {
      got = true;
      const heard = ev.results[0][0].transcript;
      giveFeedback(heard);
    };
    rec.onerror = (ev) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed")
        elHint.textContent = "Mikrofonga ruxsat berilmadi. Brauzer so'raganda &laquo;Allow&raquo; ni bos.";
      else if (ev.error === "no-speech")
        elHint.textContent = "Ovoz eshitilmadi — qaytadan, balandroq urin.";
    };
    rec.onend = () => { stopRec(); if (!got) giveFeedback(""); };
    try { rec.start(); } catch (e) { stopRec(); }
  };

  btnListen.addEventListener("click", () => {
    btnListen.classList.add("is-playing");
    TTS.speak(SPEAKING[i].it, { rate: 0.82, onend: () => btnListen.classList.remove("is-playing") });
  });
  btnMic.addEventListener("click", () => {
    if (STT_SUPPORTED) startRec();
    else { // STT yo'q — o'z-o'zini baholash + keyingisi
      if (!state.speaking.includes(i)) { state.speaking.push(i); save(); renderProgress(); }
      toast("Barakalla! Mashq belgilandi ✓");
      i = (i + 1) % SPEAKING.length; showPhrase();
    }
  });
  $("#spPrev", panel).addEventListener("click", () => { i = (i - 1 + SPEAKING.length) % SPEAKING.length; showPhrase(); });
  $("#spNext", panel).addEventListener("click", () => { i = (i + 1) % SPEAKING.length; showPhrase(); });

  showPhrase();
}

/* =========================================================
   5) Jarayon paneli
   ========================================================= */
function renderProgress() {
  const box = $("#progBox");
  if (!box) return;
  const lessonsDone = state.lessonsDone.length;
  const lessonsTotal = LESSONS.length;
  const words = DECK.filter((c) => (state.cards[norm(c.it)]?.box || 0) >= 2).length;
  const speak = state.speaking.length;
  const streak = state.streak.count || 0;

  const tile = (num, label, fill) => `
    <div class="ptile">
      <div class="ptile__num">${num}</div>
      <div class="ptile__label">${label}</div>
      <div class="ptile__bar"><span style="width:${Math.max(0, Math.min(100, fill))}%"></span></div>
    </div>`;

  box.innerHTML =
    tile(`${lessonsDone}<small> / ${lessonsTotal}</small>`, "Darslar tugatildi", (lessonsDone / lessonsTotal) * 100) +
    tile(`${words}<small> / ${DECK.length}</small>`, "So'z o'rganildi", (words / DECK.length) * 100) +
    tile(`${speak}<small> / ${SPEAKING.length}</small>`, "Speaking mashqi", (speak / SPEAKING.length) * 100) +
    tile(`${streak}<small> kun</small> 🔥`, "Ketma-ketlik", Math.min(100, (streak / 7) * 100)) +
    `<div class="prog__reset"><button id="progReset">↺ Jarayonni tozalash</button></div>`;

  $("#progReset", box)?.addEventListener("click", () => {
    if (!confirm("Hamma jarayon o'chiriladi. Davom etamizmi?")) return;
    state = { lessonsDone: [], cards: {}, speaking: [], streak: { count: 0, last: null }, level: null };
    save();
    renderLessons(); renderFlashcards(); renderProgress(); renderLevel();
    toast("Jarayon tozalandi. Yangidan boshladik! 🌱");
  });
}

/* =========================================================
   Ishga tushirish
   ========================================================= */
touchStreak();
renderLevel();
renderLessons();
renderFlashcards();
renderSpeaking();
renderProgress();

if (!TTS.supported) { const h = $("#ttsHint"); if (h) h.textContent = "(Brauzeringiz ovoz chiqarishni qo'llab-quvvatlamayapti)"; }
