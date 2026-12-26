/* 口コミ投稿（時間割から選ぶ）。
 *
 * 元は別サイト（Netlify）で動いていたものを、そのまま ラクハン の中へ入れた。
 * 設問・保存先（GAS）・localStorage の鍵は当時のまま ―― しゅんやさんが
 * 運用しているスプレッドシートと tools/ingest_reviews.py の列がそこで繋がっている。
 *
 * ■ 変えたのは「科目データの出所」だけ
 * 以前は科目 2,157件がこのファイルに直接書かれていた（1年生用のテンプレート）。
 * そのため 2年生以上と学部の専門科目には投稿しようが無かった。
 * いまは build.py が焼く web/data/timetable.json（全学部・全学年 6,808件）を読む。
 * **この画面には判断を書かない。** どの科目がどの学部のものかは
 * tools/faculty.py が決め、build.py が焼く。ここは絞り込むだけ。
 * （app.js の CONDITIONS と同じ約束。ブラウザ側に規則を持つと必ず漂う）
 *
 * ■ 入口が2つある理由
 * 全7,877件のうち1,069件は曜限がマスに置けない（「他」＝集中講義など1,060件と
 * 土曜9件）。時間割だけを入口にすると、この1,069件には永久に口コミが付かない
 * ―― 理学部は667件中443件がこちらで、学部ごと投稿できなくなる。
 * だから「時間割から選ぶ」と「時間割に無い科目から選ぶ」の2つを置く。
 * 選んだあとの設問・保存・送信は完全に同じ道を通る。
 */

/* ══ 定数 ══════════════════════════════════════════ */

const days = ['月', '火', '水', '木', '金'];
const periods = [1, 2, 3, 4, 5, 6];

/* 口コミの保存先。ここが変わるとスプレッドシートに何も入らなくなる。 */
/* 投稿先は Worker（同一オリジン）。中で GAS へ中継し、成功したら Discord へ
   通知する（2026-09-02）。GAS の URL と送る形は worker/index.js の
   handleKuchikomi にそのまま引き継いでいる ―― シートの列は変えていない。 */
const POST_URL = '/api/kuchikomi';

/* 送信を待つ上限。GAS は混むと10秒以上かかることがあるので長めに取る。 */
const SUBMIT_TIMEOUT_MS = 30000;

/* 追加したが、まだ送っていない科目の控え（この端末の中だけ）。 */
const DRAFT_KEY = 'osaka_u_draft';

/* 学期 → その学期に履修できる term_group。
   full（通年）はどちらでも履修できるので必ず通す（app.js と同じ扱い）。 */
const TERM_GROUPS = { spring: ['haru', 'full'], autumn: ['aki', 'full'] };

/* 設問3（form v5・2026-10-14）の5項目。キーは score.py の軸・好みの目盛りと同じ。
   行の順はこの並び。見出しはスプレッドシートの列名に合わせてある。
   none は 0（その項目が無かった）のボタンの文字。「どれくらい大変だった？」の目盛りの外の答え
   なので、何が無かったのかを項目ごとに言い切る（「実際はなかった」は問いと噛み合わない。
   2026-12-26 wang 指摘）。
   設計: docs/superpowers/specs/2026-10-13-futan-rank-design.md */
const V5_ITEMS = [
  { key: 'exam',         label: 'テスト', none: 'テストは無かった' },
  { key: 'report',       label: 'レポート・課題／宿題', none: '課題は出なかった' },
  { key: 'attendance',   label: '出席', none: '出席は取られなかった' },
  { key: 'quiz',         label: '小テスト', none: '小テストは無かった' },
  { key: 'presentation', label: '発表', none: '発表は無かった' },
];

/* 教科書の金額（設問4）のスライダーの目盛り。値 0〜10 がこの順に対応する。
   文字列はシートに入るものそのもの ―― 変えると過去の行と混ざる。 */
const PRICE_BUCKETS = [
  '500円未満', '500〜999円', '1,000〜1,499円', '1,500〜1,999円',
  '2,000〜2,499円', '2,500〜2,999円', '3,000〜3,499円', '3,500〜3,999円',
  '4,000〜4,499円', '4,500〜4,999円', '5,000円以上',
];

/* 受講年度（モーダルの設問2）の選択肢。今年から5年ぶんと「それ以前」。
   **べた書きしない。** 年を書き足す作業を毎年発生させないため。
   値の形（"2026年度" / "2021年度以前"）は、しゅんやさんのシートに
   すでに入っている表記に合わせてある。変えると過去の行と混ざる。 */
function takenYears() {
  const now = new Date().getFullYear();
  const years = [];
  for (let i = 0; i < 5; i++) years.push(`${now - i}年度`);
  years.push(`${now - 5}年度以前`);
  return years;
}

function fillYearSelect(sel, placeholder) {
  sel.innerHTML = '';
  sel.appendChild(new Option(placeholder, ''));
  sel.options[0].disabled = true;
  takenYears().forEach(y => sel.appendChild(new Option(y, y)));
}

/* ══ 状態 ══════════════════════════════════════════ */

const state = {
  semester: null,
  faculty: null,          // requirements.json の faculties[].key
  department: null,       // tracks があれば track キー、無ければ学科名、単一なら 'all'
  /* 追加したが、まだ送っていない科目。1回の送信に入る学期は1つなので、学期ごとに持つ。
     key: "dayIndex-periodIndex" か "x-<id>", value: 科目 + review */
  drafts: { spring: {}, autumn: {} },
  get selectedSubjects() { return this.drafts[this.semester] || {}; },
};

/* 時間割の元データ。boot() が入れる。 */
let ROWS = [];            // web/data/timetable.json
let FACULTIES = [];       // web/data/requirements.json の faculties
let SLOT_INDEX = new Map(); // "月1" → その枠の科目の配列
let EXTRA = [];           // 曜限がマスに置けない科目（集中講義・土曜）

/* ══ DOM ═══════════════════════════════════════════ */

const els = {
  gradeSelect: document.getElementById('grade-select'),
  semesterSelect: document.getElementById('semester-select'),

  facultySelect: document.getElementById('faculty-select'),
  departmentSelect: document.getElementById('department-select'),
  departmentLabel: document.getElementById('department-label'),
  courseParamNote: document.getElementById('course-param-note'),
  timetableSection: document.getElementById('timetable-section'),
  timetableGrid: document.getElementById('timetable-grid'),
  submitBtn: document.getElementById('submit-survey'),

  modal: document.getElementById('class-modal'),
  modalTitle: document.getElementById('modal-title'),
  modalSlotInfo: document.getElementById('modal-slot-info'),
  modalSubjectSearch: document.getElementById('modal-subject-search'),
  modalSubjectSelect: document.getElementById('modal-subject-select'),
  modalYearSelect: document.getElementById('modal-year-select'),
  reviewQuestions: document.getElementById('review-questions'),
  noSubjectsMsg: document.getElementById('no-subjects-msg'),
  closeModalBtn: document.getElementById('close-modal'),
  clearCellBtn: document.getElementById('clear-cell-btn'),
  saveReviewBtn: document.getElementById('save-review-btn'),

  formButtons: document.querySelectorAll('.form-btn'),
  commentInput: document.getElementById('comment'),

  v5Rows: document.getElementById('v5-rows'),
  v5More: document.getElementById('v5-more'),
  v5MoreBtns: document.getElementById('v5-more-btns'),
  examOtherText: document.getElementById('exam-other-text'),
  examDetailsSection: document.getElementById('exam-details-section'),

  textbookFollow: document.getElementById('textbook-follow'),
  textbookTitle: document.getElementById('textbook-title'),
  textbookDetailsSection: document.getElementById('textbook-details-section'),
  textbookPrice: document.getElementById('textbook-price'),
  textbookPriceDisplay: document.getElementById('textbook-price-display'),
  textbookPlaceOtherText: document.getElementById('textbook-place-other-text'),

  extraSection: document.getElementById('extra-section'),
  extraSearch: document.getElementById('extra-search'),
  extraSelect: document.getElementById('extra-select'),
  extraCount: document.getElementById('extra-count'),
  extraOpen: document.getElementById('extra-open'),
  extraList: document.getElementById('extra-list'),
  submitArea: document.getElementById('submit-area'),
  submitNote: document.getElementById('submit-note'),
  yearNote: document.getElementById('year-note'),

  loadBox: document.getElementById('load-box'),
  loadNote: document.getElementById('load-note'),
  loadRetry: document.getElementById('load-retry'),
  toast: document.getElementById('toast'),
};

