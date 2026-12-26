/* 口コミフォームで「書いたものが黙って消えない」「詰まったときに出口がある」ことを固定する。
 *   python3 tools/serve.py 8150 &
 *   node tools/test_kuchikomi_draft.mjs http://localhost:8150
 *
 * 合格条件（2026-12-26 の点検で見つけた7点）:
 *   1. 科目データを読めなかったとき、画面に理由と「もう一度読み込む」が出て、押すと復帰する
 *   2. 書きかけのまま外側・✕ を押すと確かめる。何も書いていなければ聞かずに閉じる
 *   3. 追加した科目は、開き直しても・学期を変えても残る。学部を変えて選べなくなる科目は、
 *      消す前に確かめる（やめたら学部が元に戻る）。送ったら下書きも消える
 *   4. 1〜5 のボタンは、320px でも1列に並ぶ
 *   5. 送信が失敗・無応答でも、内部の符号を見せず、内容を残して送り直せる
 *   6. 入力欄の文字は 16px 以上（iPhone は 16px 未満の欄を押すと画面を拡大する）
 *   7. 受講年度は、前の科目で選んだものが入る
 *   8. 下書きがあるコマへ ?c= で別の科目を開いても、前の下書きを黙って上書きしない
 *   9. 指で使う端末では、選択肢の一覧が端末の標準のもの（base-select だと長い科目名で画面からはみ出す）
 *  10. 0 の答えは「実際はなかった」ではなく、何が無かったかを言い、目盛りの下に置く
 *  11. 科目の一覧は、科目名と「教員名・コード」を別の行に出し、画面の幅に収まる。検索で絞れる
 *
 * 135337（文理融合…・火1・全学共通）を主に使う。送信は page.route で横取りし、GAS に届かせない。
 */
import { chromium } from "playwright";

const base = process.argv[2] || "http://localhost:8150";
const ID = "135337";
const fails = [];
const check = (cond, msg) => { if (!cond) fails.push(msg); };
const errors = [];
const rows = await (await fetch(`${base}/data/timetable.json`)).json();
const haru = (r) => r.term_group === "haru" && r.slots.length === 1;
const own = rows.find(r => haru(r) && r.faculty === "letters" && /^[月水木金][1-5]$/.test(r.slots[0]));
const rival = rows.find(r => haru(r) && r.faculty === "common" && r.slots[0] === "火1" && r.id !== ID);

const browser = await chromium.launch();

/* 同じ端末での「開き直し」を見るので、localStorage は最初の1回だけ入れる。 */
async function open({ c = "", w = 375, h = 667, before, settings } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => errors.push(String(e)));
  p.asked = [];
  p.answer = false;                       // confirm への答え。false＝やめる
  p.on("dialog", async (d) => {
    p.asked.push(d.message());
    if (p.answer) await d.accept(); else await d.dismiss();
  });
  await p.addInitScript((s) => {
    if (localStorage.getItem("osaka_u_settings")) return;
    localStorage.setItem("rk_onboarded", "1");
    localStorage.setItem("osaka_u_settings", JSON.stringify(s));
  }, settings || { grade: "2", semester: "spring", faculty: "letters", department: "all" });
  if (before) await before(p);
  await p.goto(`${base}/kuchikomi.html${c ? `?c=${c}` : ""}`, { waitUntil: "networkidle" });
  return p;
}
const press = (p, sel) => p.evaluate((s) => document.querySelector(s).click(), sel);
const isOpen = (p) => p.evaluate(() => !document.getElementById("class-modal").classList.contains("hidden"));
const cell = (slot) => `.td-cell[data-day="${"月火水木金".indexOf(slot[0])}"][data-period="${Number(slot[1]) - 1}"]`;
const picked = (p) => p.evaluate(() =>
  [...document.querySelectorAll(".td-cell.selected .cell-subject")].map(e => e.textContent));