/* いま編集しているもの。時間割のマスと「時間割に無い科目」で形が違うので、
   どちらなのかを kind で持つ。key は selectedSubjects の鍵。 */
let currentTarget = null;   // { kind:'slot'|'extra', key, day?, period?, id? }

/* いまモーダルで選べる科目の全件（検索前）。openEditor が入れる。 */
let modalSubjects = [];

/* モーダルを開いた時点の答え（formAnswers の値）。閉じるときに比べて、書きかけかを見る。 */
let openedAnswers = '';

/* 直前に追加した科目の受講年度。次の科目に最初から入れておく。 */
let lastYear = '';

/* /kuchikomi?c=<id> で指定された、まだ「学期・学部が両方そろった状態での
   1回きりの試行」をしていない科目。学期・学部が両方そろうまでは
   handleSemesterChange / handleFacultyChange から毎回呼ばれ、案内文を
   出したまま待つ（このあいだ何度呼ばれても副作用は無い）。
   両方そろった最初の1回で開こうと試み、結果に関わらず（開けても・候補に
   無くて開けなくても）この値を null に戻し、以後は二度と自動で開こうと
   しない ―― 候補に無かった場合に残しておいて後の変更で再挑戦させる案も
   あったが、それだと handleDepartmentChange を見ていない分だけ学科起因の
   不一致は一生拾えない上、期限も無い。ユーザーがこの id を諦めて他の作業に
   移った後、たまたま条件を満たした瞬間にモーダルが割り込んで開く事故に
   なるので、外れたら1回で諦める。
   案内文（#course-param-note）の出し入れはこの変数と独立にしている ――
   候補に無くて開けなかった場合も、待っている間と同じ文言をそのまま
   出し続ける（showCourseParamNote/hideCourseParamNote 参照）。 */
let pendingCourseId = null;

/* ══ 科目の選択欄 ═══════════════════════════════════ */

/* 端末の標準の一覧は1行の文字しか出せず、科目名・教員名・コードが続けて並び、
   幅いっぱいになった所で折り返す（iPhone 実機で wang 指摘 2026-12-26）。科目を選ぶ2か所だけ、
   1行目に科目名、2行目に教員名とコードを置いた一覧を自前で出す。
   値の正本は元の <select> のまま（隠すだけ）。選ぶと select の値を変えて change を送るので、
   ほかの処理は <select> だけを見ていればよい。
   option には dataset.name / teacher / code を入れておく。 */
function makePicker(select, label) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = `${select.id}-btn`;
  btn.className = 'pickBtn';
  btn.setAttribute('aria-haspopup', 'listbox');
  const list = document.createElement('div');
  list.id = `${select.id}-list`;
  list.className = 'pickList hidden';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', label);
  btn.setAttribute('aria-controls', list.id);
  select.classList.add('pickSource');
  select.after(btn, list);

  const isOpen = () => !list.classList.contains('hidden');
  const line = (cls, text) => {
    const el = document.createElement('span');
    el.className = cls;
    el.textContent = text;   // 科目名・教員名はデータ由来。innerHTML にしない
    return el;
  };
  const fill = (el, o) => {
    if (!o || !o.value) { el.replaceChildren(line('pickEmpty', o ? o.textContent : '')); return; }
    const sub = line('pickSub', '');
    if (o.dataset.teacher) sub.append(line('pickTeacher', o.dataset.teacher));
    sub.append(line('pickCode', o.dataset.code));
    el.replaceChildren(line('pickName', o.dataset.name), sub);
  };
  const draw = () => {
    list.replaceChildren(...[...select.children].flatMap(node => {
      const group = node.tagName === 'OPTGROUP';
      const rows = (group ? [...node.children] : [node]).filter(o => o.value).map(o => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'pickRow';
        row.dataset.id = o.value;
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', String(o.selected));
        fill(row, o);
        return row;
      });
      return group ? [line('pickGroup', node.label), ...rows] : rows;
    }));
  };
  /* <select> の中身か値を変えたあとに呼ぶ。 */
  const sync = () => {
    fill(btn, select.selectedOptions[0]);
    btn.classList.toggle('hidden', select.classList.contains('hidden'));
    btn.classList.toggle('pickLocked', 'locked' in select.dataset);
    btn.disabled = select.disabled || 'locked' in select.dataset;
    btn.setAttribute('aria-label', `${label}：${btn.innerText || btn.textContent}`);
    if (btn.disabled) toggle(false);
    else if (isOpen()) draw();
  };
  const toggle = (open) => {
    if (open) draw();
    list.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', String(open));
  };
  const open = () => {
    if (btn.disabled) return;
    toggle(true);
    const now = list.querySelector('[aria-selected="true"]');
    if (now) list.scrollTop = now.offsetTop - list.clientHeight / 2;
  };

  btn.addEventListener('click', () => {
    if (isOpen()) { toggle(false); return; }
    open();
    list.scrollIntoView({ block: 'nearest' });
  });
  list.addEventListener('click', (e) => {
    const row = e.target.closest('.pickRow');
    if (!row) return;
    select.value = row.dataset.id;
    toggle(false);
    select.dispatchEvent(new Event('change', { bubbles: true }));
    btn.focus({ preventScroll: true });
    btn.scrollIntoView({ block: 'nearest' });
  });
  list.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { toggle(false); btn.focus(); return; }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const rows = [...list.querySelectorAll('.pickRow')];
    const to = rows[rows.indexOf(document.activeElement) + step];
    if (to) to.focus();
  });
  toggle(false);
  return { sync, open, close: () => toggle(false) };
}

/* 教員が何人もいる科目がある（最多で20人以上）。3人までにして残りは人数で出す。 */
function teacherText(instructor) {
  const names = (instructor || '').split(',').map(s => s.trim()).filter(Boolean);
  return names.slice(0, 3).join('、') + (names.length > 3 ? ` ほか${names.length - 3}人` : '');
}

const subjectPicker = makePicker(els.modalSubjectSelect, '科目');
const extraPicker = makePicker(els.extraSelect, '時間割に無い科目');

/* ══ 起動 ══════════════════════════════════════════ */

async function boot() {
  const load = async (url) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url} ${r.status}`);
    return r.json();
  };
  const [rows, req] = await Promise.all([
    load('/data/timetable.json'),
    load('/data/requirements.json'),
  ]);
  ROWS = rows;
  FACULTIES = req.faculties || [];

  /* 曜限を持たない科目は時間割に置けない。別の入口へ回す。 */
  EXTRA = ROWS.filter(r => !r.slots.length)
              .sort((a, b) => a.title.localeCompare(b.title, 'ja'));

  /* 枠ごとに引けるようにしておく。マスを開くたびに 6,808件を
     なめると、押した瞬間に固まる。 */
  for (const row of ROWS) {
    for (const slot of row.slots) {   // 曜限が無い科目はここを1周もしない
      if (!SLOT_INDEX.has(slot)) SLOT_INDEX.set(slot, []);
      SLOT_INDEX.get(slot).push(row);
    }
  }
  for (const list of SLOT_INDEX.values()) {
    list.sort((a, b) => a.title.localeCompare(b.title, 'ja'));
  }
}

function init() {
  fillYearSelect(els.modalYearSelect, '選択してください');

  /* 学部は requirements.json（＝卒業要件表）が正本。ここに一覧を持たない。 */
  FACULTIES.forEach(f => {
    const option = document.createElement('option');
    option.value = f.key;
    option.textContent = f.label;
    els.facultySelect.appendChild(option);
  });

  /* 送っていない科目があれば、それを書いたときの学部・学科で開く。設定（osaka_u_settings）は
     トップページと共用で、あちらで学部を変えると控えの科目と食い違うため。 */
  const draft = loadDraft();
  if (draft) state.drafts = draft.drafts;
  const savedSettings = {
    ...JSON.parse(localStorage.getItem('osaka_u_settings') || '{}'),
    ...(draft && { faculty: draft.faculty, department: draft.department }),
  };
  /* 一時期ここに年度（"2024年度"）を入れていた（2026-08-26 の往復）。
     選択肢に無い値をそのまま代入すると select は無言で未選択のままになり、
     「選んだのに送れない」になるので、在ることを確かめてから入れる。 */
  /* osaka_u_settings の grade は「1」〜「6」の数字だけ（saveSettingsToLocal 参照。
     トップページの学年フィルタと共有しているため）。この select の値
     （「1年」〜「6年」「修士」「博士」）に戻すには「年」を足す。修士・博士は
     数字が無いので復元できない（次に選び直すまで未選択に戻る。許容する）。 */
  const savedGradeOption = savedSettings.grade ? `${savedSettings.grade}年` : '';
  if ([...els.gradeSelect.options].some(o => o.value === savedGradeOption)) {
    els.gradeSelect.value = savedGradeOption;
  }
  /* 控えの側は「修士」「博士」もそのまま持っているので、あればそちらを使う。 */
  if (draft && [...els.gradeSelect.options].some(o => o.value && o.value === draft.grade)) {
    els.gradeSelect.value = draft.grade;
  }
  if (savedSettings.semester) els.semesterSelect.value = savedSettings.semester;
  /* 読み込み中に本人が選んだ学期もここで拾う（change はまだ聞いていなかった）。 */
  state.semester = els.semesterSelect.value || null;
  lastYear = draftYear();
  if (savedSettings.faculty && FACULTIES.some(f => f.key === savedSettings.faculty)) {
    els.facultySelect.value = savedSettings.faculty;
    state.faculty = savedSettings.faculty;
    fillDepartments(state.faculty);
    if (savedSettings.department
        && [...els.departmentSelect.options].some(o => o.value === savedSettings.department)) {
      els.departmentSelect.value = savedSettings.department;
      state.department = savedSettings.department;
    }
  }

  showPickers();
  checkSubmitReady();

  els.gradeSelect.addEventListener('change', () => {
    /* いまの学年は「誰が書いたか」の情報で、出る科目には効かない。
       選びかけの科目は捨てない（捨てると選び直しただけで全部消える）。 */
    checkSubmitReady();
    saveSettingsToLocal();
    saveDraft();
  });
  els.semesterSelect.addEventListener('change', handleSemesterChange);
  els.facultySelect.addEventListener('change', handleFacultyChange);
  els.departmentSelect.addEventListener('change', handleDepartmentChange);

  els.closeModalBtn.addEventListener('click', requestClose);
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) requestClose();   // 背景クリックで閉じる
  });
  els.clearCellBtn.addEventListener('click', handleClearCell);
  els.saveReviewBtn.addEventListener('click', handleSaveReview);
  els.submitBtn.addEventListener('click', handleSubmit);

  els.formButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const group = e.target.closest('.button-group');
      /* data-multi の組（教科書の購入場所）だけは押すたびに付け外し。
         ほかの組は1つだけ選べる。 */
      if (group.hasAttribute('data-multi')) {
        e.target.classList.toggle('selected');
      } else {
        group.querySelectorAll('.form-btn').forEach(b => b.classList.remove('selected'));
        e.target.classList.add('selected');
      }

      if (group.id === 'group-exam') {
        const other = e.target.dataset.value === 'その他';
        els.examOtherText.classList.toggle('hidden', !other);
        if (!other) els.examOtherText.value = '';
      }
      if (group.id === 'group-textbook') {
        /* 「必要」以外へ切り替えたら、金額と場所は中身ごと捨てる。
           「なし」なら書名も捨てる。見えない所に答えが残ったまま送られるのを防ぐため。 */
        const has = e.target.dataset.value !== 'なし';
        const need = e.target.dataset.value === '必要';
        els.textbookFollow.classList.toggle('hidden', !has);
        if (!has) els.textbookTitle.value = '';
        els.textbookDetailsSection.classList.toggle('hidden', !need);
        if (!need) clearTextbookDetails();
      }
      if (group.id === 'group-textbook-place' && e.target.dataset.value === 'その他') {
        const other = e.target.classList.contains('selected');
        els.textbookPlaceOtherText.classList.toggle('hidden', !other);
        if (!other) els.textbookPlaceOtherText.value = '';
      }
      checkModalFormReady();
    });
  });

  /* 設問3の行は科目ごとに作り直すので、ボタンへの登録ではなく枠で受ける。 */
  els.v5Rows.addEventListener('click', (e) => {
    const btn = e.target.closest('.form-btn');
    if (!btn) return;
    btn.closest('.button-group').querySelectorAll('.form-btn')
      .forEach(b => b.classList.toggle('selected', b === btn));
    syncExamDetails();
    checkModalFormReady();
  });
  els.v5MoreBtns.addEventListener('click', (e) => {
    const btn = e.target.closest('.form-btn');
    if (!btn) return;
    addV5Row(btn.dataset.value);
    btn.remove();
    els.v5More.classList.toggle('hidden', !els.v5MoreBtns.children.length);
    checkModalFormReady();
  });

  els.modalSubjectSearch.addEventListener('input', () => {
    renderModalSubjectOptions();
    subjectPicker.open();   // 打った文字で絞った結果をその場で見せる
  });
  /* 科目が変わると、シラバスにある項目（＝出す行）も変わる。答えは捨てて作り直す。 */
  els.modalSubjectSelect.addEventListener('change', () => {
    renderV5(selectedSubjectRow(), null);
    checkModalFormReady();
  });
  els.modalYearSelect.addEventListener('change', () => {
    els.yearNote.classList.add('hidden');
    checkModalFormReady();
  });
  /* スライダーは最初から何かの値を持っているので、「一度でも動かしたか」で
     答えたかどうかを見る（setTextbookPrice が dataset.set を立てる）。 */
  els.textbookPrice.addEventListener('input', () => {
    setTextbookPrice(Number(els.textbookPrice.value));
    checkModalFormReady();
  });
  els.textbookPlaceOtherText.addEventListener('input', checkModalFormReady);

  /* 時間割に無い科目。理学部4年は1画面に343件出るので、絞り込みが要る。 */
  els.extraSearch.addEventListener('input', () => {
    renderExtraSelect();
    extraPicker.open();
  });
  els.extraSelect.addEventListener('change', () => {
    extraPicker.sync();
    els.extraOpen.disabled = !els.extraSelect.value;
  });
  els.extraOpen.addEventListener('click', () => {
    if (els.extraSelect.value) openEditor({ kind: 'extra', id: els.extraSelect.value });
  });

  /* 一覧・詳細の「✎ この科目の口コミを書く」（/kuchikomi?c=<id>）を受ける。
     savedSettings の復元はこの関数の前半で済んでいるので、
     state.faculty / state.semester が定まったあとの init() の最後に置く。 */
  applyCourseParam();
}

/* ══ 学部・学科 ═════════════════════════════════════ */

function facultyOf(key) { return FACULTIES.find(f => f.key === key) || null; }

/* 学科の選択肢。3通りある ―― どれを出すかは要件表が持っている情報で決まる。
     ① tracks がある（工学部・外国語学部）… 科目を絞れる。値は track キー
     ② departments がある（理学部・医学部…）… 名前だけで、科目は絞れない
     ③ どちらも無い（文学部・法学部…）      … 「全学科」1つ
   ②で科目を絞らないのは、科目の側に学科の情報が無いから。
   無い情報で絞ると「その学科の科目が0件」という嘘になる。 */
function fillDepartments(facultyKey) {
  const fac = facultyOf(facultyKey);
  const tracks = (fac && fac.tracks) || [];
  const departments = (fac && fac.departments) || [];
  const sel = els.departmentSelect;

  if (tracks.length) {
    els.departmentLabel.textContent = fac.tracks_label || '学科';
    sel.innerHTML = '<option value="" disabled selected>選択してください</option>';
    tracks.forEach(t => sel.appendChild(new Option(t.label, t.key)));
  } else if (departments.length) {
    els.departmentLabel.textContent = '学科';
    sel.innerHTML = '<option value="" disabled selected>学科を選択してください</option>';
    departments.forEach(d => sel.appendChild(new Option(d, d)));
  } else {
    els.departmentLabel.textContent = '学科';
    sel.innerHTML = '';
    sel.appendChild(new Option('全学科', 'all'));
    sel.value = 'all';
    state.department = 'all';
  }
  sel.disabled = false;
}

/* GAS へ送るのは人が読める名前。スプレッドシートを開くのは人なので、
   letters / eng_dept:riko のような内部キーを送らない。 */
function facultyLabel() {
  const fac = facultyOf(state.faculty);
  return fac ? fac.label : '';
}

function departmentLabel() {
  if (!state.department || state.department === 'all') return '全学科';
  const fac = facultyOf(state.faculty);
  const t = ((fac && fac.tracks) || []).find(x => x.key === state.department);
  return t ? t.label : state.department;
}

/* ══ イベントハンドラ ═══════════════════════════════ */

function handleSemesterChange(e) {
  state.semester = e.target.value;   // 前の学期の科目は state.drafts に残る
  lastYear = draftYear();            // 学期が違えば受けた年度も違いやすい
  showPickers();
  checkSubmitReady();
  saveSettingsToLocal();
  tryOpenPendingCourse();   // ?c= 待ちがあれば、これで学期・学部が揃ったかもしれない
}

function handleFacultyChange(e) {
  const before = { faculty: state.faculty, department: state.department };
  state.faculty = e.target.value;
  state.department = null;
  if (!dropUnfitDrafts('学部')) {
    Object.assign(state, before);
    e.target.value = before.faculty;
    return;
  }
  fillDepartments(state.faculty);

  /* 学科が1つしか無い学部は fillDepartments が state.department を確定させている。
     そこまで出しておかないと、選ぶものが無いのに先へ進めない。 */
  showPickers();
  checkSubmitReady();
  saveSettingsToLocal();
  saveDraft();
  tryOpenPendingCourse();   // ?c= 待ちがあれば、これで学期・学部が揃ったかもしれない
}

function handleDepartmentChange(e) {
  const before = state.department;
  state.department = e.target.value;
  if (!dropUnfitDrafts(els.departmentLabel.textContent)) {
    state.department = before;
    e.target.value = before || '';
    return;
  }
  showPickers();
  checkSubmitReady();
  saveSettingsToLocal();
  saveDraft();
}

/* 学部・学科を変えると選べなくなる科目を、控えから外す。外すものがあれば先に確かめ、
   「やめる」なら何も変えずに false を返す（呼び出し元が選択を戻す）。
   全学共通の科目はどの学部でも選べるので残る。 */
function dropUnfitDrafts(what) {
  const gone = [];
  Object.values(state.drafts).forEach(bag => Object.entries(bag).forEach(([key, s]) => {
    const row = ROWS.find(r => r.id === s.id);
    if (!row) return;
    /* 時間割外の一覧は学科では絞っていない（extraCandidates）。ここも合わせる。 */
    if (fitsFaculty(row) && (key.startsWith('x-') || fitsTrack(row))) return;
    gone.push({ bag, key, name: s.name });
  }));
  if (!gone.length) return true;
  const names = [...new Set(gone.map(g => `・${g.name}`))].join('\n');
  if (!confirm(`${what}を変えると、追加した次の科目は消えます。変えますか？\n${names}`)) return false;
  gone.forEach(g => delete g.bag[g.key]);
  return true;
}

/* ══ 控え（まだ送っていない科目） ═══════════════════ */

const countOf = (bag) => new Set(Object.values(bag).map(s => s.id)).size;

/* いまの学期の控えに入っている受講年度。無ければ空。 */
const draftYear = () => Object.values(state.selectedSubjects).pop()?.review?.yearTaken || '';

function saveDraft() {
  try {
    if (!Object.values(state.drafts).some(countOf)) {
      localStorage.removeItem(DRAFT_KEY);
      return;
    }
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      grade: els.gradeSelect.value,
      faculty: state.faculty,
      department: state.department,
      drafts: state.drafts,
    }));
  } catch (e) {
    console.error('draft save failed', e);   // 容量切れなど。投稿そのものは続けられる
  }
}

/* 読めない・形が違う控えは無かったことにする（画面が開かないほうが困る）。 */
function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (!d || !d.drafts || !facultyOf(d.faculty)) return null;
    return { ...d, drafts: { spring: d.drafts.spring || {}, autumn: d.drafts.autumn || {} } };
  } catch (e) {
    return null;
  }
}

/* 送信ボタンの下の1行。「追加」と「送信」は別だと、ここで分かるようにする。 */
function renderSubmitNote() {
  const n = countOf(state.selectedSubjects);
  const other = state.semester === 'spring' ? 'autumn' : 'spring';
  const m = countOf(state.drafts[other]);
  const label = other === 'spring' ? '春・夏学期' : '秋・冬学期';
  els.submitNote.textContent = (n
    ? `追加した科目が${n}件あります。まだ送信していません。`
    : '時間割で選んだ科目と、上で選んだ科目をまとめて送ります。何科目でも構いません。')
    + (m ? `${label}にも、まだ送信していない科目が${m}件あります（学期を切り替えると送れます）。` : '');
}

/* 学期と学部（＋学科）が揃うまで、選ぶ画面は出さない。
   3か所で同じ条件を書いていたのをここへ寄せた。 */
function showPickers() {
  const ready = !!(state.semester && state.department);
  els.timetableSection.classList.toggle('hidden', !ready);
  els.extraSection.classList.toggle('hidden', !ready);
  els.submitArea.classList.toggle('hidden', !ready);
  if (!ready) return;
  generateTimetable();
  renderExtraSelect();
  renderExtraList();
}

/* この select の値（「1年」など）から、共有キーに書く「1」だけを取り出す。
   「修士」「博士」には対応する数字が無いので "" にする ―― トップページ側の
   学年フィルタはここが数字でないと0件に落ちる（app.js の profile.grade 検証）。 */
function sharedGradeOf(v) {
  const m = /^([1-6])年$/.exec(v || '');
  return m ? m[1] : '';
}

function saveSettingsToLocal() {
  const settings = {
    grade: sharedGradeOf(els.gradeSelect.value),
    semester: els.semesterSelect.value,
    faculty: state.faculty,
    department: state.department,
  };
  localStorage.setItem('osaka_u_settings', JSON.stringify(settings));
}

/* ══ 科目の絞り込み ═════════════════════════════════ */

function fitsFaculty(r) {
  return r.faculty === 'common' || r.faculty === state.faculty;
}

/* トラックは同じ軸の中でだけ効かせる。トラックを持たない科目
   （共通教育・学部共通など）は通す ―― 落とすと共通科目が全部消える。
   app.js の trackAxis と同じ規則。 */
function fitsTrack(r) {
  const trackAxis = (state.department || '').includes(':')
    ? state.department.split(':')[0] + ':' : '';
  return !(trackAxis && r.track && r.track.startsWith(trackAxis) && r.track !== state.department);
}

/* 2026-08-26: 学年（eligible_years）での絞り込みをやめた。理由は2つある。
   ① ここに来る人は**もう受け終わった科目**を探している。1年配当の科目を
      隠すと、1年のときに受けた科目に口コミを書けなくなる。
   ② そもそも上で聞いているのは**いまの学年**であって、受けたときの学年ではない。
      履修可能かどうかの判定には使えない値になった。
   探しに来た科目が出ないほうが、一覧が長いことより悪い。
   （科目をさがす側＝app.js の学年フィルタは「これから履修できるか」なので、
     こちらとは目的が違う。あちらはそのまま。） */
function getSubjects(dayIndex, periodIndex) {
  if (!state.faculty || !state.semester) return [];
  const slot = `${days[dayIndex]}${periods[periodIndex]}`;
  const rows = SLOT_INDEX.get(slot) || [];

  const terms = TERM_GROUPS[state.semester] || [];
  return rows.filter(r => fitsFaculty(r) && terms.includes(r.term_group) && fitsTrack(r));
}

/* ══ 時間割に無い科目 ═══════════════════════════════ */

/* 学期が分からない科目が276件ある（KOAN に学期の記載が無いもの）。
   時間割のマスと違って、ここで落とすと**その科目は永久に投稿できない**。
   「分からない」を「該当しない」と読み替えないために、どちらの学期でも出し、
   選択肢の側で分けて見せる（欠損を勝手に埋めない、の同じ考え方）。 */
/* 検索欄は科目名・担当教員・時間割コードのどれでも当てる。
   教員名は「堀 一成」「中原　理沙」と空白が半角・全角まちまちなので、空白を全部落として比べる。 */
function matchesQuery(r, q) {
  const strip = s => (s || '').replace(/\s+/g, '');
  const k = strip(q);
  return !k || [r.title, r.instructor, r.id].some(v => strip(v).includes(k));
}

function extraCandidates() {
  if (!state.faculty || !state.semester) return { same: [], unknown: [] };
  const terms = TERM_GROUPS[state.semester] || [];
  const q = (els.extraSearch.value || '').trim();

  const same = [], unknown = [];
  for (const r of EXTRA) {
    if (!fitsFaculty(r)) continue;
    if (!matchesQuery(r, q)) continue;
    if (terms.includes(r.term_group)) same.push(r);
    else if (r.term_group === 'unknown') unknown.push(r);
  }
  return { same, unknown };
}

function submittedKeys() {
  return JSON.parse(localStorage.getItem('osaka_u_submitted') || '{}');
}

function renderExtraSelect() {
  const { same, unknown } = extraCandidates();
  const done = submittedKeys();
  const sel = els.extraSelect;
  const keep = sel.value;

  const option = r => {
    const o = document.createElement('option');
    o.value = r.id;
    const mark = done[`${state.semester}-x-${r.id}`] ? '✅ ' : '';
    /* 時間割コード（KOAN の6桁）も出す。同姓同名の科目が並ぶので、
       どれを選んだのかを学生自身が KOAN 側と突き合わせられるようにする。 */
    o.textContent = r.title;
    Object.assign(o.dataset, { name: mark + r.title, teacher: teacherText(r.instructor),
      code: `${r.day_period || '曜限なし'}　${r.id}` });
    return o;
  };

  sel.innerHTML = '';
  const total = same.length + unknown.length;
  if (!total) {
    sel.appendChild(new Option('該当する科目はありません', ''));
    sel.disabled = true;
  } else {
    sel.disabled = false;
    sel.appendChild(new Option('科目を選択してください', ''));
    if (same.length) {
      const g = document.createElement('optgroup');
      g.label = state.semester === 'spring' ? '春・夏学期の科目' : '秋・冬学期の科目';
      same.forEach(r => g.appendChild(option(r)));
      sel.appendChild(g);
    }
    if (unknown.length) {
      const g = document.createElement('optgroup');
      g.label = '学期が分からない科目';
      unknown.forEach(r => g.appendChild(option(r)));
      sel.appendChild(g);
    }
    if ([...sel.options].some(o => o.value === keep)) sel.value = keep;
  }

  els.extraCount.textContent = total
    ? `${total}件${unknown.length ? `（うち学期が分からないもの ${unknown.length}件）` : ''}`
    : '集中講義・土曜開講の科目は、この条件では見つかりませんでした。';
  els.extraOpen.disabled = !sel.value;
  extraPicker.sync();
}

/* 選んだ（まだ送っていない）時間割外の科目。時間割のマスと同じ役割。 */
function renderExtraList() {
  const picked = Object.keys(state.selectedSubjects).filter(k => k.startsWith('x-'));
  els.extraList.innerHTML = '';
  picked.forEach(k => {
    const s = state.selectedSubjects[k];
    const li = document.createElement('li');
    li.className = 'extraItem';
    const name = document.createElement('span');
    name.className = 'extraName';
    name.textContent = s.teacher ? `${s.name}（${s.teacher}）` : s.name;
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'extraEdit';
    edit.textContent = '書き直す';
    edit.addEventListener('click', () => openEditor({ kind: 'extra', id: s.id }));
    li.append(name, edit);
    els.extraList.appendChild(li);
  });
}

/* ══ 時間割グリッド ═════════════════════════════════ */

function generateTimetable() {
  els.timetableGrid.innerHTML = '';

  const emptyCorner = document.createElement('div');
  els.timetableGrid.appendChild(emptyCorner);

  days.forEach(day => {
    const th = document.createElement('div');
    th.className = 'th-cell';
    th.textContent = day;
    els.timetableGrid.appendChild(th);
  });

  periods.forEach((period, pIndex) => {
    const thPeriod = document.createElement('div');
    thPeriod.className = 'th-cell th-period';
    thPeriod.textContent = period;
    els.timetableGrid.appendChild(thPeriod);

    days.forEach((day, dIndex) => {
      const cell = document.createElement('div');
      cell.className = 'td-cell';
      cell.dataset.day = dIndex;
      cell.dataset.period = pIndex;
      cell.tabIndex = 0;
      cell.setAttribute('role', 'button');
      cell.setAttribute('aria-label', `${day}曜${period}限の科目を選ぶ`);
      cell.addEventListener('click', () => openEditor({ kind: 'slot', day: dIndex, period: pIndex }));
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEditor({ kind: 'slot', day: dIndex, period: pIndex }); }
      });
      els.timetableGrid.appendChild(cell);
      updateCellUI(dIndex, pIndex);
    });
  });
}

function updateCellUI(dayIndex, periodIndex) {
  const cell = document.querySelector(`.td-cell[data-day="${dayIndex}"][data-period="${periodIndex}"]`);
  if (!cell) return;

  const key = `${dayIndex}-${periodIndex}`;
  const subject = state.selectedSubjects[key];

  if (subject) {
    cell.classList.add('selected');
    cell.classList.remove('cell-submitted');
    cell.innerHTML = `<div class="cell-subject"></div>`;
    cell.firstChild.textContent = subject.name;
    return;
  }

  cell.classList.remove('selected');

  const storageKey = `${state.semester}-${key}`;
  const submitted = JSON.parse(localStorage.getItem('osaka_u_submitted') || '{}');
  const done = submitted[storageKey];

  if (done && done.faculty === state.faculty && done.department === state.department) {
    cell.classList.add('cell-submitted');
    cell.innerHTML = `<div class="submitted-badge">✅ 送信済み</div><div class="cell-subject"></div>`;
    cell.lastChild.textContent = done.name;
  } else {
    cell.classList.remove('cell-submitted');
    /* その枠に出せる科目が何件あるかを出す。0件のマスを押させないため。 */
    const n = getSubjects(dayIndex, periodIndex).length;
    cell.innerHTML = n
      ? `<span class="cell-empty-text">＋</span><span class="cell-count"></span>`
      : `<span class="cell-empty-text cell-none">―</span>`;
    if (n) cell.lastChild.textContent = `${n}件`;
  }
}

/* ══ モーダル ══════════════════════════════════════ */

/* 設問から先はマスも時間割外も完全に同じ道を通る。
   違うのは「候補が何件か」と「どの鍵に入れるか」だけ。 */
function openEditor(target) {
  const slot = target.kind === 'slot';
  currentTarget = slot
    ? { ...target, key: `${target.day}-${target.period}` }
    : { ...target, key: `x-${target.id}` };

  els.modalTitle.firstChild.textContent = '口コミを書く ';
  els.modalSlotInfo.textContent = slot
    ? `(${days[target.day]}曜日 ${periods[target.period]}限)`
    : '(時間割に無い科目)';

  const subjects = slot
    ? getSubjects(target.day, target.period)
    : EXTRA.filter(r => r.id === target.id);
  const key = currentTarget.key;
  /* ?c= で科目を指して来たとき（target.courseId）、このコマに別の科目の控えがあっても
     その答えは出さない。上書きになるかは handleSaveReview が確かめる。 */
  const existing = state.selectedSubjects[key];
  const selectedData = target.courseId && existing && existing.id !== target.courseId
    ? undefined : existing;
  currentTarget.editing = selectedData ? selectedData.id : null;

  resetModalForm();

  if (subjects.length === 0) {
    els.modalSubjectSearch.classList.add('hidden');
    els.modalSubjectSelect.classList.add('hidden');
    els.reviewQuestions.classList.add('hidden');
    els.noSubjectsMsg.classList.remove('hidden');
    els.clearCellBtn.classList.add('hidden');
  } else {
    els.modalSubjectSelect.classList.remove('hidden');
    els.reviewQuestions.classList.remove('hidden');
    els.noSubjectsMsg.classList.add('hidden');

    /* 時間割外はすでに1件に決まっている（選び直させない）ので検索は不要。
       同じ曜限に何件も出うる時間割のマスだけ検索を出す。 */
    els.modalSubjectSearch.classList.toggle('hidden', !slot);
    els.modalSubjectSelect.toggleAttribute('data-locked', !slot);
    els.modalSubjectSearch.value = '';
    modalSubjects = subjects;
    renderModalSubjectOptions();

    /* 時間割外は「どの科目か」がもう決まっている。選び直させない。 */
    if (!slot) els.modalSubjectSelect.value = target.id;

    if (selectedData) {
      els.modalSubjectSelect.value = selectedData.id;
      els.clearCellBtn.classList.remove('hidden');
    } else {
      els.clearCellBtn.classList.add('hidden');
    }
    renderV5(selectedSubjectRow(), selectedData && selectedData.review);
    if (selectedData && selectedData.review) restoreReview(selectedData.review);
    if (!selectedData && lastYear) {
      els.modalYearSelect.value = lastYear;
      els.yearNote.classList.remove('hidden');
    }
  }
  els.saveReviewBtn.textContent = selectedData ? 'この内容に更新' : 'この科目を追加';

  checkModalFormReady();
  openedAnswers = formAnswers();
  els.modal.classList.remove('hidden');
}

/* いまの答えを1本の文字列にする。科目を選んだだけでは「書きかけ」にしないので、科目は入れない。 */
function formAnswers() {
  const picked = [...els.modal.querySelectorAll('.form-btn.selected')].map(b => {
    const row = b.closest('.v5Row');
    return `${row ? row.dataset.item : b.closest('.button-group').id}=${b.dataset.value}`;
  });
  const typed = [els.modalYearSelect, els.examOtherText, els.textbookTitle,
    els.textbookPlaceOtherText, els.commentInput].map(el => el.value);
  const price = els.textbookPrice.dataset.set ? els.textbookPrice.value : '';
  return JSON.stringify([picked, typed, price]);
}

/* modalSubjects（その枠の全候補）を検索欄の文字で絞り込んで select に描き直す。
   選び直しの途中で描き直しても選択が消えないよう、いま選ばれている値を保つ。 */
function renderModalSubjectOptions() {
  const q = (els.modalSubjectSearch.value || '').trim();
  const filtered = q ? modalSubjects.filter(s => matchesQuery(s, q)) : modalSubjects;
  const keep = els.modalSubjectSelect.value;

  if (!filtered.length) {
    els.modalSubjectSelect.innerHTML = '<option value="" disabled selected>該当する科目が見つかりません</option>';
    els.modalSubjectSelect.disabled = true;
  } else {
    els.modalSubjectSelect.disabled = false;
    els.modalSubjectSelect.innerHTML = '<option value="" disabled selected>科目を選択してください</option>';
    filtered.forEach(subj => {
      const option = document.createElement('option');
      option.value = subj.id;
      /* 同じ科目名が曜限違いで何コマもある（基礎解析学Iは10コマ以上）。
         担当教員はコマの特定に要るので必ず出す。 */
      option.textContent = subj.title;
      Object.assign(option.dataset, { name: subj.title, teacher: teacherText(subj.instructor), code: subj.id });
      els.modalSubjectSelect.appendChild(option);
    });
    if ([...els.modalSubjectSelect.options].some(o => o.value === keep)) {
      els.modalSubjectSelect.value = keep;
    }
  }
  checkModalFormReady();
}

function restoreReview(review) {
  els.modalYearSelect.value = review.yearTaken || '';

  /* 設問3の答えは renderV5 が行を作るときに戻している。ここは持ち込みだけ。 */
  if (review.exam) {
    const ex = review.exam;
    if (ex.startsWith('その他')) {
      restoreButtonGroup('group-exam', 'その他');
      els.examOtherText.classList.remove('hidden');
      const m = ex.match(/その他（(.*)）/);
      if (m) els.examOtherText.value = m[1];
    } else {
      restoreButtonGroup('group-exam', ex);
    }
  }
  syncExamDetails();

  restoreButtonGroup('group-textbook', review.textbook);
  if (review.textbook && review.textbook !== 'なし') {
    els.textbookFollow.classList.remove('hidden');
    els.textbookTitle.value = review.textbookTitle || '';
  }
  if (review.textbook === '必要') {
    els.textbookDetailsSection.classList.remove('hidden');
    const i = PRICE_BUCKETS.indexOf(review.textbookPrice);
    if (i >= 0) setTextbookPrice(i);
    /* 送る形は「生協、メルカリ、その他（…）」の1本の文字列。
       「その他」は並びの最後に固定なので、そこから後ろを記入欄へ戻す
       （記入欄に「、」が入っていても前の選択肢と混ざらない）。 */
    const s = review.textbookPlaces || '';
    const at = s.indexOf('その他（');
    const fixed = (at < 0 ? s : s.slice(0, at)).split('、').filter(Boolean);
    fixed.forEach(v => restoreButtonGroup('group-textbook-place', v));
    /* 記入が空の「その他」は括弧なしで送っている（上の fixed に入って選ばれる）。
       選ばれた「その他」には記入欄を出しておく。 */
    if (fixed.includes('その他')) els.textbookPlaceOtherText.classList.remove('hidden');
    if (at >= 0) {
      restoreButtonGroup('group-textbook-place', 'その他');
      els.textbookPlaceOtherText.classList.remove('hidden');
      els.textbookPlaceOtherText.value = s.slice(at + 'その他（'.length, -1);
    }
  }
  els.commentInput.value = review.comment || '';
}

/* ══ 設問3（form v5） ════════════════════════════════ */

/* いまモーダルで選ばれている科目の行（timetable.json の1行）。 */
function selectedSubjectRow() {
  const id = els.modalSubjectSelect.value;
  return id ? modalSubjects.find(s => s.id === id) || null : null;
}

/* 設問3の行を科目に合わせて作り直す。
   items が null（内訳が読めない科目）なら5項目すべて。saved は前に保存した review。 */
function renderV5(subject, saved) {
  els.v5Rows.innerHTML = '';
  els.v5MoreBtns.innerHTML = '';
  if (!subject) {
    els.v5More.classList.add('hidden');
    syncExamDetails();
    return;
  }
  const listed = (subject.items && subject.items.length) ? V5_ITEMS.filter(it => subject.items.includes(it.key))
                               : V5_ITEMS;
  listed.forEach(it => addV5Row(it.key));
  const answers = (saved && saved.form_v === 5 && saved.items) || {};
  V5_ITEMS.forEach(it => {
    if (listed.includes(it)) return;
    /* 前にシラバス外の行を足して 1〜5 を付けていたら、その行も戻す。 */
    if (answers[it.key] > 0) {
      addV5Row(it.key);
      return;
    }
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'form-btn';
    b.dataset.value = it.key;
    b.textContent = `＋ ${it.label}`;
    els.v5MoreBtns.appendChild(b);
  });
  els.v5More.classList.toggle('hidden', !els.v5MoreBtns.children.length);
  Object.entries(answers).forEach(([k, v]) => {
    const btn = els.v5Rows.querySelector(
      `.v5Row[data-item="${k}"] .form-btn[data-value="${Number(v)}"]`);
    if (btn) btn.classList.add('selected');
  });
  syncExamDetails();
}

/* 1項目の行。目盛り（1〜5）を先に、0（無かった）を下に置く。
   項目ごとの説明や成績の割合は書かない ―― 小さい字が並ぶだけで読まれない
   （2026-12-26 wang 指摘）。目盛りの意味は設問の見出しの下に1回だけ書く。 */
function addV5Row(key) {
  const it = V5_ITEMS.find(x => x.key === key);
  const row = document.createElement('div');
  row.className = 'form-section v5Row';
  row.dataset.item = key;
  row.innerHTML = `
    <label>${it.label}</label>
    <div class="button-group">
      ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="form-btn" data-value="${n}">${n}</button>`).join('')}
      <button type="button" class="form-btn" data-value="0">${it.none}</button>
    </div>`;
  els.v5Rows.appendChild(row);
}