const outside = (p) => p.mouse.click(5, 5);
async function fill(p, { year = true } = {}) {
  if (year) await p.selectOption("#modal-year-select", { index: 2 });
  await p.evaluate(() => {
    document.querySelectorAll('.v5Row .form-btn[data-value="0"]').forEach(b => b.click());
    document.querySelector('#group-textbook .form-btn[data-value="なし"]').click();
  });
}
async function choose(p, id) {
  await p.click("#modal-subject-select-btn");
  await p.click(`#modal-subject-select-list .pickRow[data-id="${id}"]`);
}
async function add(p, id, slot) {
  await press(p, cell(slot));
  await choose(p, id);
  await fill(p);
  await press(p, "#save-review-btn");
}
const test = async (name, fn) => {
  try { await fn(); } catch (e) { fails.push(`${name} 途中で止まった: ${String(e).split("\n")[0]}`); }
};

await Promise.all([
  test("[1]", async () => {
    let broken = true;
    const p = await open({ before: (q) => q.route("**/data/timetable.json", (r) =>
      broken ? r.fulfill({ status: 503, body: "x" }) : r.continue()) });
    check(await p.isVisible("#load-note"), "[1] 読み込み失敗の文が見えない");
    check(await p.isVisible("#load-retry"), "[1] 「もう一度読み込む」が見えない");
    broken = false;
    await p.click("#load-retry");
    await p.waitForSelector("#timetable-section:not(.hidden)");
    check(!(await p.isVisible("#load-note")), "[1] 復帰したのに案内が残っている");
  }),
  test("[1b]", async () => {
    let release;
    const p = await (async () => {
      const gate = new Promise(r => { release = r; });
      const ctx = await browser.newContext({ viewport: { width: 375, height: 667 } });
      const q = await ctx.newPage();
      await q.route("**/data/timetable.json", async (r) => { await gate; await r.continue(); });
      await q.goto(`${base}/kuchikomi.html`, { waitUntil: "domcontentloaded" });
      return q;
    })();
    check(await p.isVisible("#load-note"), "[1] 読み込み中の文が見えない");
    await p.selectOption("#semester-select", "spring");   // 読み終わる前に選ぶ
    release();
    await p.waitForFunction(() => document.querySelectorAll("#faculty-select option").length > 1);
    await p.selectOption("#faculty-select", "letters");
    check(await p.isVisible("#timetable-section"), "[1] 読み込み中に選んだ学期が無視される");
  }),
  test("[2]", async () => {
    const p = await open({ c: ID });
    check(await isOpen(p), "[2] ?c= でモーダルが開かない");
    await press(p, '.v5Row[data-item="exam"] .form-btn[data-value="3"]');
    await p.fill("#comment", "書きかけ");
    await outside(p);
    check(p.asked.length === 1, `[2] 外側を押したとき確かめない（${p.asked.length}回）`);
    check(await isOpen(p), "[2] やめたのに閉じた");
    check(await p.inputValue("#comment") === "書きかけ", "[2] やめたのに一言が消えた");
    await press(p, "#close-modal");
    check(p.asked.length === 2, "[2] ✕ を押したとき確かめない");
    p.answer = true;
    await outside(p);
    check(!(await isOpen(p)), "[2] 消してよいと答えたのに閉じない");
    const n = p.asked.length;
    await press(p, cell("火1"));
    await choose(p, ID);
    await outside(p);
    check(p.asked.length === n && !(await isOpen(p)), "[2] 何も答えていないのに確かめる");
  }),
  test("[3]", async () => {
    const p = await open();
    await add(p, ID, "火1");
    await add(p, own.id, own.slots[0]);
    check((await picked(p)).length === 2, `[3] 2科目入らない: ${await picked(p)}`);
    check((await p.textContent("#submit-note")).includes("2件"), "[3] 未送信の件数が出ない");

    await p.reload({ waitUntil: "networkidle" });
    check((await picked(p)).length === 2, `[3] 開き直すと消える: ${await picked(p)}`);
    await press(p, cell("火1"));
    check((await p.locator(".v5Row .form-btn.selected").count()) === 2, "[3] 開き直すと答えが戻らない");
    await press(p, "#close-modal");
    check(p.asked.length === 0, "[3] 触っていないのに確かめる");

    await p.selectOption("#semester-select", "autumn");
    check((await picked(p)).length === 0, "[3] 春の科目が秋の時間割に出ている");
    check((await p.textContent("#submit-note")).includes("春・夏学期"), "[3] 別の学期の未送信が知らされない");
    await p.selectOption("#semester-select", "spring");
    check((await picked(p)).length === 2, "[3] 学期を戻しても科目が戻らない");

    await p.selectOption("#faculty-select", "economics");
    check(p.asked.length === 1 && p.asked[0].includes(own.title), "[3] 学部変更で消える科目を確かめない");
    check(await p.inputValue("#faculty-select") === "letters", "[3] やめたのに学部が戻らない");
    check((await picked(p)).length === 2, "[3] やめたのに科目が消えた");
    p.answer = true;
    await p.selectOption("#faculty-select", "economics");
    check((await picked(p)).length === 1, "[3] 全学共通の科目まで消えた／専門が残った");
    await p.reload({ waitUntil: "networkidle" });
    check(await p.inputValue("#faculty-select") === "economics", "[3] 学部が保存されない");

    let posted = null;
    await p.route("**/api/kuchikomi", (r) => {
      posted = JSON.parse(r.request().postData());
      return r.fulfill({ status: 200, contentType: "application/json", body: '{"status":"success"}' });
    });
    await p.click("#submit-survey");
    await p.waitForSelector("#toast:not(.hidden)");
    check(posted.selections.length === 1 && posted.selections[0].subject.id === ID, "[3] 送った中身が違う");
    await p.reload({ waitUntil: "networkidle" });
    check((await picked(p)).length === 0, "[3] 送ったのに下書きが残っている（二重に送れる）");
  }),
  test("[3 学科]", async () => {
    const r = rows.find(x => haru(x) && x.track && x.track.startsWith("eng_dept:") && /^[月火水木金][1-6]$/.test(x.slots[0]));
    const p = await open({ settings: { grade: "2", semester: "spring", faculty: "engineering", department: r.track } });
    await add(p, r.id, r.slots[0]);
    const to = await p.evaluate((t) => [...document.getElementById("department-select").options]
      .map(o => o.value).find(v => v && v !== t), r.track);
    await p.selectOption("#department-select", to);
    check(p.asked.length === 1, "[3] 学科変更で消える科目を確かめない");
    check(await p.inputValue("#department-select") === r.track && (await picked(p)).length === 1,
      "[3] やめたのに学科か科目が戻らない");
    await p.selectOption("#faculty-select", "law");
    check(await p.inputValue("#faculty-select") === "engineering"
      && await p.inputValue("#department-select") === r.track, "[3] 学部変更をやめたのに学科が戻らない");
    p.answer = true;
    await p.selectOption("#department-select", to);
    check((await picked(p)).length === 0, "[3] 変えてよいと答えたのに科目が残る");
  }),
  test("[3b]", async () => {
    const p = await open({ settings: { semester: "spring", faculty: "letters", department: "all" } });
    await p.selectOption("#grade-select", "修士");
    await add(p, ID, "火1");
    await p.reload({ waitUntil: "networkidle" });
    check(await p.inputValue("#grade-select") === "修士", "[3] 下書きがあるのに修士が未選択に戻る");
    check(await p.isEnabled("#submit-survey"), "[3] 開き直すと送信できない");
    await p.evaluate(() => localStorage.setItem("osaka_u_draft", "{壊れた"));
    await p.reload({ waitUntil: "networkidle" });
    check(await p.isVisible("#timetable-section"), "[3] 下書きが壊れていると画面が動かない");
  }),
  ...[320, 375, 390, 1280].map((w) => test(`[4] ${w}`, async () => {
    const p = await open({ c: ID, w, h: 800 });
    const got = await p.evaluate(() => [...document.querySelectorAll(".v5Row")].map(r => ({
      tops: new Set([...r.querySelectorAll(".form-btn")].filter(b => b.dataset.value > 0)
        .map(b => Math.round(b.getBoundingClientRect().top))).size,
      cut: [...r.querySelectorAll(".form-btn")].some(b => b.scrollWidth > b.clientWidth + 1),
    })));
    check(got.length && got.every(g => g.tops === 1), `[4] ${w}px で 1〜5 が折り返す`);
    check(got.every(g => !g.cut), `[4] ${w}px でボタンの文字がはみ出す`);
  })),
  test("[9]", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    await p.goto(`${base}/kuchikomi.html`, { waitUntil: "networkidle" });
    const own = await p.evaluate(() => [...document.querySelectorAll(".kuchikomi select,#class-modal select")]
      .filter(s => getComputedStyle(s).appearance === "base-select").map(s => s.id));
    check(!own.length, `[9] 一覧をページ側で描いている: ${own}`);
  }),
  test("[11]", async () => {
    const p = await open({ w: 375 });
    await press(p, cell("火1"));
    await p.click("#modal-subject-select-btn");
    const got = await p.evaluate(() => [...document.querySelectorAll("#modal-subject-select-list .pickRow")].map(r => {
      const b = (c) => r.querySelector(c).getBoundingClientRect();
      return { split: b(".pickSub").top >= b(".pickName").bottom - 1, right: r.getBoundingClientRect().right, cut: r.scrollWidth > r.clientWidth + 1 };
    }));
    check(got.length > 20 && got.every(g => g.split), `[11] 科目名と教員名が同じ行にある（${got.length}件）`);
    check(got.every(g => g.right <= 375 && !g.cut), "[11] 一覧が画面からはみ出す");
    await p.fill("#modal-subject-search", ID);
    check(await p.locator("#modal-subject-select-list .pickRow").count() === 1, "[11] 検索で絞れない");
    await p.click("#modal-subject-select-list .pickRow");
    check(await p.inputValue("#modal-subject-select") === ID && !(await p.isVisible("#modal-subject-select-list")), "[11] 押しても選べない／閉じない");
    check((await p.textContent("#modal-subject-select-btn")).includes(ID), "[11] 選んだ科目が欄に出ない");
    check(await p.locator(".v5Row").count() > 0, "[11] 選んでも設問3が出ない");
    await p.fill("#modal-subject-search", "ありえない科目名");
    check((await p.textContent("#modal-subject-select-btn")).includes("見つかりません"), "[11] 0件のとき何も言わない");
    await press(p, "#close-modal");

    await p.click("#extra-select-btn");
    await p.click("#extra-select-list .pickRow >> nth=0");
    await p.click("#extra-open");
    check(await isOpen(p) && (await p.isDisabled("#modal-subject-select-btn")), "[11] 時間割外の科目を開けない");
    check(await p.isVisible("#modal-subject-select-btn .pickName"), "[11] 時間割外の科目名が出ない");
  }),
  test("[10]", async () => {
    const p = await open({ c: ID });
    await p.evaluate(() => document.querySelectorAll("#v5-more-btns .form-btn").forEach(b => b.click()));
    const got = await p.evaluate(() => [...document.querySelectorAll(".v5Row")].map(r => {
      const y = (v) => r.querySelector(`.form-btn[data-value="${v}"]`).getBoundingClientRect();
      return { text: r.querySelector('.form-btn[data-value="0"]').textContent, below: y(0).top >= y(1).bottom };
    }));
    check(got.length === 5 && new Set(got.map(g => g.text)).size === 5
      && !got.some(g => /実際は|やっぱり/.test(g.text)), `[10] 0 の文字: ${got.map(g => g.text)}`);
    check(got.every(g => g.below), "[10] 0 が目盛りの下に無い");
  }),
  test("[5]", async () => {
    const p = await open();
    await add(p, ID, "火1");
    await p.route("**/api/kuchikomi", (r) => r.fulfill({ status: 502,
      contentType: "application/json", body: '{"status":"error","message":"relay_failed"}' }));
    await p.click("#submit-survey");
    await p.waitForTimeout(300);
    check(p.asked.length === 1 && !p.asked[0].includes("relay_failed") && p.asked[0].includes("残って"),
      `[5] 失敗の知らせ: ${p.asked}`);
    check((await picked(p)).length === 1 && await p.isEnabled("#submit-survey"), "[5] 失敗後に送り直せない");
  }),
  test("[5b]", async () => {
    const p = await open({ before: (q) => q.clock.install() });
    await add(p, ID, "火1");
    await p.route("**/api/kuchikomi", () => {});          // 応答しない
    await p.click("#submit-survey");
    await p.clock.runFor(20000);
    check(p.asked.length === 0, "[5] 20秒で打ち切っている（GAS は遅いことがある）");
    await p.clock.runFor(15000);
    await p.waitForTimeout(300);
    check(p.asked.length === 1, "[5] 応答が無いとき、いつまでも「送信中...」");
    check((await picked(p)).length === 1 && await p.isEnabled("#submit-survey"), "[5] 打ち切り後に送り直せない");
  }),
  test("[6]", async () => {
    const p = await open({ c: ID });
    const small = await p.evaluate(() => [...document.querySelectorAll(
      ".kuchikomi select,.kuchikomi input,#class-modal select,#class-modal input:not([type=range])")]
      .filter(e => parseFloat(getComputedStyle(e).fontSize) < 16).map(e => e.id));
    check(!small.length, `[6] 16px 未満の入力欄: ${small}`);
  }),
  test("[7]", async () => {
    const p = await open();
    await add(p, ID, "火1");
    const y = await p.evaluate(() => document.getElementById("modal-year-select").options[2].value);
    await press(p, cell(own.slots[0]));
    check(await p.inputValue("#modal-year-select") === y, "[7] 前の科目の年度が入らない");
    check(await p.isVisible("#year-note"), "[7] 自動で入れたことが書かれていない");
    await outside(p);
    check(p.asked.length === 0, "[7] 年度が入っただけで確かめる");
    await p.selectOption("#semester-select", "autumn");
    await press(p, ".td-cell:has(.cell-count)");
    check(await p.inputValue("#modal-year-select") === "", "[7] 学期を変えたのに年度を引き継ぐ");
  }),
  test("[8]", async () => {
    const p = await open();
    await add(p, ID, "火1");
    const name = (await picked(p))[0];
    await p.goto(`${base}/kuchikomi.html?c=${ID}`, { waitUntil: "networkidle" });
    check((await p.locator(".v5Row .form-btn.selected").count()) === 2, "[8] 同じ科目を開くと答えが消える");
    await p.goto(`${base}/kuchikomi.html?c=${rival.id}`, { waitUntil: "networkidle" });
    check(await p.inputValue("#modal-subject-select") === rival.id, "[8] 指定した科目で開かない");
    check((await p.locator("#class-modal .form-btn.selected").count()) === 0, "[8] 別の科目の答えが入っている");
    await fill(p);
    await press(p, "#save-review-btn");
    check(p.asked.length === 1 && p.asked[0].includes(name), "[8] 前の下書きを黙って上書きする");
    check((await picked(p))[0] === name && await isOpen(p), "[8] やめたのに上書きされた");
  }),
]);

await browser.close();
if (errors.length) fails.push(`pageerror: ${[...new Set(errors)].join(" / ")}`);
if (fails.length) { console.error(`NG ${fails.length}件\n` + fails.map(f => "  ✗ " + f).join("\n")); process.exit(1); }
console.log("OK 口コミフォームの下書き・閉じる・送信・表示（11項目）");