/* 行ごとの答え。{ exam: 2, quiz: 1, ... }（答えていない行は入らない）。 */
function v5Answers() {
  const out = {};
  els.v5Rows.querySelectorAll('.v5Row').forEach(row => {
    const sel = row.querySelector('.form-btn.selected');
    if (sel) out[row.dataset.item] = Number(sel.dataset.value);
  });
  return out;
}

/* テストの行に 1〜5 が付いているときだけ、持ち込みを聞く。
   0（テストは無かった）に切り替えたら、持ち込みの答えは捨てる（見えない答えを送らない）。 */
function syncExamDetails() {
  const show = (v5Answers().exam || 0) > 0;
  els.examDetailsSection.classList.toggle('hidden', !show);
  if (!show) {
    document.querySelectorAll('#group-exam .form-btn').forEach(b => b.classList.remove('selected'));
    els.examOtherText.value = '';
    els.examOtherText.classList.add('hidden');
  }
}

/* 「必要」以外に切り替えたとき・フォームを開き直したときに、
   教科書の金額と場所を空に戻す。 */
function clearTextbookDetails() {
  els.textbookPrice.value = 0;
  delete els.textbookPrice.dataset.set;
  els.textbookPrice.classList.add('kkUnset');
  els.textbookPriceDisplay.textContent = '未選択';
  document.querySelectorAll('#group-textbook-place .form-btn')
    .forEach(b => b.classList.remove('selected'));
  els.textbookPlaceOtherText.value = '';
  els.textbookPlaceOtherText.classList.add('hidden');
}

/* 金額のスライダーを i 段目（PRICE_BUCKETS の添字）で「答えた」状態にする。 */
function setTextbookPrice(i) {
  els.textbookPrice.value = i;
  els.textbookPrice.dataset.set = '1';
  els.textbookPrice.classList.remove('kkUnset');
  els.textbookPriceDisplay.textContent = PRICE_BUCKETS[i];
}

function resetModalForm() {
  els.formButtons.forEach(btn => btn.classList.remove('selected'));
  els.modalYearSelect.value = '';
  els.yearNote.classList.add('hidden');

  els.v5Rows.innerHTML = '';
  els.v5MoreBtns.innerHTML = '';
  els.v5More.classList.add('hidden');
  els.examDetailsSection.classList.add('hidden');

  els.commentInput.value = '';
  els.examOtherText.value = '';
  els.examOtherText.classList.add('hidden');

  els.textbookFollow.classList.add('hidden');
  els.textbookTitle.value = '';
  els.textbookDetailsSection.classList.add('hidden');
  clearTextbookDetails();
}

function restoreButtonGroup(groupId, value) {
  if (!value) return;
  const btn = document.querySelector(`#${groupId} .form-btn[data-value="${CSS.escape(value)}"]`);
  if (btn) btn.classList.add('selected');
}

function checkModalFormReady() {
  subjectPicker.sync();
  const sel = id => document.querySelector(`#${id} .selected`);

  /* 設問3は出ている行すべてに答えが要る（足した行も含む）。テストに 1〜5 を
     付けたら持ち込みも要る。4「必要」のときの金額・場所は任意（2026-09-29）。 */
  const rows = els.v5Rows.querySelectorAll('.v5Row');
  const answered = Object.keys(v5Answers()).length;
  const examOk = (v5Answers().exam || 0) > 0 ? sel('group-exam') !== null : true;
  els.saveReviewBtn.disabled = !(
    els.modalSubjectSelect.value !== ''
    && els.modalYearSelect.value !== ''
    && rows.length > 0 && answered === rows.length
    && examOk
    && sel('group-textbook')
  );
}

/* ✕・外側から閉じるとき。書きかけがあれば、消してよいか確かめる。 */
function requestClose() {
  if (formAnswers() !== openedAnswers
      && !confirm('書きかけの内容は消えます。閉じますか？')) return;
  closeModal();
}

function closeModal() {
  els.modal.classList.add('hidden');
  subjectPicker.close();
  currentTarget = null;
}

/* ══ ?c=<id>（一覧・詳細の「口コミを書く」から） ═══════ */

/* openEditor の「時間割外」分岐は id が一致する行を EXTRA からそのまま拾うだけで、
   学部・学期を見ない（呼び出し元の #extra-select が extraCandidates() で
   既に絞り込んだ id しか渡さないので、それで足りている）。
   ?c=<id> はその絞り込みを経ずに来るので、ここで extraCandidates() と
   同じ条件をもう一度掛ける。検索欄（#extra-search）の中身には
   依存しない形で判定する ―― たまたま検索語が入っていて候補から外れて
   見える、という事故を避けるため。 */
function isExtraCandidateForState(row) {
  if (!fitsFaculty(row)) return false;
  const terms = TERM_GROUPS[state.semester] || [];
  return terms.includes(row.term_group) || row.term_group === 'unknown';
}

/* row を選択済みの状態でモーダルを開く。呼び出し前提として state.faculty と
   state.semester が両方入っていること（getSubjects/extraCandidates と同じ前提）。
   戻り値は「選べたか」―― false なら呼び出し元が5（案内文）へ落とす。 */
function openCourseFromParam(row) {
  if (!row.slots.length) {
    if (!isExtraCandidateForState(row)) return false;
    openEditor({ kind: 'extra', id: row.id });
    // openEditor の中で els.modalSubjectSelect.value = target.id 済み。
    // 万一 EXTRA に無ければ（起こらないはずだが）ここで検知する。
    return els.modalSubjectSelect.value === row.id;
  }

  /* 複数コマの科目（例:「金3,金4,金5」）でも、モーダルの科目選択欄が指す先は
     曜限に関わらず同じ科目ID1つ ―― 送信時は handleSaveReview が
     subject.slots を全部見てまとめて埋める。だから先頭のコマだけで
     開けば選べる科目に違いは出ない。 */
  const key = slotToKey(row.slots[0]);
  if (!key) return false;   // 曜限の形式がここで解釈できない場合の保険（通常は来ない）
  const [day, period] = key.split('-').map(Number);
  openEditor({ kind: 'slot', day, period, courseId: row.id });
  if (currentTarget.editing) return true;   // 追加ずみの科目。答えごと開いている
  els.modalSubjectSelect.value = row.id;
  if (els.modalSubjectSelect.value !== row.id) {
    // その枠の候補（getSubjects）に無かった＝学部や学期が合わない。
    closeModal();
    return false;
  }
  renderV5(selectedSubjectRow(), null);   // 科目が決まったので設問3の行を作る
  checkModalFormReady();   // openEditor 内の呼び出しは value を上書きする前のもの
  return true;
}

/* 案内文の出し入れ。pendingCourseId とは独立 ―― 1回きりの試行に外れた
   あとも（pendingCourseId は null に戻っていても）同じ文言を出し続けるため、
   「今どの id を指しているか」をこの2関数の外に持たせない作りにしている。 */
function showCourseParamNote(row) {
  // row.title はデータ由来 ―― innerHTML ではなく textContent で入れる。
  els.courseParamNote.textContent = `${row.title} の口コミを書きます。まず学期と学部を選んでください`;
  els.courseParamNote.classList.remove('hidden');
}
function hideCourseParamNote() {
  els.courseParamNote.classList.add('hidden');
}

/* 学期・学部が変わるたび（handleSemesterChange / handleFacultyChange から）
   呼ばれる。まだ両方そろっていなければ、待っているあいだの案内文を出すだけで
   pendingCourseId には触らない（何度呼ばれても良い）。両方そろった最初の
   1回だけ実際に開こうと試み、そこで pendingCourseId を使い切る
   ―― 開けても候補に無くて開けなくても、この呼び出しが最後（宣言部の
   コメント参照）。開けなかった場合は5の案内文をそのまま出し続ける。 */
function tryOpenPendingCourse() {
  if (!pendingCourseId) return;
  const row = ROWS.find(r => r.id === pendingCourseId);

  if (!(state.faculty && state.semester)) {
    if (row) showCourseParamNote(row); else hideCourseParamNote();
    return;
  }

  const opened = row && openCourseFromParam(row);
  pendingCourseId = null;   // 一発勝負：結果に関わらずここで使い切る
  if (opened) {
    hideCourseParamNote();
  } else if (row) {
    showCourseParamNote(row);   // 4 の失敗 → 5 の案内文のまま置いておく
  } else {
    hideCourseParamNote();
  }
}

/* init() の末尾から呼ぶ。?c= が無い／ROWS に無ければ何もしない（従来どおり）。 */
function applyCourseParam() {
  const id = new URLSearchParams(location.search).get('c');
  if (!id) return;
  if (!ROWS.some(r => r.id === id)) return;
  pendingCourseId = id;
  tryOpenPendingCourse();
}

/* ══ 保存 ══════════════════════════════════════════ */

/* 曜日+時限 → グリッドの key。時間割に無い曜限（土曜・集中）は null。 */
function slotToKey(slot) {
  const d = days.indexOf(slot[0]);
  const p = periods.indexOf(Number(slot.slice(1)));
  return (d < 0 || p < 0) ? null : `${d}-${p}`;
}

function handleSaveReview() {
  if (!currentTarget) return;
  const slot = currentTarget.kind === 'slot';
  const subjectId = els.modalSubjectSelect.value;
  const subject = slot
    ? getSubjects(currentTarget.day, currentTarget.period).find(s => s.id === subjectId)
    : EXTRA.find(r => r.id === subjectId);
  if (!subject) return;

  /* 同じ科目が別のコマにも出る（「金3,金4,金5」など）。科目が自分の曜限を
     持っているので、該当するマスをまとめて埋める。時間割外は鍵ひとつ。 */
  const keys = slot
    ? [...new Set(subject.slots.map(slotToKey).filter(Boolean))]
    : [`x-${subject.id}`];

  /* 埋めるマスに別の科目が入っていたら、置き換えてよいか確かめる
     （いま開いて直している科目そのものは、本人が選び直したので聞かない）。 */
  const replaced = [...new Set(keys.map(k => state.selectedSubjects[k])
    .filter(s => s && s.id !== subject.id && s.id !== currentTarget.editing)
    .map(s => `・${s.name}`))];
  if (replaced.length
      && !confirm(`同じコマに追加ずみの科目と置き換えます。よいですか？\n${replaced.join('\n')}`)) return;

  /* 設問3。5項目すべてに 0〜5 を入れて送る ―― 出さなかった行（シラバスに無く、
     足しもしなかった項目）は 0。GAS は 0 をそのまま書く（空欄にしない）。 */
  const answers = v5Answers();
  const items = {};
  V5_ITEMS.forEach(it => { items[it.key] = answers[it.key] || 0; });

  let examValue = null;
  if (items.exam > 0) {
    const examBtnVal = document.querySelector('#group-exam .selected').dataset.value;
    examValue = examBtnVal === 'その他'
      ? `その他（${els.examOtherText.value.trim()}）` : examBtnVal;
  }

  /* 教科書。場所は複数選べるが、シートの1マスに入れるため
     「生協、メルカリ、その他（…）」の1本の文字列にする。並びは画面の順
     （「その他」が必ず最後 ―― restoreReview がそれを前提に戻している）。 */
  const textbook = document.querySelector('#group-textbook .selected').dataset.value;
  /* 書名は「必要」「不要」のとき（「なし」では枠ごと隠れて空）。空なら null。 */
  const textbookTitle = els.textbookTitle.value.trim() || null;
  let textbookPrice = null;
  let textbookPlaces = null;
  /* 答えなかった金額・場所は null（任意なので空のまま保存できる）。
     「その他」の記入が空なら括弧を付けず「その他」とだけ送る。 */
  if (textbook === '必要') {
    if (els.textbookPrice.dataset.set === '1') {
      textbookPrice = PRICE_BUCKETS[Number(els.textbookPrice.value)];
    }
    const other = els.textbookPlaceOtherText.value.trim();
    textbookPlaces = [...document.querySelectorAll('#group-textbook-place .form-btn.selected')]
      .map(b => b.dataset.value === 'その他' && other
        ? `その他（${other}）` : b.dataset.value)
      .join('、') || null;
  }

  const review = {
    yearTaken: els.modalYearSelect.value,
    form_v: 5,
    items: items,
    exam: examValue,
    textbook: textbook,
    textbookTitle: textbookTitle,
    textbookPrice: textbookPrice,
    textbookPlaces: textbookPlaces,
    comment: els.commentInput.value.trim(),
  };

  keys.forEach(k => {
    /* GAS へ送る形は以前のまま（name / teacher）。列を変えない。 */
    state.selectedSubjects[k] = {
      id: subject.id,
      name: subject.title,
      teacher: subject.instructor,
      /* 時間割外の科目は曜限がマスに無い。原文（「他」「土3」）をそのまま持つ。 */
      day_period: slot ? null : (subject.day_period || '他'),
      review: review,
    };
  });
  refresh(keys);

  lastYear = review.yearTaken;
  saveDraft();
  checkSubmitReady();
  closeModal();
}

/* 鍵の形で描き直し先を振り分ける。"0-1" はマス、"x-138531" は時間割外。 */
function refresh(keys) {
  let extra = false;
  keys.forEach(k => {
    if (k.startsWith('x-')) { extra = true; return; }
    const [d, p] = k.split('-');
    updateCellUI(Number(d), Number(p));
  });
  if (extra) { renderExtraList(); renderExtraSelect(); }
}

function handleClearCell() {
  if (!currentTarget) return;
  const entry = state.selectedSubjects[currentTarget.key];
  if (entry) {
    /* 同じ科目IDが付いた鍵をまとめて外す（複数コマの科目のため）。 */
    const gone = Object.keys(state.selectedSubjects)
      .filter(k => state.selectedSubjects[k].id === entry.id);
    gone.forEach(k => delete state.selectedSubjects[k]);
    refresh(gone);
    saveDraft();
  }

  checkSubmitReady();
  closeModal();
}

function checkSubmitReady() {
  /* 時間割のマスと時間割外を同じ入れ物で数えているので、分岐は要らない。 */
  const hasSelection = Object.keys(state.selectedSubjects).length > 0;
  const hasStudentInfo = els.gradeSelect.value !== '' && els.semesterSelect.value !== '';
  els.submitBtn.disabled = !(hasSelection && hasStudentInfo);
  renderSubmitNote();
}

/* ══ 送信 ══════════════════════════════════════════ */

async function handleSubmit() {
  const originalText = els.submitBtn.textContent;
  els.submitBtn.disabled = true;
  els.submitBtn.textContent = '送信中...';

  /* 待っている間に学期・学部を変えたり科目を足したりできるので、送るものをここで控える。 */
  const { semester, faculty, department } = state;
  const sent = { ...state.selectedSubjects };
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), SUBMIT_TIMEOUT_MS);

  /* 鍵の名前は以前のまま。スプレッドシートの列がこれに繋がっている。
     faculty / department だけ、内部キーではなく表示名を入れている
     （学部の一覧が要件表ベースに変わったので、以前の 'let' 等はもう無い）。 */
  const payload = {
    grade: els.gradeSelect.value,
    semester: els.semesterSelect.value,
    faculty: facultyLabel(),
    department: departmentLabel(),
    selections: Object.keys(sent).map(key => {
      const item = sent[key];
      /* 時間割に無い科目には曜日も時限も無い。数字をでっち上げず、
         KOAN の原文（「他」「土3」）を day に入れ、period は null で送る。
         ingest_reviews.py が読むのは科目コードなので、取り込みには影響しない。 */
      if (key.startsWith('x-')) {
        return { day: item.day_period || '他', period: null, subject: item };
      }
      const [d, p] = key.split('-');
      return { day: days[d], period: periods[p], subject: item };
    }),
  };

  try {
    const response = await fetch(POST_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(payload),
      signal: abort.signal,
    });
    const result = await response.json();

    if (result.status === 'success') {
      showToast();

      const submitted = JSON.parse(localStorage.getItem('osaka_u_submitted') || '{}');
      Object.keys(sent).forEach(key => {
        submitted[`${semester}-${key}`] = { ...sent[key], faculty, department };
        /* 待っている間に書き直した科目は、まだ送っていないので残す。 */
        if (state.drafts[semester][key] === sent[key]) delete state.drafts[semester][key];
      });
      saveDraft();
      localStorage.setItem('osaka_u_submitted', JSON.stringify(submitted));

      generateTimetable();
      renderExtraSelect();
      renderExtraList();
    } else {
      console.error('submit failed', result.message);   // 内部の符号なので画面には出さない
      alert('送信できませんでした。追加した科目は残っています。少し時間をおいて、もう一度送信してください。');
    }
  } catch (error) {
    console.error('Error submitting survey:', error);
    alert(error.name === 'AbortError'
      ? '時間がかかっているため、送信できたか確かめられませんでした。追加した科目は残っています。少し時間をおいて、もう一度送信してください。'
      : '通信エラーが発生しました。追加した科目は残っています。ネットワーク接続を確認して、もう一度送信してください。');
  } finally {
    clearTimeout(timer);
  }

  els.submitBtn.textContent = originalText;
  checkSubmitReady();
}

function showToast() {
  els.toast.classList.remove('hidden');
  setTimeout(() => els.toast.classList.add('hidden'), 3000);
}

/* ══ アプリの起動 ═══════════════════════════════════ */

async function start() {
  els.loadNote.textContent = '科目データを読み込んでいます…';
  els.loadRetry.classList.add('hidden');
  try {
    await boot();
  } catch (e) {
    console.error(e);
    els.loadNote.textContent = '科目データを読み込めませんでした。通信状況を確認してください。';
    els.loadRetry.classList.remove('hidden');
    return;
  }
  els.loadBox.hidden = true;
  init();
}

els.loadRetry.addEventListener('click', start);
document.addEventListener('DOMContentLoaded', start);
