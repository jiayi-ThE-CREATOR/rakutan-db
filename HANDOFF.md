# 引き継ぎ記録

## ルール ── 直列タスクを終えたら、必ずこの4項目を残してから渡す

1. **何が動く状態か** ―― コマンド1行で再現できる形で書く
2. **何をしていないか** ―― 既知の穴、未確認のこと。ここを省くと次の人が同じ場所を掘り返す
3. **次の人が最初に打つコマンド** ―― 考えさせない。コピペで動き出せるように
4. **踏んだ罠** ―― 同じ穴に落ちるのを防ぐ。時間を一番節約するのはここ

**書き方**：Discord に投稿し、同じ内容をこのファイルの先頭（ルールの直下）に追記して push する。

**口頭の説明は、このメモを書いた上で行う。** 15分の口頭はメモの代わりにはならない。
渡す相手は移動中や深夜に詰まる。そのとき開けるのは文字だけ。

> 直列＝前の人が終わらないと始められないタスク。並行タスクにこの義務は無いが、
> 詰まったとき用に書いておくと自分が助かる。

---

## 2026-12-26 ｜ 口コミフォーム：書いたものが黙って消えない・詰まったときに出口がある ｜ Claude（wang） → 松下・全員

`/kuchikomi` をスマホ幅で点検して見つけた7点の直し。**送信データの形・シートの列・設問は変えていない。**

### 1. 何が動く状態か

    python3 tools/serve.py 8150 &
    node tools/test_kuchikomi_draft.mjs http://localhost:8150

- 科目データを読めなかったとき、理由と「もう一度読み込む」が出る（前は `.note` が恒久非表示のため、何も出なかった）
- 書きかけのまま外側・✕ を押すと確かめる。何も答えていなければ聞かずに閉じる
- 追加した科目は `localStorage` の `osaka_u_draft` に学期ごとに残る。開き直しても・学期を変えても消えない。学部・学科を変えて選べなくなる科目は、消す前に確かめる。送ったら消える
- ボタンは「保存する」→「この科目を追加」。送信ボタンの下に「追加した科目が2件あります。まだ送信していません。」
- 1〜5 は 320px でも1列。0 の答えは「実際はなかった」をやめ、「テストは無かった」「出席は取られなかった」のように項目ごとに言い、目盛りの下に置いた（送る値は 0 のまま）
- 設問3の小さい説明を減らした：行ごとの「1＝… ／ 5＝…」と「（シラバス：成績の70%）」をやめ、設問の下の「1＝楽　5＝大変」だけにした
- モーダルの文字を3段にした：設問 17px 太字／項目・追加の質問 15px 太字／選択肢と補足は細字
- 科目の一覧（モーダルの「1 どの科目？」と「時間割に無い科目」）は自前の一覧（`makePicker`）。1行目に科目名、2行目に教員名とコード。値の正本は隠した `<select>` のまま
- 学年・学期・学部・受講年度の select は、指で使う端末では端末の標準の一覧（`/kuchikomi` だけ）
- 送信は30秒で打ち切り、内容を残して送り直せる。`relay_failed` などの内部の符号は画面に出さない
- 入力欄の文字は 16px。受講年度は、前の科目と同じ年度を入れておく（学期を変えると引き継がない）

### 2. 何をしていないか

- iPhone の実機で確認ずみ（wang）：入力欄を押しても拡大しない、モーダル下端のボタンが隠れない。**自前の科目の一覧は、実機ではまだ見ていない**
- トップ・マイページの select は `app.css` の `appearance:base-select` のまま。長い選択肢があれば、iPhone で同じ崩れ方をしうる
- 30秒で打ち切ったあと、実は届いていることがありうる。送り直すとシートに2行入る（取り込みは科目・日付・一言が同じなら1件にする）
- 下書きがあるときは、トップページで学部を変えても、下書きを書いたときの学部で開く
- 点検で見つけたが触っていないもの：✕ が小さい（22×24px）／科目を選び直すと設問3の答えが消える／Esc で閉じない・ラベルの無い入力欄／「アンケートを送信する」の言い方
- 下書きが無いと、修士・博士は開き直したとき学年が未選択に戻る（前から）
- `tools/test_user_stats.mjs` は main でも落ちる（偽の D1 に `.first` が無い）。この変更とは無関係なので触っていない

### 3. 次の人が最初に打つコマンド

    for t in draft optional param textbook v5; do node tools/test_kuchikomi_$t.mjs http://localhost:8150; done

### 4. 踏んだ罠

- `appearance:base-select` の一覧は Safari 27 の iPhone でも効く。長い科目名で画面の外まで広がり、長い行だけ文字が大きくなる（wang の実機で発覚。Chromium のスマホ表示では分からない）
- 下書きが残るようになると、「火1に A の下書きがある人が、一覧から火1の B の口コミを書く」が起こる。何もしないと B の画面に A の答えが入り、追加すると A が黙って消える。`?c=` のときは空で開き、置き換える前に確かめる
- `Array.prototype.at` は iOS 15.4 より前に無く、起動の途中で使うと画面ごと止まる。`pop()` にした
- `tools/test_koan_link.mjs` は実行した場所に PNG を4枚残す。commit に混ぜないこと

---

## 2026-10-22 ｜ 毎朝 05:00 に口コミを取り込む（GitHub Actions） ｜ Claude（wang） → 全員

設計: `docs/superpowers/specs/2026-10-21-review-auto-ingest-design.md`。取り込みの自動化の段②。

### 1. 何が動く状態か

    python3 tools/test_review_sync.py

- `.github/workflows/review-sync.yml`：毎朝 05:00（JST）と手動（Run workflow）
- `tools/review_sync.py`：受け箱（done=0）→ `ingest_reviews.normalize` で整える → D1 `reviews`（重複は科目・日付・一言で弾く）→ 全行から `data/reviews.json`（Actions の中だけ）→ 集計
- 続けて `build.py --rescore`、変わったファイルだけ rakuhan-bot が main へ commit（データだけ・版には載せない）
- `tools/reviews_to_d1.py --push`：引っ越し用。D1 の HTTP API で直接入れる（wrangler の --file が OAuth で認証エラーになったため）

### 2. 何をしていないか

- **GitHub の Secrets（`CF_ACCOUNT_ID`・`CF_D1_TOKEN`）が要る。** 無いとワークフローは止まる
- **引っ越しが済むまで動かさない。** D1 `reviews` が空だと review_sync.py は止まる（reviews.json を空で上書きしないため）
- 「不公開」をすぐ反映する仕組みは無い（翌朝）

### 3. 次の人が最初に打つコマンド

    CF_ACCOUNT_ID=… CF_D1_TOKEN=… python3 tools/reviews_to_d1.py --push

### 4. 踏んだ罠

- シートの X1 の見出しは今も頭にタブが付いている（「\tテスト(0-5)」）。取り込みは見出しの前後の空白を落として読むので困らない

---

## 2026-10-22 ｜ 口コミの受け箱（D1）と Discord の「不公開にする」 ｜ Claude（wang） → 全員

設計: `docs/superpowers/specs/2026-10-21-review-auto-ingest-design.md`。口コミの取り込みを自動化する段①。

### 1. 何が動く状態か

    node tools/test_reviewinbox.mjs && node tools/test_kuchikomi_relay.mjs

- `/api/kuchikomi` が GAS で成功したら、科目ごとに D1 `review_inbox` へ1行（原文のまま）
- Discord の口コミ通知に、一言の本文と「不公開にする」リンク。リンクは確認のボタンだけのページ → 押すと hidden=1
- `tools/reviews_to_d1.py`：手元の `data/reviews.json` を D1 `reviews` へ移す SQL（引っ越し用・何度流しても増えない）

### 2. 何をしていないか

- **受け箱から reviews への取り込みと、毎朝の再計算（GitHub Actions）はまだ**（段②）。それまでは今まで通り手で取り込む
- 「不公開」はサイトにはまだ効かない（段②の取り込みで publish:false になる）

### 3. 次の人が最初に打つコマンド

    npx wrangler d1 execute rakutan-favorites --remote --file=db/schema.sql

### 4. 踏んだ罠

- Discord の webhook は押せるボタンを載せられない（bot のアプリが要る）。リンク＋確認ページにした
- 通知は2000字まで。リンクを途中で切らないよう、入りきらない一言は数だけ書く

---

## 2026-10-20 ｜ LINE とメールを1つのアカウントにした ｜ Claude（wang） → 全員

設計: `docs/superpowers/specs/2026-10-19-mail-login-design.md` §8。wang 決定（同日、「合わせない」を撤回）。

### 1. 何が動く状態か

    node tools/test_account.mjs && node tools/test_maillogin.mjs && node tools/test_linelogin.mjs

- `worker/account.js`：ident（LINE の userId / `m:…`）→ アカウント（`identities`）。`resolveAccount`・`linkIdentity`・`methodsOf`
- マイページ：「ログイン方法：LINE ✓／メール ✓」。つながっていない方に「LINE でもログイン（つなぐ）」「メールでもログイン（つなぐ）」
- つなぐときのデータ：お気に入りは和集合、時間割と学年・学部は新しい方、主アカウントは LINE の側
- 検査の D1 は `tools/d1_sqlite.mjs`（Node の SQLite に `db/schema.sql` を流す）。手書きの偽物より SQL の間違いに気づける

### 2. 何をしていないか

- **時間割・お気に入りを別の端末へ戻す同期は無い**（今もブラウザが正本、`usersync.js` は送るだけ）
- つないだものを切る操作は無い
- **本番の D1 に `identities` の表が要る**（下の3）。無いと LINE ログイン・メールログイン・`/api/me` が落ちる

### 3. 次の人が最初に打つコマンド

    npx wrangler d1 execute rakutan-favorites --remote --command "CREATE TABLE IF NOT EXISTS identities (ident TEXT PRIMARY KEY, account TEXT NOT NULL, created_at INTEGER NOT NULL)"
    npx wrangler d1 execute rakutan-favorites --remote --command "CREATE INDEX IF NOT EXISTS idx_identities_account ON identities (account)"

### 4. 踏んだ罠

- LINE ログインの1段目（`go` 無し → `go=1` へ移る）で `link=1` を落とすと、つなぐ指定が消える。2段目へ引き継ぐ
- つなぐ先を URL に生で持たせると差し替えられる。state（LINE）とリンクの文字列（メール）に署名して持たせた
- つないだ後も、ブラウザに残っている古いセッションは中身が ident のまま。`sessionUser` と `/api/me` で毎回引き直す

---

## 2026-10-20 ｜ メールのリンクを別の端末で押しても、送った端末がログインする ｜ Claude（wang） → 全員

設計の追記: `docs/superpowers/specs/2026-10-19-mail-login-design.md`「別の端末で押しても…」。
パソコンで送ってスマホのメールで押す、がいちばん多いので（wang 依頼）。

### 1. 何が動く状態か

    node tools/test_maillogin.mjs

- `POST /mail/start` が待ち番号を作り、HttpOnly Cookie `rk_mailwait` と D1 `mail_wait` に置く
- リンクが押されると `mail_wait.sub` が埋まる。送った端末は `GET /mail/poll`（3秒ごと・gate.js）で受け取り、再読み込み
- 待ちの期限は localStorage `rk_mailwait_until`。開き直しても待ちを続け、期限は延ばさない

### 2. 何をしていないか

- **確認の番号（両方の画面で同じ数字を見比べる）は付けていない**（wang 判断）。他人が自分の端末からあなたのアドレスで送り、あなたが押すと、他人の端末が入れる
- **本番の D1 に `mail_wait` の表が要る**（下の3）。無いと `/mail/start` がメールを送ったあとで失敗する

### 3. 次の人が最初に打つコマンド

    npx wrangler d1 execute rakutan-favorites --remote --file=db/schema.sql

### 4. 踏んだ罠

- 開き直したときに待ちを再開する処理で、期限まで書き直すと15分を過ぎても聞き続ける。再開のときは期限に触らない（`startMailPoll(true)`）

---

## 2026-10-20 ｜ メールでログインできるようにした ｜ Claude（wang） → 全員

設計: `docs/superpowers/specs/2026-10-19-mail-login-design.md`。しゅんや の指摘①（PC だと LINE ログインが面倒）への答え。
ログインの説明（`#gateDlg`・マイページ）を「LINE でログイン（おすすめ）＋理由2つ」と「メールでログイン」の二択にした。

### 1. 何が動く状態か

    node tools/test_maillogin.mjs && node tools/test_linelogin.mjs
    python3 tools/serve.py 8157 & node tools/test_gate.mjs http://localhost:8157

- `POST /mail/start`：Resend で `login@rakuhan-mail.nocode-sol.co.jp` からリンクを送る（`worker/maillogin.js`）
- `GET /mail/login`：「ログインする」ボタンだけのページ。`POST /mail/login` で初めてリンクを使う
- セッションは LINE と同じ `rk_sess`。中身は `sub: "m:<識別子>"`・`friend: true`・`via: "mail"`。`/api/me` が `via` を返す
- アドレスは保存しない。識別子は HMAC（`MAIL_ID_SECRET`）。D1 に書くのは回数（`mail_rate`）と使ったリンク（`mail_nonce`）だけ
- 回数：同じアドレス 1時間3通（超えても返事は同じ）、サイト全体 1時間40通（超えたら「混み合っています」）

### 2. 何をしていないか

- **本番で動かすには secret 2つと D1 の表が要る**（下の3）。入るまで `/mail/start` は 503（not_configured）
- LINE とメールのアカウントは合わせない（wang 決定）。同じ人が両方で入ると別アカウント・別の時間割
- メールの人は LINE の bot（トークで科目を探す）を使えない

### 3. 次の人が最初に打つコマンド

    npx wrangler d1 execute rakutan-favorites --remote --file=db/schema.sql
    npx wrangler secret put RESEND_API_KEY
    npx wrangler secret put MAIL_ID_SECRET

### 4. 踏んだ罠

- **Cloudflare の Email Service は、送るドメインの DNS が Cloudflare に無いと使えない。** `nocode-sol.co.jp` は Xserver なので Resend にした
- **`mail.nocode-sol.co.jp` は会社の Gmail の入口（ghs.google.com への CNAME）。** 送信元に使わず `rakuhan-mail.` を新しく作った。`*.nocode-sol.co.jp` のワイルドカード A がある
- **GET でログインまで済ませると、メールの安全確認（リンクの事前取得）で使い捨ての文字列が消費される。** だから GET はボタンだけ
- 独自ドメインは吉村さんのサーバー経由なので、Worker から見た IP は全員同じになりうる。回数は IP で数えない
- `.gateDlgCard .gateBtn{display:block}` が `hidden` 属性に勝つ。`.mailBox [hidden]` で押さえた

---

## 2026-10-19 ｜ スマホの絞り込みを下からのシートにした（PR #215） ｜ Claude（wang） → 全員

### 1. 何が動く状態か

    python3 tools/serve.py 8171 & node tools/test_subject_filter.mjs http://localhost:8171

- 768px 未満：絞り込み（`.rail`）は画面の下から出るシート。一覧の上の帯（件数・検索・「絞り込み」・並び順）は天井に貼り付く
- 「絞り込み」の数字は効いている条件の数（`activeFilterCount()`）。シート下のボタンは「N件を表示」で、押すと閉じて一覧の頭へ
- 閉じ方：✕／暗い所をタップ／見出しを下へ引く／Esc
- 押した条件はその場で一覧に効く（PC と同じ）。DOM も処理も PC と共通で、見た目だけ CSS で切り替えている
- 1枚目の科目カードの位置：約 2,400px → 595px（390px 実測）
- 768px 以上は何も変えていない
- 計測：シートを開くと `filter_sheet` を送る

### 2. 何をしていないか

- v1.6（10/21）に入れた（主打 ★mobile）。最初は v1.7 に回す予定だったが、2026-10-20 に本人判断で繰り上げ
- 版：主打（★mobile）にする・LINE の月1通知には回さない（2026-10-20 本人判断）
- 実機（iPhone Safari・Android Chrome）では未確認。Playwright の 390px だけ
- 選んだ条件をチップで一覧の上に並べる案（デモにはある）は入れていない。数字のバッジだけ

### 3. 次の人が最初に打つコマンド

    open https://feat-wang-filter-sheet-rakutan-db.wjy20050815.workers.dev/

スマホで開いて「絞り込み」→ 空きコマを1つ押す → 「N件を表示」。

### 4. 踏んだ罠

- 口コミ投稿の下からのシートが既に `.sheet` という名前を使っている。こちらは `fs`（filter sheet）で始まる名前にした
- スマホ幅で絞り込みを触るテスト（`test_conds_layout` `test_reset` `test_subject_filter` `check_division_ui`）は、先に `#fsOpen` を押すようにした。`test_subject_filter` の「sp送り」は、前提（絞り込みが縦に積まれて一覧が下にある）が消えたので、シートの動きを見る形に書き換えた
- `tools/test_subject_filter.mjs` は静的配信だと cloudflareinsights の CORS エラーで落ちる。main でも同じで、今回とは無関係

---

## 2026-10-19 ｜ 科目カードの字を大きく・理由の一文を外す・hero を「登録したら無料」に（PR #214） ｜ Claude（wang） → 全員

### 1. 何が動く状態か

    python3 tools/serve.py 8152 & open http://localhost:8152/

- 科目カード：科目名 18px／曜限・教員・教室 14.5px／出どころの札とタグ 13px／負担ランク 32px
- カードから「〜が期待できます／期待できません」の一文を外した（`rankBlockHtml`）。`matchLocal` の `reason` の計算は残っている
- トップの hero と meta description は「登録したら無料。」
- `docs/version-pending.md` に「科目カードが読みやすく」を足した（主打にしない・LINE に回さない）

### 2. 何をしていないか

- About と口コミ投稿ページの「登録もログインもしなくていい」はそのまま。About の「強み」スライドは言い方ごと見直しが要る
- スマホ版で絞り込みをボトムシートにしまう案は、デモだけ作った（本体には入れていない）

### 3. 次の人が最初に打つコマンド

    open https://feat-wang-card-copy-rakutan-db.wjy20050815.workers.dev/

### 4. 踏んだ罠

- `.meta` と `.tag` は `--fs-sm`／`--fs-xs` を使っていた。トークン自体を上げると全ページの小さい字が動くので、カードのセレクタだけ数値で上げた

---

## 2026-10-16 ｜ D1 の無料枠超過でお気に入りが一時停止 ｜ Claude（wang） → 全員

**サービスのコードは変えていない。** 同じ Cloudflare アカウントにある wang 個人の別プロジェクトで、D1 の1日の書き込み上限（10万行・アカウント共有）を使い切った。

### 1. 何が動く状態か

    npx wrangler d1 execute rakutan-favorites --remote --command "SELECT 1"

- 読み取りは平気：検索・一覧・登録済みのお気に入りの表示は通常どおり
- **10/16 13時ごろ〜10/17 9時（日本時間）**、お気に入りの追加・削除だけが失敗する。9時に枠が戻れば何もしなくても直る

### 2. 何をしていないか

- 有料プラン（Workers Paid、月5ドル）には上げていない。wang の判断で枠の回復を待つことにした
- 失敗したお気に入り操作を後から入れ直す仕組みは無い。止まっている間に押した分は消えている

### 3. 次の人が最初に打つコマンド

    open https://rakuhan.nocode-sol.co.jp/mypage

10/17 9時以降、どれか1科目をお気に入りに追加して、すぐ外してみる。両方通れば書き込みは戻っている。

### 4. 踏んだ罠

- 症状は先に「別プロジェクトのデプロイ失敗」として出たので、最初は権限不足と誤診した。**D1 の書き込みが失敗したら、権限より先にエラー本文の `code: 7500`（日次上限）を確認する**
- 上限はアカウント全体の合計。ラクハン側が静かでも、同じアカウントの別の DB が枠を食えば巻き込まれる。`CLAUDE.md`「踏んではいけない線」に1行足した

---

## 2026-10-14 ｜ カードに負担ランクを出す（負担ランクの段③） ｜ Claude（wang） → 全員

設計: `docs/superpowers/specs/2026-10-13-futan-rank-design.md`（§5・§6）。段②で built に入れた `rakutan.futan` を画面に出した。

### 1. 何が動く状態か

    python3 tools/serve.py 8152 & node tools/test_konomi.mjs http://localhost:8152

- カードの右上：**負担ランク（SS〜C）**。色は band と同じ3段（SS・S 緑／A 黄／B・C 赤）。ランクが無い科目は「—」と band の文字（情報不足など）
- その下：**出どころ**（口コミ○人から／シラバス＋口コミ○人から／シラバスから推定）。信頼度が低い科目は「（参考値）」
- **相性度の％は、配分（目盛り）を既定から動かした人にだけ**出す。動かしていない人には「配分を動かすと、あなたとの相性度が出ます」。
  新しい口コミの科目は、項目の平均に自分の配分をそのまま重みとして掛ける（`matchLocal`）
- シラバスにあるのに口コミの過半数が「なかった」項目は「シラバスと実際が違うようです（…がなかった）」
- LINE の科目カード（`worker/index.js` の `courseBubble`）も「負担 A ＋出どころ」に。about の説明、`CLAUDE.md` の「見出しにしない」の行も書き換えた
- カードに `data-fit`（相性度）と `data-rank` を置いた（検査が読む）

### 2. 何をしていないか

- 並び順・絞り込みは今まで通り相性度（`match.fit`）。既定の配分なら負担の順と同じ
- 詳細パネル（`detail.js`）の中身は変えていない（軸のバー・内訳のまま）
- 目盛りは LINE 登録した人の機能なので、**未登録の人には％が出ない**（about にある既存の仕様どおり）

### 3. 次の人が最初に打つコマンド

    python3 tools/serve.py 8152 & open http://localhost:8152/?w=exam:25

### 4. 踏んだ罠

- `tools/test_konomi.mjs` は `.fit b`（数字）と band を読んでいた。数字の場所がランクになったので `data-fit` と `data-rank` を読む形にした。「配分で band が動く」の検査は「配分でランクは動かない／％は動かした人にだけ出る」に置き換えた
- `tools/smoke.mjs` は静的配信だと /api/hit の POST が 501 になり main でも落ちる（今回とは無関係）

---

## 2026-10-14 ｜ 負担とランクを計算する（負担ランクの段②） ｜ Claude（wang） → 全員

設計: `docs/superpowers/specs/2026-10-13-futan-rank-design.md`（§4）。**画面はまだ変えていない**（段③）。
built の各科目の `rakutan.futan` に負担とランク（SS〜C）を入れた。

### 1. 何が動く状態か

    python3 build.py --rescore && python3 tools/test_futan.py && python3 tools/test_reviews.py

- **新しい口コミ（form v5）がある科目**：負担＝口コミだけ（1人の負担＝5項目の加重平均、無い項目は0／科目＝全員の平均）。
  ランクは固定の区切り（<1 SS／<2 S／<3 A／<4 B／他 C）。`overall` は 100 − 負担×20 に置き換わる（並び順・LINE はこれを読む）。
  内訳が読めない科目でも出る。シラバスにあるのに過半数が「なかった」の項目は `futan.mismatch`
- **それ以外**：今のシラバス式。古い口コミは**人数によらず 40%**（旧：最大20%）。混ぜる前に物差しをそろえる（`score.calibrate_feel`）。
  ランクは全体の分布の5等分（`build.assign_ranks`、区切りは `_meta.rank_cut`）
- 今の分布：SS 1,324／S 1,629／A 1,526／B 1,486／C 1,517／ランクなし 424。文理融合 I は 71.0・A

### 2. 何をしていないか

- **画面・LINE の文言は band（軽め〜重め）のまま。** ランクと％の表示は段③
- 古い口コミのある科目の点が動いた（251科目、168 が上がり中央値 +2.0）。band も動く（重め −115 など）
- 新しい口コミはまだ0件（10/14 に受付を始めたばかり）。v5 の計算は検査（`test_futan.py`）でしか通っていない
- `tools/test_kuchikomi_textbook.mjs` が全部の検査を続けて流したとき1回だけ落ち、単独で4回流すと全部通った（この PR はフォームを触っていない）

### 3. 次の人が最初に打つコマンド

    python3 -c "import json;d=json.load(open('web/data/courses.built.json'));print(d['_meta']['rank_cut'], d['_meta']['feel_calibration'])"

### 4. 踏んだ罠

- **古い口コミをそのまま 40% 混ぜると、口コミのある科目ほど重く出る**（252中172が C）。古い質問の出席「毎回」＝0点のせいで、物差しがシラバス側より22点低い
- 物差しを**全科目の**分布に写すと逆に上がる（196/251）。口コミは重めの科目に集まっているので、写す先は口コミのある科目自身の分布
- `calibrate_feel` は採点の前に全科目を一度見る必要がある。`build.py`（全量・`--rescore`）と `server.py` の3か所で呼んでいる。単体で `score.score()` を呼ぶと素の値のまま

---

## 2026-10-14 ｜ 口コミの質問を新しくした（form v5・負担ランクの段①） ｜ Claude（wang） → 全員

設計: `docs/superpowers/specs/2026-10-13-futan-rank-design.md`（§3）。負担ランク（SS〜C）の3段のうち①。
口コミの設問3を「項目ごとに 0〜5」に置き換えた。行はシラバスの成績の内訳にある項目だけ
（`timetable.json` の `items` / `ratio`）。無い項目は折りたたみから足せる。0＝「実際はなかった」。

### 1. 何が動く状態か

    python3 tools/test_ingest_reviews.py && python3 tools/test_reviews.py && python3 tools/test_timetable.py
    python3 tools/serve.py 8150 & node tools/test_kuchikomi_v5.mjs http://localhost:8150

- 送る形：`review.form_v = 5`、`review.items = {exam, report, attendance, quiz, presentation}`（5つとも 0〜5）。
  古い設問（出席3択・授業中／外の課題・テストの有無と難易度・レポートの有無と字数）は消した
- GAS とシートは wang が先に直してある（W〜AB 列）。取り込みは「フォーム版」列が 5 の行を `{"v": 5, "items": ...}` で保存
- `build.py --rescore` が `timetable.json` の `items` / `ratio` も付け直す（`retimetable`）

### 2. 何をしていないか

- **v5 の口コミはまだ点数にも画面にも出ない。** `reviews.load()` が v5 の行を外している（計算は段②）。
  取り込み・保存だけ先に始める
- `server.py` の `/api/reviews`（ローカル専用・古い形）は触っていない

### 3. 次の人が最初に打つコマンド

    python3 tools/ingest_reviews.py <シートのCSV> --dry-run

### 4. 踏んだ罠

- **worktree には `data/reviews.json`（生データ・gitignore）が無い。** その状態で `_write_agg()` を流すと
  `reviews.agg.json` が 0 科目で上書きされ、続く `--rescore` で口コミが全部消える。worktree では先に本体から `data/reviews.json` をコピーする
- `reviews.aggregate` の持ち込み原文は同数のとき set の順で選ばれ、焼くたびに変わっていた。`sorted` で固定した（文理融合12クラスの原文が動くのはこのため）
- 設問3の行は科目ごとに作り直すので、ボタンへの登録ではなく `#v5-rows` で受ける。`?c=` で開いたときは `openCourseFromParam` で科目が決まった後に行を作る

---

## 2026-10-12 ｜ 全科目に「教室」を載せた（ログイン後の KOAN から） ｜ Claude（wang） → 全員

公開シラバスは教室を伏せている（「外部公開用に、教室等の一部項目が非表示」）。ログイン後のシラバス参照
（`SYW0001000-flow`）の詳細にだけ「教室／Room」が出るので、wang の cookie で全件を取った。
**公開するかは wang が判断した（2026-10-12、全員に見せる）。**

### 1. 何が動く状態か

    python3 scrape/rooms.py --limit 5      # cookie は ~/.rakuhan_koan_list.curl（下の罠を参照）
    python3 scrape/rooms.py                # 全件・2秒間隔で約4時間半。中断しても続きから
    python3 tools/merge_rooms.py           # data/rooms.json → courses.built.json の room
    python3 pages.py                       # 静的ページに「教室（KOAN 日付 時点）」の行

- 画面はカードと右の詳細の meta 行。ずっと「—」だったキャンパスの欄（campus は全件 None）を `c.room||c.campus||"—"` にした
- `data/rooms.json`（科目ID → 教室の文字列）は commit する。cookie と HTML は残さない

### 2. 何をしていないか

- **教室は曜限ごとに分けていない。** KOAN の欄が分かれていない（例: 082329 は 木1,金1 に「U3-211(ネク),GSE情A,GSE情B」）。文字列をそのまま出す
- 半角カナ（`SCｾﾐﾅｰA`）も原文のまま。建物名への言い換えもしない
- 学期の途中で教室が変わっても追わない。静的ページに取得日を出している
- `build.py` を全件で流し直すと room が消える（textbooks と同じ）。流したら `merge_rooms.py` → `pages.py`

### 3. 次の人が最初に打つコマンド

    python3 -c "import json;r=json.load(open('data/rooms.json'));print(r['_meta'],sum(1 for v in r['rooms'].values() if v))"

### 4. 踏んだ罠

- **ログインした cookie でも、公開側のフロー（`SYW4201600-flow`）を開くと教室は伏せられたまま。** ログイン側の `SYW0001000-flow` を開く。入口は `campusportal.do?page=main&tabId=sy` に書いてある
- ログイン側でも検索（`koan.search`）を1回通してからでないと詳細が「エラーが発生しました」になる。詳細は所属を問わず ID で開ける（学部の科目も 0:13 の検索のあとで取れた）
- KOAN は Chrome で開けない人がいる。cookie は Safari の Web インスペクタ →「ネットワーク」→ `campussquare.do` を右クリック →「cURL としてコピー」。**対話から `pbpaste > file` をコピーすると、クリップボードがそのコマンドで上書きされて cookie が取れない**。先に「クリップボードが curl で始まるまで待って保存する」ループを流してから Safari でコピーする
- ログイン後のページには本人の名前などが載る。HTML はリポジトリにも data/raw/ にも置かない
- ログインが切れると `rooms.py` は取得済みを保存して止まる（公開側のページを「教室なし」と記録しない）
- **ログイン後でも「教室」の欄そのものが無い科目がある**（曜限「他」の 05A011 など）。最初は「欄が無い＝ログイン切れ」で止めていて、4,334件目で誤って止まった。見分けは公開側の注記「外部公開用に」の有無で行う

---

## 2026-10-08 ｜ 口コミを同じ授業の別クラスと共有する ｜ Claude（wang） → 全員

きっかけは しゅんや の指摘④（#ラクハンーui＆design 10/6）：「文理融合」が楽単なのに低く出る。
KOAN は曜限ごとに別 ID を振るので「文理融合に向けた数理科学 I」は12クラス＝12 ID。口コミ7件が
5クラスに散り（1クラス1〜3人）、7クラスは0件だった。`reviews.share()` で兄弟クラスに配る。

**共有の条件**（wang 決定）：科目名（空白の差は無視）・担当教員の組（順不同）・成績の内訳 が全部同じ。
共有するのは口コミ（表示と、採点が読む人数）だけ。シラバスの事実・曜限・ID は各クラスのまま。
画面には「（同じ先生の全Nクラス共通）」を出す（詳細パネルの見出し・`/c/<id>` の静的ページ）。

### 1. 何が動く状態か

    python3 build.py --rescore          # 焼き済み built に口コミを配り直して採点し直す
    python3 tools/test_reviews.py       # share() の検査を追加（37件）

- 口コミのある科目 141 → 274（44組・133クラスが新たに口コミ付き）
- 採点が動いた科目 132、band が動いた科目 60。文理融合 I の12クラスは 52.2〜67.0 → 全部 66.9（重め→やや重め）
- 共有で口コミが3人を越え、持ち込み可否が埋まった：文理融合 I 11クラス（持込可）・総合英語 LAS 11クラス（持込不可）

### 2. 何をしていないか

- **文理融合はまだ「やや重め」**。口コミの取り分（最大20%）と、試験の楽さに口コミの難易度が入らない仕様のため。次の段（口コミで試験の項目を修正）で扱う
- 1人の口コミが兄弟クラス全部に効くので、軽め→標準 22・やや重め→重め 16 など**下がった科目もある**（口コミが「重い」と言っているクラス）
- 同じ人が2クラスに**違う**回答を送った場合は2人に数える（ID が無いので区別できない）。同じ回答なら従来どおり `n_distinct` で1人
- `data/courses.json` が古い手元では `build.py`（全量）を流すと関係ない差分が出る。今回は `--rescore` で出した

### 3. 次の人が最初に打つコマンド

    python3 tools/test_reviews.py && python3 tools/test_conditions.py

### 4. 踏んだ罠

- `data/reviews.agg.json` は**共有済みの形**で書く（`tools/ingest_reviews.py` が built の科目一覧を読んで配る）。生データを持っていない人の build がこれをそのまま使うので、配らずに書くと数字が食い違う
- `tools/test_kuchikomi_modal.mjs` は 135312 を名指ししていたが、共有で既定の一覧から押し出された。一覧で一番長いプレビューを拾う形に変えた
- `tools/test_subject_filter.mjs` は localhost では cloudflareinsights の CORS で落ちる（main でも同じ。今回の変更とは無関係）

---

## 2026-10-05 ｜ 利用者の属性（学年・学部・時間割・授業内容タグ）を数え始めた ｜ Claude（wang） → 全員

spec: `docs/superpowers/specs/2026-10-05-user-stats-design.md`。2系統あり、**数字は足さない**。
A＝全訪問者の1日1回のスナップショット（`/api/hit` の `snap`・Analytics Engine・単位は端末・日）。
B＝LINE ログイン者（`PUT /api/profile`・D1 の `line_profiles`＋`timetables`・単位は人）。

### 1. 何が動く状態か

    CF_ACCOUNT_ID=… CF_API_TOKEN=… node tools/users_report.mjs --days 30            # 内部向け
    CF_ACCOUNT_ID=… CF_API_TOKEN=… node tools/users_report.mjs --public --csv ~/rakuhan-stats/2026-10   # 外部向け

- `node tools/test_user_stats.mjs` / `node tools/test_analytics.mjs`

### 2. 何をしていないか

- **A は人数ではない。** よく来る人ほど日数ぶん重い。その日の最初の表示より後の変更は翌日まで出ない
- **Analytics Engine は90日で消える。** 外部に出す月の数字は、月が明けたら `--csv` でリポジトリの外に保管する
- **B を読むには CF_API_TOKEN に「D1 / 読み取り」が要る。** 今のトークンでは 403（code 7403）
- B の送信はテスト版（LINE ログイン不可）では確かめられない。本番で `npx wrangler d1 execute rakutan-favorites --remote --command "SELECT COUNT(*) FROM timetables"` で見る
- 消してほしいという連絡への手順（D1 から1人分を消す）は手作業: `DELETE FROM timetables WHERE line_user_id = ?` と `DELETE FROM line_profiles WHERE line_user_id = ?`

### 3. 次の人が最初に打つコマンド

    npx wrangler d1 execute rakutan-favorites --remote --command "SELECT COUNT(*) FROM timetables"

### 4. 踏んだ罠

- 科目IDは数字だけではない（`00Z008` など324件）。検証は `/^[0-9A-Z]{1,12}$/`
- `line_profiles` は LINE bot も読む。サイトで空のまま送られた項目は COALESCE で上書きしない（LINE で答えた値を消さない）
- 既存の集計（毎朝の速報・stats.mjs）は event で絞っていない SQL があったので `blob1 != 'snap'` を足した
- LINE の「学年・学部を変える」（`action=reset_profile` → `clearProfile`）は `timetables` を消さない。あれは聞き直すための操作で「忘れて」ではない。消してほしい連絡は上の手作業の DELETE で対応する

---

## 2026-10-05 ｜ UU（日・月）を数え始めた ｜ Claude（wang） → 全員

自前の計測（`POST /api/hit`）に UU を足した。端末IDは発行しない。`analytics.js` が localStorage に
「きょう（JST）数えた日付」`rk_d` と「今月数えた月」`rk_m` を置き、その日（月）の最初の pv にだけ `d=1`／`m=1` を付ける。
Analytics Engine では double3＝日UU、double4＝月UU。

### 1. 何が動く状態か

    CF_ACCOUNT_ID=… CF_API_TOKEN=… node tools/stats.mjs   # 日ごとの UU 列＋月の UU（今月・先月）

- 毎朝の Discord 速報に「UU（前日比）・今月の UU（1日〜きのう）」の1行が増える（`STATS_UU_SQL`）
- `node tools/test_analytics.mjs` / `node tools/test_traffic_report.mjs`

### 2. 何をしていないか

- **数えているのはブラウザの数で、人の数ではない。** スマホと PC・シークレット・閲覧データ削除は重ねて数える（多めに出る）
- 2026-10 の月 UU はデプロイした日からの数。前日比もデプロイ翌日までは意味が無い
- サーバー側の IP 判定は不可（nginx 中継で全員同じ IP に見える）

### 3. 次の人が最初に打つコマンド

    CF_ACCOUNT_ID=… CF_API_TOKEN=… node tools/traffic_preview.mjs   # けさの速報の本文を手元で見る

### 4. 踏んだ罠

- UU は日をまたいで足せない。stats.mjs の合計行は「—」にしてある。月の UU は日の UU の和ではなく double4 の和
- 月の累計は最大31日ぶん要る。流入元の SQL（path ごと）を広げると行が膨らむので、UU は pv だけを日で畳む別の SQL にした

---

## 2026-10-05 ｜ Cloudflare Web Analytics が 9/3 から1件も記録していなかったのを直した ｜ Claude（wang） → 全員

ダッシュボードの rakuhan.nocode-sol.co.jp が過去30日 ページ表示・読み込み時間とも **0**。
原因は `web/assets/analytics.js` の beacon の入れ方（#95・9/3 から `type="module"` ＋ `?token=`）。
beacon.min.js は読み込まれるのに `cloudflareinsights.com/cdn-cgi/rum` へ1件も送っていなかった。
管理画面の貼り付け用タグと同じ形（`data-cf-beacon='{"token":…}'`・module なし）に戻した。

### 1. 何が動く状態か

    node tools/test_analytics.mjs   # 形を固定するチェック入り（旧い形だと NG 2 件）

- ヘッドレス Chrome で本番ページに新しい analytics.js を差し込み、rum が 204 を返すのを確認ずみ

### 2. 何をしていないか

- **9/3〜10/5 の Cloudflare 側の数字は戻らない。** その間の PV は自前の `/api/hit`（`node tools/stats.mjs`）にだけ残っている
- module だと読めない理由は beacon の中を読んで確かめたわけではない（推定：currentScript が null になる）

### 3. 次の人が最初に打つコマンド

    curl -s https://rakuhan.nocode-sol.co.jp/assets/analytics.js | grep data-cf-beacon   # マージ後に本番へ出たか

### 4. 踏んだ罠

- **エラーは何も出ない。** beacon の GET は 200 で、送らないだけ。「タグが載っているか」ではなく「rum への POST が出ているか」で確かめる
- 旧コメントは「?token= が公式の書き方」と書いていたが、type="module" と組むと効かない

---

## 2026-10-02 ｜ 科目の詳細に「教科書」の節を足した ｜ Claude（wang） → 次の人

シラバスの「教科書・指定教材」で本が名指しされている科目だけ、詳細（一覧カード・PC の右パネル・マイページ）の
「成績評価の内訳」の下に **教科書** を出す。**1冊1行で 著者・『書名』・出版社・出版年 を余白で区切って並べる**（記号の区切りは入れない）。無い欄は「—」（wang 指定）。
出版年がシラバスに無く ISBN がある本は openBD で引き、「2021（参考）」と注記付きで出す。

### 1. 何が動く状態か

    python3 tools/extract_textbooks.py --raw data/raw --openbd   # 未処理の文章だけ claude -p で分ける → data/textbooks.json
    python3 tools/merge_textbook.py --raw data/raw               # built に textbooks を焼く

- 本が名指しされているかの判定は `scrape/parse.py` の `textbook_of`（正規表現）。全7,909件中 2,714件、文章は1,513種類
- 本ごとに分けるのは `claude -p`（サブスク枠）。**どの欄も原文に（空白・記号を除いて）そのまま出てくる文字列でなければ捨てる**（`verify`）。
  AI が書名や出版社を補っても画面には出ない
- `data/textbooks.json`（文章の sha1 → 本のリスト）は commit する。サイトは AI を呼ばない
- built には `textbooks`（著者・書名・出版社・出版年・year_ref）だけ載せ、原文は載せない

### 2. 何をしていないか

- **名指しの判定は正規表現で粗い。** 出版社名の無い書名だけの記載（例「カンデル神経科学 MEDSi」）は拾えていない。
  「春夏は使わない／秋冬は『…』」のような書き方も落としている
- AI は「どれを使ってもよい」と例示された六法なども本として出すことがある
- openBD の年は**その ISBN の版の年**。シラバスが「第3版」を指定していても、ISBN が別の版なら年はずれる（だから（参考））
- 科目ごとの静的ページ（`pages.py` → `/c/<id>`）には出していない。口コミの設問8（教科書の要否・金額）ともまだつないでいない
- KOAN を取り直したら、`extract_textbooks.py` → `merge_textbook.py` の順に流す（新しい文章だけ AI に回る）

### 3. 次の人が最初に打つコマンド

    python3 -c "import json;b=json.load(open('web/data/courses.built.json'));print(sum(1 for c in b['courses'] if c.get('textbooks')))"

### 4. 踏んだ罠

- 詳細を `?c=<id>` で開くと、未登録の人には LINE の案内（#gateDlg）が出る。`?c=` は**口コミのパネル**を開く共有リンクなので。
  教科書の確認は一覧で検索 → カードを開く
- `python3 server.py` は `data/courses.json`（gitignore）を読むので、worktree ではサンプル30件になって教科書が出ない。
  画面の確認は `cd web && python3 -m http.server` で静的に配る（本番と同じ `courses.built.json` を読む）
- `extract_textbooks.py` の標準出力はファイルへ流すとバッファされて進捗が見えない。進み具合は `data/textbooks.json` の件数で見る

---

## 2026-10-02 ｜ 科目の詳細に「この科目の情報がおかしい？」を追加 ｜ Claude（wang） → 全員

内容の誤り（数字・内訳・科目情報）の指摘を、サイトへの意見と**同じ意見箱・同じ Discord チャンネル**に集める（wang 指示）。

### 1. 何が動く状態か

- 一覧の詳細（スマホはカード内・PC は右カラム）とマイページの詳細の一番下に小さい文字ボタン。押すと意見箱が `【内容の訂正】科目名（時間割コード）` を前置きして開く
- 入口は `detail.js`（`data-fb-report`）、受けは `feedback.js`（document へ委譲）。app.js・Worker は触っていない

    node tools/test_feedback.mjs

### 2. 何をしていないか

- 科目ページ（`web/c/*.html`・pages.py が焼く静的ページ）には付けていない
- 意見箱の見出し・説明文は「サイトへのご意見」のまま（前置きで内容の訂正だと分かる）
- Discord 側で「内容の訂正」と「サイトへの意見」を分けて通知する仕組みは無い（本文の先頭で見分ける）

### 3. 次の人が最初に打つコマンド

    cd ~/Developer/rakutan-db && git pull && node tools/test_feedback.mjs

### 4. 踏んだ罠

- detailHtml はマイページでも使う。訂正の受けを app.js に書くとマイページで押しても何も起きないので、feedback.js に置いた

---

## 2026-10-02 ｜ PR ごとのテスト版（プレビュー URL）を使えるようにした ｜ Claude（wang） → 全員

これから二手書（阪大教科書センターとの提携）など大きめの機能が入るので、
**「本番に出してから直す」をやめて「テスト版で確かめてから merge」** にする。

### 1. 何が動く状態か

- PR を出すと Cloudflare（Workers Builds）が自動でテスト版を作り、PR のコメントに **Branch Preview URL** を貼る
  （`https://<ブランチ名>-rakutan-db.wjy20050815.workers.dev`）。前から作られていたが、#190 の 301 で本番へ飛ばされて見えなかった → #192 で修正
- テスト版は noindex、アクセス計測（`/api/hit`）にも数えない（今回の PR）
- 手順は README 7章「④ テスト版」

### 2. 何をしていないか

- **D1・secrets は本番と共有**。テスト版で保存したデータは本番に入る。二手書でテーブルを足すときはテスト用 D1 を分けるか決める
- **LINE ログインはテスト版で通れない**（コールバック未登録）。登録必須の部分はテスト版で確かめられない
- URL を知っていれば誰でも開ける（Cloudflare Access で絞るかは未定）

### 3. 次の人が最初に打つコマンド

    gh pr view <番号> --comments | grep -o "https://[a-z0-9-]*-rakutan-db[^']*"

### 4. 踏んだ罠

- `*.workers.dev` で分岐すると、テスト版も同じ扱いになる。旧ドメインは `OLD_HOST`（完全一致）で見る

---

## 2026-10-01 ｜ 旧ドメイン（workers.dev）へ直接来た人を独自ドメインへ 301 ｜ Claude（wang） → 次の人

`rakutan-db.wjy20050815.workers.dev` は nginx の中継先（＝本体）なので止められない。
**外から直接来た GET/HEAD だけを `rakuhan.nocode-sol.co.jp` の同じパスへ 301 する。** 見分けは nginx が付ける
`X-Forwarded-Host` の**値**（吉村さんの nginx に 8/26 から入っていた。10/01 に `/api/_via`（#188・今回削除）で Worker まで届くことを実測）。

### 1. 何が動く状態か

    node tools/test_index_gate.mjs     # OK 204（nginx 経由は転送しない・noindex なし／旧ドメイン直は 301・/line/ は除外）
    curl -sI https://rakuhan.nocode-sol.co.jp/ | grep -i location                         # 何も出ないこと（出たらループ）
    curl -sI https://rakutan-db.wjy20050815.workers.dev/c/138531 | grep -i location       # https://rakuhan.nocode-sol.co.jp/c/138531

- `wrangler.toml` の `run_worker_first` にページのパスだけを並べた（`/`・`/about`・`/ads`・`/kuchikomi`・`/partners`・`/c/*`・robots・sitemap 2本）
- ついでの修正：独自ドメインで開いても Worker の応答に noindex が付いていた（`request.url` の hostname で見ていたため、Host は常に workers.dev）

### 2. 何をしていないか

- **LINE の Webhook URL はまだ旧ドメインのまま**（LINE Developers コンソールで独自ドメインへ変えるのは wang の作業）。だから `/line/` は転送から外している
- `/assets/`・`/data/`・`/mypage` は旧ドメイン直でも転送しない（run_worker_first に入れていない。/mypage は `_headers` の noindex が Worker 経由でも効くか未確認のため）
- `workers_dev = false` は引き続き禁止（nginx の中継先）

### 3. 次の人が最初に打つコマンド

    cd ~/Developer/rakutan-db && git pull
    node tools/test_index_gate.mjs

### 4. 踏んだ罠

- 🚨 **`X-Forwarded-Host` が届かなくなると独自ドメインが転送ループで全停止する。** nginx 側の設定を変えるときは必ず上の curl 2本。
  戻すときはこの PR を revert（約80秒）
- **nginx に `proxy_set_header Host $host;` は入れない。** HANDOFF 8/26 の「案B」はそう書いていたが、Cloudflare は Host で行き先を決めるので
  workers.dev に届かなくなる見込み。別ヘッダ（X-Forwarded-Host）で渡すのが正しい
- **有無ではなく値で見る**（吉村さんの助言）。`X-Forwarded-Host: evil.example` でも転送されることを test_index_gate が見ている

---

## 2026-10-01 ｜ 問い合わせボタンを shell.html へ移した／ウィンドウの見出しと説明文を読みやすくした ｜ Claude（しゅんや） → 次の人

ブランチ `fix/contact-dialog-text`。

1. **#184・#185 の問い合わせボタンが `build.py` で消える問題を直した**（チームからの指摘）。
   フッタは `templates/shell.html` の `<!--PART:FOOTER-->` が正本で、build.py が各ページへ毎回上書きする。
   #184・#185 は各ページを直接書き換えていた。ボタンの1行を shell.html へ移した
   （ウィンドウは feedback.js が実行時に組むので、HTML に移す `<dialog>` は無い）
2. **意見箱・問い合わせのウィンドウの見出しが薄い灰色だった**のを直した。app.css の素の `h2{color:var(--muted)}`
   （12px の小見出し用）を引き継いでいた。`.fbForm h2` を `--ink`、説明文 `.fbNote` を `--muted` → `--soft`、太字を `--ink` に

### 1. 何が動く状態か

    python3 -c "import build; print('問い合わせ' in build.read_shell()['FOOTER'])"   # True
    python3 -c "import build; from pathlib import Path; p=build.read_shell(); print([build.inject_shell(Path(f'web/{n}.html'),p) for n in ['index','about','ads','kuchikomi','mypage','partners']])"
    #  → [False]*6（焼き直しても6ページの中身が変わらない＝shell.html と一致）
    python3 tools/serve.py 8866 & node tools/test_feedback.mjs http://127.0.0.1:8866   # 51件 通過

- コントラスト（暗い面）：見出し 5.6 → 14.7、説明文 5.6 → 9.9。明るい面でも 17.8 / 10.3

### 2. 何をしていないか

- **`python3 build.py` を通しでは流していない。** 上の `inject_shell` だけを6ページにかけて「変化なし」を確かめた
  （通しで流すとデータも焼き直すので、差分が大きくなる）
- **科目ごとのページ（`/c/<時間割コード>`、#186）は焼き直していない。** 指摘をくれた人が `python3 pages.py` で焼き直す予定
- 版に載せるかは未確定

### 3. 次の人が最初に打つコマンド

    python3 pages.py   # /c/ の 7,906ページのフッタにも問い合わせボタンを入れる

### 4. 踏んだ罠

- **フッタ・ヘッダは各ページの HTML を直接いじらない。** `<!--SHELL:FOOTER-->`〜`<!--/SHELL:FOOTER-->` の間は
  `templates/shell.html` で上書きされる。直すのは shell.html だけ、ページへは build.py（の inject_shell）で配る
- **app.css に素の `h2{...color:var(--muted)}` がある。** ダイアログの中に h2 を置くと、大きさは上書きしても色が残って薄くなる。
  新しくダイアログを作るときは見出しの color も指定すること

---

## 2026-09-30 ｜ 科目ごとの静的ページ（/c/<時間割コード>）を焼いた ｜ Claude（wang） → 次の人

ROADMAP 5.5 の「SEO の本丸」。`/?c=<id>` はトップと同じ title・canonical なので、Google は全部トップの
重複として捨てていた。**時間割コードごとに中身の違う静的 HTML を 7,906枚焼き、sitemap に載せた。**
決めごと（2026-09-30 wang 決定）は `pages.py` の頭 ―― 単位はコマ／title に曜限・教員／載せるのは事実だけ／生成物は git に入れる。

### 1. 何が動く状態か

    python3 pages.py                                   # web/c/*.html 7,906枚＋ web/sitemap-courses.xml
    python3 tools/test_course_pages.py                 # OK 19（1対1・title 一意・相性度/口コミ本文なし・焼き直しで差分なし）
    node tools/test_index_gate.mjs                     # OK 192（robots の Sitemap 行・canonical・件数）
    python3 tools/serve.py 8853 & open http://127.0.0.1:8853/c/138531

- `build.py` は最後に `pages.py` を呼ぶ（`--rescore` のときも）。**built.json を変えたら web/c/ も一緒にコミットされる**
- 生データが無くても `python3 pages.py` 単独で焼ける（入力は公開ずみの `courses.built.json` だけ）
- title は「科目名（曜限・教員）｜テストの有無・成績評価｜ラクハン」。科目名＋曜限＋教員で重なる428組は学期を、
  それでも重なる22組は時間割コードを足して全件一意にしている
- 「ラクハンで重さを見る →」は `/?open=<id>`（マイページのコマと同じ入口）
- `tools/serve.py` が `/c/138531` → `c/138531.html` のように拡張子なしで引けるようになった（Cloudflare と同じ）

### 2. 何をしていないか

- **Search Console は未登録。** 効いたかどうかはこれが無いと見えない（ROADMAP 5.5 の次の行）
- 相性度・band・口コミの本文は**載せていない（意図的）**。好みはブラウザの中だけ、口コミ本文は未登録に伏せる約束（#168）
- 同じ科目名の他のコマ・同じ教員の他の科目へのリンクは作っていない（README「教員名の扱い」）
- アプリの詳細パネルから `/c/<id>` へのリンクは張っていない。共有リンクは今まで通り `?c=`
- 「総合英語」のように中身がほぼ同じページは、Google が一部しか拾わない可能性が高い（承知の上）

### 3. 次の人が最初に打つコマンド

    cd ~/Developer/rakutan-db && git pull
    python3 tools/test_course_pages.py

### 4. 踏んだ罠

- **`build.py` の本体は生データ（gitignore）が無いと動かない。** だからページ生成は別ファイル（`pages.py`）にして
  built.json から焼く。build.py の中に書くと、生データを持っていない人がページだけ直せなくなる
- shell の部品には注釈が多く（FOOTER は 9KB 中 3KB が注釈）、7,906枚に複製すると重い。`pages.py` は注入時に注釈を落とす
  （正本の注釈は `templates/shell.html` に残っている）。それでも1枚 約10.8KB
- sitemap に `lastmod` を付けると焼くたびに全行が変わるので付けていない

---

## 2026-09-30（2）｜「ラクハンへの問い合わせ」をウィンドウにした ｜ Claude（しゅんや） → 次の人

同日の #184（押すと `/about#who` へ飛ぶ）を、実際に触った本人の意見で作り直した。
押すと意見箱と同じ形のウィンドウが出て、**GUILD の Instagram の QR・DM で問い合わせてほしい旨・「Instagram を開く」**が並ぶ。
About の「運営」の節（`#who`）は消した。ブランチ `feat/contact-dialog`。

### 1. 何が動く状態か

    python3 tools/serve.py 8855 &
    node tools/test_feedback.mjs http://127.0.0.1:8855   # 51件 通過
    open http://127.0.0.1:8855/about.html                # 一番下の「ラクハンへの問い合わせ」を押す

- ウィンドウの HTML は6ページに書かず、`feedback.js` の末尾で1回だけ組む（文言・QR は1か所）
- 入口は `a[data-contact]`。href は Instagram そのものなので、JS が落ちても押せば Instagram が開く。
  フッタのボタンと、ads.html 本文の「運営までお問い合わせ」の2種類
- QR は既存の `web/assets/guild-instagram-qr.png`（LINE ボットが送っているのと同じもの、100KB）。ウィンドウを開いたときだけ読む
- ✉ は絵文字の形（FE0F）にして 1.25倍にした（依頼）
- 6ページ × PC/360px で「開く・閉じる・エラー0・`#who` が残っていない」を確認

### 2. 何をしていないか

- **About から「大阪大学の公式サービスではありません。大学が承認したものでもありません。」の囲みも一緒に消えた**
  （依頼が「図2のところを全部」だったため）。同じ趣旨の一文は全ページのフッタに残っている。About に戻すなら「GUILD とは」の前に
- `/about#who` を外から貼られていた場合は、About の先頭が開くだけになる（壊れはしない）
- 問い合わせ先は GUILD の Instagram のまま（ラクハン専用の @handai.rishu.guild ではない）。変えるなら `feedback.js` の `IG_URL` / `IG_ID` と QR 画像
- 版に載せるかは未確定

### 3. 次の人が最初に打つコマンド

    cd ~/Desktop/rakutan-contact2 && git log --oneline -2

### 4. 踏んだ罠

- **スマホの人は自分の画面の QR を読めない。** QR だけのウィンドウにすると、いちばん多いスマホの利用者が行き止まる。
  「Instagram を開く」を主ボタンにして QR は PC 向けの添え物にしてある
- `feedback.js` の先頭の IIFE は意見箱の要素が無いと `return` する。問い合わせは別の IIFE に分けてあるので、意見箱の無いページでも動く

---

## 2026-09-30 ｜ フッタに「ラクハンへの問い合わせ」ボタンを足した ｜ Claude（しゅんや） → 次の人

全ページのフッタで、「サイトへのご意見・改善要望」の右に「ラクハンへの問い合わせ」を置いた。
押すと `/about#who`（「運営」の節。問い合わせ先の Instagram が書いてある）へ飛ぶ。ブランチ `feat/contact-button`。

### 1. 何が動く状態か

    python3 tools/serve.py 8844 &
    node tools/test_feedback.mjs http://127.0.0.1:8844   # 51件 通過（意見箱の位置の見張りも通る）
    open http://127.0.0.1:8844/about.html                # 一番下のフッタに2つ並ぶ

- 6ページ（index / about / ads / kuchikomi / mypage / partners）すべてで href・横はみ出し無しを確認。
  about.html だけ同じページ内なので `#who`
- PC では横に並び、360px では幅が足りず次の行へ折り返す（`.fbLine` を flex-wrap にした）

### 2. 何をしていないか

- **飛び先は推測。** 依頼の「図二のところ」の画像が図一と同じだったので、サイト内で「運営へのお問い合わせ」と
  書いてある `/about#who` にした（ads.html の「運営までお問い合わせ」も同じ先）。違ったら6つの HTML の `.fbContact` の href を直す
- 問い合わせ先そのものは GUILD の Instagram のまま。ラクハン専用の窓口（メール・フォーム）は作っていない
- 版に載せるかは未確定

### 3. 次の人が最初に打つコマンド

    cd ~/Desktop/rakutan-contact && git log --oneline -1

### 4. 踏んだ罠

- **ローカルの serve.py は `/about` も読み替えない**（`/mypage` と同じ）。`/about#who` を押すと 404。
  本番の Cloudflare では開く。ローカルで位置を見るなら `about.html#who`
- **Playwright の要素の切り抜き撮影（`locator.screenshot`）がフッタだと真っ黒になる。** ページの一番下までスクロールしてから画面ごと撮る

---

## 2026-09-29 ｜ 口コミの追加の質問（7の語数・8の金額／購入場所）を任意にした ｜ Claude（松下） → 次の人

ブランチ `fix/kuchikomi-followup-optional`（PR で main へマージ済み）。版には載せない（本人判断 2026-09-29：設問8の既存の1行に含まれる）。8 の選択肢の文言も同じブランチに入っている
（「必要だった／買わずに済んだ」→「必要／不要」。**送る値 `必要`・`指定あり・不要` は変えていない**）。

- 7「あり」で出る語数、8「必要」で出る金額・購入場所から必須の `*` を外し「任意」と表示。答えなくても保存できる
- **語数のスライダーは、金額と同じく動かすまで「未選択」（灰色）にした。** 以前は最初から 2000 が入っていて、
  触らなかった人も 2000字として送られ、`reviews.py` の平均に混ざっていた
- 答えなかった分は `null` で送る（`reportWordCount`・`textbookPrice`・`textbookPlaces`）
- 購入場所の「その他」は記入が空でも保存でき、そのときは括弧なしの `その他` とだけ送る

### 1. 何が動く状態か

    cd web && python -m http.server 8795 &
    node tools/test_kuchikomi_optional.mjs http://127.0.0.1:8795   # OK（新規：任意・未選択・null・開き直し）
    node tools/test_kuchikomi_textbook.mjs http://127.0.0.1:8795   # OK（合格条件3を「任意」に更新）
    node tools/test_kuchikomi_modal.mjs http://127.0.0.1:8795      # OK（既存）
    node tools/test_kuchikomi_param.mjs http://127.0.0.1:8795      # OK（既存）

### 2. 何をしていないか

- GAS・シートは触っていない。`null` はこれまでも「なし」「必要以外」のときに送っていたので、同じ扱いで入るはず
  だが、**本番のシートに空欄の行が入ることは実機で確かめていない**
- `tools/test_kuchikomi_relay.mjs` は Windows だと `import(path.join(...))` が `c:` を URL と見なして落ちる
  （今回の変更とは無関係。`pathToFileURL` にすれば直るはず。オーナーの判断待ち）

### 3. 次の人が最初に打つコマンド

    git pull
    node tools/test_kuchikomi_optional.mjs http://127.0.0.1:8795

### 4. 踏んだ罠

- スライダーは「最初の位置」が必ず値を持つ。任意にするとき必須の印だけ外すと、答えなかった人が
  最初の位置の値で送られる。`dataset.set`（一度でも動かしたか）で見分けて、動かしていなければ `null`

---

## 2026-09-28 ｜ 検索窓で担当教員名にも当てる ｜ Claude（wang） → 次の人

依頼は「教師名で検索したい」。**README「教員名の扱い」の禁止事項①（教員を軸にした検索を作らない）を
wang 判断（2026-09-26）で「検索だけは可」に緩めた。** 集計・並び替え・「この先生の他の科目」ページは引き続き禁止。

### 1. 何が動く状態か

    python3 tools/serve.py 8847 &
    node tools/test_koan_code.mjs http://127.0.0.1:8847   # OK 21 checks（教員名検索 +1）

- `web/assets/app.js` `matchesQuery` と `server.py` `_matches_query` の**両方**に `instructor` を足した
  （空白を詰めた部分一致。「望月 麻友美」でも「望月」でも当たる）。片方だけ直さないこと
- 検索窓の文言は「科目名・教員名・時間割コードで検索」
- `docs/version-pending.md` に [new] で1行（主打にはしない。本人判断 2026-09-28）

### 2. 何をしていないか

- 口コミ投稿（`kuchikomi.js`）・マイページのピッカー（`mypage.js`）の検索は**科目名のまま**。
  今回はトップの検索窓だけ
- LINE の bot 側（`worker/index.js`）の検索には手を入れていない

### 3. 次の人が最初に打つコマンド

    cd ~/Developer/rakutan-db && git pull
    node tools/test_koan_code.mjs http://127.0.0.1:8847

### 4. 踏んだ罠

- 🚨 **placeholder を長くすると 320px で切れる。** 「…でしぼりこむ」のまま「教員名・」を足すと
  文字幅 300px ＞ 入力欄 262px。「…で検索」に縮めて 255px で収めた（canvas の measureText で実測）
- 教室名は出せない（9/16 の項を参照 ―― KOAN の外部公開シラバスで非表示）。今回の依頼も最初は
  「教室名」と伝わって、確かめたら「教師名」だった

---

## 2026-09-28 ｜ 口コミフォームに設問8「教科書」を足した ｜ Claude（松下） → 次の人

`/kuchikomi` のモーダルの「7 レポート」と「一言」の間に **「8 教科書は買う必要があった？」**（必須）。
ブランチ `feat/kuchikomi-textbook`（コミット済み `dd90f82`・未 push）。

- 選択肢：必要だった／買わずに済んだ（＝指定はあったが、なくても困らなかった。下に注記）／教科書なし。横1列
- 「必要だった」のときだけ 金額（合計・500円刻み11段階の**スライダー**。動かすまで「未選択」で灰色）と 購入場所（**丸いタグ＋✓の複数選択**：生協／他の書店／Amazon／メルカリ／古本屋／電子書籍／その他＋記入必須）が出る。切り替えると中身ごと消える
- 画面の言葉「買わずに済んだ」「他の書店」は短縮表示で、シートに送る値は `指定あり・不要`・`書店（生協以外）` のまま
- **6 テスト・7 レポートの「あり」で出る追加質問も、8 と同じ灰色の枠（`.kkFollow`）でまとめ、`↳` をやめた**（見た目だけ。挙動は同じ）
- 送信データ（`selections[].subject.review`）に3キー追加：
  `textbook`（`必要`／`指定あり・不要`／`なし`）・`textbookPrice`（例 `1,500〜1,999円`）・`textbookPlaces`（例 `生協、メルカリ、その他（先輩から）`）。必要以外なら後ろ2つは null

### 1. 何が動く状態か

    cd web && python -m http.server 8795 &
    node tools/test_kuchikomi_textbook.mjs http://127.0.0.1:8795   # OK（出し入れ・必須・開き直しの復元・送信データ）
    node tools/test_kuchikomi_param.mjs http://127.0.0.1:8795      # OK（既存。壊していない）

### 2. 何をしていないか

- **GAS・シートは 2026-09-28 に対応ずみ（しゅんやさんの了承あり）。** シートの R「レポート字数」の右に3列挿入
  （S `教科書の必要`／T `教科書の金額`／U `教科書の購入場所`、一言コメントは V へ）、GAS も同じ位置に3つ足して
  バージョン3のデプロイを「新バージョン」で更新（URL 末尾 `UN3UWjENtZ/exec` は不変）。
  ただし本番のフォームはこのブランチがマージされるまで設問8を送らないので、それまで S〜U は空欄
- 「テスト難易度がシートに無い」という `ingest_reviews.py` の docstring は古い。2026-09-03 から列がある
  （見出しの先頭に空白が1つ入っている：` テストの難易度`。取り込みは「難易度」を含む列を探すので今は問題なし）
- `tools/ingest_reviews.py` の取り込み・サイトでの表示（詳細に「教科書 約◯円」など）は未着手
- 実機（iPhone・Android）では見ていない。Playwright の 390px と、ブラウザペインの 375px で確認
- 版に載せるかは松下に確認中

### 3. 次の人が最初に打つコマンド

    git switch feat/kuchikomi-textbook && git diff main --stat

### 4. 踏んだ罠

- **`tools/test_kuchikomi_relay.mjs` は Windows で必ず落ちる**（`ERR_UNSUPPORTED_ESM_URL_SCHEME`：`c:` の絶対パスを `import` している）。今回の変更と無関係で、main のままでも落ちる
- **`tools/test_reviews.py` は Windows の cp932 端末だと「✗」を print できずに落ちる。** `PYTHONIOENCODING=utf-8` を付ける。付けると手元の `data/reviews.json` 由来で1件 NG（科目 137199 の受講年が空）。これも main のままで同じ
- `build.py` は手元の `courses.json` が 1,112件だと「7,906件→1,112件に減る」と止まる（安全装置どおり）。今回はデータを焼き直す変更ではないので流していない
- **GAS の配列の順番＝シートの列の順番。** 途中に列を挟むときは「コードを貼り替えて保存（保存だけでは本番に効かない）→ シートに列を挿入 → すぐ新バージョンでデプロイ」の順で、挿入からデプロイまでを空けない。その間の投稿は古いコードで書かれ、列がずれる
- **GAS のデプロイは「デプロイを管理 → 既存の鉛筆 → 新バージョン」。**「新しいデプロイ」は URL が変わり、Worker の送り先から外れて投稿が1件も入らなくなる。承認時の「Google hasn't verified this app」は自作スクリプトなら必ず出る（Advanced → Go to … で進む）

---

## 2026-09-28 ｜ 「KOANを開く」ボタンを足した ｜ Claude（しゅんや） → 次の人

ラクハンで決めた科目を KOAN で登録するたびに、新しいタブで KOAN を探す手間があった。
入口へ1回で飛べるボタンを2か所に置いた。ブランチ `feat/koan-open-button`（未 push）。

- **科目の詳細**（一覧・マイページ共通、detail.js）… 「KOANを開いて履修登録する ↗」。
  押すと KOAN が新しいタブで開き、**同時に時間割コードがクリップボードに入る**。KOAN で「未登録」を押したら貼るだけ
- **マイページの「私の時間割」の上** … 「KOANを開く ↗」（「全てカレンダーに追加」の隣）

### 1. 何が動く状態か

    python3 tools/serve.py 8833 &
    node tools/test_koan_link.mjs http://127.0.0.1:8833   # ✓12（PC・360px の両方で、タブが開く／コードがコピーされる／横にはみ出さない）
    node tools/test_version.mjs                           # 516件 通過（version.js は触っていない）

### 2. 何をしていないか

- **KOAN の中へは直接入れない（登録済みにはできない）。** 履修登録はログインの奥にあり、
  画面ごとに変わる鍵（`_flowExecutionKey`）で動くので、外から「この科目の登録画面」へは飛べない。
  入口までにした。ブックマークレット／拡張で自動入力する案は、大学のシステムを自動で操作する形になるので見送り
- **飛び先 `https://koan.osaka-u.ac.jp/campusweb/campusportal.do` は実機で開いて確かめていない。**
  CampusSquare の標準の入口の URL。テストは KOAN へは繋がず「そこへ行こうとしたか」だけを見ている。
  本番に出す前に、誰かが一度押してログイン画面が出るのを見ること。違ったら `detail.js` の `KOAN_TOP` の1か所を直せば両方変わる
  （mypage.html にも JS が落ちたとき用に同じ値を書いてある）
- 触ったのは `detail.js` / `mypage.js` / `mypage.html` / `app.css` / `mypage.css`。担当表に明記の無いファイルで、
  最近は wang さんが触っている。**PR にする前に wang さんに一声**
- 版に載せるかは未確定（`docs/version-pending.md` には未記入）

### 3. 次の人が最初に打つコマンド

    cd ~/Desktop/rakutan-koan-copy && git log --oneline -1   # worktree で作ってある
    python3 tools/serve.py 8833 & open http://127.0.0.1:8833/mypage.html

### 4. 踏んだ罠

- **ローカルの `tools/serve.py` は `/mypage` を `mypage.html` に読み替えない**（404）。本番の Cloudflare は読み替える。テストは `/mypage.html` を叩く
- **スマホ幅のテストで、初回案内（onboardCard）が詳細の上にかぶってクリックが吸われる。**
  `localStorage.rk_onboarded = "1"` を先に入れる（他のテストも同じことをしている）
- **KOAN への通信を `route.abort()` で止めると、開いたタブの URL は `chrome-error://` になる。**
  タブが開いたかは、止めた通信の宛先を控えて見る
- **`.mpAllCal` の `font-size:13px` は、後ろの `font:inherit` に打ち消されて 15px で出ていた。**
  ボタンが2つになった途端、360px 幅で縦に積まれて見つかった。`.mpToolActs .mpAllCal` で 13px に戻してある

---

## 2026-09-23 ｜ v1.3 を切った（重さの出し方の作り直し・授業内容でさがせる）｜ Claude（wang） → 次の人

`docs/version-pending.md` に 9/11 から溜めていた17件を、1件の版として `RELEASES` の先頭へ移した。
`new` が入っているので MINOR（1.2 → 1.3）。PR #169、merge 後に本番反映ずみ。

### 1. 何が動く状態か

    node tools/test_version.mjs                                          # 516件 通過
    python3 tools/serve.py 8811 &
    node tools/test_version_links.mjs http://127.0.0.1:8811              # ✓31 / ✗0 / —1
    node tools/test_version_links.mjs https://rakuhan.nocode-sol.co.jp   # ✓31 / ✗0 / —1（本番でも確認ずみ）

- 主打3件（本人判断 2026-09-23）＝ ★score 重さの出し方を作り直しました ／ ★search 授業内容でさがせます ／
  ★filter つまみは「好みの重さ」に
- 口コミ1件目から・発表の独立軸・「相性度」への改名は、同じ「採点の作り直し」の話なので畳みの中へ（主打は3件まで）
- 9/21 に「10/07 の初回版まで貯める」としていた**「卒業要件」のボタンも入れた** ―― 先に版を切ることになり、
  貯める理由（空の版を出さない）が消えたため（本人判断 2026-09-23）
- `docs/version-pending.md` は空にし、「直近に出した版」の節に v1.3 / v1.2 を1行ずつ残した

### 2. 何をしていないか

- **Instagram の告知はまだ出していない。** SNS 担当に渡す原稿（カルーセル7枚＋キャプション＋NG集）は
  別途用意ずみ。Discord への共有文も未送信 ―― 授業内容タグを 9/17 に出してから一度も告知していないので、
  その分もこの版でまとめて知らせることになる
- `build.py` は流していない（`version.js` はアセットなので不要）
- 次の定例は **10/07（水）**。9月のあいだは「重要なものが溜まった時点で出す」のままで、
  10月から毎週水曜。`version-pending.md` はいま空なので、次に本番へ出す人がそこに1行足すところから

### 3. 次の人が最初に打つコマンド

    cd ~/Developer/rakutan-db && git pull
    node tools/test_version.mjs
    curl -s https://rakuhan.nocode-sol.co.jp/assets/version.js | grep 'version: "1.3"'

### 4. 踏んだ罠

- **`tools/serve.py <port>` の port が他のセッションに使われていることがある。** 8793 が埋まっていて
  `Address already in use` → 別ポート（8811）に逃がした。404 が返るときは、自分のサーバではなく
  他人のサーバを叩いている
- **時間割のコマのリンクは `/mypage`。** `#mpTimetable` を付けない（mypage.js が中身を作るので
  ブラウザが HTML を読んだ時点で id が無い ―― 9/22 に本番で実測した罠）。
  pending には古い `/mypage#mpTimetable` が残っていたので、移すときに直した
- **主打は「今回いちばん変わったこと」を3件に絞る門。** pending の ★ は 9/18 時点の仮置きで、
  そのあと本番に出た 授業内容タグ・好みの重さ が畳みに隠れる並びになっていた。
  移す前に ★ を付け直すこと

---

## 2026-09-22（3）｜ 更新履歴の「見てみる →」を本番で直した ｜ Claude（wang） → 次の人

#161 で入れた「見てみる →」は、**ローカルでは24件すべて通るのに本番では3件壊れていた**。
原因は全部ひとつ ―― **ローカルが速すぎて、本番の「データが届く前の数秒」を一度も再現していなかった**。

### 1. 何が動く状態か

    node tools/test_version.mjs                                # 363件通過（文法チェック込み）
    python3 tools/serve.py 8793 &
    node tools/test_version_links.mjs http://127.0.0.1:8793    # ✓23 / ✗0 / —1
    node tools/test_version_links.mjs https://rakuhan.nocode-sol.co.jp   # 本番にも向けられる

**`tools/test_version_links.mjs` は科目データを 2.5秒わざと遅らせてから押す。**
遅いほうだけ試せば速いほうは自動的に通る。ここを速いままにすると、また本番で踏む。

直した3件（#166 と #167）:

1. **回線が遅いと最初の数秒だけリンクが消える** ―― `#sliders` `#list` `#grid` は
   静的な HTML に在るが、app.js がデータを入れるまで高さ 0。リンクの表示を
   「大きさがあるか」で決めていた。`checkVisibility()`（CSS で消されているか）に変更
2. **別ページの `#…` がそもそも飛んでいなかった** ―― mypage.js が中身を作るので、
   ブラウザが HTML を読んだ時点で id が無い。`#mpTimetable` は上のほうに在るので
   偶然それらしく見えていただけ。マイページ向けは `#` を外した
   （`/about#strength` は静的な id なので残す）
3. **飛んだ先が、飛んだあとに伸びて画面外へ逃げる** ―― ResizeObserver で
   ページの高さを見て運び直す。利用者が自分で動かしたら手を離す

### 2. 何をしていないか

- マイページの `#…` は**直さずに外した**。精度が要るなら直す場所は `mypage.js`
  （描き終わったあとに `location.hash` をもう一度当てる）。担当が違うので触っていない
- `tools/test_version_links.mjs` は 2.5秒 × 24通りで**1回3〜4分かかる**。
  CI には入れていない（版を出す前に人が流す前提）
- 本番での最終確認は #167 のデプロイ後にまだ流していない

### 3. 次の人が最初に打つコマンド

    cd ~/Developer/rakutan-db && git pull
    node tools/test_version.mjs
    python3 tools/serve.py 8793 &
    node tools/test_version_links.mjs http://127.0.0.1:8793

### 4. 踏んだ罠

- **「◯秒だけ見張る」は効かない。** 最初 1.6秒の見張りを入れたが、データが届くのは
  2.5秒後で、見張りが終わったあとに押し出されていた。見るべきは時間ではなく
  **レイアウトが変わったかどうか**（ResizeObserver）
- **`"scroll"` で「利用者が動かした」を判定できない。** 自分の `scrollIntoView` でも鳴る。
  `wheel` / `touchstart` / `keydown` を使う
- **`git checkout <file>` を「さっきの実験を戻す」代わりに使わない。**
  同じファイルの未コミットの直しごと消える（今日1回やった）
- **`version.js` は1文字壊れると入口ごと消えるのに、テストが素通りしていた。**
  `tools/test_version.mjs` に `new Function(src)` の文法チェックを足した。
  手で直したら `node --check web/assets/version.js` を先に通す
- **ローカルの速さを信用しない。** 24件全部 ✓ でも本番で3件壊れていた。
  版を出す前に、本番URLを引数にして同じテストを流す

---

## 2026-09-22｜ 更新履歴の見せ方を作り直した（主打カード＋畳み＋リンク） ｜ Claude（wang） → 次の人

右下「バージョン＆最新機能」を開くと 40件の箇条書きが並んでいたのをやめ、
版ごとに**主打を 1〜3件だけ大きく出し、残りは tag ごとに畳む**形にした。
過去の版も1行に畳む。畳みの中も「太字の見出し＋説明」の2段に組み替えた。

担当ファイルは `web/assets/version.js` / `version.css` / `tools/test_version.mjs` / `tools/test_version_links.mjs`。
`app.js` には触れていない（飛び先の id を読むだけ）。

### 1. 何が動く状態か

    node tools/test_version.mjs                                  # 362件通過
    python3 tools/serve.py 8791 &
    node tools/test_version_links.mjs http://127.0.0.1:8791      # 「見てみる →」を全部押す

- `RELEASES` の項目に4つのキーが増えた。**次に版を切る人が触るのはここだけ**
  - `head` ＋ `icon` … 主打カード。**版ごとに 1〜3件。0件でも4件でもテストが落ちる**
  - `lead` … 畳みの中の太字の見出し（20文字まで）。説明は `text` に分ける
  - `href` … 「見てみる →」。同じページなら閉じて飛んで光らせる。サイトの中だけ
- アイコンは `version.js` の `ICONS`（単色 SVG 11個）。`score` `search` `filter`
  `calendar` `star` `chat` `data` `mobile` `link` `check` `sparkle`
- 畳みは `<details>`。開閉の JS は持っていない
- 過去4版（v1.0〜v1.2）も新しい形に書き直した。**版番号は変えていない**
- 書き方の正本は `CLAUDE.md`「主打」「畳みの中の項目」「リンク」の3節と
  `docs/version-pending.md` の先頭（仮置きの13件も新しい書き方に直してある）

### 2. 何をしていないか

- **この変更自体は版に載せていない**（本人判断 2026-09-22「載せない」）。
  `docs/version-pending.md` には1行も足していない
- `build.py` を流していない。`version.js` / `version.css` はアセットなので
  ページ側の再生成は要らないが、`templates/shell.html` を触る変更と一緒に出すなら流すこと
- `href` の飛び先は `tools/test_version_links.mjs` で12件すべて、PC幅とスマホ幅の
  両方で実際に押して確認ずみ（`/#grip` はスマホでは PC 限定なのでリンクを隠す＝想定どおり）。
  ただし**確かめたのはローカルの静的配信**で、本番の Workers 配信では見ていない
- `docs/version-pending.md` の ★ 3件（重さの出し方 / 口コミ / 発表）は**仮置き**。
  水曜に版を切るとき、主打をこの3件にするかを本人に必ず確認する

### 3. 次の人が最初に打つコマンド

    cd ~/Developer/rakutan-db && git pull
    node tools/test_version.mjs
    (cd web && python3 -m http.server 8140) &
    open http://127.0.0.1:8140/        # 右下の v1.2 を押す

### 4. 踏んだ罠

- **開屏と問診は DOM を消して黙らせない。** `[class*=splash]` は
  `<html class="splash-skip">` に当たってページごと消える。正しいのは
  `localStorage.rk_onboarded = "1"` ／ `sessionStorage.rk_splash_seen = "1"` を
  `addInitScript` で先に入れる（`smoke.mjs` と同じ）
- **飛び先が app.js の作るものだと、version.js の描画時にはまだ存在しない。**
  「飛び先が無いリンクは描かない」を描画時に判定して、`#list` `#grid` `#sliders` の
  リンクが全部消えた。判定は**ダイアログを開くたび**に走らせる
- **ローカルの静的サーバ（`tools/serve.py` も `-m http.server` も）は
  拡張子なし（`/about`）を解決しない。** 本番の Workers 静的配信は解決する。
  別ページの飛び先をローカルで確かめるときは `.html` を付ける
- **`-m http.server` は backlog が 5 で、ページを開くだけで接続が溢れて落ちる。**
  `python3 tools/serve.py 8791` を使う（2026-09-22 に別セッションが突き止めた）
- **左の絞り込み（`#rail`）は v1.2 から畳める。** 畳んだまま `#sliders` へ飛ぶと
  何も見えないので、`jump()` は `#grip` の `aria-expanded` を見て先に開いている。
  app.js 側で id が変わったらここが黙って効かなくなる
- **過去の版の番号は書き換えない。** `localStorage` の `rakuhan.seenVersion` と
  食い違って、既読の人にオレンジの点がもう一度出る（2026-09-03 に一度やっている）
- worktree（`.worktrees/verui`）には `node_modules` が無い。
  本体から `ln -s ../../node_modules node_modules` を張ってから playwright を動かす
## 2026-09-22 ｜「ときどき落ちるテスト」は全部サーバ側だった ｜ Claude → 次の人

`tools/test_conds_layout.mjs` と `tools/test_kuchikomi_modal.mjs` は、**単独なら
通るのに機械が混んでいると落ちる**ので「既知のNG」として何度も PR と引き継ぎに
書かれてきた。原因はサイトでもテストでもなく、**配っていたサーバ**だった。

### 1. 何が動く状態か

    python3 tools/serve.py 8791          # web/ を配る（-m http.server の代わり）
    for t in tools/test_*.mjs; do node "$t" http://127.0.0.1:8791; done

**54件すべて通る（NG 0件）。** 「既知のNG」は無くなった。

### 2. 何が起きていたか（実測 2026-09-22）

`python3 -m http.server` は listen backlog が **5**
（`socketserver.TCPServer.request_queue_size`）。ブラウザは1ページ開くだけで
10本以上の接続を同時に張るので、溢れたぶんが RST になる:

    REQFAIL /assets/gate.js  net::ERR_SOCKET_NOT_CONNECTED
    REQFAIL /assets/shell.js net::ERR_CONNECTION_RESET
    PAGEERROR Cannot destructure property 'detailHtml' of 'window.rkDetail'

スクリプトが1本でも落ちると画面が boot せず、`#conds` も `#list` も**空のまま**。
テストは「チップが見えない」で 30秒待って落ちる ―― これが正体。

同じ負荷をかけた A/B:

    標準 http.server   6回中 NG 4回
    tools/serve.py     6回中 NG 0回

### 3. 次の人が最初に打つコマンド

    git fetch origin && git checkout fix/test-server
    python3 tools/serve.py 8791
    node tools/test_conds_layout.mjs http://127.0.0.1:8791

### 4. 踏んだ罠

- **`Cache-Control: no-store` を足さないこと。** 「直したのに変わらない」対策の
  つもりで入れたら、ブラウザが毎回取りに行って Playwright の
  `waitUntil:"networkidle"` が成立しなくなり、`goto` が 30秒でタイムアウトした
- 「ときどき落ちる」を timeout を伸ばして黙らせないこと。今回は伸ばしても
  直らなかった（30秒あっても boot していないので永遠に見えない）。
  **落ちた瞬間の DOM とネットワークのログを採る**のが近道だった
- `tools/*.mjs` の先頭の起動コマンドは 18本とも書き換えた。過去の
  `docs/` と HANDOFF の記録は歴史なので触っていない

---

## 2026-09-22 ｜ 覆いを押したら、入口へ直行せず説明を出す ｜ Claude → 次の人

**この日のうちに、下の「好みの重さ」の記事の一部が古くなった。** 目盛りは
覆いの外に出していたが、**同じ日に覆いの中へ戻した**（wang 判断）。
目盛りを動かすことも ✕ も LINE 登録した人の機能。

### 1. 何が動く状態か

    python3 -m http.server 8791 --directory web &
    node tools/test_gate.mjs http://localhost:8791     # 30件 全通過

- 覆われた節（条件 ／ 配点でしぼる ／ 口コミ）を押すと、**LINE へ直行せず**
  `#gateDlg` が開く。「何ができるようになるか」「登録は無料」と、入口のリンクを出す
- 閉じられる。読んだうえで「いまはやめる」が選べる
- ダイアログの無いページ（マイページ等）では今までどおり直行する（`gate.js` の `prompt()`）
- 覆いは**中身を隠さない**（opacity .42）。既定の重さ（テスト50…）は薄いまま読める ――
  何が使えるようになるのか見えないと、登録する理由も伝わらない

### 2. 何をしていないか

- 覆いそのものの文面（`veilHTML`）は変えていない。説明はダイアログ側に足した
- `tools/test_conds_layout.mjs` は**main でも 8回中 2回落ちる**（`#conds .chip` の
  可視待ちがタイムアウト）。このブランチが持ち込んだものではない。直していない

### 3. 次の人が最初に打つコマンド

    git fetch origin && git checkout feat/gate-dialog
    python3 -m http.server 8791 --directory web &
    node tools/test_gate.mjs http://localhost:8791

### 4. 踏んだ罠

- `/api/me` の結果（`state`）は `apply()` のローカル変数だった。ダイアログは
  「ログイン済みだが友だちでない」で文面が変わるので、モジュールの持ち物へ上げた
- **静的配信では覆いは掛からない**（`/api/me` が無い＝fail-open）。覆いの
  ふるまいを試すときは `page.route("**/api/me", ...)` で返り値を作ること
  （`tools/test_gate.mjs` の `open()` がやっている）
## 2026-09-22（2）｜ 授業内容も LINE 登録が要るようにした／版の文を直した／口コミのテストを直した ｜ Claude → 次の人

ブランチ `feat/subject-gate`（worktree `.worktrees/subjgate`）。本人指示の3件。

### 1. 何が動く状態か

    cd web && python3 -m http.server 8245 &
    node tools/test_gate.mjs http://127.0.0.1:8245
    node tools/test_kuchikomi_modal.mjs http://127.0.0.1:8245

- **① 授業内容でさがすに覆いを掛けた**（条件チップ・配点・口コミと同じ扱い。本人判断 2026-09-22。**トップの覆いは 3 → 4**）
  - 節の中身を `subjects.js` の `mountRail()` で `<div data-gate>` に包んだ。見出しは覆いの外
  - **この節は JS で後から差し込むので、gate.js の最初の apply には間に合わない。**
    `app.js` が `rkSubjects.init()` のあとに `rkGate.apply()` を呼び直す（mypage.js と同じ）
  - カードと詳細のタグには覆う器が無いので、押されたら `toggleSubject()` が
    `rkGate.prompt()` で説明を出す（入口へ直行しない。配点の ✕ と同じ ―― #162 に合わせた）
  - `gate.js` の説明文は配点のことしか書いていなかったので、授業内容のタグも足した
  - **`?subject=` で共有リンクから来た人は、未登録でも絞り込まれた一覧を見られる**
    （配点・条件の URL 復元と同じ扱い。変える・足すには登録が要る）
  - 覆いの高さ：中身が「何の話？」1行しかないので、覆いの文（3行＋ボタン）が節から
    はみ出して見出しに重なった。`subjects.css` で中身と覆いを同じマス目に置いて解決
- **② 版の文**（`docs/version-pending.md`）：授業内容の [new] 1行に
  「LINE 登録が要ります」と「タグが違う？から教えてください」を足した。
  9/21〜9/22 の手直し（件数のずれ・画面送り・並び・枠・ボタン）は**行を足さずに畳んだ**
  ―― まだ版として知らせていない機能なので、「直した」と言う相手がいない
- **③ `test_kuchikomi_modal.mjs` を直した**（main でずっと落ちていた）。
  「詳細に口コミの集計（.rv）が残っている」を不合格にしていたが、
  2026-09-10 に本人の依頼で**集計を詳細に出すようにした**ので仕様のほうが新しい。
  いまは「口コミのある科目なら出る・無い科目なら出ない」を見る
  （カードの `.rvBtn` の有無と突き合わせる）。**これで JS 30/30 が揃った**

### 2. 何をしていないか

- トップの見出しの「登録もログインもしなくていい。」は触っていない。左の絞り込みは
  5節中4節が LINE 必須になったので、文と実物がずれてきている（本人に伝えた）
- 意見箱に届いたタグの訂正を `data/subjects.manual.tsv` に書く作業は、まだ人が手でやる

### 3. 次の人が最初に打つコマンド

    git switch feat/subject-gate
    cd web && python3 -m http.server 8245 &
    node tools/test_gate.mjs http://127.0.0.1:8245

### 4. 踏んだ罠

- **JS で差し込む節に `data-gate` を付けても、それだけでは覆われない。**
  gate.js は読み込み直後に1回 `apply()` するだけ。差し込んだ側が呼び直す
- **覆いは中身より背が高くなることがある。** `.gateVeil` は absolute なので、
  中身が1行だけの節では外へはみ出して隣の見出しに重なる

---

## 2026-09-22 ｜「配点でしぼる」を好みの重さにした（採点の作り直しの3段目）｜ Claude → 次の人

設計 `docs/superpowers/specs/2026-09-21-konomi-design.md`、手順 `docs/superpowers/plans/2026-09-21-konomi.md`。
ブランチ `feat/konomi-toggles`（**未マージ**）。

いままで左の「配点でしぼる」の目盛りは**上限%**（出席30%以下の科目だけ残す）だった。
これを**好みの重さ**にした。既定は `score.py` と同じ **テスト50・発表20・レポート15・
出席15・小テスト10** で、「みんなはテストをいちばん重く見ている」を画面にそのまま出す。
しぼり込みは各行の **✕** が引き継ぐ。

### 1. 何が動く状態か

    python3 -m http.server 8791 --directory web &
    node tools/test_konomi.mjs http://localhost:8791      # 14件 全通過
    node tools/test_haiten_ui.mjs http://localhost:8791   # 59件 全通過
    node tools/test_gate.mjs http://localhost:8791        # 26件 全通過

- 目盛りを動かすと、その項目の負担が **いまの目盛り ÷ 既定** 倍になる（`bend`）。
  相性度と band を同じ好みで数え直す（閾値は既定と同じ 84/71/65）
- ✕ は `state.caps` を 0 か 100 にするだけ。条件チップ（「出席なし」等）と同じ状態を指していて、
  どちらを押してももう片方が動く
- **目盛りは誰でも動かせる。✕ は未連携なら `/line/login` へ送る**（`window.rkGate.linked()`）。
  「配点でしぼる」の節から `data-gate` を外したので、トップの覆いは 3→2 になった
- 好みは URL（`?w=exam:25`）と localStorage（`rk_konomi`）に残る。URL が最優先
- 条件の解除（リセット）で戻すのは ✕ だけ。好みは本人の設定なので残す
  （戻す口は目盛りの下の「重さを既定に戻す」）

### 2. 何をしていないか

- **`score.py` は触っていない。** 好みはブラウザの中だけ。LINE の `preset_top` も既定のまま
- **テストの目盛りは、おすすめ順の並びをほとんど変えない。** おすすめ順の第1キーは
  `needs_review`（難しさ未確認の試験）で、試験のある科目はもともと下のかたまりに居るため。
  実測 TOP20 据え置き 20/20。動くのは**数字と band**のほう
  （試験100%の科目で 既定70.0やや重め → テスト25 で 85.0 → テスト75 で 55.0）
- `docs/version-pending.md` に載せるかは未決（wang に聞く）
- 木村さんの「しぼり込みは見えるが動かすには登録」と同じ場所（`web/index.html`・
  `web/assets/gate.js`）を触っている。マージ順に注意

### 3. 次の人が最初に打つコマンド

    git fetch origin && git checkout feat/konomi-toggles
    python3 -m http.server 8791 --directory web &
    node tools/test_konomi.mjs http://localhost:8791

### 4. 踏んだ罠

- **目盛りを「重み」として使ってはいけない。** 試験以外は「その科目にある項目だけ」で
  正規化するので、非試験の項目が1つの科目（レポートだけ等）は重みが消えて動かない
  （実測：レポートの重み .15→.45 で対象の順位の中央値 +12、p10 −914／p90 +864）。
  だから重みではなく**負担に倍率**を掛ける
- **試験の「取り分」（EXAM_SHARE 0.50）は目盛りに繋がないこと。** 繋ぐと試験の**無い**
  科目まで動く（試験の楽さ 100 が別の重みで混ざる）。実測 テスト75 で 標準 0.5%・
  軽め 51.8%・重め 46.5% の二極になり band が壊れた。倍率だけなら試験の無い科目は 1件も動かない
- **band を閾値だけで数え直さないこと。** `score.py` の `band_of` は「参考値」（信頼度が低い）と
  「拘束は軽い」（難しさ未確認の試験が最上位に来た）を先に返している。閾値だけで書くと、
  信頼度の低い科目を言い切り、難しさ未確認の一発試験を「軽め」として薦めることになる
- **「既定に戻す」の出し入れで `buildSliders()` を呼ばないこと。** つまみを掴んでいる要素ごと
  `innerHTML` で入れ替わり、ドラッグが途中で切れる（`togglePrefReset()` が `<p>` だけを足し引きする）
- **出席の効きを「全科目まとめて」測ると 0 に見える**（上がる科目と下がる科目が打ち消す）。
  配点の帯で分けること。出席50%以上の 1,825件は 15→30 で中央値 312位 沈む
- `?q=` は URL から復元されない（検索欄に打ち込む必要がある）。テストで特定の科目を
  出したいときは `p.fill("#q", ...)` を使う

### 実測（2026-09-22、既定の分布は #153 から変わっていない）

    既定            判定できた科目 7,482   軽め1,878 標準2,022 やや重め1,305 重め2,188 参考値89
    テスト 50→25    軽め25.1% 標準61.8% やや重め5.5% 重め2.3%   TOP20据え置き 20/20
    テスト 50→75    軽め25.1% 標準26.8% やや重め0.2% 重め46.8%  TOP20据え置き 20/20
    レポート 15→30  対象3,607件 順位中央値 −504   TOP20据え置き  2/20
    出席 15→30      対象1,825件 順位中央値 −312   TOP20据え置き 13/20
    発表 20→40      対象2,402件 順位中央値 −517   TOP20据え置き 20/20

---

## 2026-09-21｜ 左の絞り込み「卒業要件」を、学部選択と同じ枠のボタンにそろえる ｜ Claude（はやし） → 次の人

左の絞り込みで「卒業要件で絞り込む」だけがオレンジの下線リンクで、周り
（「学部を選ぶ ▼」「何の話？ ▸」）と形が違った。**押してみないと何のための
ボタンなのか分からない**という指摘を受けて、形と言い方をそろえた。

### 1. 何が動く状態か

    cd web && python3 -m http.server 8140 &
    node tools/check_division_ui.mjs http://localhost:8140 1280   # NG 0件
    node tools/check_division_ui.mjs http://localhost:8140 390    # NG 0件

- 見出しを `全学部共通の区分でしぼる` → **`卒業要件でしぼる`**（ボタンと言葉を1つにした）
- 下線リンク → **枠付きのボタン `#facSec .pick`**（`#facSec select` と同じ枠・同じ高さ48px）。
  文字は「**全学部共通の区分を選ぶ**」＝何が選べるかだけを言い、開閉は右の ▼ / ▲ で表す
- 「卒業要件外の区分も表示する (1)」も同じ形に統一（`卒業要件外の区分も選ぶ（1）` ＋ ▼ / ▲）
- 畳んだまま区分を選んでいるときだけ、文字が `全学部共通の区分：2つ選択中` に替わる
  ―― 畳むと効いている絞り込みが画面から消えるのを防ぐため
- `aria-expanded` / `aria-controls` を両方のボタンに付けた（下線リンクのときは無かった）
- 触ったのは `web/assets/app.js`（`setPick` / `syncDivsPick` / `syncDivOffPick` を追加）と
  `web/assets/app.css`（`#facSec select` の規則に `.pick` を相乗り）の2つだけ。HTML は触っていない

### 2. 何をしていないか

- **About の強みスライド（`web/assets/strengths/grade-faculty.png` と `-dark.png`）が古いまま。**
  あの画像には今回消した「卒業要件で絞り込む」の下線リンクが写っている
  （もともと見出しも `学部からさがす` で、現在の `学部学科からさがす` と食い違っていた）。
  544×720 の枠に収めて撮り直そうとしたが、ボタンが1行リンク（約30px）から48pxの箱になったぶん
  **同じ枠に「学年＋卒業要件＋学部＋学科」が入らない**。隣に並ぶ `conditions-score.png` と
  縦横比をそろえる必要があるので、2枚セットで撮り直すか、枠の寸法ごと変えるかの判断が要る
- 版（`web/assets/version.js`）には**足していない**。判定④（見た目の改善）で、9月の重要度の門は
  通らないため `docs/version-pending.md` に1行貯めた。出すのは 10/07（水）の初回版
- 配点の「配点スライダーを閉じる」（`#tog`）は下線リンクのまま。あちらは既定で開いていて
  中身が見えているので「押す前に用途が分からない」問題が無い。揃えるなら別タスク

### 3. 次の人が最初にやること

    cd web && python3 -m http.server 8140 &
    node tools/check_division_ui.mjs http://localhost:8140 1280
    node tools/smoke.mjs http://localhost:8140

`smoke.mjs` は静的サーバーだと `POST /api/hit` が 501 になるので「エラー1件」と出る。
これは環境のせいで、変更とは関係ない（`python3 server.py` 側では出ない）。

### 4. 踏んだ罠

- **`tools/check_division_ui.mjs` は 2026-09-21 より前から落ちていた。** 上段の区分は畳んで
  出るようになっていたのに、この確認は `#divs button` を直接クリックしていて、Playwright が
  「見えない要素」で30秒待って死ぬ。今回、頭に「畳まれていたら開く」の1行を足して直した。
  **壊れた確認は「無い」より悪い** ―― 落ちるのが当たり前になると誰も読まなくなる
- `#facSec .pick` に `display:flex` を持たせた以上、`[hidden]` には `display:none` を
  明示しないと効かない（UA の `[hidden]{display:none}` に負ける）。`.chips[hidden]` と同じ罠で、
  これが無いと卒業要件外の区分が無い学部でもボタンが出たままになる
- `python3 server.py` はデータが無いとダミー30件で立ち上がる。その状態だと区分チップがほぼ
  全部 `disabled`（0件）になり、UI の確認にならない。**実データで見るなら
  `python3 -m http.server 8140 --directory web`**（`web/data/courses.built.json` を読む）
## 2026-09-21（2）｜ タグの並びを意味の塊に・押せる見た目に・未選択の「決定」をやめた ｜ Claude → 次の人

ブランチ `feat/subject-order`（worktree `.worktrees/subjorder`）。**`feat/subject-report` の上に積んである**
（PR #156 → この PR の順で入れる）。9/18 のレビューで挙げた4件のうち、残りの3件。

### 1. 何が動く状態か

    python3 tools/test_subjects.py
    cd web && python3 -m http.server 8242 &
    node tools/test_subject_filter.mjs http://127.0.0.1:8242

- **① 最初の画面だけ意味の塊で並べる**（見出し5つ：ことば・文化／社会・人間／自然・宇宙／
  からだ・いのち／技術・ものづくり）。**タグを選んだあとと検索中は件数の多い順**に戻す
  ―― そこでの並びは「次にどれを足すと収穫が大きいか」であって、意味の近さではない
  - 塊の正本は `tools/subjects.py` の `GROUPS`。`groups_meta()` → `_meta.subject_groups`
    （`build.py --subjects` と `server.py` の両方）→ `app.js` → `subjects.js`。
    **語彙を足したら塊にも足す** ―― import 時の assert と `test_subjects.py` が落とす
  - 塊の中の順は語彙の定義順に固定（`test_subjects.py` が見張る）
- **② カードと詳細の押せるタグに枠を付けた**（`button.subjTag`）。押せない灰色の薬と
  同じ見た目で、touch には hover も無く「押せる」と分からなかった。
  `--muted` の枠（`test_tokens.py` に「押せるタグの枠」として登録ずみ・図形なので 3.0）
- **③ 何も選んでいないときのボタンは「閉じる」**。以前は「決定（7906件）」＝
  決めるものが無いのに決めさせる文だった

### 2. 何をしていないか

- `web/data/courses.built.json` は **`build.py --subjects` で焼き直した**。
  差分は `_meta.subject_groups` の1項目だけで、科目側は0件変化（確認ずみ）。採点はしていない
- 塊の**名前**（「からだ・いのち」等）は学生の言葉で置いただけ。しっくり来なければ
  `GROUPS` の見出しだけ差し替えればよい（キーの割り当てはそのまま）
- 版（`docs/version-pending.md`）には載せていない

### 3. 次の人が最初に打つコマンド

    git switch feat/subject-order
    python3 tools/test_subjects.py
    cd web && python3 -m http.server 8242 &
    node tools/test_subject_filter.mjs http://127.0.0.1:8242 /tmp/shots

### 4. 踏んだ罠

- **`_meta` に項目を足すと、焼き済みの `courses.built.json` も焼き直しが要る。**
  本番は静的配信なので、`server.py` だけ直しても画面には出ない。
  `--subjects` は採点を触らないので安全（`rescore` を通すと band まで動く）
- **塊の中の順を VOCAB と揃える規則は、書いた直後に自分で破った**
  （`環境・地球` を `宇宙` の後ろに置いた）。`test_subjects.py` の新しい検査が拾った

---

## 2026-09-21 ｜ 授業内容タグに「タグが違う？」＝訂正の入口を付けた ｜ Claude → 次の人

ブランチ `feat/subject-report`（worktree `.worktrees/tagfix`）。9/18 のレビューで挙げた4件のうち、
**訂正の入口だけ**を先に出す。並べ方・押せる見た目・未選択時のボタンは別 PR。

### 1. 何が動く状態か

    cd web && python3 -m http.server 8231 &
    node tools/test_subject_filter.mjs http://127.0.0.1:8231

- 詳細の「授業内容」に **「タグが違う？」**（`.subjRep`）。押すと意見箱が
  `【タグの訂正】<科目名>（<id>）／いまのタグ：…` を前置きした状態で開く
- **PC（右カラム）もスマホ（カードの中）も出る。** タグそのものを並べるのは PC だけ
  （スマホはカードに同じタグが出ているので重複させない）―― 従来どおり
- 書きかけがあるときは前置きで**上書きしない**（`feedback.js` の `openBox`）
- 窓口は `window.rkFeedback.open(prefill)` の1つだけ。意見箱は app.js と独立して動くので、
  app.js から意見箱の DOM を触らせない

### 2. 何をしていないか

- **`data/subjects.manual.tsv` はまだ無い。** 届いた訂正を手で書くときに作る
  （`tools/subjects.py` の `for_course()` が AI より優先して読む。ファイルが無ければ空扱い）
- 訂正は Discord に流れるだけで、台帳に**自動では入らない**。人が読んで書く
- 意見箱の説明文「科目の口コミではなく、サイトそのものへの意見をここへ」は**触っていない**。
  タグの誤りは口コミではなくサイトのデータなので筋は通るが、押した人が迷うようなら
  前置きの時だけ一文を足す余地がある（wang 判断）
- 版（`docs/version-pending.md`）には載せていない

### 3. 次の人が最初に打つコマンド

    git switch feat/subject-report
    cd web && python3 -m http.server 8231 &
    node tools/test_subject_filter.mjs http://127.0.0.1:8231

### 4. 踏んだ罠

- **`.subjRow` は「タグが並ぶ行」ではなくなった。** 訂正の入口が同居している。
  スマホの詳細にタグが重複していないことを見る検査は、行の数ではなく
  `.subjRow .subjTag` の数で数える（`test_subject_filter.mjs` を直した）

---

## 2026-09-18（2）｜ 意見箱に画像添付（ドラッグ＆ドロップ・5MBまで）を追加 ｜ Claude（松下） → 次の人

意見箱（フッタの「サイトへのご意見・改善要望」）から画像を1枚（5MBまで・png/jpeg/webp/gif）
添付できるようにした。本来 `feedback.js`／`feedback.css`／`worker/index.js` は wang さん担当だが、
今回は松下さんの承認で横断して実装した。

### 1. 何が動く状態か

    node tools/test_feedback.mjs   # 51件通過（画像の正常系・5MB超・許可外形式・壊れたdata URLを含む）

- `templates/shell.html` の意見箱フォームに、ドロップゾーン（`<label class="fbDrop" for="fbImageInput">`）
  ＋プレビュー（サムネ・ファイル名/サイズ・✕で外す）を追加。`build.py` を流せば全ページに反映される
  （今回は手元データが1,112件しか無く実データでの最終buildは自分では確認できていない。下記「次の人」参照）
- `feedback.js`：ドラッグ＆ドロップ／タップ選択どちらも同じ検証（形式・5MB）→ `FileReader` で data URL 化 →
  送信 JSON の `image` に乗せる。エラーはドロップゾーン直下の `#fbImgMsg` にその場で出す
- `worker/index.js` の `handleFeedback`：`image` が無ければ今まで通り JSON で Discord へ、
  あれば `FormData`（`payload_json` + `files[0]`）に切り替えて画像を実際の添付として中継する。
  サーバー側でも mime・サイズを再検証（`FB_MAX_IMAGE_BYTES` = 5MB、`FB_IMAGE_TYPES`）
- ブラウザでの動作確認は `javascript_tool` でファイル選択をシミュレートし、
  プレビュー表示・5MB超/許可外形式のエラー文言・✕での取り消しを実機DOMで確認済み
  （実際の Discord webhook へ本物の画像を送って見た目を確認したわけではない。下記②参照）

### 2. 何をしていないか

- **実際に Discord へ画像が届いて見える形で表示されるかは未確認。** webhook URL を手元に
  持っていないため、テストは `fetch` をモックして「multipart で `files[0]` に画像バイト列が
  正しく乗ること」までしか確認していない。webhook を持っている人に一度本番相当で送ってみてほしい
- iOS/Android 実機でのカメラ起動・写真選択の細かい挙動は未確認（`<input type=file accept=image/*>`
  のネイティブ挙動に乗っているだけなので大きくは崩れないはずだが、実機は見ていない）
- 実データ（7,906件）での `python build.py` 最終確認ができていない（③参照）

### 3. 次の人が最初にやること

    node tools/test_feedback.mjs

実データを持っている人は、そのうえで一度

    PYTHONIOENCODING=utf-8 python build.py

を流して `web/*.html` に画像添付欄が反映されていること（`git diff` が私の分＋データ更新だけに
収まっていること）を確認してください。可能なら webhook 設定済みの環境で実際に画像を送り、
Discord 側の見た目も確認してもらえると助かります。

### 4. 踏んだ罠

- **`[hidden]` 属性は CSS の `display` 指定に詳細度で負ける。** `.fbDropPreview{display:flex}` を
  書いたせいで `hidden` を付けたプレビュー要素が最初から見えてしまっていた。
  `.fbDropPreview[hidden]{display:none}` を明記して直した。`hidden` を使うクラスには毎回これが要る
- **`web/index.html` の `<!--SHELL:HEAD-->` 区間に、`templates/shell.html` 側には無い
  `<link rel="stylesheet" href="/assets/subjects.css">` が直書きされている。**
  `build.py` を実行するたびに shell 注入でこの行が静かに消える（今回の作業中に実際に消えて気づき、
  手で戻した）。意見箱と無関係の既存の罠なので直さず報告だけにする。おそらく `app.css`／`tokens.css`
  と同じく「ページ固有なので SHELL:HEAD の外（`index.html` 側、`app.css` の下）に出す」で直る
- **Windows のデフォルトコンソール（cp932）は `build.py` や `tools/test_reviews.py` が出す
  ⚠・✗ などの記号でクラッシュする。** `PYTHONIOENCODING=utf-8` を前に付けると回避できる
  （例: `PYTHONIOENCODING=utf-8 python build.py`）
- **Node 24 + Windows では `import(path.join(ROOT, "worker/index.js"))` が
  `ERR_UNSUPPORTED_ESM_URL_SCHEME` で落ちる。** `tools/test_feedback.mjs` だけ
  `pathToFileURL(...).href` で包んで直した（`tools/test_bot_flow.mjs` に既にある書き方と同じ）。
  同じパターンを使っている `test_analytics.mjs`／`test_index_gate.mjs`／`test_kuchikomi_relay.mjs`／
  `test_traffic_report.mjs` も恐らく同じ問題を抱えているが、今回は触っていない
- **ブラウザでの動作確認中、`<script src="/assets/feedback.js" defer>` の実際の読み込みだけが
  強いキャッシュに乗り、ページを ctrl+shift+r で強制再読み込みしても中身が更新されないことがあった**
  （`fetch(url,{cache:'no-store'})` は最新を取れるのに、`<script>` タグの実リクエストだけ古いまま）。
  検証は「fetch で最新のソースを取り、`eval` して実行する」で回避した。検証ツール（Claude の
  ブラウザペイン）側の癖の可能性が高く、本番配信では無関係のはず
- `python build.py` は手元の `data/courses.json`（1,112件）で流すと、既存の `courses.built.json`
  （7,906件）より少なくなるため `--allow-fewer-courses` を付けないと止まる仕様（意図通り）。
  一度付けて流し、`web/data/courses.built.json`／`reviews.built.json`／`timetable.json` が
  ローカルの少ないデータで上書きされたので、確認後に `git checkout --` で戻した。
  同じ穴に気づかず `--allow-fewer-courses` のままコミットしないよう注意
## 2026-09-18 ｜ 授業内容タグの件数が曜限を無視していた＋スマホで決定しても一覧に飛ばない ｜ Claude → 次の人

ブランチ `fix/subject-facet-day`（worktree `.worktrees/subjfacet`）。9/17 に出した
「授業内容でさがす」（PR #151）の後始末2件。**画面の作りは変えていない。**

### 1. 何が動く状態か

    cd web && python3 -m http.server 8231 &
    node tools/test_subject_filter.mjs http://127.0.0.1:8231

- **① タグの件数を曜限フィルタの「後」で数える**（`app.js` の `queryLocal()` と
  `server.py` の `search()` の両方。順序は2つを必ず揃える）
  - それまで：`?subject=rekishi` ＋ 月1 で、一覧は 17件なのにダイアログには
    「文化・地域 **530**」と「決定（**17**件）」が同時に出ていた。押すと 10件しか残らない
  - いま：同じ操作で「文化・地域 **10**」。ダイアログの数字＝押したあとの実件数（実測で一致）
  - 空きコマグリッドと条件チップは**これまでどおり「前」**で数える（コマを押した瞬間に
    他のコマが全部0件になると次の一手が打てないため）。タグにその問題が無いのは、
    0件のタグを並べないだけで、コマ自体は上の帯からいつでも外せるから
- **② タグを変えたら一覧の帯まで画面を送る**（`app.js` の `focusResults()`）
  - 390px では授業内容の節が 788px、一覧が 2,173px にあり、その間は他の絞り込みで埋まっている。
    「決定」を押しても目の前は絞り込みの続きのままで、何も起きなかったように見えていた
  - 送るのは「選択が変わったとき」だけ。開いて何も変えずに閉じた人は動かさない。
    帯がすでに見えていれば動かさない（PC はたいていこちら）
  - ダイアログが開いている間は動かさない（幕の裏で動くだけ）。閉じるときに `subjects.js` が
    `api.done()` で呼ぶ。`focus({preventScroll:true})` なのは、フォーカスを戻す `focus()` が
    先に画面をボタンまで引き戻してしまうから

### 2. 何をしていないか

- 見た目・語彙・タグのデータは触っていない（`data/subjects.ai.tsv` そのまま）
- レビューで挙がった残り4件は**別 PR**：初期表示のタグを意味の順に並べ直す／カードのタグが
  押せると分かる見た目にする／未選択時の「決定（7906件）」／詳細に「タグが違う？」の入口
  （`data/subjects.manual.tsv` は仕組みだけあって空のまま・入口が無い）
- 版（`docs/version-pending.md`）には**載せていない**。9/17 の [new] がまだ公開前で、
  その中身の手直しだから（本人判断待ち）

### 3. 次の人が最初に打つコマンド

    git switch fix/subject-facet-day
    cd web && python3 -m http.server 8231 &
    node tools/test_subject_filter.mjs http://127.0.0.1:8231 /tmp/shots

### 4. 踏んだ罠

- **`server.py` は worktree の `data/courses.json`（サンプル30件）を読む。** 本物は本体の
  `data/`（gitignore なので worktree には無い）。API 側を実データで確かめるときは
  `ln -s ~/Developer/rakutan-db/data/courses.json data/courses.json` して、**終わったら消す**
- **`html{scroll-behavior:smooth}`（app.css）なので、Playwright の `click()` が要素を画面に
  入れるスクロールもアニメーションする。** 直後に `scrollY` を測ると途中の値を拾う
  ―― テストは止まるまで待つ `settle()` を通す
- 本番は静的配信なので、利用者に効くのは `app.js` 側。`server.py` を直さないと
  開発時だけ数え方が違う状態が残る（今回は両方直した）

---

## 2026-09-18 ｜ 採点を「相性度」に作り直した（採点の作り直しの2段目）｜ Claude → 次の人

設計 `docs/superpowers/specs/2026-09-16-aishoudo-engine-design.md`、手順
`docs/superpowers/plans/2026-09-17-aishoudo-engine.md`。ブランチ `feat/aishoudo-engine`（**未マージ**）。

### 1. 何が動く状態か

    python3 tools/test_aishoudo.py       # 式・体感層・needs_review・プリセット（40件）
    python3 tools/test_scoring_gate.py   # 口コミの取り分と、事実の穴埋めの門
    cd web && python3 -m http.server 8785 &
    node tools/test_favorite.mjs http://localhost:8785

- 相性度 ＝ (1−s)×事実層 ＋ s×体感層、事実層 ＝ 0.50×試験の楽さ ＋ 0.50×試験以外の楽さ
- 試験以外は**その科目にある項目だけ**で平均（発表.20／レポート.15／出席.15／小テスト.10）
- 試験のみ 70.0 ＜ 出席のみ・発表のみ 72.5 ＜ レポートのみ 77.5（方針どおりの並び）
- 口コミは1人目から体感層に入る（1人 6.7%／2人 13.3%／3人以上 20%）。
  持ち込み可否・レポート字数の穴埋めだけは3人のまま（`reviews.MIN_FOR_BACKFILL`）
- band 閾値 84/71/65。軽め 1,878 ／ 標準 2,022 ／ やや重め 1,305 ／ 重め 2,188 ／
  情報不足 272 ／ 判定不可 152 ／ 参考値 89
- カードの数字の名前は「相性度」
- Python 全件 ok、JS 28/29（NG は main でも落ちる test_kuchikomi_modal.mjs）

### 2. 何をしていないか

- **本番と比べてほぼ全科目の band が変わり、LINE の preset_top もほぼ入れ替わる。**
  版のお知らせで説明が要る（`docs/version-pending.md` に載せるかは wang に確認）
- 好みを調整する UI（3段目）。いまの重みは多数派の1通りだけ
- 口コミの「課題はなかった」が未回答と区別できない（取り込み側の問題）

### 3. 次の人が最初に打つコマンド

    git fetch origin && git checkout feat/aishoudo-engine
    python3 tools/test_aishoudo.py

### 4. 踏んだ罠

- **全項目に固定の重みを配ると、無い項目の満点が混ざって試験なしの科目が6点幅に潰れる。**
  係数を急にしても平行移動するだけ。「ある項目だけで正規化」で 15.5点幅に広がった
- **試験の固定罰点 40 は 38〜42 の平地の真ん中。** 35 にすると最大 band 43.1% に崩れる
- 口コミの門は2つの役割を兼ねていた（採点に効かせるか／シラバスの事実を埋めるか）。
  前者だけ外した。後者を1人で許すと「口コミは最大2割」を迂回する
- **`.head` の中央には時間割コードのコピー（.ccC）が来ることがある。** そこを押すと
  コピーが動いて詳細が開かない。カードの高さは科目名や教員名の長さで決まるので、
  **並び順が変わるとどの科目で起きるかが変わる**。tools/test_favorite.mjs は
  押す先を `.head .title` に寄せた
- カードの右の列（.fit）の幅は中の小さい字が決めていた。「楽単スコア」→「相性度」で
  狭くなり、app.css が前提にしている「右の58px列」が崩れるので min-width を足した

---

## 2026-09-17（2）｜ about「配点でしぼる」の説明を今の振り分けに合わせた ｜ Claude → 次の人

### 1. 何が動く状態か

    python3 -c "import sys; sys.path.insert(0,'.'); from scrape.parse import bucket_of; print([bucket_of(x) for x in ['平常点','達成度チェック','個人のレポートとプレゼンテーション']])"
    # → ['attendance', 'exam', 'report']

about の「配点でしぼる」に、振り分けの説明が古いまま残っていたので直した。

- 「発表 30% はレポートに」→ **誤り**。2026-09-16（#149）から発表は `presentation` に入る
- 「期末レポート 40% は試験に」→ **誤り**。2026-09-07 に試験のルールから裸の「期末」「中間」を外したのでレポートに入る
- 「この4つに寄せて」「4本の上限」→ 軸は5本（`score.CAP_AXES`）
- 例は `scrape/parse.py` の `bucket_of` で実際に確かめたものに差し替えた（平常点→出席／達成度チェック→試験／同居項目→レポート）

### 2. 何をしていないか

- 版には載せない判定（⑧文言の修正）で PR を出した。merge は本人確認待ち
- 「5つの軸」の小テストの説明（毎回の小テスト・リアクションペーパー）は `score._quiz_load` の weekly_quiz と合っているので触っていない。
  ただしスライダー（配点の割合）では「リアクションペーパー」は出席に入る ―― 重さの軸と配点のしぼり込みで数え方が違う点は、about には書いていない

### 3. 次の人が最初に打つコマンド

    cd web && python3 -m http.server 8241 &
    node tools/test_index_gate.mjs http://127.0.0.1:8241

### 4. 踏んだ罠

- **振り分けを変えたら about の例も変える。** 9/07（期末・中間）と 9/16（発表）の2回、コードだけ変わって about が置いていかれた。
  例を書くときは推測で書かず `bucket_of` に通してから書く

---

## 2026-09-17 ｜ 授業内容タグを画面につないだ（「何の話？」ダイアログ・カードと詳細のタグ）｜ Claude → 次の人

### 1. 何が動く状態か

    python3 build.py --subjects                  # built にタグだけ付け直す（採点はしない）
    cd web && python3 -m http.server 8231 &
    node tools/test_subject_filter.mjs http://127.0.0.1:8231

- 左の絞り込み「空きコマからさがす」の下に **「授業内容でさがす」**。「何の話？」→ 中央のダイアログで選ぶ
  - 複数選択は AND。各タグの数字＝そのタグを足したら残る件数。0件のタグは出さない。タグ名で検索できる
  - 選んだタグは左に残り、✕ で外せる。ダイアログに「AI がシラバスを読んで付けたタグ」と書いてある
- **カードの下にタグ**。押すとそのタグでしぼる（もう一度押すと外す）。PC の右カラムの詳細にも「授業内容」
- URL `?subject=rekishi&subject=bunka` で共有・再現できる。リセットで消える
- `server.py`（API モード）も同じ `?subject=` と `subject_facets`、`/api/meta` に `subject_labels`
- 検算：`search()` で「歴史＋他28語」の表示件数＝足した後の実件数（ずれ0）。ブラウザでも 390px・1280px で同じことを確認
- 既存の test_reset / test_haiten_ui / test_conditions / test_favorite / test_inspector_center / test_rail_toggle /
  test_sort / test_koan_code / test_index_gate / test_version / test_layout / test_tokens は通過

### 2. 何をしていないか

- **2026-09-17 に本人の了承で merge（本番）。** 版は `docs/version-pending.md` に new で置いた（次の水曜にまとめて出す）
- mypage の詳細にはタグを出していない（mypage.js はタグの表示名を持っていない）
- 科目名ルール（語学 → `ことば・語学`）は重ねていない。重ねると147件に足され14件で AI のタグが押し出される（`tools/subjects.py` の `for_course`）
- `web/assets/version.js` の v1.0 の履歴文に「規模」が残る。8/26 当時の事実なので書き換えていない
- about の「しぼり込みは…この4つに寄せて」「発表 30% はレポートに」の段は、発表を独立させた #149 と食い違って読める。この PR では触っていない
- `tools/test_kuchikomi_modal.mjs` は **main でも落ちる**（「詳細に口コミの集計が残っている」。9/10 に詳細へ集計を戻した変更にテストが追いついていない）
- 松下さん担当の `web/index.html` は、読み込み2行と meta description だけ触った。見た目の追加は `web/assets/subjects.css` に分けた

### 3. 次の人が最初に打つコマンド

    git switch feat/naiyou-ui
    cd web && python3 -m http.server 8231 &
    node tools/test_subject_filter.mjs http://127.0.0.1:8231 /tmp/shots   # 第2引数でスクショも出る

### 4. 踏んだ罠

- 🚨 **`server.py` は built を読まない。** 生データ（`data/courses.json`）を読んで起動時に区分などを焼く。
  built にタグを入れただけでは API モードに出ないので、division と同じく起動時に `subjects.for_course` で付けている。
  data/courses.json が無い worktree ではダミー30件で起動するので、検算は `S.COURSES[:] = built` で差し替えて `search()` を直接叩いた
- **Playwright の座標クリックは、リセット直後に空振りする。** 一覧の描き直しとスクロールで位置が動く。
  `locator(...).dispatchEvent("click")` で要素に送る（#list への委譲で受けているので実際の操作と同じ経路）
- 静的配信では `POST /api/hit`（501）・`GET /api/health` と `/api/me`（404）が必ず console に出る。テストで数えるのは JS の例外だけにする
- テスト用スクリプトを scratchpad など repo の外に置くと `import "playwright"` が解決できない（ESM はファイルの場所から node_modules を探す）
- `timeout` コマンドは macOS に無い

---

## 2026-09-16（追記）｜ 授業内容タグ：品質ゲートが3つとも合格 ｜ Claude → 次の人

### 1. 何が動く状態か

    python3 tools/subject_survey.py      # 「✓ 3つとも合格」

直前の項で「していない」と書いた2件を、wang の判断で片付けた。

- **`スポーツ・身体` をゲート③の例外にした**（`FACULTY_EXEMPT`）。169件中154件（91%）が全学教育推進機構だが、
  中身はスマート・スポーツリテラシー77件・ヘルスリテラシー28件などの体育実技で、全学でしか開講しない仕組みから来る偏り。
  学部名から作ったタグではない。例外でも割合は表示し続け、理由の無い例外は assert で落ちる
- **本文が同じなのに同数で割れていた33組・77件を揃えた**（書き換え40件）。英語の授業22組は共通部分
  （定型文の「社会問題、言語文化…」や教材のニュースは内容に数えない）、それ以外11組は和集合（題材・方法も含める）

### 2. 何をしていないか

- `build.py` への焼き込み・`server.py`・画面（モーダル）は未着手。**ゲートは合格したので、次はここ**
- `ことば・語学` 2,954件は「広すぎ」の線（3,000）の手前。画面で絞り込みに効くかは実物で確かめる
- Discord への共有は未（wang の了承待ち）

### 3. 次の人が最初に打つコマンド

    git switch feat/naiyou-tag
    python3 tools/subject_survey.py      # 合格を確認してから build.py に subjects を焼く

### 4. 踏んだ罠

- **ゲートを通すために閾値を上げない。** `FACULTY_MAX` を 0.92 にすれば今回は通るが、他のタグの本物の偏りまで見逃す。
  例外は「タグ1つ＋理由」で置く

---

## 2026-09-16 ｜ 授業内容タグ：Opus で全量を打ち直した（上限5・品質ゲートは残り1件）｜ Claude → 次の人

### 1. 何が動く状態か

    python3 tools/subject_survey.py      # commit 済みの data/subjects.ai.tsv で3表
    python3 tools/test_subjects.py       # 120件
    python3 tools/test_subject_tag.py    # 23件

- `data/subjects.ai.tsv` を **Opus で全7,909件打ち直して commit した**。Claude Code のサブスク内で subagent を並列に回した（API 課金なし）
- やり方：`build_prompt()` の出力（＝Gemini に渡すのと同じプロンプト）を約2.2万字ずつ163ページに切り、
  subagent が1ページずつ読んで `科目コード|キー` を書く → `parse_reply` → `split_reply` → `clean()` を通して TSV にした。
  **語彙外キー0件・欠け0件**
- 結果：タグあり **7,812/7,909（98.8%）**、平均 **2.05個**、4個以上 **13%**
  （0個97／1個3,206／2個2,186／3個1,407／4個633／5個380）
- シラバス本文が**完全一致**する科目は多数派に揃えた（57件）。**同名でも本文が違う班は揃えていない**
  ―― 総合英語の各班は中身でタグが違うのが正しい
- 品質ゲート（全量）：
  - ① 頻度：**全31語が50件以上で合格**（前回の死にタグ `脳・神経` 37→75）。3,000件超なし（最大は `ことば・語学` 2,954）
  - ② 共起：`歴史 ∩ 文化・地域` 531、`国際 ∩ 政治・法` 249
  - ③ 学部集中度：**`スポーツ・身体` だけ不合格**（全学教育推進機構に91%・169件）。前回不合格の `宗教` は184件で通過

### 2. 何をしていないか

- **`スポーツ・身体` の偽タグ判定はそのまま。** 体育実技は構造的に全学教育推進機構にしか無いので「学部の言い換え」ではない可能性が高いが、
  語彙とゲートの扱いは人が決める（wang 判断）
- **本文が同じなのに同数で割れた33組・77件は揃えていない**（多数派が無いため）。例：総合英語III が 3件 `ことば・語学` ／ 3件 `ことば・語学,国際`
- `ことば・語学` 2,954件は「広すぎ」の線（3,000）に近い
- **Opus の付け方は `tools/subject_tag.py`（Gemini）では再現できない。** 流し直すと Gemini の少なめの付け方に戻る。TSV が正本
- `build.py` への焼き込み・画面は未着手
- Discord への共有は未（wang の了承待ち）

### 3. 次の人が最初に打つコマンド

    git switch feat/naiyou-tag
    python3 tools/subject_survey.py      # スポーツ・身体 の扱いを決めてから build.py へ

### 4. 踏んだ罠

- 🚨 **Opus の subagent を並列で回すとサブスクの session limit に当たる。** 9本同時で約10分、5本同時でも数時間で
  `You've hit your session limit · resets …`（429）。上限は同時数より**総量**で効く
- **失敗通知が来ても、出力は書けていることが多い。** 失敗6本のうち5本は全ページ書き終えていた。
  ページ単位で書き出させ、**進捗はファイルの有無で数える**（通知を信じない）
- **同名科目の多数決で揃えると、中身で分けた正しいタグを潰す**（総合英語129班）。揃えるのは本文が完全一致した科目だけ
- subagent ごとに判断がずれる。例：英語で文献を読むだけの授業に `ことば・語学` を付けるか ―― 付けない、に統一（`海外文献調査` 84件を修正）。
  **口径はプロンプトに house rule として書いて全員に渡す**
- subagent は「ページと同名の .tsv」を `r_p012.txt.tsv` と解釈することがある。出力ファイル名は具体例で指定する
- Claude の日本語はおよそ1.1字＝1トークン。Read の上限（2.5万トークン）に収めるには1ページ2.2万字以下

---

## 2026-09-15 ｜ 授業内容タグ：全量を1回流した（打タグの bug 2件・上限3→5・流し直すモデルは判断待ち）｜ Claude → 次の人

### 1. 何が動く状態か

    python3 tools/test_subjects.py        # 120件
    python3 tools/test_subject_tag.py     # 23件
    python3 tools/test_syllabus_text.py   # 75件
    python3 tools/subject_survey.py       # data/subjects.ai.tsv を持っている人だけ。3つの表

- **政岡さんが 9/8 14:50 に生HTML 7,909件を Drive で渡してくれていた**（#一般）。9/10 まで誰も拾っておらず、
  9/9 のこのファイルの項も「政岡さんへの依頼はまだ意味がある」と書いたままだった。
  いまは wang の手元の `data/raw/`（所属別14ディレクトリ）と `data/courses.json`（7,906件）に展開済み。どちらも gitignore
- `data/syllabus_text.jsonl.gz` を全量で作った。7,909件・1.6MB。`courses.built.json` と **7,906/7,906 一致**
  （英字入りの時間割コード324件を含む。#113 が効いていることの実証）
- **全量を1回流した**（`gemini-3.5-flash-lite`、上限3のとき）。7,908/7,909 処理、サイト掲載 7,906件中 **タグあり 7,731（97.8%）**。
  判定不能175件はほぼ 卒業演習／卒業研究（本文40字前後の定型文なので、付かなくて正しい）
- 品質ゲート（全量）は **2件不合格**：
  - `脳・神経` 37件 ―― 50件未満＝死にタグ。多くは正しい（脳神経科学入門・感覚生理学）が 外国語教育(E)(H) のような誤りも混ざる
  - `宗教` 外国語学部に90% ―― 偽タグ判定。82件中74件が地域研究の専攻科目（インドネシア文化概論 等）。学部外の仏教学講義などはむしろ正確
  - `スポーツ・身体` は89%ですれすれ通過（ただし 総合英語 4件に付いている）
- この PR に足したコミット：`dc1171d`（打タグの bug 2件、下の罠）／`31e038f`（上限 3→5）／main 追従

### 2. 何をしていないか

- **上限5で流し直していない。** wang の判断で上限を 3→5 にしたが、`gemini-3.5-flash-lite` は上限を上げてもほとんど4個以上を付けない。
  同じ311件で比べると：

      上限3                                   平均1.56  4個以上 0件
      上限5（文言そのまま）                     平均1.71  4個以上 0件
      上限5＋「当てはまる限りすべて」            平均1.74  4個以上 10件（3%）
      上限5＋それに「題材・時代・地域・方法も」  平均1.88  4個以上 12件（4%）

  付く数を増やすならプロンプトではなくモデルを替えるしかなさそうで、**どのモデルで流し直すかは wang 判断待ち**
  - `gemini-2.5-flash`：同じ200件・上限3で平均2.50（63%が上限に到達）。ただし下の罠のとおり常駐 agent と枠を共有する
  - `gemini-3.5-flash`／`gemini-3.6-flash`：225件ずつのリクエストは 503。3.5-flash は50件ずつなら通るが1回246秒で、全量は現実的でない
- **語彙（`宗教`・`脳・神経` の扱い）は触っていない。** 語彙は人が決める
- **`data/subjects.ai.tsv` は commit していない。** 手元にあるのは上限3の版で、流し直すと差し替わるため。
  9/4 の項のとおり、最終版は commit する（id・科目名・タグだけで原文は含まない）
- `hosoku.json`（政岡さん 9/8 添付・成績評価補足情報 7,909件）はまだ使っていない。`data/raw/` が揃ったので
  `python3 scrape/parse.py` で `eval_note` を全件に伸ばせる（#129 は137件だけ）。**流したら `scrape/years.py` も必ず流す**
- `build.py` への焼き込み・画面は未着手（ゲートに合格してから）

### 3. 次の人が最初に打つコマンド

    git switch feat/naiyou-tag
    # data/raw/ を持っている人だけ。所属別に14ディレクトリあるので全部並べる（zsh は配列で）
    args=(); for d in data/raw/detail data/raw/*/detail; do args+=(--raw "$d"); done
    python3 tools/extract_syllabus_text.py "${args[@]}"
    export GEMINI_API_KEY=...
    python3 tools/subject_tag.py --model <決まったモデル> --size 450 --sleep 65   # 止めても再開できる
    python3 tools/subject_survey.py

### 4. 踏んだ罠

- 🚨 **打タグの件数が合っていても、中身が空のことがある。** `parse_reply` が `isdigit()` で id を絞っていて、
  英字入りの時間割コード **324件**（`00Z008` 形式。外国語197・文53・医36…）が全部捨てられていた。
  #113 で抽出側を直したのと同じ前提が、打タグ側に残っていた（`dc1171d` で修正）
- **返事に無かった科目が「タグ0個・済み」になっていた。** `got.get(id, [])` で埋めていたので、モデルが行を落とすと
  空のまま TSV に入り、`already_done()` が済みに数えて二度と投げ直さない。今は `split_reply()` で持ち越す
- **無タグが塊で出ても「モデルが崩れた」と決めつけない。** 450件ずつで1バッチ247件が空になり、一度そう誤認した。
  実際は上の `isdigit()` で、英字 id が所属ごとにファイル内で固まっていただけ。モデル側の取りこぼしは約2.6%
- 🚨 **`gemini-2.5-flash` で一括処理しない。** 別リポジトリ（ClaudeCode）の常駐 agent ―― daily_brief / financial_news /
  shukatsu_distill_auto / paper_reader ほか ―― が全部このモデルで、無料枠は「モデルごと・プロジェクトごと・1日20回」を
  共有する。9/11 に打タグで焼き切り、翌 9/12 08:34 に daily_brief が 429 を食った（run.sh の再試行で復旧）
- **429 が成功と交互に出るのは分次の制限。** 1回450件≒11万トークンを4秒間隔で投げると交互に落ちた。
  `--sleep 65` で出なくなった。日次か分次かは、小さいリクエストを1回投げて 200 が返るかで見分ける
- **モデル一覧 API に載っていても呼べるとは限らない。** `gemini-2.5-flash-lite`・`gemini-2.0-flash` は
  「新規ユーザーには提供終了」で 404
- **zsh では `$ARGS` が単語分割されない。** `--raw` を複数並べるときは配列で `args+=(--raw "$d")`

---

## 2026-09-04 ｜ 授業内容タグの語彙と打タグ・品質ゲート（本文待ち）｜ Claude → 次の人

### 1. 何が動く状態か

    python3 tools/test_subjects.py       # 120件（語彙とルール）
    python3 tools/test_subject_tag.py    # 19件（バッチ・再開・返事の読み取り）
    python3 tools/subject_survey.py      # 3つの品質ゲート

3本入れました。`tools/subjects.py`（語彙31語・科目名ルール・出所の優先順位）、
`tools/subject_tag.py`（Gemini へバッチ投げ）、`tools/subject_survey.py`（品質ゲート）。

**手元の実データ10件で Gemini まで通してあります。** 設計の中心にあるケース、
`ことばの学問入門`（科目名に「歴史」は出てこない）に本文を渡すと
**`ことば・語学 ＋ 歴史`** が付きました。科目名だけなら `ことば・語学` だけです。

### 2. 何をしていないか

- **全量を流していません。** `data/syllabus_text.jsonl.gz` が要ります
  ―― 政岡さんが `tools/extract_syllabus_text.py` を流して渡してくれるのを待ち中
- **語彙31語はまだ草案です。** 品質ゲート（頻度・共起・学部集中度）は
  **7,906件そろって初めて意味を持ちます**。手元10件では当然すべて不合格になります
  （ゲートが動いていることの確認にはなります）
- `build.py` への焼き込みと画面（モーダル）はまだです。ゲートを通してから
- `data/subjects.ai.tsv` は gitignore していません。中身は id・科目名・タグだけで
  シラバス原文を含まないので、**全量を流したら commit してください**
  （「数字の根拠を全部提示できる」ため）

### 3. 次の人が最初に打つコマンド

    # 政岡さんから data/syllabus_text.jsonl.gz を受け取ってから
    export GEMINI_API_KEY=...
    python3 tools/subject_tag.py --limit 200     # まず200件で様子を見る
    python3 tools/subject_survey.py              # 3つの表を見る
    python3 tools/subject_tag.py                 # 良さそうなら全件（途中で止めて再開可）

### 4. 踏んだ罠

- **macOS の python.org 版 Python は TLS の証明書を検証できません**
  （`CERTIFICATE_VERIFY_FAILED`）。`/usr/bin/python3` なら通ります。
  `subject_tag.py` は 既定 → certifi の順に試し、どちらも駄目なら直し方を出して
  止まります。**検証を切る選択肢は置いていません**（鍵を載せた通信なので）
- **本文が「英文シラバスをご参照ください。」の1文だけ、という科目があります。**
  最初のプロンプトでは `Cross Cultural Psychology` に何も付きませんでした。
  「概要が空なら科目名から確実に言えるものだけ付ける（想像で補わない）」を
  足して直っています
- **モデルはやや多めに付けます**（`ことばの学問入門` に `生き物` が付く ――
  第1章が動物のコミュニケーションなので誤りではない）。多すぎるかは10件では
  決められないので、頻度表を全量で見てから調整すること
- **プロンプトに語彙を書き写さないこと。** `tools/subjects.py` の `vocab_prompt()`
  が唯一の定義です。書き写すと語彙を足したときにプロンプトだけ古くなり、
  モデルが知らないキーを返して `clean()` に黙って落とされます
  （＝タグが付かない科目が増えるだけで、原因が画面から見えない）
- 設計スペックに「語彙33語」と書いていましたが**数え間違いで実際は31語**でした。
  正本は `tools/subjects.py` の `VOCAB` です

---

## 2026-09-16 ｜ 発表を独立した軸にした（採点の作り直しの1段目）｜ Claude → 次の人

採点を「相性度」へ作り直す3段のうちの1段目。2段目（固定重みの採点エンジン）の既定の重みに
「発表」が入るので、先に分けた。設計は `docs/superpowers/specs/2026-09-16-happyou-axis-design.md`、
手順は `docs/superpowers/plans/2026-09-16-happyou-axis.md`。ブランチ `feat/happyou-axis`（**未マージ**）。

### 1. 何が動く状態か

    python3 tools/test_happyou_axis.py        # 振り分け・発表軸・保底・上限・チップ（40件）
    cd web && python3 -m http.server 8761 &
    node tools/test_haiten_ui.mjs http://localhost:8761     # スライダー5本
    node tools/test_conds_layout.mjs http://localhost:8761  # チップ7個・3列×3行

- 「発表」は `presentation` バケツ（2,530科目）。ルールの順序は動かしていないので、
  「個人のレポートとプレゼンテーション」のような同居項目はレポートに残る
- 発表軸 `100 − (30 + 比率 × 0.25)`。保底は内訳に出てくる軸だけに付け、出てくる軸で 0.88 に正規化
- band 閾値 83/77/69。やや重め 2,322 ／ 重め 2,192 ／ 拘束は軽い 1,688 ／ 標準 1,190 ／ 情報不足 272
- 配点スライダーに「発表」、条件チップに「発表なし」（5,004件）。「レポートのみ」は 508 → 298
- LINE の `preset_top` は6組とも不変（実測）
- 9/16 時点の main（#139 LINE ゲート・#145 リセット を含む）を取り込み済み。Python 全件 ok、
  JS 27/28（NG は main でも落ちる `test_kuchikomi_modal.mjs` の `.rv` のみ）。
  リセットは `CAP_AXES` をループするので発表のスライダーも戻る

### 2. 何をしていないか

- **「試験のみ 85.0 ／ レポートのみ 55.0」の倒挂が広がった**（前は 90.1 ／ 66.5）。保底を外すと
  成分が1つの科目はその軸の値そのものになるため。方針（多くの学生は試験を嫌う）と逆向きで、
  2段目の採点エンジンで試験軸に有無の落差を入れて直す
- **条件チップを 3列×3行にした件は林さんに未確認。** 9/11 の指摘で決めた 3列×2行を変えている
- #139 の LINE ゲートで、未登録の人には「発表なし」チップも発表スライダーも「見えるが押せない」
- 版に載せるか（`docs/version-pending.md`）は未決。wang に聞く
- 2段目以降（固定重み・相性度・規模軸の削除・事実層:体感層 8:2・好みを調整する UI）

### 3. 次の人が最初に打つコマンド

    git fetch origin && git checkout feat/happyou-axis
    python3 tools/test_happyou_axis.py

### 4. 踏んだ罠

- **`CAP_AXES` に無いキーの上限は黙って無視される。** `passes_caps` / `passesCaps` の最初の判定が
  このタプルしか見ないので、入れ忘れると「発表なし」が全 7,906件に一致した。エラーは出ない
- **テストの中に軸キーの写しが3つあった。** `test_haiten_filter.py` の `NO_CAP`（→ `CAP_AXES` から
  作るよう直した）、`caps_impossible` の辞書（`_cap` は無いキーを 100 と数えるので合計が 180 に
  なった）、`CHIP_TO_CAPS`（**わざと写し**。`server.CHIP_CAPS` から作ると恒真になるので写しのまま直した）
- **今の動的重みのまま軸を足すと分布が崩れる。** 保底 0.10 が内訳に無い軸にも付き、新しい軸が
  満点の約5,000科目を押し上げる（最大 band 63〜73%）。保底の付け方を変えて解いた
- **band の地形は係数に対して単調ではない。** 発表の固定罰点 25 だけ最大 band 42.5% に崩れた
- `tools/test_haiten_ui.mjs` の「合計が100%を下回ると警告」は本数×1本の値で決まる。
  5本×20% は 100% なので警告が出ない。10% ずつに変えた

---

## 2026-09-16（2）｜ 詳細の組み立てを detail.js に切り出し、マイページの中で開く ｜ Claude → 次の人

ひとつ下の項（同じ日の①）で、コマを押すと `/?open=` で**一覧ページへ飛ぶ**ようにした。
本人から「いちいちマイページから出るのではなく、そのページ内で上に出してほしい」。
飛ばずに**その場でダイアログ**を開くように変えた。

### 1. 何が動く状態か

    cd web && python3 -m http.server 8140 &
    node tools/test_mypage.mjs http://localhost:8140   # OK 59 checks
    node tools/test_favorite.mjs / test_eval_raw.mjs / test_koan_code.mjs …  全通過
    （.mjs 16本を通した。唯一の NG は test_kuchikomi_modal で、**本番の main に
      向けて流しても同じく落ちる**ので無関係 ―― 確認方法：
      `node tools/test_kuchikomi_modal.mjs https://rakuhan.nocode-sol.co.jp`）

- **`web/assets/detail.js` を新設（app.js から切り出した）**
  科目1件を受け取って詳細の HTML を返す関数だけを集めた：
  `detailHtml` `reviewHtml` `evalCompHtml` `evalNoteHtml` `koanUrl` `RV_ATT` `rvLv` `rvAvg`。
  **中身は app.js から1行も変えずに移した**（コメントごと）。`window.rkDetail` で渡す。
  - `app.js` は先頭付近で `const { detailHtml, reviewHtml, rvLv, RV_ATT } = window.rkDetail;`
    と受け取るだけ。**他の呼び出し箇所は1つも書き換えていない**（名前が同じなので）
  - `index.html` / `mypage.html` の `<script>` に1行ずつ追加。**app.js・mypage.js より先**
- **マイページ（`mypage.js`）**
  コマを押す → `#mpDetail`（`<dialog>`）がその場で開く。中身は一覧とまったく同じ
  `detailHtml` の出力。`<a href="/?open=…">` は**残してある** ―― 長押し・中クリック・
  修飾キー付きクリックのときだけ既定の遷移に任せ、別タブで一覧ページが開く
- **データ** ―― 詳細に要る `eval_raw` と口コミの集計は `timetable.json` に無いので、
  **最初にコマを押したときだけ** `courses.built.json` を取りに行く（後述）

### 2. 何をしていないか

- 🚨 **初回のコマ押しで `courses.built.json`（12.5MB・gzip 570KB）を1回ダウンロードする。**
  ページを開いただけでは取らない。一覧ページを先に見ていればキャッシュに載っている。
  **軽くする道は測ってある**：詳細に要る項目だけの投影
  （`eval_raw` `eval_note` `weekly_quiz` `reviews` `shozoku_cd` ＋見出し用の数項目）なら
  **gzip 245KB**、`rakutan` を除いた最小なら**さらに小さい**。ただし作るのは `build.py`＝
  wang の持ち場なので**相談してから**。実測コマンドは HANDOFF 末尾ではなくこの項の下に置いた
- 実機（4G・iPhone）での初回の待ち時間は**測っていない**。ローカルは 230ms
- お気に入り一覧（`#mpFavList`）の科目名は**まだ押せない**。時間割のコマだけ
- `?open=` は残してある（別タブ用の逃げ道と、ダイアログ下の「一覧でこの科目を見る →」）。
  もう不要と判断するなら app.js の `openCourseDetail` ごと消せる

### 3. 次の人が最初に打つコマンド

    cd web && python3 -m http.server 8140 &
    open http://localhost:8140/mypage.html     # コマを押す → その場で詳細
    node tools/test_mypage.mjs http://localhost:8140

投影を作るかを判断するための実測（2026-09-16 時点）:

    python3 - <<'EOF'
    import json, gzip
    cs = json.load(open("web/data/courses.built.json"))["courses"]
    K = ["id","title","instructor","day_period","term","credits","category",
         "class_format","campus","shozoku_cd","eval_raw","eval_note",
         "eval_unclassified","weekly_quiz","reviews"]
    proj = [{k: c[k] for k in K if c.get(k) is not None} for c in cs]
    for n, o in [("全体", cs), ("詳細だけの投影", proj)]:
        b = json.dumps(o, ensure_ascii=False, separators=(",",":")).encode()
        print(f"{n}: raw {len(b)/1024/1024:.2f}MB  gzip {len(gzip.compress(b,6))/1024:.0f}KB")
    EOF

### 4. 踏んだ罠

- 🚨 **`class="detail"` を他のページで使い回さない。** app.css の `.detail` は
  `display:none` を持っている（カードの中では `.card.open .detail` で初めて出る）。
  マイページのダイアログの中身に同じクラスを付けたら、**HTML は入っているのに
  何も見えない**状態になった。テストが `.dSec` を「見えている」で待っていたので
  気づけたが、目視だけだと「読み込みに失敗した」と誤読しやすい
- **`window.rkDetail` を読む側は、読み込み順に依存する。** `app.js` の先頭で
  分割代入しているので、`detail.js` を後に置くと **app.js が丸ごと落ちる**（= 一覧が
  真っ白）。両方 `defer` なら書いた順に実行されるので、`<script>` の順序を守ること
- 切り出しは**行範囲で機械的に移した**（`sed` ではなく Python で行を抜いた）。
  手で書き写すと、コメントの中の実測値（「延べ172箇所」など）が落ちる。
  移したあと `grep` で `evalCompHtml` `evalNoteHtml` `EVAL_POINTER` `rvAvg` `koanUrl` が
  app.js に1つも残っていないことを確かめている

---

## 2026-09-16 ｜ マイページ：コマを押したら科目の詳細へ／コマに担当教員 ｜ Claude → 次の人

依頼は2つ。「マイページの授業を押したら、いつもの詳細ページが出るようにしたい」
「ピース内に授業番号よりも先に先生名と教室名を乗せてほしい」。
**教室名だけは出せない**（理由は②）。

### 1. 何が動く状態か

    cd web && python3 -m http.server 8140 &
    node tools/test_mypage.mjs  http://localhost:8140   # OK 56 checks（+6 は今回の追加）
    node tools/test_koan_code.mjs http://localhost:8140 # OK 20 checks
    node tools/test_reset.mjs   http://localhost:8140   # 全部OK
    python3 tools/test_tokens.py / test_layout.py       # OK

触ったのは3ファイル＋テスト1本。

- **マイページのコマ（`web/assets/mypage.js` renderTimetable）**
  - 埋まっているコマが `<button>` から `<a href="/?open=<時間割コード>">` になった。
    押すと科目の一覧ページへ飛び、**いつもの詳細（4軸のバーと信頼度）が開く**。
    リンクなので長押し・中クリックで別タブにも開ける
  - 中身の並びを **科目名 → 担当教員 → 時間割コード** にした（`.mpCellIns` を新設）。
    連名で伸びないよう2行で切る（`-webkit-line-clamp:2`）
  - **「時間割から外す」はコマ本体から右下の ✕（`.mpCellDel`）へ移した。** 押す先が
    詳細に変わったので、外す口が別に要る。確認ダイアログ・複数コマ一括解除は従来どおり
- **`?open=` を受ける側（`web/assets/app.js` の `openCourseDetail`）**
  - 絞り込みを白紙に戻して（`resetAllFilters(false)`）時間割コード1件に絞り、
    その科目の詳細を開く。**スマホは詳細がカードの中に開く＝カードが一覧に無いと
    開く先が無い**ので、幅によらず必ず1件に絞ってから開く
  - `?c=`（口コミのモーダル）とは別の入口。`?c=` の行き先は変えていない
    ―― 既に配られている共有リンクが別の画面を開くようになるため
  - `resetAllFilters()` に `reload` 引数を足した（既定 true。従来の呼び出しは変化なし）

### 2. 何をしていないか

- 🚨 **教室名は出していない。データが無い。** KOAN の外部公開シラバスに
  こう書いてある（2026-09-16 に詳細ページを1件だけ実際に取って確認）：

      ※外部公開用シラバスについて
      このページは、外部公開用に、教室等の一部項目が非表示になっています。
      ログイン可能なユーザは、KOAN からシラバス参照することで、当該項目が表示されます。

  **教室は「まだ取っていない」のではなく「ログインしないと出てこない」。**
  scrape/parse.py が拾い漏らしているわけではないので、パーサを直しても出ない。
  出すとしたら (a) 口コミで聞く（KOAN から取れない5項目と同じ扱い）
  (b) CELAS の時間割表（PDF）から別途取る、のどちらか。**どちらも未着手**
- お気に入り一覧（`#mpFavList`）の科目名は**まだ押せない**。今回いじったのは
  時間割のコマだけ。同じ `/?open=<id>` を張るだけで揃うが、行の作りが変わるので見送った
- `?open=` は**検索窓に時間割コードを残す**。「絞り込みが勝手に消えた」と見えないための
  意図的な作りだが、利用者に見せて確かめてはいない
- 版（`docs/version-pending.md`）にはまだ足していない。**利用者への確認待ち**

### 3. 次の人が最初に打つコマンド

    cd web && python3 -m http.server 8140 &
    open http://localhost:8140/mypage.html    # コマを埋めて押す → 詳細が開く
    node tools/test_mypage.mjs http://localhost:8140

### 4. 踏んだ罠

- 🚨 **`.mpCellCode` に `white-space:nowrap` を足すとページが横にはみ出す。**
  コマは grid の `1fr`。折り返せない中身があると列がその幅より狭くなれず、
  **320px で 64px、360px で 24px** の横スクロールが出た（実測）。
  6桁が折り返すのが嫌で nowrap にしたのが直接の原因。
  直し方は nowrap ではなく **字間を 0 に、右のパディングを 22→20px**（ボタンの実寸）。
  390px なら1行に収まる（6桁＝35.5px／使える幅 36.6px）。360px 以下は従来どおり2行
- **`b.onclick = resetAllFilters` のような関数の直渡しは、引数を足した瞬間に壊れる。**
  第1引数に click の Event が入る。今回 `reload` を足したので `() => resetAllFilters()` にした
- `page.addInitScript` は**ナビゲーションのたびに走る**。Playwright で localStorage を
  仕込んでから `reload()` すると、テスト中に書き換えた値が初期値へ戻る（確認中に1回踏んだ）
- KOAN を叩いて確かめるのは**1リクエストで足りる**（`Koan(delay=2.0)` で search→detail の2発）。
  「たぶん無い」で済ませず取って確かめたので、教室が**構造的に出てこない**ことまで分かった

---

## 2026-09-07 ｜ 採点側：「期末」「中間」の誤分類を直した ｜ Claude → 次の人

ひとつ上の「内訳をシラバスの文言そのままに」で**表示だけ**直した②を、採点側でも直す。
`#127` が画面を直しても、`環境評価論`（`期末レポート 100%`）は**スコアの上では
まだ試験100%**で、条件チップ「レポートのみ」にも出てこない状態だった。

### 1. 何が問題だったか

`METHOD_RULES` の試験ルールが `試験|テスト|筆記|期末|中間|口頭試問|exam` で、
**裸の「期末」「中間」が入っていた**。この2語は評価の**形**ではなく**時期**しか
言っていないのに、レポートのルールより先に当たる。

    期末課題30 / 中間課題21 / 期末レポート14 / 中間レポート10 / 中間発表7 / 期末エッセイ4 ……
    延べ172箇所が試験に化けていた（全7,906件で実測）

**ズレの向きは常に「実際より軽く見える」側**だった。試験軸は eval_ratio の比率だけで
値を出せるが、レポート軸は本数・分量が無ければ None を返す（`_report_load`）。
つまり**測れないものに数字が付いていた**。`【社会】国際社会における法と政治` は
`学期末レポート 100%` の1項目だけで 88.8「拘束は軽い」だった。

### 2. 何が動く状態か

    python3 build.py --rescore   # eval_raw からの振り分け直しも含む。実行済み・コミットに含む
    tools/test_*.py 20本すべて通過
    tools/test_*.mjs：静的サーバ（python3 -m http.server 8744 --directory web）に向けて 24/25
      唯一の NG test_kuchikomi_modal.mjs「詳細に口コミの集計（.rv）が残っている」は
      **main でも同じく落ちる**（9/10 に .rv を復元したがテストが古いまま）。この PR とは無関係

    ── 2026-09-15、#134（レポート軸を割合ベースに）の後の main へ載せ直して測り直した ──
    band: 重め 1,981 → 2,032（+51）   やや重め 2,058 → 2,084（+26）
          標準 1,757 → 1,722（-35）   拘束は軽い 1,588 → 1,554（-34）   情報不足 280 → 272（-8）
    overall: 数字が動いた 108（重く89・軽く19）／判定が消えた 0／判定が付いた 8／band が変わった 84
    例: 環境評価論（期末レポート100%）  90.1「拘束は軽い」→ 66.5「重め」

**9/7 時点の「情報不足が増えるのが正しい方向」は #134 で前提が変わった。** いまは
レポート軸も割合から値を出すので、誤分類が直った科目は情報不足ではなく**レポートとして
採点される**。動く向きはほぼ全部「重く」で、「試験に化けて実際より軽く見えていた」という
元の指摘どおり。

🚨 **ただし「試験だけ」と「レポートだけ」の並びが、wang の方針と逆になっている。**

    試験のみ     423件  中央値 90.1「拘束は軽い」
    レポートのみ 508件  中央値 66.5「重め」

方針は「多くの学生は試験を嫌い、レポートのほうがまし」。原因はこの PR ではなく #134 で、
レポートの係数を 0.45 に上げたのに試験は 0.15 のまま。この PR で「レポートのみ」が
26件増えるので目に付きやすくなる。直すのは次の spec（試験軸に「有無の落差」を入れる）。

### 3. 外した2語の行き先 ―― ここを飛ばすと配点が消える

裸の「期末」「中間」を外すと**8箇所が未分類に落ちる**。未分類は画面にもログにも
出ず「内訳が取れていない科目」として静かに扱われるだけなので、**テストでは気づけない**。
受け止めるルールを同時に足した:

    ディベート                              → attendance   期末ディベート3・総合英語ほか10箇所
    達成度チェック|レベルチェック|アチーブメント  → exam         中間/期末達成度チェック4＋未分類だった12
    リポート                                → report       期末リポート1

**`達成度チェック` を quiz ではなく exam に入れた理由**（実測して決めた）:
語学科目の**定期の到達度試験**で、配点は25〜50%、「中間」「期末」を冠したものもある。
quiz 軸が測っているのは「毎回そのつど準備が要る」拘束（`_quiz_load`）で、
学期に数回の試験はそれではない。quiz に入れると
`フランス語初級I`（小テスト30 ＋ 中間35 ＋ 期末35）が「小テスト100%」になり
**74.4「標準」→ 31.8「重め」まで飛ぶ**。exam なら 74.4 のまま動かない。
「中間／期末」を冠した4箇所は元から exam なので、据え置きでもある。

### 4. 条件チップ ―― 3つとも増えただけで、抜けた科目は0件

    レポートのみ  482 →  508   「期末レポート」が試験から外れた
    出席なし     2170 → 2176   フランス語13(A)ほか。`レベルチェック（春夏学期）`が未分類で
                               内訳が最後まで読めず**チップから外れていた**のが解消
    小テストなし 5939 → 5953   フランス語14(A)ほか。`達成度チェック`が同じ理由

`tools/test_conditions.py` の期待値を理由つきで更新した。
**見るべきは数字が変わったことではなく「抜けた科目があるか」**（-0 かどうか）。

### 5. 何をしていないか

- **未分類はまだ 705箇所 / 約500科目。**（この PR で18箇所だけ回収した）
  中央値で**35%の配点が消えたまま**で、50%以上消えている科目が約195件ある。
  族ごとの内訳と、判断が要る2つ:
      宿題・提出物112 → report で良さそう
      授業内活動74   → attendance で良さそう
      予習・復習53   → **既存の4軸のどれでもない**（授業時間外の負担）。要判断
      実習・研究47   → 医学部・看護の実習科目。report か新概念か。要判断
      参照文65（`下記評価基準`32・`補足情報参照`・`英文シラバスをご参照ください。`8）
                    → **これは分類してはいけない**。評価成分ではなく「表がここに無い」
                      という意味なので、未分類のままが正しい挙動
      一点物357      → モンゴル語 `даалгавар`・スワヒリ語 `Kazi`・デンマーク語など
                      語学科目の原語表記が中心。長い尾
- **複合項目「その他（A、B、C）」型 延べ180箇所も手つかず。**
  最大が `その他（レポート、課題提出、小テスト、発表、学習への参加度）` **120件**で、
  「小テスト」が先に当たるので**5類ぜんぶの配点が小テストに入っている**。
  1項目を複数バケツへ按分する仕組みが要る

### 6. 罠

- **ルールから語を外すときは、外した後どこへ落ちるかを全件シミュレーションしてから外す。**
  `eval_raw` を全件なめる使い捨てスクリプトで先に見る。テストは未分類を検出しない
- **受け皿のバケツは「意味が合うか」で選ぶ。件数が合えばいいのではない。**
  `達成度チェック` を quiz に入れれば未分類は0になるが、`_quiz_load` が意味しているのは
  「毎回の拘束」なので、学期2回の試験を入れると科目が2バンド飛ぶ。実測してから決める
- `data/courses.json` は gitignore。**ルールを変えたら `tools/rebucket.py` を流す**
  （HTML は要らない）。`build.py --rescore` が焼き直すのは built ファイルだけ

---

## 2026-09-16 ｜ v1.2 を切った（配点でしぼれる・時間割コード）｜ Claude → 次の人

`docs/version-pending.md` に溜まっていた14件を `web/assets/version.js` の `RELEASES` 先頭へ
1件の版として移し、仮置き場を空にした。`new` を含むので MINOR（1.1.1 → 1.2）。

### 1. 何が動く状態か

    node tools/test_version.mjs     # ✓ 版: v1.2, v1.1.1, v1.1, v1.0

並びは過去の版に合わせて new → improve → fix。

### 2. 何をしていないか

- **LINE の門（#139：友だち追加しないと絞り込み・配点・マイページが使えない）は載せていない。**
  本番では有効（`/api/me` が `configured:true`）だが、wang の判断で v1.2 からは外した。
  **載せ忘れではない**ので、次の版で扱うなら改めて wang に聞くこと
- 仮置き場の文案のうち2件を、wang の承認のうえで現状に合わせて直した：
  時間割コード（「詳細からコピー」→「コードの右の『コピー』」。#142 で詳細の横条を外したため）、
  詳細を短くした件（「口コミを一覧側に」→「読む・書く・時間割のボタンを一覧側に」。
  9/10 に口コミの集計が詳細へ戻っているため）

### 3. 次の人が最初にやること

とくに無し。

### 4. 踏んだ罠

- 仮置き場の文案は**書いた時点の画面**の説明なので、版を切るまでに後の変更で古くなる。
  移す前に、1件ずつ今の本番と突き合わせること（今回2件ずれていた）

---

## 2026-09-15 ｜ 時間割コードのコピーを「科目名の下の行」へ移す＋その行を13pxに ｜ Claude → 次の人

wangから2点。①科目名の下の行（曜限・教員・キャンパス・区分・コード）の字が小さい、
②前日に入れた「詳細の全幅コピーチップ」は要らない、コピーはコードの右に文字で置く。

### 1. 何が動く状態か

    cd .worktrees/koanmeta/web && python3 -m http.server 8206 &
    node ../tools/test_koan_code.mjs http://localhost:8206     # OK 20 checks

- `.meta` を 12px → `var(--fs-sm)`（13px）・`line-height:1.6`
- コードの右に `⧉ コピー`。押すと `✓ コピー済`（太字）に1.6秒だけ変わる
- `.dActs` の全幅チップ（`.codeChip`）は HTML も CSS も撤去

### 2. 何をしていないか

- **押せるのは「⧉ コピー」の文字だけ。数字は押せない**（押せばカードが開く）。
  行全体を押せるようにすると、一覧カードでは `.head`（role="button"）の中なので
  「カードを開こうとして数字に当たり、開かずにコピーされる」が起きる
- コピーの手応えを「コピーしました」にしていない ―― `⧉ コピー` より数文字長く、
  その1.6秒だけ押せる面が広がる。`✓ コピー済` なら幅がほぼ変わらない
- 390px では `.meta` が3行に折り返す科目がある（13px にした副作用）。
  実機では見ていない

### 3. 次の人が最初にやること

とくに無し。

### 4. 踏んだ罠

- **`.head` の中央は、科目によってちょうどこの「コピー」に重なる**（1280px・
  先頭カードで実測）。`tools/test_favorite.mjs` と `test_inspector_center.mjs` が
  `.head` の中央クリックでカードを開いているので、当たり判定を広げすぎると
  この2本が落ちる ―― 落ちたら当たり判定を疑う。テスト側は直さないこと
- 委譲は **capture 段**（`addEventListener(..., true)`）。バブリングだと
  `.head` の `onclick` が先に走ってカードが開いてしまう
- `.meta` の区切り「・」は `span+span::before` だった。PCの右ペインだけ
  コピーが `<button>` になるので、`.meta>*+*::before` に変えてある

---

## 2026-09-14 ｜ 各科目に時間割コード（KOAN の6桁）を表示 ｜ Claude → 次の人

wangから「KOAN にある授業コードを全部の科目に付けてほしい」。
データ側は既に揃っていた ―― `courses.built.json` の `id` がその6桁そのもので、
7,906件すべてに入っていて重複ゼロ（`koanUrl()` も同じ値を `j_cd` に渡している）。
なので **scrape / build.py / score.py は一切触らず、表示だけ**を足した。
呼び名は KOAN の画面と同じ「時間割コード」に統一（LINE bot が出していた
「授業コード」もこちらへ寄せた）。

### 1. 何が動く状態か

    cd .worktrees/koancode/web && python3 -m http.server 8203 &
    node ../tools/test_koan_code.mjs http://localhost:8203     # OK 19 checks

出るのは5か所：

- **一覧カード**の `.meta`（曜限・教員・キャンパス・区分の後ろ）。素のテキスト
- **詳細**の `.dActs`、KOAN リンクの真上に `時間割コード 135312 ⧉コピー` のチップ。
  押すとクリップボードへ入り、1.6秒だけ「コピーしました」に変わる
- **マイページ**：時間割のマス（科目名の下に9px）・科目ピッカー・お気に入り・時間割外の行
- **口コミ**：時間割外の科目セレクタと、モーダルの科目セレクタの選択肢末尾
- **LINE bot**：既にあった行の呼び名だけ変更

検索も通る（`#q` に `135312`）。API モードも同じ：

    python3 server.py --port 8205
    curl -s --get --data-urlencode "q=１３８５３１" localhost:8205/api/courses   # → 1件

### 2. 何をしていないか

- **一覧カードからは直接コピーできない**（見えるだけ）。`.head` が `role="button"` なので、
  中に押せる要素を置くと入れ子になる（`.favBtn` を外に出してあるのと同じ理由）。
  一覧からもコピーさせたいなら、チップを `.cardActs` の4つ目に置く形になる
  ―― 390px で「口コミN件を読む／✎／＋時間割」に並ぶと詰まるので、やるなら要デザイン判断
- **口コミページの2つの検索窓はコードで引けない**（`r.title.includes(q)` のまま）。
  選択肢にコードは出るが、検索語としては科目名だけ。直すなら kuchikomi.js の
  `extraCandidates()` と `renderModalSubjectOptions()` の2か所
- コード検索の下限は**数字3桁**（`matchesQuery` / `_matches_query`）。「1」で数千件
  当たって科目名の検索が潰れるのを避けるため。1〜2桁で引きたい要望が出たら要相談
- `tools/test_kuchikomi_modal.mjs`（「詳細に .rv が残っている」）と `tools/smoke.mjs`
  （POST 501）は**この変更の前から落ちている**。main の checkout で同じ結果を確認ずみ
  ―― 前者は 2026-09-10 に詳細へ口コミ集計を出した仕様変更にテストが追いついていない、
  後者は `python3 -m http.server` が POST を持たないだけ（`server.py` なら通る）
- スマホ実機では見ていない（390px のスクショのみ）

### 3. 次の人が最初にやること

とくに無し。版（右下のバージョン表示）に載せるかは wang に確認中。

### 4. 踏んだ罠

- **`.meta` の行は2か所ある** ―― 一覧カード（`card()`）とPCの右ペイン
  （`showDetail()` の `.inspectorHead`）。片方だけ直すと、PC でだけコードが
  出ない状態になる。`grep -n 'class="meta"' web/assets/app.js` で2件出るのが正
- **チップの委譲先は `document`**。`#list` に付けると PC の `#inspector` に出た
  チップが死ぬ（`.favBtn` / `.ttAddBtn` が `#list` 委譲なのは、あちらが
  カードの中にしか出ないから。同じ形を真似すると外す）
- `navigator.clipboard` は **secure context でないと存在しない**。本番は https だが、
  チームが確認に使う `http://<LAN IP>:8000` では丸ごと無い。textarea +
  `execCommand("copy")` のフォールバックを付けてある
- 検索を直すときは **`app.js` の `matchesQuery` と `server.py` の `_matches_query` が対**。
  静的モードと API モードで結果が食い違うと、同じ URL を開いた2人の画面が変わる

---

## 2026-09-14（つづき）｜ カルーセルの見た目調整＋ダークモード対応 ｜ Claude → 次の人

直前の項目（画像スライドショー化）に対する松下さんからの一連のフィードバックをこの1本にまとめて記録する。
やり取りの中で `/design`（Claude Design キャンバス）で3案を見せ、**案C「背景で1枚にまとめる」**を選んでもらった。

### 1. 何が動く状態か

    python -m http.server 8123 --directory web

`http://localhost:8123/about.html` の「ラクハンの強み」で確認できる変更点：

- 画像1枚ごとに **グレー地のパネル＋白い角丸カード**（`.strFig` に `background:var(--dim)` と
  `padding:var(--sp-3)`）。1〜5枚目すべて同じ地に統一（以前は画像だけがカードいっぱいに敷かれていた）
- 5枚目だけ画像2枚を横並び・半分幅ずつ（`.strFigSplit`）。2枚とも 544×720 に揃えてあるので高さが揃う
- **ダークモードでは、ダークモードで撮った別のスクショに差し替わる**（`<picture><source
  media="(prefers-color-scheme: dark)">`）。ライト版のスクショをそのまま暗い地に置くと
  「全部真っ黒」に見えたための対応。オレンジのスコア・緑の口コミ・グラフの色は暗地でも
  ちゃんと目立つことを実機で確認ずみ
- 矢印・ドットとカードの間の余白を詰めた（`--sp-5`→`--sp-3`）

変更・追加したファイル：

- `web/about.html` ― 各スライドの `<img>` を `<picture><source>...<img></picture>` に変更（ダーク版切替）。
  5枚目のキャプションを「あなたの学年・学部学科・好みから探せます」に更新
- `web/assets/about.css` ― `.strFig` のパネル地、`.strFigSplit` の並び、`.strCtrl` の余白を調整
- `web/assets/strengths/` ― 各スライドのライト版に加え `*-dark.png`（同じ構図をダークモードで撮り直したもの）を追加。
  5枚目の右側画像は「学年（1年選択）・全学部共通の区分でしぼる（閉じた状態）・学部からさがす（基礎工学部・学科を選ぶ）」
  という松下さん指定の範囲で撮り直し済み

### 2. 何をしていないか

- **PR はまだ作っていない**（このあと作る。松下さんから「本番に反映したい、PRは挟んで」と指示ずみ）
- PR 前に流す一式（`build.py` ・6本の `test_*` ・`tools/shots.mjs`）はこのあと実行する
- 版（バージョン＆最新機能）に載せるかどうかの最終確認はまだ。最初の実装時に一度「【版に載せる？】」を
  出したが、その後何度も内容が変わっているので、PR を出す前後で松下さんに改めて確認すること
- **`web/assets/app.js` に、このタスクと無関係な未コミットの変更が残っている**
  （`facH` の見出し文言を「学部からさがす」→「学部学科からさがす」に変える1行。誰の変更か・
  いつ入ったかは不明 ―― 少なくとも origin/main には無い）。今回のコミットには含めていない。
  松下さん本人か他のセッションの作業中のものである可能性があるので、**消さずにそのまま残してある**。
  気づいたら本人に確認すること
- ローカルの `main` が push 時点で **origin/main より19コミット遅れていた**ので、`main` には
  コミットせず `feat/matsushita-about-strengths-carousel` ブランチを切って作業した

### 3. 次の人が最初にやること

    python -m http.server 8123 --directory web

`about.html` の「ラクハンの強み」を、ライト・ダーク両方、5枚とも確認。ダークモードは
OS／ブラウザの配色設定をダークにするか、ブラウザの devtools で `prefers-color-scheme: dark` を
エミュレートすると見られる。

### 4. 今回踏んだ罠

- **`<span>` や `<picture>` は既定で `display:inline`。中に `display:block` の `<img>` を入れて
  `width:100%` を指定しても、その 100% の基準（containing block）は inline の親を素通りして
  もっと外側の block 祖先になる。** 上下の padding は inline のまま効くのに、左右の padding だけ
  効かない、という形で発覚した（本人指摘）。`.strFig` と `.strFig picture` の両方に
  `display:block` を足して直した。同じ罠にもう一度落ちたので、次に画像まわりのラッパー要素を
  足すときは最初から `display:block` を疑うこと
- **Playwright の `page.screenshot({clip})` は、要求した範囲がビューポートの高さを超えていると
  黙ってビューポート内に収まる分だけ撮って終わる**（エラーにならない）。ダークモード版の
  「学年・学部」画像を撮ったとき、viewport の高さを他のショットと同じ 1400px のままにしていたら
  354px 分（画像の下半分＝学部セレクタごと）が欠けた状態で保存されていた。
  縦に長い範囲を撮るときは viewport の高さを余裕を持って（今回は 2000px）確保すること
- **このセッションのブラウザツールは、同じ URL の画像を強くキャッシュする。** 同じファイル名で
  中身だけ差し替えても、既存タブはおろか「新しく開いたタブ」でも古い画像が出続けることがあった
  （`fetch(url, {cache:'no-store'})` で中身が更新されていることは確認できるのに、`<img>` 要素は
  古いまま）。本当に新しい内容を目で確認したいときは、一度も同じオリジンを開いたことのない
  真っさらなタブを使うか、`img.src` にクエリを足して強制的に再取得させること。
  ―― これは開発中の確認だけの問題で、実際の利用者のブラウザには影響しない（利用者はこの画像を
  古い版で見たことが無いので、通常のキャッシュ動作で新しい画像を取得する）

---

## 2026-09-14 ｜ About「ラクハンの強み」を画像スライドショーに（実画面のスクショ5枚）｜ Claude → 次の人

松下さんから「aboutページの『ラクハンの強み』を、参考サイト（KULMS+ の『主な機能』）みたいに
画像をスライドしながら紹介する形にしたい」との依頼。画像は「実際の画面のスクショを撮って使う」で
確認を取ってから着手した。

### 1. 何が動く状態か

    python -m http.server 8123 --directory web   # または web-static

about.html の「ラクハンの強み」が、テキスト箇条書き5行から、実際の画面のスクリーンショット5枚を
横スクロール（scroll-snap）で送れるカルーセルに変わった。矢印（‹›）とドット5個で操作、キーボードの
←→でも送れる。デスクトップ・スマホ（375px）・ダークモードで目視確認ずみ。画像は本番サイト
（https://rakuhan.nocode-sol.co.jp）を Playwright のヘッドレスブラウザで実際に撮影したもの
（4枚目「KOANへ1タップ」だけは、科目タイトルと KOAN ボタンの2枚を「…」でつないだ合成画像。
理由は下の「踏んだ罠」）。

変更・追加したファイル：

- `web/about.html` … 「ラクハンの強み」の `<ul>` を `<figure>` 5枚のカルーセルに置き換え。
  `<head>` に `about.css`、body 末尾に `about.js` を追加
- `web/assets/about.css`（新規）… カルーセルの見た目だけ。既存の `.prose h2/p` は触っていない
- `web/assets/about.js`（新規）… 矢印・ドット・←→キーの操作。scroll-snap に乗せているだけなので、
  指でのスワイプ自体はブラウザ標準の挙動
- `web/assets/strengths/`（新規、5ファイル計412KB）… 本番サイトの実スクショ
  （`all-courses.png` / `no-login.png` / `no-review-score.png` / `koan-link.png` / `faculty-filter.png`）

### 2. 何をしていないか

- `tools/shots.mjs` には追加していない ―― このカルーセルは「機能紹介用の説明画像」で、
  PR ごとに撮り直す対象（画面そのものの見た目）とは性質が違うと判断した。もし科目カードや
  詳細パネルの見た目が変わったら、この5枚は手で撮り直しが要る。撮影に使ったスクリプトは
  使い捨てで、`tools/` 配下にも保存していない（このメモの「踏んだ罠」に手順の要点だけ残す）
- 版（バージョン＆最新機能）に載せるか、松下さんにまだ確認していない
- PR を出す前に流す一式（`build.py` ・6本の `test_*` ・`tools/shots.mjs`）はまだ実行していない。
  今回の変更に関係しそうな4本（`test_tokens` / `test_web_split` / `test_layout` /
  `test_shell_inject`）だけ先に確認した ―― 全部 OK
- スクショ自体はライトモードの画面をそのまま使っている（枠の地はダーク対応済みだが、
  白い画像がダーク画面に浮く）。目視で許容範囲と判断したが、気になるならダーク版を別撮りする余地がある

### 3. 次の人が最初にやること

    python -m http.server 8123 --directory web

`http://localhost:8123/about.html` を開き、「ラクハンの強み」まで下にスクロール。矢印とドットで
5枚とも送れるか、スマホ幅（375px）とダークモードでも確認。

### 4. 今回踏んだ罠

- 本番サイトの絞り込みサイドバーに **`id="facSec"` が2箇所**ある（「全学部共通の区分でしぼる」と
  「学部からさがす」が同じ `<section id="facSec">` に同居している）。
  `document.querySelector('#facSec')` だと先に出てくる方（共通区分）を拾ってしまい、
  狙った「学部からさがす」のほうが撮れなかった。見出しのテキストで要素を特定して回避した
- Playwright の `element.boundingBox()` はページの絶対座標ではなく「今のスクロール位置から見た
  ビューポート座標」を返す。折り返し前の位置のまま画面外の要素を `page.screenshot({clip})` に渡すと
  `Clipped area is either empty or outside the resulting image` で落ちる。
  `scrollIntoViewIfNeeded()` してから座標を取り直すこと
- 詳細パネルの「成績評価の内訳〜口コミの集計」を丸ごと撮ると、KOAN ボタンへの導線が
  情報過多で埋もれた。科目タイトルの見出し部分と KOAN ボタン部分を別々に撮って、
  PIL 側で「…」を挟んで縦に合成する方式に変えた（`web/assets/strengths/koan-link.png`）

---

## 2026-09-11 ｜ 外国語学部・日本語専攻に専攻語の二段目セレクタを追加 ｜ Claude → 次の人

wangから：外国語学部は専攻語ごとに一つ別の言語を学ぶ（例：日本語専攻の人も中国語を履修する）。
「日本語専攻」を選んだときだけ、専攻語セレクタの隣に半分幅のもう一つの専攻語セレクタを出し、
選んだ言語の専攻語科目（＝その言語専攻の学生と同じ科目）をそのまま出すようにした。
wang承認済み・PR経由でmain にマージ済み。

### 1. 何が動く状態か

    cd .worktrees/fs-lang2/web && python3 -m http.server 8199 &
    node ../tools/test_fs_lang2.mjs http://localhost:8199

学部＝外国語学部 → 専攻語＝日本語 を選ぶと、専攻語セレクタの右に「専攻語を選ぶ」が
半分幅で並んで出る（`.trackRow.split`）。中国語を選ぶと、直接「専攻語＝中国語」を
選んだ場合と**完全に同じ一覧**になる（テストで件数・IDとも一致を確認）。
API モード（`server.py` の `/api/courses`）にも `track2` パラメータとして同じ手順で入れた
（静的モードの `effectiveTrack()` と同じロジック）。学部を変える／専攻語を日本語以外に
変えると `state.track2` は捨てられ、セレクタも隠れる。

### 2. 何をしていないか

- 言語の選択肢は `fac.tracks`（`requirements.json` の外国語学部 tracks）から
  日本語自身（`fs_lang:R`）を除いた24件そのまま。除外リストなどは無い
  （実際の学部規程で選べない組み合わせがあるかは未確認だが、wang確認済みのため実装通り）。
- スマホ幅での見た目は目視していない（select 2つを横並びにしただけなので、
  文字が長い言語名で詰まる可能性はゼロではない）。
- `tools/check_division_ui.mjs` は今回の変更前から同じ場所でタイムアウトして落ちる
  （`git stash` して確認済み・別件）。今回のテストはこれとは別に `tools/test_fs_lang2.mjs`
  を新規で書いて通した。

### 3. 次の人が最初にやること

とくに無し。動作確認したいときは①のコマンドで。

### 4. 踏んだ罠

- `#facSec select{width:100%}` が既存であるおかげで、新しい select にスタイルを
  1行も足さずに済んだ。ラッパーに `display:contents` を使い、`.split` が付いた
  ときだけ `display:grid;grid-template-columns:1fr 1fr` にする形にすると、
  他の学部（トラック1個 or 0個）の見た目に一切影響しない。
- フィルタ側は `state.track` を直接見ている箇所（UIの選択状態表示）と、
  実際の絞り込みに使う箇所を混同しないよう `effectiveTrack()` を1つ作って
  `queryLocal()` からだけ呼ぶ形にした。UI表示側（`tsel.value = state.track` など）は
  そのまま日本語専攻を指し続ける必要がある。

---

## 2026-09-16 ｜ 条件のリセットボタン（置き場所を作り直した）｜ Claude → 次の人

9/11 に保留したリセットを、**置き場所を変えて作り直した。** 保留の原因だった
huaqianshue さんへの確認は**要らなくなった**（取り決めに触らずに済んだため）。

### 1. 何が動く状態か

    cd web && python3 -m http.server 8177 &
    node tools/test_reset.mjs http://localhost:8177

ブランチ `feat/hayashi-reset`（`398b98d` = v1.2 から）。

  PC（768px〜）   … 「絞り込み」見出しの右
  スマホ（〜767px）… 学期の下（`.resetSp`）。幅いっぱい・タップ領域44px

戻すのは 検索語・空きコマ・条件チップ・配点・学年・学期・区分・学部・
専攻（track / track2）。**マイページの保存は消さない**（開き直すと学部・
学年はまた入る）。

`docs/version-pending.md` に3件入れた（リセット=new / 3列と濃淡=improve /
重複=fix）。**`RELEASES` へはまだ移していない** ―― 移すのは水曜の仕事で、
`new` が1件あるので次の版は 1.3（MINOR）。

### 2. 何をしていないか

- `RELEASES`（`web/assets/version.js`）は触っていない。pending に置いただけ。
- 本番には出ていない（PR まで）。
- `data/courses.json` が手元に無いので `web/data/courses.built.json` を
  静的配信して確認した。`server.py` の API モードは踏んでいない。

### 3. 次の人が最初に打つコマンド

    git fetch origin && git checkout feat/hayashi-reset
    npm install && npx playwright install chromium   # node_modules が空なら
    cd web && python3 -m http.server 8177 &
    node tools/test_reset.mjs http://localhost:8177

### 4. 踏んだ罠

- **リセットを条件チップより「上」に置くと、押した瞬間にチップが全部ずれる。**
  9/11 版は見出し行に置いたので、行が生まれてチップ6個が下へ動いた。
  直したばかりの「押すと配置が変わる」を作り直すことになり、高さを固定する
  小細工が要った。**下に置けば小細工ごと消える。**
  置き場所を変えるだけで、他人の取り決めへの確認も不要になった。
  実装が込み入ってきたら、まず置き場所を疑う。
- **`activeFilterCount()` を出し入れの判定に使わない。** あれは「左カラムで
  押せるもの」だけを数える約束で、検索語と学部/専攻が入っていない。
- **`state.track2` を忘れない**（外国語学部の日本語専攻がもう1つ選ぶ言語。
  9/11 以降に増えた）。戻し漏れると学部だけ消えて専攻語が残る。
- **27コミット遅れていた。** その間に LINE ゲート（#139）と track2 が入って
  いた。作り直す前に `git fetch` して、触る範囲が変わっていないか見ること。

---

## 2026-09-11 ｜ 条件チップの並びと点灯／「あなたに合う」枠の重複／リセット（保留）｜ Claude → 次の人

林さんから3件＋2件の指摘。**3件は push 済み、リセットだけ返事待ちで止めてある。**

### 1. 何が動く状態か

    cd web && python3 -m http.server 8144 &
    node tools/test_conds_layout.mjs http://localhost:8144   # 条件チップの並びと点灯
    node tools/test_picks_dedup.mjs  http://localhost:8144   # 「あなたに合う」枠の重複

ブランチ `feat/hayashi-conds-picks` → **main にマージ済み（本番に出ている）**。
途中で main が7件進んだ（#134 レポート軸の割合ベース化＋データ焼き直し）ので、
取り込んでから新しいデータで全テストを流し直してある。

- **b19c5d7 条件チップを3列×2行に固定し、含まれている側を淡く出す**
  「レポートのみ」は試験・出席・小テストの3軸を 0% にするので、1軸だけ見る
  「出席なし」「小テストなし」も同時に光っていた。押した1つは `.chip.on`、
  含まれて点いている側は `.chip.on.imp`（`--brand-soft` の淡い地）に分けた。
  **絞り込みの中身は変えていない** ―― 実際に出席0%で絞れている以上、
  消灯させると画面が嘘をつく。並びは `flex-wrap` → `grid` 3列固定。
- **6231d1e 「あなたに合う」枠に出した科目を下の一覧から外す**
  枠の3件がすぐ下の一覧にもそのまま並んでいた。**全ページから外す**。

### 2. 何をしていないか

- **リセットボタンは未コミットのまま手元にある**（`web/index.html`・`app.css`・
  `app.js` の未コミット差分と `tools/test_reset.mjs`）。動作は全部OKだが、
  スマホで `.railHead` を出す必要があり、これが huaqianshue さんの取り決め
  （`tools/test_rail_toggle.mjs:219`「スマホ幅で条件欄の見出し行が出ている」）に
  当たる。**本人の返事待ちで止めている。**
- **版に載せるかが未決**（判定②と④、林さんの回答待ち）。決まったら
  `docs/version-pending.md` か `web/assets/version.js` に入れる。
- `data/courses.json` が手元に無いので、`web/data/courses.built.json`（7,906件）
  を静的配信して確認した。`server.py` 経由の API モードは踏んでいない。

### 3. 次の人が最初に打つコマンド

    git fetch origin && git checkout feat/hayashi-conds-picks
    npm install && npx playwright install chromium   # node_modules が空だった
    cd web && python3 -m http.server 8144 &
    node tools/test_conds_layout.mjs http://localhost:8144

### 4. 踏んだ罠

- **PC では「名前＋件数」を横一列に置けない。** 条件欄はレールの中で 240〜280px
  しかなく、3で割ると1枠 79px。`font-size` を 10px まで縮めても 95px 要る。
  件数を名前の下に落として初めて3列が成立した。**目分量で決めず実測すること。**
- **「条件があるときだけリセット行を出す」は罠。** 条件を1つ押した瞬間に行が
  生まれ、下の条件チップ6個が全部ずれる。**直したばかりの「押すと配置が変わる」を
  別の形で作り直すことになる。** 行は常に置いて高さを固定した。
- **仮マージの警告は真に受けない。** 他ブランチとの衝突を見たら14本で警告が出たが、
  全部「そのブランチが元々 main とぶつかっている」既存分だった。
  `merge-tree origin/main <br>` を基準に差を取って初めて「自分が増やした分は0」と
  分かる。基準を取らずに読むと、無関係な衝突を自分のせいだと誤診する。
- **push だけでは本番に出ない。** 本番は `main` から作られる。ブランチを push した
  時点で「反映されていない」と言われたが、不具合ではなくマージ待ちだった。
  公開中の JS を `curl https://rakuhan.nocode-sol.co.jp/assets/app.js | grep <目印>`
  で見れば、出ているかどうかが1行で分かる。
- **`test_sort` と `check_division_ui` は前から落ちている。** 自分の変更のせいかは、
  変更を `git stash` して同じテストを流せば1分で切り分けられる（今回そうした）。
  `test_sort` はその後 OK になったので、データ依存で揺れる。**別件として未解決。**
- 学部の値は `engineering` などの key で、画面の「工学部」は label。
  テストに label を書くと `<select>` が既定のままになり、直っているのに落ちる。

---

## 2026-09-10 ｜ 口コミの一言を吹き出しにする（Claude Design で4案から選定）｜ Claude → 次の人

松下さんから「科目詳細欄の口コミの一言を、吹き出しみたいな感じにしたい」との依頼。
`/design` で実データ・実トークンに合わせた4案（上向き吹き出し／そっと囲む／チャット風／
強調カード）を並べたキャンバスを作って見せ、松下さんが**案2「そっと囲む」**を選んだ。

### 1. 何が動く状態か

    python server.py --port 8000        # または web-static（8123）

口コミが1件でもある科目を開くと、集計数字の下に灰色地（--dim）＋引用符（"）で
軽く囲んだ一言が出る。尻尾は無し。デスクトップ・スマホ・ダークモードいずれも
実際にブラウザで確認ずみ（値は computed style で --dim/--ink/--muted のダーク値と
一致することまで確認）。

変更したファイル：

- `web/assets/app.js` … `detailHtml()` の一言を `.pNote` ではなく新しい `.dQuote`
  で出すよう変更（`.pNote` は口コミモーダルの1件ずつ表示 `panelEntry` と共有の
  クラスなので、詳細側だけ変えるなら分けないとモーダル側の見た目も変わってしまう）
- `web/assets/app.css` … `.dQuote` を新規追加（`.rvf` のすぐ下）
- `tools/test_tokens.py` … CONTRAST に `.dQuote::before` の引用符
  （`--muted` on `--dim`、3.0）を追加。あわせて、2026-08-24 に一度実装され
  2026-09-07 に detailHtml ごと消えていた「口コミの吹き出し」（`--brand-soft` 地）用の
  古い登録2行を整理（1行は `.picksH`（推薦枠見出し）が今も使っているので改名して残し、
  もう1行は他に使い道が無いので削除）

### 2. 何をしていないか

- **Claude Design のキャンバスは公開したまま**（[Kuchikomi Bubble Options](https://claude.ai/code/artifact/00f7b6ca-fe00-41e6-8a6b-3bf2864eabfe)）。実装が終わったので消してよいが、次の人の判断に任せる
- 「そっと囲む」以外の3案（上向き吹き出し／チャット風／強調カード）はコードには残していない。キャンバス側にだけ残る
- 版（バージョン＆最新機能）に載せるかどうかは松下さんにまだ確認していない（このあと聞く）

### 3. 次の人が最初にやること

    python tools/test_tokens.py    # 115件通過（コントラスト72組）
    python tools/test_layout.py    # 21件通過

口コミ本文がある科目（例：135163 の月3・佐々木回、reviews.n=2）で `.dQuote` の見た目を確認。

### 4. 今回踏んだ罠

- **ローカルの `data/courses.json`（server.py が読む生データ）には本文入りの口コミが
  ほぼ無い。** `web/data/courses.built.json`（静的ビルド済み・build.py が焼いたもの）
  には83件ある。口コミの見た目を確認するときは `web-static`（8123）か、
  `courses.built.json` 側を見ること ―― `server-py`（8000）だけで試すと
  「本文入りの口コミが1件も無い」という誤った状態を疑うことになる
- **2026-08-24 に一度、ほぼ同じ「吹き出し」機能が実装されていた**（`--brand-soft`地・
  引用符・左下の尻尾）。2026-09-07 に口コミ節ごと detailHtml から外れて消え、
  そのとき tools/test_tokens.py の CONTRAST 登録だけ削除し忘れて残っていた
  （`git log -S"口コミの吹き出し"` で発見）。今回は同じ機能でもデザインが違う
  （dim地・尻尾なし）ので、そのまま復活はさせず、死んだ登録として整理した

---

## 2026-09-10 ｜ 科目詳細に口コミの集計を復元（wangさんの依頼、9/10 24時までの約束）｜ Claude → 次の人

Discord `#ラクハンーui＆design` 9/10 14:13、wangさんから「科目詳細に成績の内訳しか残っていない、
『口コミを読む』の部分と図2の部分も追加してほしい。口コミは一部でいいので上の数字が欲しい」との依頼。
松下さんに確認の上、「図2」＝wangさんが同じメッセージで添付した2枚目の画像（口コミモーダルの中身：
集計数字＋口コミ本文1件）と解釈して実装した。

### 1. 何が動く状態か

    python server.py --port 8000

ブラウザで科目を1件選ぶと、詳細パネル（PC=右カラム／スマホ=カード内）の
「成績評価の内訳」と「KOAN公式シラバスを見る」の間に「口コミ N件」の集計
（出席・授業中の課題・授業外の課題・テストの難易度・持ち込み・レポート）が出る。
本文がある口コミなら、その下に一言を1件だけ引用する。

変更したファイル：`web/assets/app.js`（`detailHtml()` に `reviewHtml()` 呼び出しと
本文1件の引用を復元）、`web/assets/app.css`（`.dSec+.dSec` の区切り線を復元）、
`tools/test_layout.py`（後述）。中身は既存の `reviewHtml()`（2026-09-07から未使用のまま
残っていた集計関数）をそのまま再利用しただけで、新しい集計ロジックは足していない。

「読む・書く」ボタンと「時間割に追加」は一覧カードの操作バー（`.cardActs`）に残したまま、
詳細側には出していない（2026-09-07の「同じ操作を画面に2つ並べない」判断は変えていない）。

デスクトップ（1280px）・スマホ（375px）の両方で目視確認ずみ（id=137199「現代の環境を考える」）。

### 2. 何をしていないか

- **本文を1件だけ引用する分岐が、実際の表示では未確認。** ローカルの実データで口コミが
  1件以上ある科目は id=137199 だけで、本文（note）が空だったため、集計数字の表示は
  確認できたが引用文（`「」`で囲む部分）は表示されなかった（条件分岐で正しく非表示になった
  だけで、バグではないはず）。本文入りの口コミがある科目で一度見てほしい。
- **`tools/test_reviews.py` が1件落ちている**（「実データの受講年が全件埋まっている」、
  対象 id=137199）。今回の変更とは無関係 ―― `reviews.load()` が読む実データ側の話で、
  口コミ運用（しゅんやさん担当）の欠損。直さず報告のみ。
- **`tools/test_index_gate.mjs` がこの環境（Windows / Git Bash）で実行できなかった。**
  `worker/index.js` を `import(path.join(...))` で読もうとして
  `ERR_UNSUPPORTED_ESM_URL_SCHEME`（Windowsの絶対パスは `file://` URL が必要）で落ちる。
  同じ立て付けの `test_favorite.mjs` `test_inspector_center.mjs` `test_rail_toggle.mjs`
  は正常に通っているので、このテストだけの環境依存の書き方の問題。今回の変更とは無関係。
- **「図2」の解釈は仮説。** wangさん本人には確認していない（このセッションはDiscord書き込み
  不可）。松下さんとは「9/10の2枚目の添付画像＝口コミモーダルの中身」で合意した上で実装したが、
  wangさんの意図と違っていたら手直しが要る。

### 3. 次の人が最初にやること

    python server.py --port 8000
    python tools/test_layout.py   # 21件通過（後述の assertion 変更込み）

ブラウザで口コミが複数件ある科目を開き、集計数字と引用文が両方出るか確認。

### 4. 今回踏んだ罠

- **`tools/test_layout.py` に「`detailHtml` に `reviewHtml` が残っていたら失敗」という
  assertion が残っていた。** 2026-09-07（口コミを一覧カードの操作バーへ移した時）の仕様の
  まま固定されていて、今回の意図的な仕様変更（集計だけ詳細に戻す）とぶつかって最初 NG になった。
  `panelBtn` / `ttAddBtn` / `reviewBtn`（＝ボタン。cardActs と重複する）はチェックを残し、
  `reviewHtml`（＝集計。対応するボタンが cardActs に無いので重複しない）だけ外した。
  テストを書き換えてバグを黙らせたのではなく、確認済みの仕様変更に追従させただけ。
- **`.dSec+.dSec` の区切り線 CSS が「`.dSec` は1個しかない」という前提で2026-09-07に
  削除されていた。** 今回 `.dSec` が2個（成績評価の内訳／口コミ）に戻ったので、同じルールを
  復元しないと2つのセクションの間に区切り線が出ない。

---

## 2026-09-09 ｜ 毎朝のアクセス速報が6日間死んでいた（原因と、二度と黙らせない手当て）｜ Claude → 次の人

本人から「ここ数日、毎朝の自動速報が来ない」。調べたら**一度も届いていなかった**
（9/3 16:28 の「8/26公開〜9/3のまとめ」は手で投げた1通で、日次速報ではない）。

### 1. 何が動く状態か

**復旧ずみ。** 9/9 09:35 に速報が実際に届いた。次は 9/10 08:00 JST。

原因は **`STATS_DISCORD_WEBHOOK` に失効した URL が入っていたこと**。それだけ。
cron もコードも最初から正しかった ―― Cloudflare の invocation 記録がそれを示す:

    09-05 23:00:29Z success / 09-06 23:00:27Z success
    09-07 23:00:24Z success / 09-08 23:00:26Z success

23:00 UTC ＝ JST 08:00。4日とも触発の24〜29秒後にきっちり1回起きて、`success` で終わっている。
**毎朝ちゃんと働いて、死んだ URL へ投げて、黙って終わっていた。**

黙れた理由は `runDailyTraffic` の最後の1行だった:

    if (!res.ok) console.error("stats webhook failed", res.status);   // ← 投げっぱなし

throw しないので invocation は `success` のまま。しかもこの Worker には
`[observability]` が無く、`console.error` はどこにも残らない。
**「0件でも黙らない」と書いてある同じファイルの、最後の一行に沈黙の穴が空いていた。**

このコミットで塞いだもの:

- `worker/traffic.js` … `!res.ok` で **throw**。waitUntil が reject し、Cloudflare 側に exception として残る
- `wrangler.toml` … `[observability] enabled = true`。**この Worker は今まで1行もログが読めなかった**
- `tools/test_traffic_report.mjs` … 「Discord が 404 を返した日に黙って成功しない」を固定（通過 69 件）

### 2. 何をしていないか

- **9/4〜9/7 ぶんの速報は再送していない。** 数字は消えていない（Analytics Engine に残っている）ので、
  必要なら `node tools/traffic_preview.mjs` で日付を変えて手で出せる
- 9/9 は速報が **2通** 出ている（09:35 と 09:40）。下の「罠」の一時 cron を消す前に2回鳴っただけで、
  中身は同じ 9/8 ぶん。片方は消してよい
- `[observability]` の無料枠の上限は確認していない。デプロイ後、Workers Logs が
  実際に読めるか一度見てほしい（このコミットが本番に出るまでは確認しようがない）
- webhook の URL そのものは secret なので**読み出せない**。「入っている値が正しいか」を
  後から検証する手段は今も無い。疑ったら入れ直すのが早い

### 3. 次の人が最初に打つコマンド

    node tools/test_traffic_report.mjs      # 通過 69 件
    node tools/traffic_preview.mjs          # けさ届くはずの本文（Discord へは送らない）
    node tools/stats.mjs                    # 生の数字（速報と一致するはず）

「けさ本当に cron が起きたか」を見る（このコミットが出たあとは Workers Logs のほうが早い）:

    ACC=f19094bcb2f9e95f95fc2b3eff1d01f0
    TOK=$(python3 -c "import re,pathlib;print(re.search(r'oauth_token\s*=\s*"([^"]+)"',(pathlib.Path.home()/'Library/Preferences/.wrangler/config/default.toml').read_text()).group(1))")
    curl -s -H "Authorization: Bearer $TOK" -H "content-type: application/json" \
      -d "{\"query\":\"{viewer{accounts(filter:{accountTag:\\\"$ACC\\\"}){workersInvocationsAdaptive(limit:100,filter:{datetime_geq:\\\"2026-09-09T22:59:30Z\\\",datetime_leq:\\\"2026-09-09T23:01:30Z\\\",scriptName:\\\"rakutan-db\\\"}){sum{requests}dimensions{status datetime}}}}}\"}" \
      https://api.cloudflare.com/client/v4/graphql

### 4. 踏んだ罠

- 🚨 **`wrangler secret put` は「最新バージョンが未デプロイ」だと必ず落ちる**
  （`Secret edit failed. You attempted to modify a secret, but the latest version of
  your Worker isn't currently deployed.`）。Workers Builds が PR のたびに未デプロイ版を作るので、
  **PR が動いている日はこの窓がほぼ常に閉じている**。今回も2回連続で弾かれた。
  → **secret は Cloudflare ダッシュボードの「変数と機密」から入れる。**
  あちらは現在デプロイされている版を基準に更新するので、バージョン競合の影響を受けない。
  ターミナルでやるなら「PR をマージ → 自動デプロイ完了を待つ → すぐ打つ」の順で走るしかない
- 🚨 **ダッシュボードに「cron を手で1回実行する」ボタンは無い。**
  2026-09-03 のメモ（このファイル内）にそう書いてあるが、今の UI には存在しない。
  今すぐ試したいなら **トリガー → ＋追加 で一時的に `*/5 * * * *` を足し、確認できたら消す**。
  **消し忘れると1日288通**チャンネルに流れる（今回2通で止めた）
- **`wrangler tail` は pty が無いと1行も出さずに黙る。** ファイルへリダイレクトすると
  「接続した」ことすら出ない。`script -q /dev/null npx wrangler tail --format pretty` で動く
- **疎通確認に `/` を叩いても tail に出ない。** サイトは
  `rakuhan.nocode-sol.co.jp` → **nginx** → `rakutan-db.wjy20050815.workers.dev` という経路で、
  nginx がトップページをキャッシュしていて Worker まで届かない。
  Worker が生きているかは `/line/health`（キャッシュされない）で確かめる
- **`wrangler dev --remote` はこの Worker では 403 を返して使えなかった。**
  代わりに `.dev.vars` に3つの値を書いて **ローカルの** `wrangler dev --test-scheduled` を起こし、
  webhook を `http://127.0.0.1:<port>` に向けると、本番と同じ経路（実データの SQL 込み）を
  Discord に投げずに丸ごと再現できる。今回の切り分けはこれで決まった
- **`~/.zshrc` の `CF_API_TOKEN` は Account Analytics 読み取り専用。** wrangler はこれを勝手に拾うので、
  デプロイ系・secret 系は全部 `Authentication error [code: 10000]` で落ちる。
  `env -u CF_API_TOKEN npx wrangler …` か、新しいシェルで `wrangler login`（OAuth）を使う
- **zsh の対話シェルは `#` をコメントとして扱わない**（`interactivecomments` が既定でオフ）。
  行末にコメントを付けたコマンドを人に渡すと `Unknown arguments: #, …` で落ちる
## 2026-09-07 ｜ 口コミモーダル（PR-1）最終レビューの修正波 ｜ Claude → 次の人

whole-branch final review が拾った指摘（虚偽化したコメント4件・未実装の
`aria-modal`・スコープが広すぎる高さの床・軽微ないくつか・テスト欠落・ドキュメント2件）
をまとめて直したタスク。PR-2（`/kuchikomi` の `?c=` 受け）はまだ手つかず。

### 1. 何が動く状態か

    python3 server.py --port 8794 &
    node tools/smoke.mjs http://127.0.0.1:8794
    node tools/test_index_gate.mjs http://127.0.0.1:8794
    node tools/test_kuchikomi_modal.mjs http://127.0.0.1:8794
    node tools/test_favorite.mjs http://127.0.0.1:8794
    node tools/test_inspector_center.mjs http://127.0.0.1:8794
    node tools/test_rail_toggle.mjs http://127.0.0.1:8794
    node tools/test_kuchikomi_relay.mjs
    node tools/test_version.mjs
    python3 tools/test_layout.py
    python3 tools/test_tokens.py                # 113件（口コミ件数の1組を削除。下記参照）
    python3 tools/test_shell_inject.py
    cd web && python3 -m http.server 8795 &
    node tools/test_kuchikomi_modal.mjs http://127.0.0.1:8795
    node tools/smoke.mjs http://127.0.0.1:8795   # 既知の POST /api/hit 501 のみ

全部 OK。主な変更：

- **虚偽化した4コメントを修正**（`reviewHtml`／`.ttAddBtn`委譲／`.pEntry`／Android戻る）
- **`.ttAddBtn`・`.favBtn` の委譲ループから `#inspector` を除去。** どちらも詳細
  （`#inspector`）にはもう出ないので、そちらへの委譲は死んでいた
- **`aria-modal="true"` に見合う最低限のフォーカス管理を実装。** `openPanel` で
  開く前のフォーカスを覚えて✕へ移し、`panelSetOpen(false)` で戻す。タブトラップは
  意図的に未実装（Esc がどこからでも閉じるので無くても迷子にならない、という判断）
- **`.rvBtn`/`.wrBtn.ghost` の `min-height:57px` をデスクトップ専用 `@media` に移動。**
  この床はデスクトップの等高要求（`--cardH`、`.workbench:has(#inspector:empty)`、
  1160px以上）のためだけのものだった。スマホは一度も等高を求められていない。
  **実測（390px）**：0件カード（131221）279.45px→259.25px（-20.2px）、
  プレビュー行つきカード（135312）257.375px→257.375px（不変）。
  **実測（1440px）**：両方とも279pxで不変（等高テスト20/20は変わらず通過）
- Esc の死んだ `.pList` 分岐を削除／`cardActsHtml` の `rkStore.inTimetable(c)` を
  1回にホイスト／`.cardActs` を `.favBtn` の後ろへ移動（タブ順修正、`.favBtn` は
  `position:absolute` なので見た目は無変化。実測で確認ずみ）
- `.rvBtn` 1行目に折り返し止め（`white-space:nowrap`等）を追加
- **44px のタップ領域の床（`.dActs` が定めるプロジェクトの床「44px を
  下回らせない」）は、`.cardActs` の3つの形すべてに敷き終わっている**
  （このタスクの中で3ラウンドかけて直した。経緯を残す）：
  1. まず `.wrBtn`（36×34）と `.cardActs .ttAddBtn`（約37px）に
     `align-self:stretch` を追加 ―― 隣の `.rvBtn` に床が無い形（下記3）を
     見落としたまま「82pxバー（口コミ2行）」だけ直して終えていた
  2. レビューの指摘で「口コミ0件（`.wrBtn.ghost`、バー約62px）」も
     44px未満のまま残っていたと判明し、`.wrBtn.ghost` に
     `min-height:44px` を追加（コミット `3209974`）
  3. さらに2巡目のレビューで「口コミがある（n>0）のに `notes` が空
     （本文が `publish:false` で全滅、または無投稿）」という**3つ目の形**が
     残っていたと判明。口コミがある141件中58件（41%）がこれで、PRの
     主要CTAである「読む」ボタンがまさに390px幅で44px未満だった。
     `.rvBtn`（幅を問わず常時効く）に `min-height:44px` を追加すると、
     `.wrBtn`/`.cardActs .ttAddBtn` は既存の `align-self:stretch` で
     自動的にこれへ従うので、直すのは `.rvBtn` の1行だけで済んだ
     （コミット `b3ba784`）
  **最終実測（390px）**：
  - 口コミ2行（135327/135312）：バー82.19px・3要素とも57.19px（不変）
  - 口コミ0件（131221）：バー61.8px→**69px**・`.wrBtn.ghost`/`.ttAddBtn`
    とも**44px**
  - 口コミ1行・notes空（135059）：バー61.8px→**69px**・`.rvBtn`/`.wrBtn`/
    `.ttAddBtn` とも**44px**
  **1440px は無変化**（`node tools/test_inspector_center.mjs` は一貫して20/20）
- `tools/test_tokens.py` の CONTRAST から「口コミ件数」行を削除（`.rvb` は
  既に廃止済みで、`--scale-light-text` on `--card` は現行 app.css のどこにも
  対応する組み合わせが無いと確認した）。あわせて、その調査で見つけた
  死んだセレクタ `.secH b`（旧「口コミ N件」見出しの `<b>` 用だったが、
  その `<b>` を持つ呼び出し元が2026-09-06に detailHtml から消えていた）を
  コミット `cebe4a3` で削除。ついでに `.detail`/`.secH`/`.dSec`/`.dActs`/
  `.compBar` 系/`.koanLink` を全件洗って、同じ条件（唯一の呼び出し元が
  消えたのに残っている）に当てはまるものが他に無いことも確認した
- `detailHtml` の `.dSec` に、`tools/test_favorite.mjs` が「詳細が描画された」の
  目印として待っていることのコメントを追加（固有スタイルが無く消されやすいため）
- `tools/test_kuchikomi_modal.mjs` に Esc／幕クリック／`.kBox` 内クリック非伝播／
  `#panelWrite` href の4アサーションを追加（390px・PC 両方）
- ドキュメント2件：設計書§5に共有リンク（PC）を閉じたときの挙動変化を追記、
  HANDOFF の矛盾（「既知エラー1件」と直後の「全部OK」）を解消、カード高さの数字を
  上の床スコープ変更に合わせて更新
- **`renderPage` 描画時間の実測（設計書のリスク表が約束していたが未実施だった分）**：
  `card()` の innerHTML 構築（50件・390px・main比較・25試行の中央値、1試行=20回反復の平均）：
  `main` 0.050ms → このブランチ 0.080ms（ノード数 883→1041、+158）。
  **意味のある変化ではない**（絶対値で+0.03ms、24枚/ページ描画1回あたり体感不能）

### 2. 何をしていないか

- **PR-2（`/kuchikomi` の `?c=` 受け）は未着手**（従来通り）
- 本番 Cloudflare Pages での `?c=` クエリ到達確認は前回から引き続き未確認
- 44pxのタップ領域の床は `.cardActs` の3形とも敷き終わっている（上記参照）。
  他に同種の穴（「2分類したつもりが実は3分類だった」）が残っていないか、
  `.cardActs` 以外の場所は今回は洗っていない

### 3. 次の人が最初に打つコマンド

    git log --oneline -11
    cat .superpowers/sdd/2026-09-06-kuchikomi-modal-plan-pr1/final-fix-report.md

### 4. 踏んだ罠

- `#inspector` に `.favBtn`/`.ttAddBtn`/`.cardActs` が本当に一度も出ないことは
  `showDetail`/`renderPage`/`appendCards` の呼び出し経路を全部追って確認した。
  見た目やコメントだけで「委譲先を消して大丈夫」と判断すると壊す
- 高さの実測は search ボックス（`#q`）で科目名にフィルタして1件に絞ると、
  その科目が「あなたに合う」推薦枠にも同時に載っていた場合 `.card[data-id=...]`
  が2つヒットする（推薦枠＋通常一覧）。`#list` の**直接の子**の方だけを見ないと
  誤った高さ（等高スタイルが効いていない推薦枠側）を拾う
- **「口コミあり／なし」の2分類で44pxの床を考えると1形見落とす。** 実際は
  「口コミ2行（notesあり）／口コミ1行（n>0だがnotesが空）／口コミ0件」の
  **3分類**。「口コミあり＝2行のはず」という思い込みで82pxバーだけ直して
  終えたのが1周目、「口コミなし」も直したので終わったと思ったのが2周目、
  実際は「口コミはあるが1行になる」形が残っていた。`.cardActs` に限らず、
  `notes` の有無で分岐するコードを触るときは「n>0 かつ notes 空」を
  必ず別枠で考えること

---

## 2026-09-07 ｜ 口コミモーダル（PR-1）の静的配信確認と数字の記録 ｜ Claude → 次の人

Task 1〜4（口コミを科目詳細から出し、一覧カードに「読む・書く・時間割」の操作バーを
足した変更）の直列最終タスク。**このタスクではコードは1行も変えていない。**
`docs/version-pending.md` に3行足し、この記録を書いただけ。

### 1. 何が動く状態か

    cd web && python3 -m http.server 8795 &            # 静的配信（＝本番相当・CAN_POST=false）
    cd ..
    node tools/test_kuchikomi_modal.mjs http://127.0.0.1:8795   # OK
    node tools/smoke.mjs http://127.0.0.1:8795                  # #fab 非表示を確認（既知エラー1件あり。踏んだ罠を参照）
    node tools/test_index_gate.mjs http://127.0.0.1:8795        # OK 37件
    curl -s -o /dev/null -w "%{http_code}\n" "http://127.0.0.1:8795/kuchikomi.html?c=135327"  # 200

    python3 server.py --port 8794 &                     # API モード（CAN_POST=true・全テスト用）
    node tools/smoke.mjs                 http://127.0.0.1:8794  # ✓ コンソールエラーなし
    node tools/test_index_gate.mjs       http://127.0.0.1:8794  # OK 37件
    node tools/test_kuchikomi_modal.mjs  http://127.0.0.1:8794  # OK
    node tools/test_favorite.mjs         http://127.0.0.1:8794  # OK 38件
    node tools/test_inspector_center.mjs http://127.0.0.1:8794  # ← URL必須（踏んだ罠）。通過20件
    node tools/test_rail_toggle.mjs      http://127.0.0.1:8794  # 通過32件
    node tools/test_kuchikomi_relay.mjs                         # 通過36件（内部で意図的にエラーを起こすテストなので、エラー文字列が出力に出るのが正常）
    node tools/test_version.mjs                                 # 100件すべて通過
    python3 tools/test_layout.py                                # 通過22件
    python3 tools/test_tokens.py                                # 通過115件（LINE友だち追加ボタンのコントラスト例外は既知・対象外）
    python3 tools/test_shell_inject.py                          # 通過47件

全部 OK（静的配信の smoke.mjs だけ既知エラー1件を出すが、これは
`POST /api/hit` が 501 になる `python3 -m http.server` 側の制約で、`main` でも
同じ場所で同じエラーが出る ―― 回帰ではない。踏んだ罠の項を参照）。
実測値（Task 3・4 で測定。このタスクでは再測定していない）：

- **詳細パネルの高さ：695px → 170px**（科目135327・幅390px）。これが今回のPRの目的そのもの
- **一覧カードの高さ増加（`main` 比・幅390px）――数字が2つある。先に +82px を見ること**：
  - 口コミ0件のカード（131221・全体の約7/8がこの型）：197px → 279px = **+82px**
  - プレビュー行つきのカード（135312）：203px → 257px = +54px
  - +54px だけを見ると実態を過小評価する。このベンチマークのカードはもともと2行の高い
    バリアントだったため。0件カードは2段階で伸びた ―― ①操作バーが付いた分、②全カードの
    高さを揃えるために操作バーの高さの床を上げた分

  **【2026-09-08 最終レビュー修正波で確定】** ここから2段階の追加修正が入った
  （詳細と経緯は上の「口コミモーダル（PR-1）最終レビューの修正波」を参照。
  この節は最終確定した数字だけを記録する。過去に「+62px」と書いていたのは
  下記②のうち44pxの床を敷く前の中間値で、すでに古い）：
  ②の `min-height:57px` はデスクトップの等高要求（`--cardH`・
  `.workbench:has(#inspector:empty)`、1160px以上）専用と判明したので
  `@media` 内へ移し、さらに0件カードの `.wrBtn.ghost`／`.ttAddBtn` に
  改めて `min-height:44px`（プロジェクトの44pxタップ床）を足した。
  この結果、0件カードの高さは**197px → 266px = +69px**（②を1160px専用に
  したことで一旦-20px、44pxの床を敷き直したことで+7px戻る）。
  プレビュー行つきのカード（135312）は元から2行分の内容で床を実質
  使っていなかったので**+54pxのまま不変**。

### 2. 何をしていないか

- **`/kuchikomi` の `?c=` 受け（PR-2）。** それまで ✎ は科目が選ばれていない状態で投稿
  ページを開く ―― いまヘッダの CTA を押したときと同じ状態
- **本番の Cloudflare Pages で `/kuchikomi?c=135327`（拡張子なし）が実際にクエリを保った
  まま届くかは、ここからは確認できていない。** ローカルで確認したのは静的配信
  （`python3 -m http.server`）で `kuchikomi.html?c=135327` が200で返り、クエリ文字列が
  ページに届くことだけ。**次の人が本番URLで1回開いて確かめること**
- コード自体は Task 1〜4 で完了済み。このタスクは確認と記録のみ

### 3. 次の人が最初に打つコマンド

    git log --oneline -5           # 直近のコミットを確認
    cat docs/version-pending.md    # 次の水曜に出す一覧（このPRの3行が末尾に入っている）

### 4. 踏んだ罠

- `tools/test_inspector_center.mjs` はURL引数なしだと既定でポート8798を見に行く。
  **別のポートでサーバーを立てているときは必ずURLを渡す** ―― 渡し忘れると死んだポートに
  繋ぎに行ってタイムアウトし、コードが壊れたように見える（今回のPRで実際に見逃されかけた
  回帰がこれ）
- `.head` に `role="button"` が付いているので、一覧カードに新しい操作を足すときは
  **`.head` の子ではなく兄弟に置くこと。** 子に置くとタップ判定が競合する
- `server.py`（ローカル開発サーバ）は `CAN_POST=true` になる。**本番は静的配信で
  `CAN_POST=false`** なので、投稿まわりの挙動は必ず `python3 -m http.server` で確かめる
  こと。`server.py` だけで確認して満足すると、本番で消えているはずのフォームが残っている
  ことに気付けない
- **`smoke.mjs` を静的配信で走らせると、`POST /api/hit`（analytics.js のページビュー計測）
  が501で1件エラーとして出る。** 今回のPRのせいではない ―― `main` ブランチでも同じ場所で
  同じエラーが出ることを確認済み。Python の `http.server` がPOSTを実装していないだけで、
  本番では `worker/index.js` が `/api/hit` を受けているので起きない。静的配信でsmokeが
  この1件だけを出しても回帰ではない（analytics.js に変更が無いことだけ確認すれば無視してよい）
---

---

## 2026-09-08 ｜ 表が空の科目に、シラバス本文の配点を出す ｜ Claude → 次の人

「政岡さんの HTML 待ち」になっていた3件を、**待たずに片付けた。**
KOAN の `campussquare.do` はログイン不要なので、**必要な137件だけ自分で取り直した**
（`scrape/koan.py` の `detail()`。delay は既定の2秒のまま。137件で約5分、失敗0）。
全7,906件を取り直したわけではない。

### 1. 分かったこと（137件の生HTMLで実測）

**② パーサは表を取りこぼしていない。** `grading()` の結果と、いま焼かれている
`eval_raw` を137件すべてで突き合わせて **不一致0件**。
`%` の無い列を落としている、ということは起きていない。
**表の合計が100%に届かない18件は、シラバスの表そのものが埋まっていない。** これで確定。

**① 表が使えない科目でも、配点は本文の `成績評価に関する補足情報` に書かれていることが多い。**

    137件中 補足情報あり 107件（うち配点の数字入り 63件）
      表が空          59件 → あり 37（数字入り 18）
      案内文だけ      50件 → あり 50（数字入り 40）
      合計<100        18件 → あり 14（数字入り  5）
      案内文まじり    10件 → あり  6（数字入り  0）

    人文地理学演習(003204)  表は空 →「授業で指示する課題類（80％）と
                                     授業での議論への貢献度（20％）で評価します。」
    仏教学講義(001617)     表は60% →「小課題3回（400字程度。各20点）と
                                     レポートでの問題設定能力や論理性（40点）」

**残り30件は補足情報も空。** ここは KOAN へのリンク以外に出せるものが無い。

### 2. 何が動く状態か

    python3 tools/merge_eval_note.py --raw data/raw_hosoku   # 実行済み・コミットに含む
    tools/test_*.py 19本すべて通過
    tools/test_eval_raw.mjs 静的103件 / API 全通過

- `scrape/parse.py` … `eval_note`（`成績評価に関する補足情報`・400字まで）を出力に足した。
  全件のHTMLが揃えば `python3 scrape/parse.py` が同じ値を入れる
- `tools/merge_eval_note.py`（新規）… HTMLを持っている科目だけ `eval_note` を足す。
  **既定の書き込み先は `web/data/courses.built.json`** ―― `data/courses.json` は
  取得した人以外だと共通教育1,112件ぶんしか無く、137件はほとんどが学部の専門科目で
  当たらない（実測：45件中2件しか当たらなかった）。`build.py --rescore` と同じ考え方
- `build.py` … `KEEP` に `eval_note` を追加。**これが無いと次のビルドで消える**
- `app.js` … 表が使いものにならないときだけ本文を出す。表が足りている科目には出さない
  （出すと帯と文章で配点が二重に見えて、どちらが正か分からなくなる）

**％を機械で拾って帯に足すことはしていない。** 「小課題3回（各20点）」のような
書き方が混ざっていて、拾い方を決めた時点でシラバスに無い解釈を足すことになる。
帯はあくまで表の写しで、本文は文章のまま別に出す。

### 3. 次の人が判断すること

- **これはシラバス本文を1フィールドぶん公開に載せる変更**。`build.py` の `KEEP` は
  「原文系は全部落ちる」方針で、`attendance_rule` などは載せていない。
  成績評価の話そのものであること・表が空の137件では他に出せるものが無いことから
  載せる判断にしたが、**気になるなら KEEP から外せば画面から消える**（1行）
- 政岡さんへの依頼は**まだ意味がある**。今回取ったのは137件だけで、
  残り7,769件の `eval_note` は入っていない。全件のHTMLがあれば
  `python3 scrape/parse.py` 一発で揃う

### 4. 罠

- **「HTMLが無いと分からない」は、たいてい「まだ取りに行っていない」だけ。**
  KOAN はログイン不要で、必要な科目だけなら5分で取れる。全件を持っている人を
  待つ前に、**要る分だけ取る**という選択肢を先に潰しておくこと
- `tools/merge_eval_note.py` の書き込み先を `data/courses.json` にすると、
  手元では137件中2件しか当たらない。**当たらないことに気づかず「補足情報が無い」と
  結論しかける**ところだった。全件が入っているのは built のほう
- `build.py` の `KEEP` に足し忘れると、次に誰かが `build.py` を流した瞬間に
  画面から消える。データを足したら KEEP も見ること

---

## 2026-09-07 ｜ 成績評価の内訳を、シラバスの文言そのままに変えた ｜ Claude → 次の人

本人指摘：タイ社会講義IIa の内訳が「レポート 50%」だが、KOAN の原文は
`学習への参加度35% / 発表30% / レポート・論文20% / 小テスト15%`。

はじめ「発表」を区分として足す方向で作ったが、**本人判断で方針を変えた**（同日）：

> 評価成分は全部シラバスに基づく。シラバスに test が無ければ書かない。数字もシラバスと同じ。
> **こちらで統合したり名前を付け替えたりしない。**

なので `evalCompHtml()` は `eval_raw`（KOAN の成績評価テーブルの行そのもの）を出す。
文言・数字・並び順すべてシラバスのまま。**採点側は一切触っていない。**

### 1. 何が動く状態か

    python3 server.py --port 8146
    tools/test_*.py 19本すべて通過
    tools/test_eval_raw.mjs：静的98件 / API86件 すべて通過（新規・シラバスとの一致を見る）
    tools/test_*.mjs：main と同じ 40/41（唯一の NG は環境要因。§4参照）

差分は表示層だけ（`web/assets/app.js` / `web/assets/tokens.css` / `tools/test_tokens.py`）。
`score.py` `scrape/parse.py` `tools/rebucket.py` は **main のまま1行も変えていない**。

- `app.js` … `evalCompHtml()` が `c.eval_raw` を読む。`EVAL_CATS`（4区分の対応表）は削除
- `app.js` … 「ここには書いていない」とだけ書かれている行を**灰色**にした（15種類・60箇所、
  うち49科目は帯がこれ1本だけ）。`補足情報を参照 100%` を成分と同じ色で塗ると
  「補足情報を参照という科目が成績の100%」に見える。**文言と数字はシラバスのまま**で、
  変えたのは色と、その下に出す注記だけ。本人判断・2026-09-07。
  🚨 `その他（レポート、課題提出、小テスト、発表、学習への参加度）` のような
  **中身を並べている行は成分**なので灰色にしない。似た21種類（`その他の課題`
  `出席カードへのふり返り記入` など）を全1,134種類に当てて目視で分けた。
  判定を増やすときは同じことをやること
- `score.py` / `app.js` … 一覧のカードの「判定不可」の理由文を**言い分ける**ようにした。
  内訳を直写しにしたことで、**詳細に内訳が4項目・合計100%で出ているのに、一覧のカードで
  「シラバスに成績評価の内訳が載っていない」と言う**状態になっていた（507科目）。
  実際に載っていない59科目とは別物なので、`eval_unclassified` の有無で分ける。
  **`score.py` で変えたのは文字列だけで、スコアは1点も動いていない**
  （`_unjudged_reason` は built に焼かれず、その場で組み立てられる。焼き直し不要）
- `web/about.html` … 「スライダーの数字はシラバスに書かれている割合そのもの」という
  説明が**この変更で嘘になった**ので直した。しぼり込みは今までどおり4区分に寄せた値を
  使うので、詳細の内訳（シラバス直写し）とは1対1で対応しない。その食い違いを先に書く
- `tools/test_eval_raw.mjs`（新規）… **凡例の文字列がシラバスの表と一字一句・一数字
  一致していること**を実ブラウザで突き合わせる。名前の言い換え・合算・按分・並べ替え・
  項目数の増減を全部落とす。**回帰を注入して落ちることを確認ずみ**（レポートと発表を
  合算する旧挙動を入れると 86件中10件が NG になる）。
  この種のズレは「画面には数字が出ている」ので目視でも既存テストでも気づけない。

  🚨 **API モードと静的モードの両方で流すこと。**

      python3 server.py --port 8149 &          → node tools/test_eval_raw.mjs http://127.0.0.1:8149
      (cd web && python3 -m http.server 8150) & → node tools/test_eval_raw.mjs http://127.0.0.1:8150

  **静的モードでしか踏めない科目がある。** server.py が配る `data/courses.json` は
  取得した人以外の手元では共通教育1,112件ぶんしか無く、そこに未分類の科目は**0件**。
  今回の変更の動機のど真ん中が API モードでは1件も踏めない。
  静的モードは `courses.built.json` の全7,906件を読むので踏める。
  科目は `?c=<id>` の深リンクで開く（タイトル検索は全角カッコなどの表記ゆれで外す）。
  踏んでいる2種類（実測）:

      4区分に1つも入らない   93科目 … eval_ratio が null。以前は内訳の欄そのものが出なかった
      4区分に一部しか入らない 414科目 … 落ちたぶんが灰色の「不明」に名前ごと消えていた

  旧挙動（4区分に振り分けて出す）を注入すると **94件中57件が NG** になることを確認ずみ
- `tokens.css` … `--comp-attendance` 等を **`--comp-1`〜`--comp-5` ＋ `--comp-gap` に改名**。
  🚨 色は種類ではなく**並び順**を指す。種類で名前を付けたままだと
  「`--comp-report` が『発表』を塗っている」状態になり、次の人が必ず踏む。
  KOAN の成績評価テーブルは**最大5列**なので5色で足りる（全7,847件で実測）

### 2. これで同時に消えた3つのズレ（全7,906件で実測）

    ① 発表がレポートとして出ていた
       「発表」の出現 延べ2,284回（単独の項目名では4番目に多い）。
       含む科目 2,579件（32.6%）・配点の中央値40%。
       **うち1,363件は report の中身が発表だけ**＝レポートは1本も無いのに
       「レポート」と表示していた（タイ社会講義Ia は 学習への参加度20% ＋ 発表80%）
    ② 期末レポート・期末課題が「期末テスト」として出ていた
       METHOD_RULES の試験ルールに裸の「期末」「中間」が入っているため。延べ172箇所。
       環境評価論は `期末レポート 100%` の1項目だけなのに「試験100%」だった
    ③ 振り分けられなかった項目が灰色の「不明」に消えていた
       723箇所 / 507科目。**中央値で35%の配点が名前ごと消えていた**（50%以上
       消えていた科目が195件）。予防看護学実習は「実習への取り組み＋実習の記録」で
       100%全部が消えていた

シラバスの行をそのまま出すので、3つとも起きようがなくなった。

### 3. 次の人が最初に知るべきこと ―― ここが一番大事

**画面のこの部分だけがシラバス直写しになった。採点・つまみ・条件チップは
今までどおり `eval_ratio`（4区分）を見ている。** 上の②③は**採点側にはまだ残っている**：

- `期末レポート 100%` の科目は、画面には「期末レポート 100%」と正しく出るが、
  **スコアの上では試験100%として扱われている**（`_exam_load` が効く）。
  条件チップ「レポートのみ」にも出てこない
- 未分類が残る科目は `evalKnown()` が false なので、つまみを1本でも動かすと結果から外れる。
  画面には配点が全部出ているのに絞り込みからは消える、という食い違いが起きうる

裸の「期末」「中間」を外す修正は**本人判断で見送っている**（「裸词不需要移除」）。
やるときは §5 の罠を先に読むこと。

### 4. 何をしていないか

- **`score.py` `scrape/parse.py` は 1行も変えていない。** バケツも METHOD_RULES も main のまま
- **複合項目「その他（A、B、C）」型は、シラバスがそう書いているのでそのまま出す。**
  最大が `その他（レポート、課題提出、小テスト、発表、学習への参加度）` 120件。
  表示としてはこれで正しい（シラバスの文言そのもの）が、**採点では「小テスト」が
  先に当たるので5類ぜんぶの配点が小テストに入っている**
- 項目名が長いものはそのまま折り返す。最長100字（`研究の実施（１００％）。研究成果を…`）。
  1,134種類あるので省略規則を作るとそれ自体が「言い換え」になる
- `tools/test_haiten_ui.mjs` の `既定で全件出ていない: 1112件` は**環境要因**。
  server.py が配る `data/courses.json` は手元では共通教育1,112件ぶんだけで、
  全所属7,906件は取得した人（政岡さん）の手元にしか無い。**main でも同じように落ちる**（実測）

### 5. 今回踏んだ罠

- **「システムの都合の分類」を画面に出していないか、まず疑う。** 今回のズレは3つとも
  「採点のために作った4区分を、そのまま学生に見せていた」ことが原因だった。
  振り分けは採点の都合であって、学生が見るべき事実ではない
- **ルールから語を外すときは、外した後どこへ落ちるかを全件シミュレーションしてから外す。**
  試験ルールから裸の「期末」「中間」を外す案を試した時点で、`期末ディベート`
  `達成度チェック` `期末リポート` の8箇所が未分類に落ちることが分かった。
  未分類は画面では灰色になるだけで**エラーにならない**ので、テストでは気づけない
- **色トークンに意味の名前を付けると、意味が変わったとき嘘になる。**
  `--comp-report` は導入時（2026-09-05）は正しかったが、内訳の出し方が変わった瞬間に
  「レポートの色で発表を塗る」になった。並び順の名前なら腐らない
- **`data/courses.json` は gitignore なので、本体では常に「焼かれた時点のバケツ」のまま。**
  `eval_raw` は生のまま入っているので今回の表示には影響しないが、
  `eval_ratio` を触る変更をするときは `tools/rebucket.py` を流してから画面を見ること

---

## 2026-09-07 ｜ 2列のとき ※ の行が1行ぶん切れていた ｜ Claude → 次の人

昨日 ※ の行を 13px に上げたら、**PC の2列レイアウトで下の行が消えていた**（本人指摘）。
原因は文字サイズではなく**置き場所**。`.bandNote` は `.reason` の中にいて、
`.reason` は 768px 以上で `-webkit-line-clamp:2` で切られる。13px にして折り返しが
2行になったぶん、はみ出した行がクランプに食われていた。

**実測（1280px・「統計学」で絞り込み・24枚）**

    直す前   24枚中 19枚で .reason が 表示46px / 実寸66px ―― 1行（20px）欠け
    直した後 24枚中  0枚。※ の行は2行ぶん 42px を全部出す

### 1. 何が動く状態か

    python3 server.py --port 8811
    tools/test_*.py 19本すべて通過（haiten_filter 49/49・layout・tokens ほか）
    tools/test_*.mjs ＋ smoke.mjs：下の2本を除いて全通過

- `app.js` … ※ の行を `.reason` の**外**へ出した（`.head` の grid に直接ぶら下げる）
- `app.css` … `.bandNote` に `grid-column:1/3`。詳細パネルでも同じクラスを使うが、
  あちらは grid ではないので無視される

### 2. 何をしていないか

- **版番号には載せていない**（本人判断・2026-09-07）
- `.reason` のクランプ（2行）はそのまま。理由文はこれまでどおり2行で頭打ち
- 2列時のカード下限 `--cardH:224px` は触っていない。`min-height` なので、
  ※ が2行になる科目は行ごと伸びる（切らない、という元の設計どおり）

### 3. 次の人が最初にやること

    git worktree list        # .worktrees/notefull が残っていたら remove

### 4. 今回踏んだ罠 ―― ここが一番大事

- **カード内の文字を大きくするときは、その要素がクランプの中にいないか先に見る。**
  `.reason` は「band チップ＋理由文」を2行で頭打ちにする箱で、※ の行はその同居人だった。
  字号だけ見ていると「PC で見えない」が再現できない（**スマホ幅では起きない**）
- **検証は「見えているか」ではなく「祖先の overflow に食われていないか」で測る。**
  最初 `.bandNote` の bottom を `.reason` の bottom と比べていたが、外に出した後は
  その比較自体が無意味になる。祖先を遡って `overflow!==visible` または
  `-webkit-line-clamp` を持つ箱からはみ出していないかを見るのが正しい
- `tools/test_haiten_ui.mjs`（「既定で全件出ていない: 1112件」）と `tools/test_onboard.mjs`
  （onboard ダイアログが click を遮る）は**この変更の前後で同じように落ちる**。
  前者は 7,906件の全データが要る検査で、worktree に置いた 1,112件では通らない

---

## 2026-09-06 ｜ ナビの隙間・マイページの強調・マイページのリード文削除 ｜ Claude → 次の人

本人からの依頼（スマホの実機スクショ付き）。3点だけ。**CSS 2ファイルと mypage.html の
1段落しか触っていない。** API・データ・スコア・JS は一切触っていない。

### 1. 何が動く状態か

    python3 server.py --port 8798                          # 別窓で
    python3 tools/test_layout.py && python3 tools/test_tokens.py
    python3 tools/test_web_split.py && python3 tools/test_shell_inject.py
    node tools/test_mypage.mjs http://127.0.0.1:8798        # OK 51 checks
    node tools/smoke.mjs        http://127.0.0.1:8798       # コンソールエラーなし
    node tools/test_inspector_center.mjs / test_rail_toggle.mjs / test_favorite.mjs / test_version.mjs

入ったのは3つ:

- **ナビ3項目の隙間を一段広げた**（app.css）。`--sp-3/--sp-4/6px` → `--sp-4/--sp-5/10px`。
  ただし **400px 以下は 6px のまま**。ここを広げると「口コミを書く」が単独で次の行へ落ちる
  （実測：3項目 243 + 口コミ 96 + 隙間3つ + 左右 32。隙間 10px は 401px から1行に収まる）。
  そのため `@media (min-width:401px) and (max-width:479px)` を1つ足した。
- **`.hdMy`（マイページ）を強調**（app.css）。`--on-dark-mid`→`--on-dark`、
  `font-weight:600`、`font-size` を `calc(var(--fs-hdr-sub) + 1px)`、枠を
  `--on-dark-line`(.34)→`--on-dark-strong`(.84)、現在地/ホバーは 1px のリング。
  **塗り（--brand）にはしていない**――塗ってよいのは1画面に1つ（＝口コミ）の取り決めを守った。
- **マイページのリード文を削除**（mypage.html / mypage.css）。「ここに残るものは、この端末の
  ブラウザの中だけにあります。サーバーには送っていません。」の `<p class="mpLead">` と、
  対応する `.mpLead` の CSS を消した。見出しが節に張り付くので `.mpTitle` の下余白を
  4px→24px（消したリード文が持っていた余白の引き継ぎ）。

### 2. 何をしていないか

- **版（右下のバージョン＆最新機能）には載せていない**（本人判断 2026-09-06）。
  判定は⑧（文言の微修正・ナビの隙間調整）と ④（見た目の改善＝9月の重要度の門で落ちる）。
- **`<meta name="description">` と `og:description` からも同じ一文を外した**（本人判断）。
  「この端末のブラウザにだけ保存できるページです。サーバーには送っていません。」→
  「自分だけの時間割・お気に入り科目・プロフィールをまとめておけるページです。」
  つまり **「端末内だけ・サーバーに送らない」という説明は、いまサイトのどこにも出ていない**。
  About か口コミ側で言い直すかは未判断。
- `tools/test_onboard.mjs` は落ちるが、**この変更の前（main の 04ef707）でも同じように落ちる**。
  今回の担当範囲外なので触っていない。

### 3. 次の人が最初に打つコマンド

    cd ~/Developer/rakutan-db && git diff --stat
    python3 server.py --port 8798    # 430px 幅（iPhone Pro Max 相当）で /about と /mypage を見る

### 4. 踏んだ罠

- **ナビの隙間は「好きな値」を置ける場所ではない**。`.navCta` が `margin-left:auto` で
  右端に居るので、広げたぶんは空きから取るだけ――に見えるが、390px では空きが **1px しかない**。
  実測せずに 6px→10px にすると、その幅だけ2行に落ちてヘッダが 100px→137px に伸びる。
  ここを触るときは必ず 320/360/375/390/414/430 の6点で行数を数えること。
- `app.css` / `mypage.css` に**裸の hex・rgba は書けない**（`tools/test_tokens.py` が落とす）。
  色を強めたいときはトークンを選ぶ。`--on-dark-strong` は既に CONTRAST に登録済みなので通った。
- app.css のコメントに書かれた実測値（「ロゴ360 + ナビ426 + マイページ93 ＝ 911px」など）は
  **この変更で古くなる**。949px / 981px へ書き換えた。次に幅を触る人はここも一緒に直すこと。

---

## 2026-09-06 ｜ 「口コミが3件そろうと出ます」を消し、※ の行に一本化した ｜ Claude → 次の人

カードの `情報不足` の横に出ていた

    判定に必要な情報が足りていません。口コミが3件そろうと出ます。

を**消した**。同じことを band の下の ※ の行（投稿への誘い）が言うので、
1枚のカードに口コミの話が二段で並んでいた。※ の行に一本化し、そのぶん
文字を 11.5px → 13px（`--fs-xs` → `--fs-sm`）に上げた。

### 1. 何が動く状態か

    python3 server.py --port 8801
    node tools/smoke.mjs http://127.0.0.1:8801            # ✓ コンソールエラーなし
    node tools/test_index_gate.mjs http://127.0.0.1:8801  # OK 37件
    python3 tools/test_haiten_filter.py                   # 49/49
    python3 tools/test_layout.py / test_tokens.py / test_shell_inject.py
    python3 tools/test_recommend_order.py / test_scoring_gate.py

- `score.py::_unjudged_reason()` … 「口コミ待ち」の枝だけ**空文字**を返す。
  待っても出ない2つ（内訳が無い／読み取れた%が足りない）は今までどおり文を返す
- `app.js::matchLocal()` … 静的モードも同じく空文字（片方だけ直さない）
- `app.js::bandNoteText(c)` … ※ の行を出す条件を広げた。`needs_review` だけでなく
  **「総合値がまだ出ず、その穴が口コミで埋まる科目」**にも出す
- `app.css` … `.bandNote` を `--fs-sm`（13px）へ

### 2. 何をしていないか

- **版番号（右下の「バージョン＆最新機能」）には載せていない**（本人判断・2026-09-06）
- `判定不可`（シラバスに内訳が無い科目）の文言は触っていない。※ の行が出ない科目なので、
  ここを消すと本当に何も言わないカードになる
- `/kuchikomi` への直リンクは相変わらず張っていない（カード見出しが展開ボタンでタップが競合）

### 3. 次の人が最初にやること

    git worktree list        # .worktrees/bandnote が残っていたら remove

### 4. 今回踏んだ罠 ―― ここが一番大事

- **「文を消すだけ」で終わらせると 451件が説明ゼロになる。** その文が出ていた 552件のうち
  **451件は ※ の行が出ない**（成績評価に試験が無い科目は `needs_review` が false）。
  だから ※ の行を出す条件のほうを広げた。**消す前に「代わりに何が出るか」を数えること**
- 条件を広げた結果、**31件は文も ※ も出ない**（口コミが1〜2件あって門を越えていない、
  かつ試験が無い科目）。ただしこの31件は全部 `scored:false` なので
  **注意帯「⚠ 口コミ N件 ― まだ数字には入っていません」が出る**ことを確認済み。
  カードが無言になる組み合わせは無い
- `tools/test_haiten_filter.py` ⑥ が「口コミで埋まる科目の reason に『口コミ』が入っている」
  ことを検査していた。文言を消すならこのテストも一緒に直す（期待を「空文字」に反転させた）

---

## 2026-09-06 ｜ 科目を選ぶまでは一覧を中央に置く／詳細を ✕ で閉じられるようにした ｜ Claude → 次の人

本人からの依頼。「開いた直後、右が大きく空いている」。右カラム（380/440px）は
何も選んでいなくても `grid-template-columns` が確保したままだったのが原因。
**触ったのは PC（1160px 以上）の並びと、詳細の閉じ方だけ。** API・データ・
スコアの算出・スマホの見た目は触っていない。

### 1. 何が動く状態か

    python3 server.py --port 8798                              # 別窓で
    node tools/test_inspector_center.mjs http://127.0.0.1:8798  # ✓ 19件（新規）
    node tools/test_rail_toggle.mjs      http://127.0.0.1:8798  # ✓
    node tools/test_favorite.mjs         http://127.0.0.1:8798  # ✓ 38件
    node tools/smoke.mjs                 http://127.0.0.1:8798  # ✓ コンソールエラーなし
    python3 tools/test_layout.py && python3 tools/test_tokens.py

入ったのは3つ:

- **空のときは右カラムを畳み、絞り込み＋一覧を中央に置く**。一覧は 860px
  （本人決定）。1160〜1176px では入りきらないので `min(860px, calc(100% - 284px))`
  で容器いっぱいまで縮める
- **詳細を ✕ / Esc で閉じられる**（`closeDetail()`）。これが無いと、いちど科目を
  押した人は再読込するまで中央寄せの画面に戻れなかった
- **空のとき（2列）のカードを等高に**。実測で 132〜202px ばらついていた

### 2. 何をしていないか

- **「畳んだときだけ2列」という約束は退役した。** 860px は2列のしきい値 770px を
  越えるので、空なら畳む前から2列。`--cardMin` のコメントと
  `tools/test_rail_toggle.mjs` を併せて直してある（あの test は科目を1件選んでから
  測るようにした ―― 畳んで中カラムが広がるのは選択中の話になったため）
- **科目を選んだ瞬間、一覧は 860px 1列 → 640px 2列→1列に組み直る。** 本人承知のうえ
- **口コミの注意帯（.rvAlert）が入る科目だけは高い**（249/291px）。帯を切るより
  行ごと伸ばす選択。同じ行の相方は `align-items:stretch` で追従する
- `:has()` を解さないブラウザでは、これまでどおり右を空けた3カラムに落ちる
- スマホ幅（1160px 未満）は一行も変えていない

### 3. 次の人が最初にやること

    git worktree list            # .worktrees/inscenter が残っていたら回収してよい

### 4. 今回踏んだ罠

- **`.meta` に `white-space:nowrap` を足したら、楽単スコアが星の下に潜った。**
  grid の 1fr 列は自動最小幅が min-content（＝nowrap した行の全長）まで膨らむので、
  右の 58px 列を押し出す。`min-width:0` で切る。`tools/test_favorite.mjs` が
  この重なりを見張っていたおかげで気付けた
- **カードの高さを静的スナップショット（`web/data/`・7,906件）だけで測ると足りない。**
  そこでは理由が全部1行で 202px に収まるが、`server.py` の実データでは2行に折り返す
  科目があり 224px 要る。**高さを決める測定は `server.py` 側でもやること**
- 直したはずの値が効かないときは、同じセレクタが後ろの `@media` に残っていないか見る。
  今回 1440px 側に古い 736px の指定が残っていて、そちらが勝っていた

---

## 2026-09-05 ｜ 何も選んでいないとき、右カラムぶんの空白をやめて中央に寄せた｜ Claude → 次の人

本人からの依頼。「開いた直後、右がまるごと空いて見える」。
**触ったのは `web/assets/app.css` の PC 断点だけ。** HTML と JS は1行も変えていない。

### 1. 何が動く状態か

    python3 server.py --port 8798                              # API モード
    cd web && python3 -m http.server 8799                      # 静的モード（本番相当・7,906件）

    node tools/test_inspector_center.mjs http://127.0.0.1:8799  # 通過 12 件（今回追加）
    node tools/test_rail_toggle.mjs      http://127.0.0.1:8799  # 通過 32 件
    node tools/test_haiten_ui.mjs        http://127.0.0.1:8799  # 通過 41 件
    node tools/test_index_gate.mjs       http://127.0.0.1:8799  # OK 37件
    node tools/smoke.mjs                 http://127.0.0.1:8798  # ✓ コンソールエラーなし
    python3 tools/test_layout.py && python3 tools/test_shell_inject.py   # 17件 / 47件

`.inspector:empty{display:none}` は前からあったので**枠**は消えていた。残っていたのは
`grid-template-columns` が確保していた**列そのもの**（1440px で 440px）。
何も選んでいないあいだだけ列を畳み、残った2カラムを `justify-content:center` で中央へ置く。
判定は CSS の `:has(#inspector:empty)` だけでやっている（新しい状態を JS に持たせていない）。

### 2. 何をしていないか

- **1160px 未満は一切変えていない**（その幅には元から右カラムが無い）。スマホは無関係
- **選択を外す導線は作っていない**。一度科目を選ぶと右カラムは出たままなので、
  中央寄せに戻るのは再読込したときだけ。「閉じる」を足すならこの CSS はそのまま使える
- `:has()` を解さない古いブラウザでは**これまでどおり**右を空けた3カラムに落ちる（壊れない）
- 版に載せるかは本人に確認中。`docs/version-pending.md` にはまだ足していない

### 3. 次の人が最初にやること

    git worktree list          # .worktrees/inscenter がまだ在れば、そこが作業ツリー

### 4. 今回踏んだ罠 ―― ここが一番大事

- **一覧の幅は 736px 固定。ここを 770px 以上にしてはいけない。** `--cardMin:380px` の
  2列は 380*2+gap10 = 770px から成立するので、それを越えると2つ同時に壊れる：
  ① 科目を選んだ瞬間にカードが2列→1列へ組み直され、読んでいた場所を見失う
  ② 「畳んだときだけ2列になる」という既存の約束（app.css の --cardMin のコメント）が、
  畳む前から2列になって崩れる。実際に最初 860px で書いて `test_rail_toggle.mjs` に
  2件叩かれた。**あの2件は仕様の見張りであって、通すために書き換えてはいけない**
- **`justify-content:center` が寄せるのは「列」で、コンテナは幅いっぱいのまま。**
  なので `#workbench` の座標を測っても中央寄せは検出できず、効いていても 0/0 に見える。
  測るのは `#rail`（畳んでいるときは `#results`）の左端と、`#inspector`／`#results` の右端
- **一覧の幅を `1fr` のままにすると中央に寄らない。** 1fr が余った幅を全部食うため。
  固定値を置いているのはそのため（`minmax(0,736px)`）
- `tools/test_haiten_ui.mjs` は API モード（`server.py`）だと `既定で全件出ていない: 1112件`
  で落ちる。これは `data/courses.json` が全学教育の1,112件しか無いからで、回帰ではない。
  **全件を見たいテストは静的モード（`web/` を http.server で配る）で走らせる**
## 2026-09-06 ｜ 「誰も確認していません」を口コミへの誘いに変えた ｜ Claude → 次の人

カードの band の下に出ていた `※ テストの難しさは誰も確認していません` を、
**口コミを書いてもらう誘い**に変えた。触ったのは `web/assets/app.js` の1か所だけ。

### 1. 何が動く状態か

    python3 server.py --port 8795
    node tools/smoke.mjs http://127.0.0.1:8795            # ✓ コンソールエラーなし
    node tools/test_index_gate.mjs http://127.0.0.1:8795  # OK 37件
    python3 tools/test_layout.py                          # 通過 17件
    python3 tools/test_shell_inject.py                    # 通過 47件
    python3 tools/test_recommend_order.py                 # OK 27件
    python3 tools/test_scoring_gate.py                    # 通過 21件

`needsReviewNote(c)` を足して、**口コミの有無で書き分ける**：

| 科目 | 出る文 |
|---|---|
| 口コミ 0件 | `※ 口コミはまだ誰も書いてないけど、最初の1人になりませんか？` |
| 口コミはあるが門を越えていない | `※ テストの難しさは、まだ誰も書いてない` |

### 2. 何をしていないか

- **`/kuchikomi` への直リンクは張っていない。** カード見出し全体が展開ボタン（role="button"）
  なので、中にリンクを置くとタップが競合する。導線は既存の FAB「口コミを書く」のまま
- **版番号（右下の「バージョン＆最新機能」）には載せていない**（本人判断・2026-09-06）。
  機能追加ではなく文言の言い換えなので
- 詳細（開いた中身）側の文言は触っていない

### 3. 次の人が最初にやること

    git worktree list        # .worktrees/kuchikomi-note がまだ在れば消す

### 4. 今回踏んだ罠 ―― ここが一番大事

- **`needs_review` は「口コミがゼロ」ではない。**「成績に試験があるのに、テストの難しさが
  採点に効く形で確認できていない」フラグ（`score.py` の `pending`）。実データで
  **needs_review 501件のうち 59件は口コミが1件以上ある**。ここで一律に
  「まだ誰も書いていません」と出すと、**すぐ下の注意帯「⚠ 口コミ 1件 ― まだ数字には
  入っていません」と同じカードの中で矛盾する**。だから書き分けた
- **worktree には `node_modules` が無いが、`node` は親ディレクトリまで遡って解決する**ので
  `.worktrees/<name>/` から `tools/*.mjs` はそのまま動く。ただし
  **scratchpad など repo の外に置いたスクリプトからは playwright を解決できない**
- worktree には `data/courses.json` と `web/data/*.built.json` が無い（gitignore）。
  本体からコピーしてから `server.py` を起動する。`build.py` は「科目が減る」と言って止まる

---

## 2026-09-06 ｜ 科目詳細から「担当教員」行と信頼度の注記を削除｜ Claude（松下）→ 次の人

wang からの Discord 依頼（@松下大輔宛て）：科目詳細パネルの「担当教員：〜」の行と、
「成績評価の内訳」ブロック下にある信頼度の注記（「情報は一部のみ（6項目中3項目）／
未取得：〜」等）の両方を削除してほしい、というもの。指示どおり両方消した。

### 1. 何が動く状態か

    python -m http.server 8123 --directory web
    # ブラウザで http://localhost:8123/index.html を開き、任意の科目カードをクリックして詳細を開く
    # 「成績評価の内訳」の見出しの直後に積み上げバー＋凡例が出て、
    # その下に「担当教員：〜」の行や「情報は◯◯（n項目中m項目）」の注記が
    # **出ていなければ**OK（口コミセクションへ直接続く）

変更ファイルは2つ（どちらも松下の担当ファイル。web/CLAUDE.md 1章の例外により app.js も直接編集）：

- `web/assets/app.js` … `detailHtml()` から `担当教員：` の行（`names`/`insHtml` 変数ごと）と
  `.conf`（信頼度）の div を削除。付随して未使用になった `CONF`／`FIELD_JA` 定数（カードの
  セクション見出し付近、452-454行あたりにあった）も削除
- `web/assets/app.css` … 対応する `.conf`／`.conf b`／`.insLine` のCSSルールを削除
  （`.dSec` 等は他の用途でまだ使っているので残した）

教員名そのものは一覧カードの `.meta`（`insMetaSpan`／`insLabel`）にはまだ残っている
―― 消したのは詳細パネル側の重複表示だけ。これは直下の `CLAUDE.md` が禁じている
「担当教員を軸にした集計・検索」ではなく、単なる表示の削除なので設計上の線には触れていない。

### 2. 何をしていないか

- **`docs/version-pending.md`（版のお知らせ）には追加していない。** `CLAUDE.md` の「版に載せるかの判定」
  に従い、私の判断は「載せる（判定②：既存の操作の結果が変わる）」だが、2026年9月は重要度の門があり
  「小さい改善は貯めておく」対象になりうる境界例。チャットで本人に判断を仰いでいる途中
- **PR は作っていない。** `git commit` もまだ。区切り（本人の目視確認）がついてから
- `tools/shots.mjs` のスクショ・`tools/test_*.py` 一式は実行していない。今回はCSS/JSの
  削除のみで新しいトークンや構造変更が無いため、影響範囲は小さいと判断したが、
  PR前には3章の手順（build.py＋test一式＋shots.mjs）を通すこと

### 3. 次の人が最初にやること

このタスク自体はここで完結（1ファイルの表示削除）。次に何かある場合は
`git status` で今回の未コミット差分（`web/assets/app.js`・`web/assets/app.css`・
`HANDOFF.md`）を確認してから着手すること。

### 4. 踏んだ罠

- **Browser pane の仮想化リストで `find`/`read_page` が返す ref の座標が、スクロール後に
  ズレることがある。** `scroll_to` → 同じ ref で `left_click` すると、別のスクロール位置の
  座標にクリックが飛んで学年フィルタ等を誤爆した（件数が 7906→6711 に変わって気づいた）。
  スクリーンショットで実際の座標を確認してから座標クリックする方が確実だった
- 検証は DOM の `innerHTML` を `javascript_tool` で直接見るのが一番早い
  （UIクリックでの目視より、削除した文字列が本当に0件かをその場で確認できる）

---

## 2026-09-05 ｜ 科目詳細の「重さの根拠」を「成績評価の内訳」バーに置き換え｜ Claude（松下）→ 次の人

松下の依頼：科目詳細の4本バーを、シラバスの成績評価%（出席・平常点／期末テスト／小テスト／レポート）を
そのまま積み上げバーで見せる形に変えたい。添付画像（Excelの目標比較バーのような1本の100%積み上げ）が元ネタ。

**作業中に発覚：ローカルが origin/main から55コミット遅れていた。** その中に
`5aeee5e 小テストを採点の第5軸に` があり、**小テストが2026-09-03に出席から独立した**。
最初の実装（3区分＋小テストは出席に合算、という前提）はこの発覚で丸ごと作り直した。
**このリポジトリを開いたら必ず `git fetch origin && git log --oneline origin/main -5` を先にやること**
（web/CLAUDE.md 1章に同じ注意があるのに、今回それを怠って手戻りした）。

### 1. 何が動く状態か

    python -m http.server 8123 --directory web
    # ブラウザで http://localhost:8123/index.html を開き、任意の科目カードをクリックして詳細を開く
    # 「成績評価の内訳」という見出しの下に、出席・平常点／期末テスト／小テスト／レポートの
    # 積み上げバー＋凡例（各カテゴリの%）が出ていればOK

    PYTHONIOENCODING=utf-8 python tools/test_tokens.py     # ✓ OK（新トークン --comp-* も含めて合格）
    PYTHONIOENCODING=utf-8 python tools/test_layout.py     # ✓ OK
    PYTHONIOENCODING=utf-8 python tools/test_web_split.py  # ✓ OK
    PYTHONIOENCODING=utf-8 python tools/test_shell_inject.py  # ✓ OK
    PYTHONIOENCODING=utf-8 python tools/test_scoring_gate.py  # ✓ OK

変更ファイルは4つ（`tools/test_tokens.py` 以外は松下の担当ファイル）：

- `web/assets/app.js` … `detailHtml()` の「重さの根拠」4/5軸バー（`axRow`）を削除し、
  `evalCompHtml()`（新規）に置き換え。`c.eval_ratio` の attendance/exam/quiz/report を
  この順で積み上げる。合計が100%に届かない科目（`eval_unclassified` が残る）は残りを
  「不明」（灰色）で埋める。`c.eval_ratio` 自体が無い科目（152件前後）は
  「評価方法の内訳はKOANから取得できていません」の文言だけ出す。`weekly_quiz` が
  true なのに quiz% が無い20件だけの科目には「配点は取得できていません」の注記を足した
- `web/assets/app.css` … 旧 `.ax`/`.track`/`.fill`/`.why`/`.axMiss`（未使用になった）を削除し、
  `.compBar`/`.compSeg`/`.compLegend`/`.compDot`/`.compNote` を新設
- `web/assets/tokens.css` … `--comp-attendance`/`--comp-exam`/`--comp-quiz`/`--comp-report`/
  `--comp-unknown` を追加（ライト・ダーク両方）。`--scale-*`（4/5軸バー・band専用）とは
  意味が違う（カテゴリの塗り分けであって「軽い→重い」の目盛りではない）ので、
  流用せず新しいトークンにした
- `tools/test_tokens.py` … 新トークン5色 × `--dim` のコントラスト検査を `CONTRAST` に追加
  （後述）

**この置き換えで「重さの根拠」（相性スコアの説明）という役割は詳細パネルから消えた。**
band・相性の理由（good/bad の一言）はカード上部の `.reason` に残っており、
そちらは今まで通り5軸（試験・レポート・出席・小テスト・規模）の計算値を使い続けている。
つまり「詳細を開いて見える内訳」と「カード上部の相性の理由」は別のデータを見せている
（前者＝KOANの生%、後者＝score.pyが計算したスコア）。ここが分かりにくければ
見出しの付け方をさらに相談してほしい。

### 2. 何をしていないか

- **`tools/test_tokens.py` の `CONTRAST` リストに `--comp-*` × `--dim` の5行を足した
  （このファイルは担当表に無いが、ファイル自身のコメントが「色を足すときは1行足すこと」と
  指示しているので追加した）。** `card`/`paper` に対する組み合わせまでは登録していない
  ―― 手計算では light/dark とも3.0:1以上を確認済み（下記）だが、機械チェックは `--dim`
  基準の1本だけ。気になるなら残り2背景ぶんも足してよい
- **本番の `data/courses.json`（1,112件のみ・gitignore）で `python build.py` は実行していない。**
  実行すると「7,906件→6,794件に減る」というガードで止まる。**このガードは正しい**ので
  `--allow-fewer-courses` で突破していない。今回は既にコミット済みの
  `web/data/courses.built.json`（7,906件・quiz分離済み）を読むだけで検証した
- **`node tools/shots.mjs`（PR前スクショ11枚）は実行していない。** Node環境の用意から
  やる時間が無かった。ブラウザでの目視確認（デスクトップ・390pxモバイル・ダーク）は
  上記の通りやった
- **`tools/test_reviews.py` は1件失敗するが、これは今回の変更と無関係。**
  「実データの受講年が全件埋まっている」に対して `137199` が引っかかる。
  origin/main に merge する前の bad509d 時点でも同じ失敗をするのを確認済み
  ―― 既存のデータ品質の穴で、政岡さん案件
- **push・PRはまだ出していない。** 区切りが付いたのでこのメモを書いたが、
  他の作業と合わせてまとめて出すかは松下さんの判断待ち
- 色のコントラスト実測値（light）：attendance/card 5.30・exam/card 5.88・quiz/card 4.05・
  report/card 4.84・unknown/card 3.84（dim基準でも全部3.0以上）。dark側も同様に確認済み
  （tokens.css のコメントには実測値そのものは書いていない。必要なら追記する）

### 3. 次の人が最初にやること

    git fetch origin && git log --oneline origin/main -5    # 遅れていないか必ず確認
    python -m http.server 8123 --directory web
    # → http://localhost:8123/index.html?c=138537 を開く
    #   （"見る"を神経科学するⅠ。quiz20%/report80%の実例。ただし ?c= は詳細カードではなく
    #    「口コミを読む」パネルを開く仕様なので、詳細を見るには一覧で検索してカードを開く）

### 4. 今回踏んだ罠 ―― ここが一番大事

- **55コミット遅れたローカルで、しかも大きめのUI変更に着手してしまった。**
  `web/CLAUDE.md` 1章に「作業前に git fetch && git log origin/main -3 で確認」と
  明記してあるのに、それをせずに調査・実装・ユーザーへの質問（AskUserQuestion）まで
  済ませてから気づいた。**幸い質問への回答（小テストの扱い・置き換え範囲・不明の見せ方）は
  そのまま新しい前提でも使えたが、前提データ（小テストは出席に合算、という認識）が
  古かったせいで実装を丸ごと作り直す羽目になった。** 大きめの変更に入る前は必ず最初に
  `git fetch origin` を打つこと ―― 特に「意図的な設計判断」を調べて回答するようなタスクでは、
  古い前提のまま答えを出すと後工程が全部やり直しになる
- **`git merge origin/main` の前に `git stash push -u` で退避してから合流し、
  合流後に中身を見て作り直す（stashを無理にpopしない）** という順序が安全だった。
  先にpopしていたら、364行増えたapp.jsに対して古い3行diffを無理やり当てて
  コンフリクトだらけになっていたはず
- **Windowsのコンソール（cp932）は日本語の print を化かす。**
  `python tools/test_*.py` の出力や `print(タイトル)` は `PYTHONIOENCODING=utf-8` を
  付けないと文字化けし、`✗`（U+2717）のような記号は素の状態だと
  `UnicodeEncodeError` で落ちる。この環境で python の日本語出力を扱うときは
  常に `PYTHONIOENCODING=utf-8` を付けること
- **`python build.py` は手元の `data/courses.json` が1,112件（実データは7,906件）しか
  無いと気づかずに実行すると、確認プロンプト無しで「上書きすると科目が減る」警告を出して
  止まる。** これは正しい安全装置なので `--allow-fewer-courses` で突破しないこと
- **`?c=<id>` の深リンクは科目の詳細カードではなく「口コミを1件ずつ読む」パネル
  （`#panel`）を開く。** 検証用に特定の科目を開きたいときは、検索ボックス（`#q`）に
  タイトルを入れて一覧からカードをクリックする方が確実
- ブラウザ操作の `zoom`（領域指定の拡大）はこの環境では未対応（"region crop not yet
  supported" で通常スクリーンショットにフォールバックする）。細部確認は
  `resize_window` で画面を広げてから通常スクリーンショットで代替した

---

## 2026-09-05 ｜ 開屏の版番号が iPhone で見えていなかった（位置の修正）｜ Claude → 次の人

前の PR #116 で開屏に版番号を出したが、**本人の iPhone では見えなかった**という報告。
原因は「出ていない」ではなく「Safari のアドレスバーの下に潜っていた」。**位置だけ直した。**

### 1. 何が動く状態か

    python3 server.py --port 8794
    node tools/test_version.mjs                            # ✓ 100件すべて通過
    node tools/test_index_gate.mjs http://127.0.0.1:8794   # OK 37件
    node tools/smoke.mjs http://127.0.0.1:8794             # ✓ コンソールエラーなし
    python3 tools/test_shell_inject.py && python3 tools/test_layout.py

入れ物を `.splashInner` の中（クレジットの下）へ移し、`position:absolute` をやめた。
**測って直したので、同じ判定を再現できる**（本番・428x926 で計測）：

    直す前   bottom: 902 / viewportH: 926  → 画面下端から 24px
    直した後 bottom: 548 / viewportH: 926  → 画面下端から 378px

本人のスクショ（1284x2778 = 428x926 @3x）で、Safari のアドレスバーの胶囊は
CSS px の **y≈847〜926**。直す前の版番号は **884〜902** で、ちょうどその裏だった。

### 2. 何をしていないか

- **`--on-dark-faint`（52%）→ `--on-dark-weak`（62%）に上げた**。位置が原因だったので
  必須ではないが、11.5px でロックアップの端に置くならこのくらいは要る
- 文字サイズ（`--fs-xs` 11.5px）と出るタイミング（900ms）は変えていない
- **他のページには入れ物を置いていない**（開屏があるのは `index.html` だけ）

### 3. 次の人が最初にやること

    git worktree list                        # .worktrees/splashverfix がまだ在れば

### 4. 今回踏んだ罠 ―― ここが一番大事

- **Playwright のスクショは「真機で見えること」を保証しない。** ヘッドレスには
  アドレスバーもツールバーも無いので、下端に貼り付けたものが全部写る。
  **`position:fixed` の覆いは iOS Safari のツールバーの裏まで広がる**ので、
  「画面下端から N px」では守れない。`env(safe-area-inset-bottom)` も効かない
  （あれはホームインジケータぶんしか見ない）
- **開屏に何かを置くときは、下端・上端に貼らずロックアップに寄せる。**
  ツールバーの高さはブラウザとスクロール状態で変わるので、避ける計算はできない
- 見えない報告が来たら、まず `getBoundingClientRect()` と `getComputedStyle()` を
  本番で読む。今回も「描画はされていて opacity も 1」がすぐ分かり、
  原因が描画ではなく位置だと1回で切り分けられた

---

## 2026-09-05 ｜ 開屏に版番号を出した｜ Claude → 次の人

本人からの依頼。「開屏画面に今の版番号を出してほしい」。
前日の標語（PR #111）と同じ覆いの中の話で、**API・データ・一覧の動きは触っていない**。

### 1. 何が動く状態か

    python3 server.py --port 8793                          # 別窓で
    node tools/test_version.mjs                            # ✓ 100件すべて通過
    node tools/test_index_gate.mjs http://127.0.0.1:8793   # OK 37件
    node tools/smoke.mjs http://127.0.0.1:8793             # ✓ コンソールエラーなし
    python3 tools/test_shell_inject.py && python3 tools/test_layout.py   # 47件 / 17件

触ったファイルは3つ。

- `web/index.html` … 覆いの直下に**空の** `<span class="splashVer" id="splashVer">`
- `web/assets/version.js` … `latest` を出したあとに `splashVer` へ `"v" + latest.version` を流し込む
- `web/assets/app.css` … `.splashVer` の見た目と出るタイミング（900ms）

**数字を index.html に書いていないのが要点。** 版の正本は `version.js` の `RELEASES` ひとつ
という決まりがあるので、HTML 側は空の入れ物だけを置いて中身は JS が入れる。
**版を上げるときに開屏を直す必要は無い**（`RELEASES` の先頭を足せば開屏の数字も動く）。

読み込み順は `splash.js`（同期・先に走る）→ `version.js`（defer・後から走る）。
覆いは 1400ms 出ているので入れ替わりは間に合う。数字が出るのは 900ms から。

### 2. 何をしていないか

- **`about` など他のページには入れ物を置いていない。** `version.js` は入れ物が無ければ
  何もしないので、置きたくなったら `<span id="splashVer">` を足すだけでよい
- **`version.js` が落ちた場合は空のまま**。`.splashVer:empty{display:none}` で
  隙間も残らないようにしてある（数字の代わりに「v」だけが出る事故は起きない）
- 標語のときと同じで、**覆い自体が再訪と `prefers-reduced-motion` では出ない**。
  つまり版番号を開屏で見るのは新規訪問者とタブを開き直した人だけ。
  常時見えるのは右下のバッジのほう（こちらは元からある）
- 覆いは `aria-hidden="true"` のまま。読み上げには出ない

### 3. 次の人が最初にやること

    git worktree list                     # .worktrees/splashver がまだ在れば
    cd .worktrees/splashver && git log -1

版に載せるかは**本人に確認中**。

### 4. 今回踏んだ罠

- **`node_modules` の symlink を張っても、worktree の外から `node` を叩くと解決しない。**
  スクリプトを worktree の中に置いて、その中で実行する必要がある
  （`/tmp` に置いたまま `node /tmp/x.mjs` を叩いて `ERR_MODULE_NOT_FOUND` を踏んだ）


---

## 2026-09-05 ｜ 左の絞り込みを畳めるようにした（一覧の多列化の土台）｜ Claude → 迅亚

本人からの依頼。「左の条件欄を畳めるようにしてほしい。畳めば2列入るはず」。
畳み込みと、そのぶんの幅を使う多列化まで入れた。**表示密度の切替（6件/8件を
人が選ぶ）は入れていない ―― そこは迅亚の担当。この土台の上に乗る。**

### 1. 何が動く状態か

    cd web && python3 -m http.server 8141 &
    node tools/test_rail_toggle.mjs http://localhost:8141   # 20件通過

- `.bar` 左端の「絞り込みを隠す」で左カラムを畳む。畳むと中カラムが
  284〜304px 広がる。畳んだ状態は localStorage（`rk_ui`）に残る
- `#list` は `repeat(auto-fill, minmax(var(--cardMin),1fr))`。`--cardMin` は
  `.results` に 380px で置いてある。しきい値をこの値にしたのは
  「畳んだときだけ2列になる」ようにするため（畳む前は 1920px の画面でも
  中カラムは 760px しか無い）
- 科目名は2行で頭打ち。実データの最長は 122 半角幅で、2列幅では4行になる。
  2行に収まらないのは 7,906件中5件だけで、そこはホバーで流して読ませる

### 2. 迅亚へ ―― 表示密度を足すときの申し送り

- **列数は視口幅ではなく容器幅で決まっている**（`auto-fill`）。`@media` の
  断点で列数を決め直さないこと。右の詳細カラムは中身が空だと消える
  （`.inspector:empty`）ので、視口幅で決めると実際の幅と食い違う
- **密度の切替は `--cardMin` を差し替える形にするのが一番安い。**
  8件なら小さく、6件なら大きく。グリッドの書き換えは要らない
- カードの中身を密度ごとに変えるなら触るのは `card()`（app.js）。
  科目名の器は `.title`（窓・高さ固定）＋ `.titleT`（本体・transform で動く）の
  2枚構造。1枚に戻すと流し読みが壊れる
- `.picks`（推薦枠）は `grid-column:1/-1` で全列ぶち抜き、中で別のグリッドを
  組んでいる。内側の `minmax` から 26px 引いているのは
  .picks の padding(--sp-3)×2 + border×2 のぶん

### 3. 次の人が最初に打つコマンド

    cd web && python3 -m http.server 8141 &
    node tools/test_rail_toggle.mjs http://localhost:8141

### 4. 踏んだ罠

- **`[hidden]` は `.railTogCount{display:inline-block}` に特異度で負ける。**
  さらに親が flex なので inline-block は block 化され、`hidden` を立てても
  出たままになる。`.railTogCount[hidden]{display:none}` を明示した
- **`-webkit-line-clamp` が効いているあいだ `scrollHeight` は「切ったあとの
  高さ」を返す。** 溢れているかは一瞬クランプを外して測るしかない
  （app.js の `mqStart` とテストの両方で同じ手順を踏んでいる）
- **playwright の `browser.newPage()` の視口指定は `viewport`。**
  `viewportSize` と書いても黙って既定の 1280×720 になり、
  スマホ幅のつもりのテストが PC 幅で通ってしまう
- **`tools/test_favorite.mjs` は main の時点で既に落ちている。** 2026-09-01 の
  詳細パネル作り直しで ☆ を詳細から外したのに、テストが
  `#inspector .detail .favBtn` を待ち続けている。別 PR で直す
- `tools/test_tokens.py` の `#DB6209` 裸色も main から落ちたまま
  （`fix/test-tokens-brand-colors` が対応中）

## 2026-09-04 ｜ 開屏に標語を1行足した｜ Claude → 次の人

本人からの依頼。「開屏画面に標語『履修登録、どれくらい手間がかかるか。』を入れたい」。
**足したのは覆いの中の1行だけ。** API・データ・画面の動きは触っていない。

### 1. 何が動く状態か

    python3 server.py --port 8791          # 別窓で
    node tools/test_index_gate.mjs http://127.0.0.1:8791   # OK 37件
    node tools/smoke.mjs http://127.0.0.1:8791             # コンソールエラーなし
    python3 tools/test_shell_inject.py && python3 tools/test_layout.py   # 通過 47件 / 17件

触ったファイルは2つ。

- `web/index.html` … `.splashWord` と `.splashBy` のあいだに `<p class="splashTag">`
- `web/assets/app.css` … `.splashTag` の見た目と出るタイミング（560ms）。
  GUILD のクレジットを 700ms → 820ms へ後ろにずらして順番を作った

**尺は伸ばしていない。** 覆いは今までどおり 1400ms で閉じ始める。
`splash.js` の先頭にある約束（演出は待ちを覆うもので、待ちを増やすものではない）を守るため、
標語ぶんの時間は「クレジットを後ろへ寄せる」ことで作った。逆に言うと、
**この先ここへ何かを足すなら、もう後ろに寄せる余地はない**（1400ms 側を動かす判断が要る）。

標語はヒーローの `<h2 class="heroT">` と**同じ一文**。覆いが消えたあと同じ言葉がその場に残る。
どちらかを書き換えるときは両方を直す（`web/index.html` 内に2箇所）。

### 2. 何をしていないか

- **`prefers-reduced-motion` と再訪では、そもそも覆いが出ない**（元からの仕様）。
  つまり標語を見るのは「タブを開き直した人・新しい訪問者」だけ。全員には出ない
- 覆いは `aria-hidden="true"` のままにした。読み上げに二重に出さないため
  （同じ文が `heroT` の見出しとして読まれる）
- 幅 320px でも1行に収まることは実測ずみ。ただし**文言を長くすると 320px で折り返す**。
  `text-wrap:balance` を効かせてあるので折り返しても崩れはしないが、行数は増える
- `tools/test_onboard.mjs` は落ちるが **main でも同じ場所で落ちる**（問診オーバーレイが
  `.favBtn` のクリックを遮る）。今回の変更とは無関係
- `tools/test_tokens.py` も **main で既に NG**（`app.css` の裸の `#DB6209`）。
  `.worktrees/tokens` の `fix/test-tokens-brand-colors` が担当

### 3. 次の人が最初にやること

    git worktree list                      # .worktrees/splashtag がまだ在れば
    cd .worktrees/splashtag && git log -1

版の扱いは**本人の指示で決着ずみ**。新しい版は切らず、
`web/assets/version.js` の **v1.1.1（2026-09-02）の items に1行足した**
（`node tools/test_version.mjs` → 100件通過）。`docs/version-pending.md` は触っていない。

**副作用を1つ承知の上で入れている**：版番号も日付も据え置きなので、
右下のバッジのオレンジの点は**既読の人には出ない**（`rakuhan.seenVersion` が動かないため）。
また v1.1.1 の題は「科目データを最新の時間割に更新」のままなので、
題と中身が少しずれる。**題を直すかどうかは本人の判断**（勝手に書き換えていない）。

### 4. 今回踏んだ罠

- **worktree には `node_modules` が無い**（`.gitignore` 対象）。`node tools/*.mjs` が
  `ERR_MODULE_NOT_FOUND` で即死する。本体の `node_modules` へ symlink を張れば動く：
  `ln -sfn ~/Developer/rakutan-db/node_modules node_modules`
- **スクショで演出を撮るには `rk_splash_seen` を消したままにする**。`tools/shots.mjs` は
  逆に必ず立てている（差分を安定させるため）ので、あれを流用すると覆いが1枚も写らない

---

## 2026-09-03 ｜ 版に載せるかの判定と版番号の付け方を決めた｜ Claude → 次の人

本人からの依頼。「本番に出すたびに、右下の更新履歴に載せるかを聞いてほしい。
そのとき AI 側の判断も先に出すこと」＋「版番号の付け方を決めたい」。
**ルールを決めて文書化しただけ。画面の動きも API もデータも変えていない。**

### 1. 何が動く状態か

    node tools/test_version.mjs      # 98件通過（版: v1.1.1, v1.1, v1.0）

決まったことは3つ。

- **版番号は MAJOR.MINOR.PATCH の三段。** new が1件でもあれば MINOR、
  改善・修正・データ更新だけなら PATCH。MAJOR は人が決める（AI からは提案しない）
- **9/02 の `v1.11` を `v1.1.1` に直した。** データ更新だけ＝PATCH だから。
  `1.0 → 1.1 → 1.11 → 1.2` は読めない並びになるので、増える前に潰した
- **10月から毎週水曜にまとめて出す**（初回 2026-10-07）。その週に1件も無ければ版を切らない。
  9月のあいだは重要なものだけ

触ったファイルは3つ。

- `CLAUDE.md` … 新しい節「版に載せるかの判定」。載せる①〜④／載せない⑤〜⑨の表と、
  利用者への聞き方のテンプレ
- `web/assets/version.js` … 先頭コメントに「版番号の付け方」「いつ出すか」を追記＋ `1.11` → `1.1.1`
- `docs/version-pending.md`（新規）… 載せると決まったものを水曜まで置く**仮置き場**

**聞き方はこの形で固定。** 判定番号のあとにコロンを打ち、物差しの文をそのまま添える
（聞かれた側が CLAUDE.md を開かずに判断できるように）。

**取りこぼし防止を別 PR（#103）で出した。** CLAUDE.md は読まれる文脈であって強制ではないので、
出口（PR）に2つ置いた ―― `.github/pull_request_template.md` の「載せる／載せない」チェック
（人にも AI にも効く。各自の設定は不要）と、`.claude/settings.json` の PreToolUse フック
（`gh pr create` / `gh pr merge` の直前に `permissionDecision:ask` を返す。Claude Code 利用者のみ、
リポジトリ由来なので各自の初回承認が要る）。**#102 → #103 の順にマージすること**
（テンプレが `docs/version-pending.md` を参照しているため）。

    【版に載せる？】口コミの投稿後に一覧が即反映されるようにした
      私の判断：載せる —— 利用者の画面で結果が変わる（判定②：既存の操作の結果が変わる）
      文案（案）：[改善] 口コミを投稿すると、その場で一覧に反映されるようになりました
      → 載せる / 載せない / 文案を直す

### 2. 何をしていないか

- **まだ本番に出していない。** `main` の作業ツリー上の変更のみ（PR 未作成）
- **`v1.1.1` へ書き換えたので、既に更新履歴を開いた人にもう一度オレンジの点が出る。**
  `localStorage` の `rakuhan.seenVersion` に `"1.11"` が残っているため。一度きり・実害なしと判断した
- **番号を自動で上げる仕組みは作っていない。** 従来どおり `RELEASES` を手で足す運用
- **pending → RELEASES の移し忘れを見張るテストは無い。** 水曜に人が動く前提。
  空振りが続くようなら `test_version.mjs` に「pending が2週ぶん溜まっていたら落とす」を足す手はある
- 10月の水曜を誰が切るかは決めていない

### 3. 次の人が最初にやること

1. `node tools/test_version.mjs`
2. `CLAUDE.md`「版に載せるかの判定」を読む。**本番に何か出すときは、判定を勝手に決めず必ず聞く**
3. 載せると決まったら `docs/version-pending.md` に1行足す。水曜に `RELEASES` へ移す

### 4. 踏んだ罠

- **`1.11` は semver で読むと「11個目の minor」で、`1.2` より大きい。**
  日常の感覚（1.1 の小修）とずれる。三段にしておけば `1.1.1` と書けて迷わない
- `tools/test_version.mjs:84` の正規表現は最初から `^\d+\.\d+(\.\d+)?$` で、
  **三段は既に通る**。テストを直す必要は無かった（先に確認してよかった）
- `web/assets/version.js` は `build.py` の生成物では**ない**（`web/*.html` に注入されるのは
  `templates/shell.html` 側の器だけ）。今回は再注入の必要なし

---

## 2026-09-04 ｜ シラバス本文の抽出ツール（授業内容タグの前工程）｜ Claude → 政岡さん

### 1. 何が動く状態か

    python3 tools/extract_syllabus_text.py     # → data/syllabus_text.jsonl.gz
    python3 tools/test_syllabus_text.py        # 70件（手元の実ページ10件で確認）

`data/raw/detail/*.html` から **授業サブタイトル・授業の目的と概要・各回の題目**
だけを抜いて JSONL(gz) にします。全7,906件で **約3MB**。

**政岡さんにお願いしたいのはこれ1回だけです**（`git pull` して上のコマンド、約2分）。
できた `data/syllabus_text.jsonl.gz` を Discord に貼ってください。

### 2. 何をしていないか

- **HTML そのものは要求していません。** `data/raw/detail/` は全件で約0.9GB
  （gzip でも63MB）あり Discord に乗りません。本文3つだけなら3MBです
- タグ付け（Gemini）本体はまだです。ファイルが届いてから
- **`data/raw/` を持っていない人は流せません**（0件で止まり、案内を出します）。
  もし消してしまっていたら教えてください。`scrape/fetch.py` で取り直しますが
  `--delay 2.0` のままで約4.4時間かかります（**縮めるのは禁止事項**）

### 3. 次の人が最初に打つコマンド

    git pull
    python3 tools/extract_syllabus_text.py

### 4. 踏んだ罠

- **時間割コードは数字だけとは限りません。** ラベルの値が
  `138539 (知のジムナスティックス科目)` のように科目区分の括弧付きで入っている
  ものがあり（手元10件中5件）、そのまま id にすると `courses.built.json` の
  id（`"138539"`）と突き合いません。数字だけ取り出しています
  （`scrape/parse.py` は索引側の `code` を使うのでこの罠を踏んでいません）
- **出力は git に入れないこと。** 中身はシラバス原文なので `data/courses.json`
  と同じ線の内側です。`.gitignore` に追加ずみ

## 2026-09-03 ｜ 配点でしぼる（上限スライダー）＋小テストを第5軸に｜ Claude → 次の人

同日の設計スペック `docs/plans/2026-09-03-haiten-filter-design.md` の実装。
右レールの「あなたの優先度（重み0〜5）」を **配点の上限（0〜100%）** に置き換えた。

### 1. 何が動く状態か

ブランチ `feat/haiten-filter`（PR 前）。テストは全部通っています。

    python3 tools/test_haiten_filter.py     # 49件（新規）
    python3 tools/test_conditions.py        # 18件
    node tools/test_bot_flow.mjs            # 17件（LINE。触っていないことの確認）
    cd web && python3 -m http.server 8146 & # 別の窓で
    node tools/test_haiten_ui.mjs http://localhost:8146   # 34件（新規・実ブラウザ）
    node tools/test_conditions.mjs http://localhost:8146  # 18件
    node tools/test_sort.mjs http://localhost:8146        # 13件

- **スライダーは4本**（出席・平常点／期末テスト／小テスト／レポート）。
  数字はシラバスの成績評価の内訳そのもの。「30%」＝その配点が30%以下の科目だけ出す
- **条件チップはスライダーの上へ移し、同じ1つの状態を指す**。
  「出席なし」を押すと出席スライダーが 0% へ動き、0% にするとチップが点く
- **小テストを出席から独立させた**（`parse.py:151` が算出済みの値を捨てていた）。
  採点も第5軸になった
- 焼き直しは **`python3 build.py --rescore`**（`--represet` と同じ経路の拡張）。
  `data/courses.json` 全所属ぶんを持っていない人でもこれで本番データを直せる

### 2. 何をしていないか

- **LINE は一切触っていません。** wangさんの指示で別セッションの担当。
  `score.py:PRESETS` / `build.py:rank_presets()` / `preset_top` / `worker/index.js`
  はそのまま残してあります ―― **消すと配信中の LINE が即死します**。
  `PRESETS` には5軸化に合わせて `quiz` の重みだけ足しました
- **`tools/test_favorite.mjs` が落ちます（`#inspector .detail .favBtn` でタイムアウト）。
  これは main でも同じように落ちる既存の不具合**で、今回の変更とは無関係です
  （`~/Developer/rakutan-db` 本体を配信して実測して確認しました）
- 内容タグ（`docs/plans/2026-09-03-naiyou-tag-design.md`）は未着手。別PR

### 3. 次の人が最初に打つコマンド

    git worktree list                       # .worktrees/haiten があるはず
    cd .worktrees/haiten
    python3 tools/test_haiten_filter.py
    less docs/plans/2026-09-03-haiten-filter-design.md

### 4. 踏んだ罠

- 🚨 **軸を1本足すと、全科目の総合値が上がる。** その軸が満点になる科目
  （小テストが無い6,473件）にとっては加点でしかないからです。実測で
  **判定できた3,602件がすべて上がり、下がった科目は0件**でした（中央値 +2.7）。
  band のしきい値は旧い分布に合わせた定数なので、据え置くと「新しい根拠は
  何も無いのに『軽い』が426件増える」ことになります。
  **順位はほとんど動いていない**（3群とも中央値で0.6ポイント未満）ので、
  目盛りに合わせて **72/55/38 → 79/67/53** に置き直しました。
  **切り上げは厳禁** ―― 53.1 ちょうどに348件（「出席100%」だけで評価される科目は
  入力が同一なので総合値も同一）が固まっていて、54 にすると一斉に「重め」へ落ちます
- **`eval_unclassified` が空でも、内訳が完結しているとは限りません。**
  デンマーク語V〜VIIの6件は `eval_raw` が「試験20%」しか無く、
  4本の上限を20%にしても通り抜けていました。`passes_caps` には
  **合計が `EVAL_TOTAL_MIN`(80) 以上** という条件も要ります
- **Python と JS の二重実装は必ず片方だけ直します。** 上の `EVAL_TOTAL_MIN` の
  修正を `score.py` にだけ入れて `app.js` に入れ忘れ、
  `tools/test_haiten_ui.mjs` が「合計80%なのに6件出ている」で捕まえました。
  **本番は静的配信なので、実際に絞り込んでいるのは `app.js` のほう**です
- **`.sl` の3列目が 16px 固定**でした（目盛りが1桁の「4」だった頃の幅）。
  「100%」にすると枠の外へはみ出して「1」しか読めません。44px にしました。
  はみ出しは `row.scrollWidth <= row.clientWidth` で機械的に検出できます
- 「相性」という言葉は `index.html` の並び替えドロップダウンと `about.html` にも
  ありました。重みが無くなった以上その数字は出せないので、カードは
  **楽単スコア**、並びは「おすすめ順」に言い換えてあります
- **目盛りは 10 刻み。5刻みも実測した上で 10 に決めています（再提案不要）。**
  配点の 7.1%（のべ1,100個）は「5の倍数だが10の倍数でない」値で、
  10の倍数でない配点を持つ科目は **708件＝9.0%**（出席35%の科目は90件）。
  ただし5刻みで増える件数は低いほうに偏り、出席の上限 15% で +134件・25% で +108件、
  **35%以上は +42/+16/+7 とほとんど効きません**。11段で迷わず動かせるほうを採りました。
  上限は「以下」なので **35%の科目が消えるわけではありません**（上限40%で入る）。
  拾えないのは「35%ちょうどで切りたい」という指定だけです。
  **刻みは `app.js` の `CAP_STEP` が正本。** 5刻みを試したとき、URL復元の丸めだけ
  10 を直書きのままだったので 35% が往復で 40% に化けました
  （`tools/test_haiten_ui.mjs` が捕まえた）。丸めに刻みを直書きしないこと

## 2026-09-03 ｜ 絞り込みUIの再設計スペック2本（レビュー待ち・実装未着手）｜ Claude → 次の人

wangさんの依頼。「右の 4本スライダー（出席の緩さ 4 …）が虚である。シラバスに
書いてある配点（%）そのものを出したい」＋「授業内容で探せるようにしたい」。

### 1. 何が動く状態か

**コードは1行も書いていません。** ブランチ `docs/filter-redesign`（PR 前）に
設計スペックが2本あるだけです。

    docs/plans/2026-09-03-haiten-filter-design.md   配点フィルタ
    docs/plans/2026-09-03-naiyou-tag-design.md      内容タグ

実装は**別々の2つの PR** に分けます（`feat/haiten-filter` / `feat/naiyou-tag`）。
相互依存はありませんが、`parse.py` と `build.py` は両方が触るので後発が寄せます。

### 2. 何をしていないか

- **実装計画（`-plan.md`）をまだ書いていません。** wangさんのスペックレビュー待ち
- **内容タグは政岡さんの `data/raw/` キャッシュが要ります。** このマシンには
  詳細HTMLが 10件しかありません（`.gitignore` 対象）。自前で取り直すと
  `--delay 2.0` で約4.4時間かかるので、**まず政岡さんに聞くこと**
- AI（Gemini）にはまだ1回も投げていません。語彙33語は**草案**で、
  品質ゲート（頻度・共起・学部集中度の3表）を通すまで確定しません
- 配点フィルタ側は追加のデータ取得が不要なので、**先にこちらを出せます**

### 3. 次の人が最初に打つコマンド

    git worktree list                      # .worktrees/filter-redesign があるはず
    cd .worktrees/filter-redesign
    less docs/plans/2026-09-03-haiten-filter-design.md

### 4. 踏んだ罠

- **ナンバリングから「授業内容」を作ろうとして1回失敗しました。**
  `08MEEN→機械` `04MATH→数学` は一見きれいですが、実測すると
  そうやって作ったラベルの **77% が「1つの学部で90%以上」** ―― つまり
  `category` が既に持っている情報の言い換えでしかなく、学部フィルタと重複します。
  内容の層を作るときは「**1学部に90%以上偏ったタグは偽タグ**」を必ず自動チェックに入れること
- **preset 4つは LINE の骨格です。** `score.py:PRESETS` → `build.py:rank_presets()`
  → `preset_top` → `worker/index.js:buildRecommendation()` と繋がっていて、
  web から消すだけでは LINE の問診が死にます。配り済みのボタンに
  `action=preset&preset=バイト優先` が残っているので、ハンドラは消さず転送を残すこと
- **上限スライダーを4本とも下げると数学的に必ず0件になります**（配点合計が100%なので）。
  実装ミスに見えますが仕様の性質です。画面で先に警告を出す設計にしてあります
- `scrape/parse.py:151` が `buckets["attendance"] += buckets.pop("quiz")` で
  小テストの配点を**捨てていました**。1行消すだけで4本目が手に入ります（取り直し不要）

## 2026-09-03 ｜ 毎朝のアクセス速報を流入元ごとに Discord へ（cron）｜ Claude → 次の人

本人からの依頼。「毎日のアクセス数を、Instagram / LINE / X と**流入元を分けて** Discord に自動で流したい」。

### 1. 何が動く状態か

**まだ本番には出ていません。** ブランチ `feat/daily-traffic-report`（PR 待ち）。

新しく数を取る仕組みは足していません。**すでにある `POST /api/hit` の blob2（パス）を読むだけ**です。
`/api/hit` はパスを残しているので、配布ずみの `/l/<slug>` がそのまま流入元になります
（＝**過去ぶんの数字も最初から埋まる**。クライアントは1行も変えていない）。

    node tools/test_traffic_report.mjs        # 通過 65 件
    npx wrangler dev --test-scheduled --local # 別の窓で
    curl "http://localhost:8788/__scheduled?cron=0+23+*+*+*"

ローカルで cron → Discord まで一通り通してあります（webhook を 127.0.0.1 に向けて実測）。

- `worker/traffic.js`（新規）… slug の表・SQL・本文の組み立て・cron の中身
- `worker/index.js` … `scheduled` を生やして `runDailyTraffic` を呼ぶだけ
- `wrangler.toml` … `[triggers] crons = ["0 23 * * *"]`（**UTC。JST 08:00**）
- `tools/traffic_preview.mjs`（新規）… けさ届くはずの本文を手元で見る（Discord へは送らない）

**slug を2枚に割らないこと。** 配信（`TRACKING_SLUGS`）も集計も
`worker/traffic.js` の `STATS_CHANNELS` 1枚から作っています。ここから漏れた slug は
404 になるか「直接・その他」へ静かに化けます。テストが両方を見張ります。

**LINE 公式アカウント用に `/l/line`（メッセージ）と `/l/line-rich`（リッチメニュー）を足しました**
（従来の14本 → 16本）。オープンチャットの oc1〜5 とは別枠で数えます。

### 2. 何をしていないか

- ~~本物の SQL を通していない~~ → **2026-09-03 に本番データで確認ずみ**。
  `node tools/traffic_preview.mjs` の結果が `node tools/stats.mjs` と一致（訪問12／表示12／検索42／詳細13）、
  流入元も `/l/shunya`→個人配布5・`/l/ig`→Instagram1・`/` と `/mypage`→直接6 と正しく割れました。
  `CF_ACCOUNT_ID` と `CF_API_TOKEN` は `~/.zshrc` に export ずみなので、そのまま打てば動きます。
- **計測そのものが 2026-09-03 に始まったばかりで、まだ丸一日ぶんのデータがありません。**
  だから 9/4 の朝に届く1通目が「初めてのまともな1日」になります。9/3 の朝に流すと 0件 の通知が出ます
  （出ても壊れてはいない ―― 計測開始前だから）。
- secret が3本未登録です（下記）。`STATS_DISCORD_WEBHOOK` が無いあいだ cron は外へ一切出ません。
- **`/l/line`・`/l/line-rich` はまだどこにも貼っていません。** LINE 公式のリッチメニューと
  自動応答のURLを差し替えるのは人の作業です。貼るまで LINE 公式ぶんは「直接・その他」に混ざります。
- 流入元が分かるのは **slug 付きのリンクを踏んだ人だけ**です。裸のURL・ブックマーク・
  口コミで聞いて手打ちした人は全部「直接・その他」。ここは仕様として諦めています
  （referrer を送らせる案は、Instagram と LINE のアプリ内ブラウザが referrer を落とすので割に合わない）。
- 入口が `/l/ig` でも、サイト内でロゴや About を押すとパスが `/` に変わります。だから
  **流入元の正本は「訪問」**（タブを開いて最初の1回＝必ず入口で立つ）。ページ表示・検索・詳細は参考値です。

### 3. 次の人が最初に打つコマンド

    # ① 本文を手元で見る（鍵は ~/.zshrc に export ずみ。確認ずみなので任意）
    node tools/traffic_preview.mjs

    # ② PR を main へ入れる（約80秒で自動デプロイ）

    # ③ secret を3本入れる（**wrangler.toml にもコードにも書かない。このリポジトリは public**）
    npx wrangler secret put STATS_DISCORD_WEBHOOK   # Discord「サイトトラフィック」の webhook URL
    npx wrangler secret put CF_ACCOUNT_ID
    npx wrangler secret put CF_API_TOKEN            # 権限は アカウント / Account Analytics / 読み取り だけ

    # ④ 翌朝 08:00 を待たずに確かめたいなら、Cloudflare のダッシュボード
    #    （Workers → rakutan-db → 設定 → トリガー）から cron を手で1回実行する

> 🚨 **2026-09-09 追記 ―― ③ と ④ はどちらもこの通りには動かない。**
> ③ `wrangler secret put` は「最新バージョンが未デプロイ」だと落ちる（PR が動いている日はほぼ常にそう）。
> ④ の「手で1回実行する」ボタンは今の UI に無い。
> 正しい手順は先頭の 2026-09-09 の項を読むこと。この誤案内のせいで、
> 速報は6日間 secret が入らないまま放置された。

### 4. 踏んだ罠

- 🚨 **Workers の入口モジュールは「関数以外の named export」を受け付けない。**
  `export const STATS_SQL = "…"` を `worker/index.js` に置いたら、`wrangler dev` が
  `Incorrect type for map entry 'STATS_SQL': the provided value is not of type
  'function or ExportedHandler'` で**起動ごと**落ちました（＝本番なら全機能が死ぬ）。
  単体テスト（node から import）では素通りするので、**入口を触ったら必ず一度 `wrangler dev` を起こす**。
  表や SQL 文をテストから読みたいときは、入口ではない別ファイルに置く（それが `worker/traffic.js`）。
  戻り防止として `test_traffic_report.mjs` が `worker/index.js` の `export const|let|var|class` を弾きます。
- **cron の時刻は UTC。** `0 8 * * *` と書くと JST 17:00 に鳴ります。JST 08:00 は `0 23 * * *`（前日）。
- Analytics Engine を読むときは `_sample_interval` を掛ける。件数が増えると Cloudflare 側が
  間引いて保存するので、掛け忘れるとその日だけ静かに少なく出ます（`tools/stats.mjs` と同じ罠）。
- 流入元の**内訳を出す条件は「その日いくつ来たか」ではなく「そのチャネルを何本の slug で配ってあるか」**。
  本番データで見て直しました ―― 1本しか来なかった日に「個人配布 5」とだけ出ても、
  誰の紹介で来た5人なのかが読めない（そこが知りたい欄なので）。X のように配布が1本だけの欄には付けません。
- **0件のときに黙らない設計にしてあります。** Discord 上では「誰も来なかった」と
  「計測が壊れた」が同じ沈黙に見えるためで、0でも失敗でも1通は鳴ります。
- `tools/test_favorite.mjs` は**この作業より前から落ちています**（`#inspector .detail .favBtn` が
  30秒出てこない）。`main` でも同じところで落ちるので、今回の変更とは無関係です。誰かの担当分。

---

## 2026-09-02 ｜ ヘッダの組み替え（GUILD をロゴの隣へ／マイページを隅へ／口コミを塗る）｜ Claude → 次の人

本人からの依頼、3点。
① 「Designed by GUILD」をロゴ「ラクハン」の側へ寄せる ②空いた右側にマイページを移す
③ マイページが居た場所（ナビの4つ目）に口コミを書くを持ってきて、オレンジで目立たせる。

> **2026-09-02 追記3** ―― ナビの `About` を `About ラクハン` に戻した（本人の希望）。
> 隙間を 8→6px にして 390px 以上は4項目が1行に収まる（実測 必要 357.9px / 使える幅 358px）。
> **360〜375px は入らず2行になる**（375px で 21px 足りない）。ただし口コミは右端＝
> マイページの真下に残るので、単独で左下へ落ちる元の問題は再発しない。
> 1行を全機種で通したいなら `About` に戻すのが唯一の手。ラベルを縮めずに詰める余地はもう無い。

> **2026-09-02 追記2（同日中の続き）** ―― 口コミの位置を直した。
> 400〜499px ではナビが `3＋1` に折り返し、**口コミだけが単独で最下段の左に取り残されていた**
> （1行まるごとを1つのボタンが食う）。`margin-left:auto` で帯の右端＝マイページの真下に固定し、
> ナビの `About ラクハン` を `About` に短縮して4項目を1行に収めた（正式名は `aria-label` で渡している）。
> 隙間と文字も狭い画面だけ一段詰めた（12→8px / 13→12px）。
> **ヘッダは 139px → 99px**（360px 以上で1行）。320px だけは入らず2行になるが、そのときも右端に残る。
> 外したもの：`@media (max-width:399px)` の「ナビを 2×2 に組む」ルール。
> grid にすると `margin-left:auto` が効かないので、戻すなら右端固定ごと組み直すこと。

### 1. 何が動く状態か

**本番に出ています**（`main` `73d0cd3`・2026-09-02 16:54 反映確認）。
全6ページで `hdMy` / `navCta` の存在と、`tokens.css` の境目が 1023px であることを確認ずみ。

    curl -s https://rakuhan.nocode-sol.co.jp/ | grep -c 'class="navCta"'   # 1 なら反映済み

戻すときは `git revert 73d0cd3` を `main` へ。ヘッダ以外に触れていないので単独で戻せます。

    python3 -m http.server 8140 --directory web
    node tools/test_mypage.mjs http://localhost:8140   # OK 51
    node tools/test_onboard.mjs http://localhost:8140  # OK 30
    node tools/test_index_gate.mjs http://localhost:8140  # OK 37
    node tools/test_feedback.mjs http://localhost:8140 # 通過 40
    node tools/test_version.mjs http://localhost:8140  # 98件
    python3 tools/test_shell_inject.py                 # OK 47
    python3 tools/test_tokens.py                       # OK 103

ヘッダの構造（全6ページ共通。正本は `templates/shell.html`）:

    〜1023px  1行目： [ラ]クハン │ Designed by GUILD        (マイページ)
              2行目： 科目をさがす  今後のステップ  About ラクハン  【口コミを書く】
    1024px〜  1行  ： [ラ]クハン │ Designed by GUILD  …  ナビ4項目 【口コミを書く】 (マイページ)

- **GUILD はロゴの隣**。`.by{margin-left:auto}`（右端へ飛ばす指定）を外しただけ
- **マイページはナビの外**（`.hdMy`）。細い枠の丸ボタン。塗らないのは「塗るのは1画面に1つ」を守るため
- **口コミを書く（`.navCta`）はオレンジの塗り**。文字は白ではなく `--brand-ink`（黒）。
  白は `#DB6209` の上で 3.67:1 しか出ず、小さい文字の 4.5:1 に届かない（黒なら 4.75:1）
- 現在地の印：ナビは下線、口コミは白いリング（オレンジ地に橙の下線は見えないため）、
  マイページは枠がオレンジになる

ヘッダの高さ（実測、mypage）：320〜430px = 139px ／ 520〜1023px = 105px ／ 1024px〜 = 65px。
**ナビが5項目から4項目に減ったので、狭い画面では前より低い**（400px 未満の 2×2 が 3行→2行）。

### 2. していないこと・変えたこと

- **ヘッダが1行になる境目を 640px → 1024px に上げた。** マイページを1行に足すと
  ロゴ・ナビ・マイページの合計が 943px 必要で、640〜942px では GUILD が折れ、
  口コミの塗りが2行に割れていた（実測 768px でヘッダ 124px）。入らない幅は2段のままの方が低い。
  `tokens.css` の `--fs-hdr-sub` の境目（640→1024）も揃えた。**この値はヘッダ専用**で、
  他に使っている箇所は無いことを grep で確認ずみ
- **`web/index.html` を手で編集していない。** 変えたのは `templates/shell.html` で、
  `build.py` の `read_shell()/inject_shell()` を呼んで6ページへ注入した（松下さんの担当ファイルを直接触らない）
- **`python build.py` は丸ごとは流していない**（手元の `data/courses.json` が 1,112件しかなく通らない ―― 9/1・9/2 のエントリと同じ）。
  外殻の注入だけを呼んだ
- **`.fab`（一覧の下に浮く「口コミを書く」）はそのまま。** あちらは
  「いま開いている科目への口コミ」で、ナビの `.navCta` は `/kuchikomi` への移動。別物なので両方残した。
  画面に橙の丸が2つ並ぶのが気になるなら、消すのは `.fab` ではなく先に相談を（投稿数に直結する）
- **PC でのタブ順が見た目と1つズレる。** DOM は ロゴ→マイページ→ナビ の順（狭い画面の見た目に合わせた）で、
  1024px 以上では `order` でナビを先に見せている。読み上げの順としては壊れていないが、
  気になるなら DOM を並べ替えて狭い画面側を grid で拾い直すこと
- **口コミが増えないままなら、この塗りは効いていない。** 効果の確認は Cloudflare Web Analytics の
  `/kuchikomi` のページビューで見る（今回は数字を取っていない）

### 3. 次の人が最初に打つコマンド

    python3 -m http.server 8140 --directory web
    # 390px（スマホ）と 1280px（PC）と 1023/1024px の境目を見る
    node tools/test_mypage.mjs http://localhost:8140
    python3 tools/test_shell_inject.py && python3 tools/test_tokens.py

ヘッダを直すときは **`web/*.html` ではなく `templates/shell.html`** を編集し、

    python3 -c "import build; p=build.read_shell(); print([x.name for x in build.PAGES if build.inject_shell(x,p)])"

で6ページへ流す（`python build.py` はデータが揃っていないと通らない）。

### 4. 踏んだ罠

- **`.hd` を grid にしたのに `.nav` へ `grid-column:1/-1` を書き忘れ、ナビの帯が右端で切れた。**
  背景色が付いている要素を grid のセルに入れると、はみ出しではなく「短い帯」として静かに出る。
  負のマージンで幅いっぱいに見せている要素は、**親を grid に変えた瞬間にセル幅に閉じ込められる**
- **オレンジの塗りにホバーで `opacity:.88` を当ててはいけない。** `kuchikomi.css` の
  `.primary-btn` と同じ書き方だが、ヘッダは濃色帯なので橙が地に沈み、黒文字が 3.94:1 まで落ちる。
  明地のボタンでは起きない。輪郭（box-shadow）で応えるようにした
- **`shell.js` が `.nav a[data-nav=...]` で現在地を探していた。** マイページをナビの外へ出した瞬間、
  `/mypage` だけ現在地が付かなくなる。`header [data-nav=...]` に広げた。
  ナビから何かを出すときは、この1行を必ず一緒に見ること
- **`tools/test_mypage.mjs` が「ナビが5項目」を数えていた。** 4項目＋ナビ外の1つに直し、
  「口コミが `.navCta`（塗り）であること」を足した。塗りが外れたら気づける
- **`tools/test_favorite.mjs` と `tools/check_division_ui.mjs` は落ちるが、この変更とは無関係。**
  前者は 9/1 の HANDOFF に既出（待っている `#inspector .detail .favBtn` は #90 で意図的に消した要素）。
  後者は `#divs` の `.chips` が既定で `hidden`（アコーディオン化）なのにテストが開かずに click しており、
  390px でも 1280px でも同じ場所で止まる。どちらもヘッダには触れていない
- **`tools/test_eligibility.py` は Python 3.9 では実行できない**（`str | None` の注釈）。
  この端末の `python3` は 3.9 系。落ちても慌てないこと
- **この端末には `node` も `node_modules` も無い。** `~/.nvm/versions/node/v22.23.2/bin/node` を直に叩き、
  playwright は scratchpad に入れて動かした（リポジトリには何も残していない）。
  `~/Library/Caches/ms-playwright` のブラウザは 1223 で、playwright 1.62.1 が要求する 1234 と番号が違う
- **しゅんやさんの端末の `~/Desktop/rakutan-db-main` は git リポジトリではない。** ZIP を展開したもので、
  `.git` が無い＝そのままでは push できない。今回は `main` を scratchpad へ clone し、
  12ファイルを上書きしてコミットして押した。**押す前に `diff -rq` で main と突き合わせ、
  差分が今回の12ファイルだけであることを確認すること**（他人の作業が混ざったまま押さないため）
- **Homebrew も `gh` も入っていなかった。** Homebrew は sudo が要るので入れず、
  `gh` の公式バイナリ（darwin arm64）を `~/.local/bin/gh` に置いた。認証は済んでいる
  （`olive10ma10`・keyring・`repo` スコープ）。**PATH に `~/.local/bin` が無いのでフルパスで叩くこと**

---

## 2026-09-03 ｜ 「本当の訪問数」を数えられるようにした ｜ Claude → 次の人

本人から「AI のクローラや自分たちの閲覧が混ざっていない数字が欲しい」。
調べた結果、**混ざっていたのは思っていた場所ではなかった**ので、まずそこから。

- Cloudflare の数字は2種類ある。**Workers のリクエスト数**（サーバ側）は
  GPTBot・ClaudeBot・スキャナまで全部入りで、これは訪問数として使えない。
  一方 **Web Analytics の beacon** はブラウザで JS が動いたときだけ上がるので、
  JS を動かさないクローラは最初から入っていない
- 残っていた穴は2つ ―― ① ダッシュボードで **`Exclude Bots = Yes`** を
  掛けていなかった（JS をレンダリングする Googlebot はここで落ちる）。
  これは本人が 9/2 に設定ずみ。② 自分たちの閲覧。これが今回のコード

### 1. 何が動く状態か

```bash
node tools/test_analytics.mjs        # OK 65（偽ブラウザ＋Worker の両方）
python3 -m http.server 8140 --directory web &
node tools/test_sort.mjs             # OK
node tools/test_mypage.mjs           # OK 51 checks
python3 tools/test_shell_inject.py   # OK
```

**PR #95（2026-09-03 マージずみ）と PR #97 の2本立て。**
#97 は当初 #96 として #95 の上に積んでいたが、#95 を `--delete-branch` 付きで
マージした時点で base ごと消えて自動クローズされた（GitHub は再オープンさせない）。
作り直したのが #97 で、中身は同じ・main の上に rebase ずみ。

**#95 ― 計測の入口を1本に。** `web/assets/analytics.js` が唯一の正本になり、
6ページに複製されていた beacon のタグが消えた。チームに配る URL:

    https://rakuhan.nocode-sol.co.jp/?nostats=1   … 以後この端末を数えない
    https://rakuhan.nocode-sol.co.jp/?nostats=0   … 数に戻す

踏むと帯が4秒出る。印は localStorage の `rk_nostats` ひとつ。
**ブラウザごと・端末ごとに1回ずつ**必要（シークレットには残らない）。

**#97 ― 自前の計測 `POST /api/hit`。** Analytics Engine（`STATS` 束縛・
データセット `rakutan_use`）へ3種類だけ書く: `pv` / `search` / `detail`。
読み出しは `CF_ACCOUNT_ID=… CF_API_TOKEN=… node tools/stats.mjs [日数]`。
Cookie・端末ID・IP・**検索語**・科目IDは送っていない（送るのはパスだけで、
クエリは Worker 側で落としている）。

実ブラウザで確認ずみ ―― 読み込みで `{e:"pv",n:1}`、カードを開いて
`{e:"detail"}`、同じ語で2回検索して `search` は1件、`?nostats=1` のあとは0件。

### 2. 何をしていないか

- **まだデプロイしていない。** `[[analytics_engine_datasets]]` を足したので、
  マージ後の自動デプロイで初めて `STATS` が生える。それまで `/api/hit` は
  204 を返すだけで何も記録しない（束縛が無い環境で落ちないことはテストずみ）
- **API トークンを作っていない。** `tools/stats.mjs` は
  「アカウント / Account Analytics / 読み取り」だけのトークンが要る。
  作れるのは本番アカウントの持ち主（政岡さん）。作り方は stats.mjs の先頭
- **広告ブロッカーにどれくらい塞がれているかは、まだ数字が無い。**
  デプロイ後、Web Analytics の数と `stats.mjs` の `pv` を並べて初めて分かる
- **無料枠（Analytics Engine 1日10万件）の見張りが無い。** 履修登録の山で
  近づいたら、まず `pv` を落として `search` / `detail` だけにする
- **`/about` に説明を足していない。** 元から利用者向けの計測の記載が無く、
  今回も個人を特定する情報を増やしていないため、文面を触っていない
- `tools/test_favorite.mjs` は落ちるが **main でも同じように落ちる**
  （`#inspector .detail .favBtn` が出ない）。今回の変更とは無関係

### 3. 次の人が最初にやること

```bash
gh pr merge 97 --squash --delete-branch   # #95 はマージずみ。約80秒で自動デプロイ
# デプロイ後、自分の端末を除外してから数分待って:
CF_ACCOUNT_ID=<32桁> CF_API_TOKEN=<作ったトークン> node tools/stats.mjs 7
```

`stats.mjs` が「まだ1件も届いていません」と言ったら、疑う順番は
① まだデプロイされていない ② **nginx が Origin と Referer を両方落としている**
③ 自分の端末が `?nostats=1` で除外されている。

### 4. 踏んだ罠

- **Web Analytics の Rules（パスで計測を止める機能）は使えない。**
  あれは Cloudflare に DNS を向けたサイト専用で、独自ドメインは
  nginx（VPS）から Worker へ中継している＝向けていない。除外は自前で持つしかない
- **`data-cf-beacon` 属性は、動的に足したタグで読まれる保証が無い。**
  トークンは `?token=…` のクエリで渡す（Cloudflare 公式のタグマネージャ向けの書き方）
- **`showDetail()` の中で数えてはいけない。** あの関数は画面幅が変わったときにも
  呼ばれるので、PC で窓を縮めただけで「詳細を開いた」が1件増える。
  数えるのは `bindCardHandler` のクリック側
- **`/api/hit` で Origin を必須にしてはいけない。** nginx がヘッダを落とす設定に
  変わった日に、集計が誰にも気づかれずゼロになる。だから
  「**合わない Origin だけを弾く**（無いものは通す）」にしてある
- **Analytics Engine の集計では `_sample_interval` を必ず掛ける。**
  件数が増えると Cloudflare が間引いて保存するので、掛け忘れるとその日だけ
  静かに少なく出る（`tools/stats.mjs` の SQL に入れてある）
- **積んだ PR（stacked PR）の下の段を `--delete-branch` でマージしてはいけない。**
  base ブランチが消えた瞬間、上の段の PR は **retarget ではなく自動クローズ**され、
  しかも GitHub は再オープンさせてくれない（作り直すしかない）。
  下の段は `--delete-branch` を付けずにマージし、上の段の base を main に
  付け替えてからブランチを消すこと
- **`[[analytics_engine_datasets]]` は、先にダッシュボードで dataset を作らないと
  デプロイが落ちる**（`[code: 10089] You need to enable Analytics Engine`）。
  2026-09-03 に20分溶かした。厄介なのは **`wrangler deploy --dry-run` では気づけない**
  こと ―― dry-run は束縛を一覧に出すだけでサーバへ問い合わせないので、
  ローカルでは何の問題も無いように見える。作る場所は
  `dash.cloudflare.com/<account_id>/workers/analytics-engine` で、
  「Enable」ボタンは無く **Create Dataset が実質の有効化**。
  入力する2つは wrangler.toml と完全一致させること（`rakutan_use` / `STATS`）
- **`sendBeacon` は DevTools の Network で `ping` 型として出る。**
  「Fetch/XHR」で絞ると **1件も見えない**ので、動いていないと誤診する。
  「全部」にしてから `hit` で絞ること
- **PM 本人のブラウザで beacon が `ERR_BLOCKED_BY_CLIENT` になっていた**（2026-09-03 実測）。
  広告ブロッカーが効いているのは仮説ではなく事実で、
  Cloudflare Web Analytics の数字が下限であることの裏付けになる

---

## 2026-09-02 ｜ マイページの「LINE 連携」｜ Claude → 次の人

本人から「マイページに LINE のログイン窓口を」という依頼。ただし本人の指定で
**「ログインというより公式アカウントのフォロー」**。だから **LINE Login (OAuth) も
LIFF も入れていない**。チャネルの追加設定も、サーバ側の実装も、通信も無い。
やっているのは「友だち追加のリンクを置き、繋がっている**とサイト側が思っている**
状態を localStorage に覚える」だけ。

### 1. 何が動く状態か

    python3 -m http.server 8141 --directory web
    node tools/test_mypage.mjs   http://localhost:8141   # OK 49
    node tools/test_onboard.mjs  http://localhost:8141   # OK 30
    node tools/test_store.mjs                            # OK 42
    python3 tools/test_tokens.py                         # OK 101

マイページの先頭（プロフィールの上）に「LINE 連携」の節が出る。2状態:

- **未連携** … 何が届くかの2行 ＋「LINE で友だち追加」ボタン
  （`https://line.me/R/ti/p/@733udbnt`・フッタと同じ公式アカウント）
- **連携済み** …「LINE 連携済み」＋「LINE を開く」＋
  取り消し導線「まだ友だち追加していない場合はこちら」

**印（`rk_line_linked`）が立つのは2つの場合だけ**:
① bot の「ラクハンで見る」から `?from=line` で来たとき（`web/assets/app.js`。
既存の学部・学年の引き継ぎと同じ分岐に1行足しただけ）
② マイページの友だち追加ボタンを押したとき

変更点:

- `web/assets/store.js` … 6つ目の鍵 `rk_line_linked` と
  `isLineLinked / markLineLinked / clearLineLinked`。`removeItem` は足していない
  （memFallback の後始末が read/write の2本で閉じている形を崩さないため。`"0"` を書く）
- `web/assets/app.js` … `from=line` の分岐の先頭で `markLineLinked()`。
  学部・学年の検証**より前**に置いた ―― クエリが壊れていても、bot のボタンから
  来たことは確かなので
- `web/mypage.html` / `mypage.js` / `mypage.css` … 節の骨格と `renderLine()`。
  `renderLine()` は `boot()` の **fetch より前**に呼ぶ（下の catch は return するので、
  後ろに置くと timetable.json が落ちたとき LINE の節ごと消える）

### 2. 何をしていないか

- **`tools/test_tokens.py` に基準を外す枠（`EXEMPT`）を足した。** ボタンは LINE 公式の
  緑＋白（`--sns-line` #06C755 ＋ `--sns-line-ink` #fff）にしたが、この組み合わせは
  **2.26:1** しかなく 4.5:1 に通らない。LINE 側のガイドラインで色を変えられない
  ブランド資産なので、この1組だけ外している（本人判断）。**外した組も測って毎回
  数字を出す**ので、黙って通ることはない。
  **ここに足していいのは「外部が色を指定していて動かせない資産」だけ。**
  「通らないから外す」で足したくなったら、それは `CONTRAST` の仕事
- **`version.js` に版を足していない。** #90・#91 も足しておらず、版は PR ごとではなく
  リリースごとに切っているように見えたため。次の版を出す人が
  「マイページから LINE 公式アカウントを友だち追加できるようにしました」を拾ってほしい
- **`?from=line` をマイページでは消費していない。** bot の `siteUri()` は `/` しか
  指さないので、`/mypage?from=line` は現状ありえない。bot がマイページを指すように
  なったら、URL 消費を共通関数に出すこと（今は app.js に1つだけ）
- **`python build.py` は流していない**（表示だけの変更。手元の `data/courses.json` は
  1,112件しかなく、そもそも通らない ―― 9/1 のエントリと同じ）
- **`tools/test_favorite.mjs` は落ちるが、この変更とは無関係。** `origin/main` の
  ソースを `git archive` で取り出して同じテストを流し、同じ Timeout を確認ずみ。
  待っているのが `#inspector .detail .favBtn` で、これは **#90（9/1 の詳細パネル整理）で
  意図的に消した要素**。テスト側の追随漏れ

### 3. 次の人が最初に打つコマンド

    git switch feat/mypage-line-link
    python3 -m http.server 8141 --directory web
    # 390px でマイページを開く。localStorage の rk_line_linked を消すと未連携に戻る

### 4. 踏んだ罠

- **押した `<a>` を click の処理中に DOM から外すと、ブラウザによっては
  `target="_blank"` の遷移が実行されない**（「押したのに LINE が開かない」）。
  `markLineLinked()` の直後に `renderLine()` を呼びたくなるが、`setTimeout(…, 0)` で
  次のタスクまで待たせている。テストも `waitForSelector("#mpLineUndo")` で
  この間を待っている
- **押した先で本当に友だち追加したかは、サイトには絶対に戻ってこない。**
  だから「連携済み」は嘘をつきうる。取り消し導線（`#mpLineUndo`）は飾りではなく、
  この嘘の唯一の出口。消さないこと
- **共有リンク（`?faculty=&year=` だけ）で印を立ててはいけない。** 学部・学年の
  引き継ぎが `from=line` の有無で線を引いているのと同じ理由で、友だち追加して
  いない人のマイページに「連携済み」と出てしまう。`test_onboard.mjs` の⑩に
  この確認を足した

---

## 2026-09-01 ｜ 科目詳細パネルの整理（案A）｜ 松下(Claude) → 次の人

本人（松下）から「『科目を探す』の科目詳細欄のUIがごちゃごちゃ」という相談。
390px で実測すると **詳細だけで 949px（カード全体 1,193px ＝ 画面3枚ぶん）** あり、
原因は情報量より **操作の並べ方** だった ―― 全幅の灰色ボタンが5つ縦積みで、
最後の ☆ はラベルが無く、カード右上の ☆ と機能が重複していた。

3案（見出しで区切る／タブ／要約ファースト）をモックで並べて比較し、**案A を採用**。
**合格条件は本人の指定で「押すべきボタンが一目で分かる」の1つ**に確定している。
比較モック（案B・案Cも2ページ目に残してある）:
https://claude.ai/code/artifact/5f8a571e-d286-4b33-ac9d-95fdf3bde818

### 1. 何が動く状態か

    python -m http.server 8123 --directory web

390px で科目カードをタップ → 詳細が開く。1280px 以上では右カラムに出る。
※ ブラウザのキャッシュが強いので、直らないときは Ctrl+Shift+R。

実測（【総合】カーボンニュートラルと私たちの未来 / 口コミ4件）:

- **スマホ 390px**：カード 1,193px → 1,046px（詳細 949px → 801px）
- **PC 1280×1000・口コミを開いた状態**：右カラムの中身 1,376px → **1,103px**、
  「時間割に追加」の位置 1,208px → **925px**（枠は 968px）

変更点（`web/assets/app.js` と `web/assets/app.css` の2ファイルのみ）:

- **操作を5つ→3つ。** 時間割に追加＝主（`--brand` の面）／この科目の口コミを書く・
  この科目のKOAN公式シラバスを見る＝副（`--brand-soft` の面）。新しい `.dActs` でまとめた
- **詳細の ☆ を削除**（`detailHtml` と `.detail .favBtn`）。カード右上の ☆ が残り、
  クリックの同期は `data-id` でまとめて行っているので機能は落ちない
- **「口コミを見る（N件）」→「N件すべてを1件ずつ読む →」のテキストリンク風に格下げ。**
  要素は `<button class="panelBtn">` のまま（`<a>` にすると `panelBtnFor()` /
  `openPanel()` / `panelSetOpen()` の3箇所に影響する）
- **見出しで2つに区切った**（`.dSec` / `.secH`）：「重さの根拠」「口コミ N件」
- **データなしの軸を1行に畳んだ**（`.axMiss`）。`axRow()` は値が無いと空文字を返すようになり、
  ラベル集めは `detailHtml` 側でやる
- **一言は先頭3件まで**（`reviewHtml`）。残りは上のリンクから1件ずつ読む
- `.ttAddBtn[aria-pressed="true"]`（時間割に入っています）は面を `--dim` に落とした。
  主ボタンのままだと「まだ押していない」に見えるため
- **PC の「1件ずつ」を、集計の下に足す形から「集計 ⇄ 1件ずつ」の差し替えに変えた**
  （`openPanel` の PC 分岐）。「口コミ N件」の節の中身だけが入れ替わり、
  リンクの文言は「閉じる」ではなく「集計に戻る」になる。
  **重さの根拠（4軸）と操作は動かない**ので、当初の意図「4軸を見ながら口コミを読む」は残る。
  スマホ（全画面シート）は変更なし

**変えていないもの**：一言→数値の順序（しゅんやさんの指摘④で意図的に入れ替えた順）、
担当教員の位置、`.conf`（信頼度）の文言、`tokens.css`、`templates/shell.html`。

### 2. 何をしていないか

- **`python build.py` が通っていない。** 手元の `data/courses.json` が 1,112件（共通教育のみ）で、
  `web/data/courses.built.json` の 7,877件（全所属）より少ないため、build.py が
  「6,765件が消える」と警告して中止する。**これは正しい動作。**
  `--allow-fewer-courses` は付けていない。今回の変更は表示だけなので再ビルドは不要だが、
  **全所属ぶんの courses.json を持っている人（wang / 政岡）でないと build.py は流せない**
- **`tools/test_reviews.py` が落ちる。今回の変更とは無関係**（変更前の状態でも同じく落ちる）。
  中身は「実データの受講年が全件埋まっている」で、科目 **137199** の口コミに `taken_year` が無い。
  口コミ取り込み（wang / しゅんや）の領域なので触っていない
- **PC の「1件ずつ」は、残りのスクロールが消えたわけではない。** 差し替え式にして
  中身 1,376px → 1,103px、「時間割に追加」の位置 1,198px → 925px まで縮めたが、
  枠は 968px（1280×1000）なので、開いた状態から操作へ行くにはまだ少しスクロールする。
  詰めるなら `.dActs` を列の下端に貼り付ける（`position:sticky; bottom:0`）案がある。**未着手**
- **口コミが10件を超えたときは未検証。** いまの最大は4件。100件目標なので1科目10件は
  起こりえる。そのときは「1件ずつ」を5件で切って「もっと読む」を足すことになる
- **削除した説明文の行き先が無い。** 詳細から消した
  「定員・レポートの分量・テストの難しさは KOAN に書いていない。ここだけが情報源。」は、
  **いま UI のどこにも無い。** 右カラムの空状態（`index.html` の `.inspectorEmpty`）には
  軽い/ふつう/重いの凡例と信頼度の説明しかない。About か空状態への移設は未着手
- 実機（iPhone / Android）での確認はしていない。Chromium の 390px / 1280px と
  ダークモードのみ

### 3. 次の人が最初に打つコマンド

    python -m http.server 8123 --directory web
    # 別のターミナルで
    for t in web_split tokens layout shell_inject scoring_gate; do python tools/test_$t.py; done

上の5本は通る（test_reviews は上記の理由で落ちるが、この変更とは無関係）。
PR を出す前に、全所属ぶんの `data/courses.json` を持っている人が `python build.py` を流すこと。

### 4. 踏んだ罠

- **`.panelBtn` を `<a>` に変えてはいけない。** 見た目はリンクにしたが、要素は button のまま。
  `panelBtnFor()` が `.panelBtn[data-id=...]` で探し、`openPanel()` が `insertAdjacentHTML`
  でリストを差し込み、`panelSetOpen()` が `textContent` を書き戻している
- **PC の差し替えは「隠す」と「戻す」が別の関数にある。** `openPanel` が
  `.rv` に `hidden` を付け、`panelSetOpen` が `.rv[hidden]` から外す。
  片方だけ直すと、閉じても集計が戻らない（または二重に出る）
- **ボタンの文言は2箇所にある。** `detailHtml` と `panelSetOpen` の両方に
  「N件すべてを1件ずつ読む →」がある。片方だけ直すと、閉じた瞬間に文字が変わる
- **`--brand-line`（#f0c9a8）の1px枠は白地の上で 1.54:1 しかない。** 最初のモックは
  白地＋枠線のボタンだったが、操作の境界に必要な 3.0:1 に届かないので、既存の
  `.reviewBtn` と同じ「淡い面」に変えた。**枠線で階層を作ろうとしないこと**
- **`--scale-heavy-soft` を「データなし」の地に使わないこと。** 赤系の地を敷くと
  「この科目は重い」に見える。情報が無いことは重さではない。`--dim`（中立）を使う
- **フッタが UI のラベルを文字列で名指ししている。** `templates/shell.html:34` に
  「科目を選ぶと出る「KOAN公式シラバスを見る」から開けます。」とある。
  この文言を縮めると、shell.html + build.py + 6ページに差分が広がる。だから
  ボタンを横2列にせず、ラベルを保ったまま縦3つにした
- **`tools/shots.mjs` は静的サーバ相手だと最後の `11-progress` で落ちる。**
  `tools/progress.html` は `web/` の外にあり静的サーバから見えないため。11枚は撮れている
- **Windows のコンソールは cp932 なので、テストの失敗メッセージが
  `UnicodeEncodeError` で潰れる。** `PYTHONIOENCODING=utf-8 python tools/test_reviews.py`
  で読める。これを知らないと「何が落ちたか」が分からない

---

## 2026-09-02 ｜ 口コミが入ったら Discord に通知（投稿を Worker 経由にした） ｜ wang(Claude) → 次の人

「サイト経由の口コミが入ってきたら通知してほしい」への対応。**通知そのものより、
投稿を落とさないことを優先して設計している**（今日は履修登録開始日）。

これまで投稿は `web/assets/kuchikomi.js` から GAS を直接叩いていたので、
Worker は投稿を一件も見ておらず、「来た」を知る手段が無かった。そこで
**投稿を Worker 経由に変え**、GAS が success を返したときだけ Discord へ1通鳴らす。
**GAS もスプレッドシートも列も payload も変えていない**（しゅんやさんの持ち場は無傷）。

### 1. 何が動く状態か

    node tools/test_kuchikomi_relay.mjs    # 36件パス
    # 実物での確認（本番 GAS へ1件だけ流した）:
    npx wrangler dev --port 8788 --local
    curl -X POST -H 'content-type: text/plain' --data-binary @payload.json \
      http://localhost:8788/api/kuchikomi     # → {"status":"success"} / 3.4秒

- `worker/index.js`：`POST /api/kuchikomi` を新設。受け取った body を**一字も変えず**
  GAS へ中継し、GAS の応答をそのままクライアントへ返す。`status:"success"` のときだけ
  `ctx.waitUntil()` で Discord へ送る（応答は待たせない）
- `web/assets/kuchikomi.js`：`GAS_URL` → `POST_URL = '/api/kuchikomi'`（実質2行）。
  成功判定・toast・localStorage は触っていない。ついでに跨オリジンでもなくなった
- 通知の形（自由記述は載せない。読みたい人はシートを開く）:

      📝 口コミが1件（2科目）  基礎工学部・電子物理科学科・2年・春・夏学期
      ・線形代数学I（佐藤）
      ・基礎工学のための数学A（田中）

- 科目は10件まで並べ、超えた分は「… ほか N 科目」。`allowed_mentions` は閉じてある
- **本番でも実測ずみ（2026-09-02、デプロイ版 `e6b75df7`）**:
  `GET /api/kuchikomi` は独自ドメイン・workers.dev とも 405、
  `POST` は `{"status":"success"}` が 3.41秒で返る（＝Cloudflare の本番エッジ → GAS は通る）

### 2. 何をしていないか

- ★**Discord に通知がまだ届いていない（調査中）。** マージ・デプロイ・secret 登録は
  すべて済み、**GAS への中継は本番エッジで実測ずみ**（下記）。それでもチャンネルに
  出ないので、残る疑いは「登録した URL が、作り直す前の消したウェブフックのもの」。
  切り分けは ①その URL に直接 `curl` して新チャンネルに出るか見る
  ②`npx wrangler secret put REVIEW_DISCORD_WEBHOOK` で入れ直す
  ③`npx wrangler tail` を出しながら1件投稿して `review webhook failed <status>` を見る、の順
- ★**しゅんやさんのシートにテスト行が2行入っている**
  （`【テスト】通知配線の疎通確認…` と `【テスト】本番エッジの疎通確認…`。学部名も `【テスト】…`）。
  **削除が要る**。調査でもう1件増えることがあるので、`【テスト】` で始まる行は全部消してよい
- `REVIEW_DISCORD_WEBHOOK` は登録ずみ（`npx wrangler secret list` に出る）
- `server.py`（ローカル開発サーバ）は `/api/kuchikomi` を持たない。**ローカルで投稿を
  試すには `npx wrangler dev`**。`server.py` に中継を足すかは未決（足せばローカルからも
  本番シートに書けてしまうので、足さない方がいいかもしれない）
- 日次ダイジェストは**選ばなかった**。件数を数えるには保存先（D1）か GAS 側の改修が要り、
  どちらも「通知が欲しいだけ」に対して重い。1投稿1通なら記録が要らない
- 通知は D1 に何も残していない。`tools/ingest_reviews.py` の手動 TSV 取り込みは今まで通り
- 松下さんの担当領域（投稿の導線＝`kuchikomi.js`）に2行入っている（担当表は README 7章）

### 3. 次の人が最初にやること

通知が届かない件の切り分け（上の ★1つめ）。ウェブフック URL を手元に用意して:

    # ① URL 自体が生きているか（シートには何も書かない）
    curl -X POST -H 'content-type: application/json' \
      -d '{"content":"接線テスト"}' '<ウェブフックURL>'

    # ② 入れ直す
    cd ~/Developer/rakutan-db && npx wrangler secret put REVIEW_DISCORD_WEBHOOK

URL は Discord の該当チャンネル → 編集 → 連携サービス → ウェブフックを作成 → コピー。
（意見箱 `FEEDBACK_DISCORD_WEBHOOK` と同じ作り方。別チャンネルでよい）

**ウェブフックを消したり作り直したりしたら、secret も入れ直すこと。** URL が変わるので、
消した方の URL が secret に残っていると、投稿は成功するのに永久に鳴らない
（Worker 側は Discord の失敗を握りつぶす設計なので、画面には何も出ない）。

### 4. 踏んだ罠

- **GAS の `/exec` は GET でリダイレクト0の 200 を返す。** 「302 を Worker が跨げるか」を
  最大のリスクとして見ていたが、実測では存在しなかった。POST も workerd から素通りする
- **通知のために投稿を落とす設計にしてはいけない。** webhook 未設定・Discord 落ち・
  body 破損のどれが起きても中継だけは通る、をテストで固定してある。ここを緩めると
  一番混む日に投稿ごと死ぬ
- **PR を出すと Workers Builds がブランチをビルドして「デプロイされていないバージョン」を
  作る。** その状態だと `wrangler secret put` が
  「the latest version of your Worker isn't currently deployed」で必ず失敗する。
  慌てて未デプロイのバージョンを deploy すると、レビュー前のブランチが本番に出る。
  **正しい順番は「PR をマージ → 自動デプロイ（約80秒）→ secret を入れる」**。
  どうしてもマージ前に入れるなら `npx wrangler versions secret put`（新バージョンを
  作るだけでデプロイはしない）
- **`wrangler dev` は `.dev.vars` の変更を拾わないことがある。** 受け皿のポートを変えたら
  dev ごと再起動する（古い値のまま動いていて、通知が届かないように見えた）

## 2026-08-31 ｜ トップページの学年フィルタが0件に落ちる不具合を修正 ｜ 松下(Claude) → 次の人

本人（松下）から「トップページを開いただけで学年チップがどれも選択されておらず、0件になる」という
報告（スクリーンショット添付）を受けて調査・修正。最初は「デフォルトを『すべて』に変えてほしい」
という依頼だったが、`web/assets/app.js` の既定はすでに2026-08-26に`year:"all"`へ直っており
（本番でも複数パターンで再現せず）、実際の原因は別にあった。

**原因**：`web/kuchikomi.html`（口コミを書く）の「① いまの学年」と、トップページ／マイページの
学年フィルタが、同じ localStorage キー `osaka_u_settings` を共用している（`web/assets/store.js`
のコメント参照）。ところが値の形式が食い違っていた：

- トップページ側（`app.js`・`mypage.js`）が読む/書く学年は `"1"`〜`"6"`（数字だけ）
- 口コミ側（`kuchikomi.js`）が書いていた学年は `"1年"`〜`"6年"`、加えて `"修士"` `"博士"`

口コミページで一度でも学年を選ぶと、トップページ側は例えば `"3年"` を受け取り、
`YEARS`（`"1"`〜`"6"`・`"all"`）のどれとも一致せず学年チップが全部非選択になり、
`+state.year` も `NaN` になって学年フィルタが全科目を弾く＝0件になっていた。

### 1. 何が動く状態か

    python server.py --port 8000
    # → http://localhost:8000/kuchikomi で「① いまの学年」を「3年」や「修士」にする
    # → http://localhost:8000/ を開く（学年チップが正しく反応する。「修士」は数字が無いので「すべて」のまま）

- `web/assets/app.js`:
  - `boot()` 内、`profile.grade` を `state.year` にあてる箇所を `/^[1-6]$/` で検証してから代入
  - `rk:profile-set` イベントの `grade` も同様に検証
  - これにより、口コミ側から来た壊れた値だけでなく、**既にlocalStorageに入ってしまっている
    過去の壊れたデータ**（`"3年"`や`"修士"`）も自動的に無視され「すべて」にフォールバックする
    （ユーザーがlocalStorageを消す必要は無い。動作確認済み）
- `web/assets/kuchikomi.js`:
  - `sharedGradeOf()` を新設。select の値（`"3年"`等）から数字だけ（`"3"`）を取り出し、
    `"修士"`/`"博士"`は空文字にする
  - `saveSettingsToLocal()` で `grade` にこの数字だけを書くよう変更（GAS送信用の
    `handleSubmit()` の payload は `els.gradeSelect.value` のまま変更していない ―― 
    しゅんやさんのスプレッドシートの列は無関係）
  - 復元側（`init()`）も、保存されている数字に `"年"` を足してから select と突き合わせるよう変更

### 2. 何をしていないか

- push・PR は未作成（区切りとしてここに記録。運用は`web/CLAUDE.md`3章の通り）
- commit も未実施
- `kuchikomi.js` は本来 wang さん担当（オーナー表に明記は無いが `feat/wang-kuchikomi-*` 系）。
  今回も本人の直接依頼で松下(Claude)が編集した。念のため共有推奨
- 既にブラウザに `"修士"`/`"博士"` を選んだ記録が残っている人は、今回の修正後にトップページ側は
  正しく「すべて」に戻るが、**口コミページ自身の「前回の選択を覚えている」機能は、修士・博士だけは
  今後効かなくなる**（数字が無く共有キーに書けないため）。実害は「毎回選び直すだけ」で、
  投稿自体やGAS送信には影響しない
- スマホ幅での見た目は未確認（今回はロジックのみの修正で見た目の変更は無い）
- 同じ `osaka_u_settings` を読む他の画面（マイページの学部・学年欄など）への影響は
  「壊れた値を無視して既定に戻る」方向にしか効かないため、悪化はしないはずだが、
  マイページでの目視確認はしていない

**追記（同日）**：この不具合の確認中、手元の `data/courses.json` に `eligible_years` が
1件も入っていない状態になっていた（罠⑧／⑩として既に HANDOFF に記録済みのやつ）ため、
`python3 scrape/years.py` を実行して埋め直した（本人の許可を得て実行。1112件中1110件に
反映、2件は「どの学年の一覧にも出てこない」科目でこれは正常）。これは repo に入らない
gitignore 対象のローカルデータなので、他の人が同じ罠を踏んだら各自で流し直すだけでよい
（新しいコマンドではない。README/HANDOFF既存の手順どおり）。

### 3. 次の人が最初にやること

    git status   # このセッションでの変更2ファイル（app.js・kuchikomi.js）が残っているはず
    git diff web/assets/app.js web/assets/kuchikomi.js
    python3 build.py
    for t in web_split tokens layout shell_inject scoring_gate reviews; do python3 tools/test_$t.py; done
    node tools/shots.mjs /tmp/rk

上記が通ってから commit → PR。

### 4. 今回踏んだ罠

- **「デフォルトを変えてほしい」という依頼の言葉どおりに直すと、何も直らないところだった。**
  依頼された変更（`state.year`の既定値）はコード上すでに正しく、本番でも複数パターン
  （PC/スマホ・フレッシュ状態・学部学年を答えた後）で0件を再現できなかった。
  本人にスクリーンショットを見せてもらって初めて「学年チップがどれも選択されていない」
  という、単なるデフォルト値の話ではない状態だと分かった。**症状の言葉を鵜呑みにせず、
  実際の画面（スクリーンショット）で状態を確認しにいったのが決め手。**
- **同じ localStorage キーを2つの画面（`app.js`系と`kuchikomi.js`）が別々の書き方で
  共用していると、片方の画面を触っただけでもう片方が静かに壊れる。** `store.js` に
  「唯一の窓口」の役割があるのに、`kuchikomi.js` だけがそれを経由せず直接
  `localStorage.setItem('osaka_u_settings', ...)` している ―― 今回はそこがズレの温床だった。
  同じキーを触る画面が増えるときは、書式が揃っているか（またはどちらかが窓口を経由しているか）を疑うとよい

---

## 2026-08-31 ｜ 口コミ投稿モーダルの科目選択に検索欄を追加 ｜ 松下(Claude) → 次の人

本人（松下）から「口コミを書くで、③（時間割に無い科目）には科目名の検索があるのに、
②（時間割から選ぶ）で開くモーダルの科目選択には無い」という指摘を受けて追加。
`web/assets/kuchikomi.js`・`web/kuchikomi.html`・`web/assets/kuchikomi.css` を編集。
このページの主担当は wang（`feat/wang-kuchikomi-*` 系ブランチ）だが、
`web/CLAUDE.md` のオーナー表には kuchikomi.js が明記されておらず、本人の直接依頼のため実施。
振る舞いの中核（採点・データ取得・GAS送信）には触れていない、既存パターンの横展開。

### 1. 何が動く状態か

    python server.py --port 8000
    # → http://localhost:8000/kuchikomi
    # 学期・学部・学科を選び、時間割グリッドの好きなマスをクリック
    # → モーダルの「1 どの科目？」の直下に検索欄「科目名でしぼりこむ」が出る
    # → 文字を打つと下のプルダウンがその場で絞り込まれる（例：「力学」で7件に絞れる）

- `web/kuchikomi.html`: モーダルの「1 どの科目？」に `<input type="search" id="modal-subject-search">`
  を追加（初期状態は `hidden`。開くときに JS が出し分ける）
- `web/assets/kuchikomi.js`:
  - `openEditor()` で、時間割のマス（`slot`）を開いたときだけ検索欄を表示。
    ③時間割に無い科目（`kind:'extra'`）は元から1件しか候補が無いので検索欄は出さない
  - `renderModalSubjectOptions()` を新設。検索文字列で `modalSubjects`（そのマスの全候補）を
    `title.includes(q)` で絞り込み、プルダウンを描き直す。0件のときは「該当する科目が見つかりません」
    と出す（③の `extraCandidates()`/`renderExtraSelect()` と同じ作り）
  - 絞り込み中でも、いま選んでいる科目（`select.value`）は保持する（③と同じ `keep` の仕組み）
- `web/assets/kuchikomi.css`: `.modal-subject-search` に検索欄と下のプルダウンの間の余白だけ追加
  （色・枠線は `app.css` の共通 `input[type=search]` をそのまま使っていて、新しい値は足していない）

### 2. 何をしていないか

- **push・PR は未作成。** `web/CLAUDE.md` の運用（区切りがつくまでコミットだけ）に従い、
  ここまでで一区切りとして HANDOFF に記録。PR前に流すチェック
  （`build.py` → `tools/test_*.py` → `tools/shots.mjs`）はまだ実行していない
- git commit も未実施（本人の指示があれば作成する）
- wang 本人への「kuchikomi.js を触った」報告はしていない（本人からこの HANDOFF を渡す想定）
- スマホ幅（390px）での見た目は未確認。ブラウザの自動化ツールでの screenshot が
  このセッションでは撮れず（後述の罠）、JS 経由の値検証のみで動作確認した
- 検索は科目名の部分一致のみ。担当教員名では絞り込めない（③の `extra-search` も同じ仕様なので合わせた）

### 3. 次の人が最初にやること

    git status   # このセッションでの変更3ファイルが残っているはず
    python3 build.py
    for t in web_split tokens layout shell_inject scoring_gate reviews; do python3 tools/test_$t.py; done
    node tools/shots.mjs /tmp/rk

上記が通ってから `git add` → commit → PR。commit前に `git diff` で
`web/kuchikomi.html` `web/assets/kuchikomi.js` `web/assets/kuchikomi.css` の3ファイルだけが
変わっていることを確認する。

### 4. 今回踏んだ罠

- **同じ placeholder テキストの input が2つあると、`find` ツールの結果が紛らわしい。**
  ③の `#extra-search` と今回追加した ②の `#modal-subject-search` は両方
  `placeholder="科目名でしぼりこむ"` で文言を揃えたため、ブラウザ自動化の `find` が
  同じテキストで2件ヒットし、最初は `ref` を取り違えて③の欄に入力していた
  （③が絞り込まれて0件になり、一瞬「検索が壊れた」ように見えた）。
  `id` を直接指定する `getElementById` で見分けるのが確実
- **このセッションの Browser pane は `computer{action:"screenshot"}` が空白/タイムアウトを
  繰り返した。** `read_page`/`get_page_text`/`javascript_tool` は正常に動いたので、
  見た目の最終確認はスクリーンショットではなく DOM 上の値（`options.length`・`value`など）で行った。
  次の人がスクリーンショットで見た目を確認する場合は、念のためこの現象が再発しないか見ておくとよい

---

## 2026-08-31 ｜ 右下に「バージョン＆最新機能」を足した（更新履歴のダイアログ）｜ wang(Claude) → 次の人

`main` へ直接入れた。データにも API にも触っていない。触ったのは新規3ファイルと
`templates/shell.html`、そして build.py が注入した `web/*.html` 6枚だけ。

### 1. 何が動く状態か

**全ページの右下に入口が出て、押すと更新履歴のダイアログが開く。**
狭い画面は丸バッジ（`v1.1` だけ）、700px からは横長のピル（`v1.1 バージョン＆最新機能`）。
未読の版があるあいだは右上にオレンジの点が付き、一度開くと消える（localStorage
`rakuhan.seenVersion`）。ESC・✕・幕クリックのどれでも閉じる。

```bash
python3 -m http.server 8143 --directory web &
node tools/test_version.mjs && node tools/test_feedback.mjs && node tools/test_index_gate.mjs
python3 tools/test_shell_inject.py && python3 tools/test_tokens.py && python3 tools/test_layout.py
```

新しいファイルは3つ。

- **`web/assets/version.js`** ―― 先頭の `RELEASES` が**版の唯一の正本**。
  新しい版を出したら、ここの先頭に1件足すだけ。右下のバッジの番号も、
  ダイアログの中身も全部ここから作る。書式は
  `{ date:"YYYY-MM-DD", version:"1.0", title:"…", items:[{tag:"new|improve|fix", text:"…"}] }`
- **`web/assets/version.css`** ―― 見た目。app.css（科目一覧の担当）には1行も足していない
- **`tools/test_version.mjs`** ―― 配線（全ページに入口があるか）と版データの形を見張る。
  日付が YYYY-MM-DD でない・tag が3種以外・新しい版が下にある、で落ちる

器（ボタンと `<dialog>`）は `templates/shell.html` に置いて `build.py` で6ページへ注入した。
入口は `hidden` で置き、JS が中身を作れたときだけ表に出す ―― JS が動かない環境で
空のボタンだけが残らないようにするため。

**載っている版は2つ。** v1.0（2026.8.26 公開）と **v1.1（2026.8.31）**。
v1.1 は 8/26 以降に本番へ出たもの ―― マイページ・お気に入り・私の時間割・
カレンダー連携・開屏の問診・LINE の引き継ぎ・フッタの SNS・ダークモードの修正。
どちらも git 履歴から起こした草案なので、**文面はいつでも直してよい**
（`RELEASES` の text を書き換えるだけ。テストは形しか見ていない）。

### 2. 何をしていないか

- **予定（これから出す版）は載せていない。** 「出したもの」だけを書く場所にして、
  これから何をするかは `/ads`「今後のステップ」に任せた。ダイアログの最下部からそこへリンクしている。
  予定を2か所に書くと必ず片方が古くなる
- **版番号を自動で上げる仕組みは作っていない。** `RELEASES` を手で足す運用。
  1画面に収まる規模なので、生成の仕組みを足す方が壊れやすいと判断した
- **どこまでを1つの版にするかの線引きは決めていない。** 今回は「公開＝1.0／その後まとめて 1.1」
  としただけ。次に誰かが版を切るときに決めればよい
- **1024px ちょうどでページが横に 100px はみ出す**（`scrollWidth` 1124 / `innerWidth` 1024）。
  これは**前からある**もので、今回の入口を DOM ごと外しても同じ数字だった。3カラムに
  切り替わる境目の問題なので別件

### 3. 次の人が最初にやること

1. `node tools/test_version.mjs` を通す
2. v1.0 / v1.1 の文面を読む。利用者向けの言い方になっているか確認して、必要なら直す
3. 次に版を出すときは `web/assets/version.js` の `RELEASES` の先頭に1件足すだけ

### 4. 踏んだ罠

- **作業ツリーが origin/main から 55 コミット遅れていた。** 気づかず旧ツリーの上に作って、
  拉げてから作り直した（`git stash` → `git pull --ff-only` → 当て直し → `build.py` で再注入）。
  `web/*.html` は生成物なので、当て直しは shell.html だけ直せば済む。
  **並行で人と AI が触るリポジトリなので、手を付ける前に `git fetch && git status -sb` を見ること**
- **`python3 -m http.server` では `/about` が 404 になる**（`/about.html` なら出る）。
  拡張子なしの URL を解くのは `server.py` と Worker 側なので、静的サーバで確認するときは
  `.html` を付ける。付けずに「about ページに入口が無い」と誤診しかけた
- **`build.py` を丸ごと流すと data/ の焼き直しまで走る。** 外殻の注入だけしたいときは
  `python3 -c "import build; parts=build.read_shell(); [build.inject_shell(p,parts) for p in build.PAGES]"`
- 右下は空いているが、**下中央には `.fab`（口コミを書く）がいる**。320px 幅でも 30px の
  すき間が残ることを実測して置き場所を決めた（390px で 65px）

---

## 2026-08-29 ｜ ダークモードの文字コントラスト修正＋UI細部の見た目直し ｜ 松下(Claude) → 次の人

wangからの依頼（8/28 23:37「右の文字が見にくい」＋添付画像）を起点に、同じ原因の箇所をまとめて直した。
そのあと本人との対話の中で見つかった、select（学部・学年など）の見た目やカレンダー連携の
細かい不具合も同じブランチでまとめて直している。ブランチは `fix/darkmode-contrast`
（`fix/mypage-fav-term-note` はPR #83で既にマージ済みのため、`origin/main` から切り直した）。

### 1. 何が動く状態か

    python -m http.server 8123 --directory web
    # → http://localhost:8123/mypage.html （ブラウザ/OSをダークモードにして確認）
    # → http://localhost:8123/               （初回訪問の「学部と学年を教えてもらえますか」）

**ダークモードの文字コントラスト（`web/assets/mypage.css`・`web/assets/app.css`）:**
- `.mpFavActions button`（お気に入り一覧「時間割に入れる」「☆ 外す」）に `color:var(--soft)` を追加
- `.mpPick`（空きコマ配置ポップアップの科目ボタン）に `color:var(--ink)` を追加
- `#mpPicker` / `.mpCalDlg`（ダイアログ本体。空きコマ配置・カレンダー連携の両方）に
  `background:var(--card); color:var(--ink);` を追加 ―― ダイアログ自体が背景色を持たず
  常に白のままだったのが根本原因。これで中の「閉じる」ボタンや説明文もまとめて直った
- `.mpRow select`（プロフィールの学部・学年）に `background:var(--card); color:var(--ink);` を追加
- `#mpPickerSearch`（空きコマ配置の「科目名で検索」）に同上を追加
- `.onboardBtns button, .onboardOpts button`（初回訪問の「そのまま使う」「学部はどれですか」）に
  `color:var(--ink)` を追加

いずれも「背景色（`background`）だけ指定があって文字色（`color`）が抜けている」という同じ形の
バグで、ライトモードの見た目は変えていない（`--card`がライトでは元々白なので無変化）。
全箇所、ダークモード表示で文字が読めること・ライトモードが変わっていないことをブラウザで確認済み。

**ページャーの矢印ボタンのズレ（`web/assets/app.js`・`web/assets/app.css`）:**
スマホ幅で「科目を探す」一覧の一番下、ページ送りの `‹ 1 2 … 47 ›` の `‹`/`›` だけ位置がズレる不具合。
原因はクラス名衝突（後述）。矢印ボタンのクラス名を `nav` → `pnArrow` に変更して解消。
スマホ幅(375px)で矢印と数字ボタンの縦位置が完全一致すること、PC幅のヘッダーナビの見た目が
変わっていないことを確認済み。

**select（`<select>`）を開いたときの見た目（`web/assets/app.css`）:**
学部・学年などの選択肢一覧が「ブラウザ標準の白背景＋青いハイライト」のままで、サイトの色と
浮いていた件。`appearance:base-select`（CSSだけで`<select>`の中身を丸ごとスタイルできる新しい
プロパティ。HTML側の変更は不要）で、背景・ホバー色・行間・文字色をサイトの色に合わせた。

```css
select, ::picker(select){ appearance:base-select; }
::picker(select){ border:1px solid var(--rule); border-radius:var(--r-sm); background:var(--card); }
option{ padding:3px var(--sp-3); color:var(--ink); }
option:hover, option:focus{ background:var(--brand-soft); }
```

**Chrome/Edge 135以降・Safari 27以降で確認ずみ。未対応ブラウザ（2026-08-29時点のFirefoxなど）では
この宣言がまるごと無視され、直す前のネイティブ表示に戻るだけなので壊れない**（プログレッシブ
エンハンスメント）。行の高さは直す前の見た目（実測44px）に近づけたあと、本人の指示で30pxまで
詰めている。あわせて `#facSec select`（科目一覧の「学部を選ぶ」）の `display:block` が
`appearance:base-select` の内部レイアウトと衝突し、▼アイコンが文字の下に落ちる不具合も
`display:flex;align-items:center;justify-content:space-between;` に変えて直した
（`[hidden]`を上書きする目的は値ではなくセレクタの詳細度で成立するので、blockをflexに変えても壊れない）。

**カレンダー連携モーダルの説明文（`web/assets/mypage.js` `openCalAdd()`）:**
長すぎて読まれなかった説明文を短縮。「追加するカレンダーを選んでください。Outlook/Googleは
ログイン済みであることを確認してください。」を単一科目・複数科目どちらでも先頭に固定表示し、
「組織アカウントの場合はOffice365を選んでください」（ボタンのラベルで分かるので冗長）を削除、
祝日・振替対応の詳しい仕組みの説明は「秋・冬学期の祝日・振替授業日に対応しています（Googleでの
動作は未確認）。」の1文に短縮した（Aboutページへの切り出しは本人判断で見送り）。

**時間割マスとカレンダーアイコンの重なり（`web/assets/mypage.css`）:**
時間割の科目マス（`.mpCell.filled`）でタイトルが長いと、右上に重ねて置いている
カレンダー追加ボタン（`.mpCalBtn`）と文字が重なる不具合。`.mpCell.filled` に
`padding-right:22px` を追加して回避（縦方向の余白で確保すると、CSS Gridで同じ行の
他のマスまで一律に背が伸びるため、横方向で確保した）。

### 2. 何をしていないか

- ダークモード全体を1画面ずつ総ざらいしたわけではない。他の画面（口コミフォーム・詳細パネルなど）
  はまだ見ていない
- `appearance:base-select` はFirefox等の未対応ブラウザでは今まで通りの見た目（青いハイライト）の
  ままになる。全ブラウザで統一されたわけではない
- wangへの「直りました」報告はまだしていない

### 3. 次の人が最初にやること

    git status  # fix/darkmode-contrast ブランチ上、コミット済み

push・PR作成をするかは本人に確認すること。他にダークモードで読みにくい箇所が
見つかったら、同じ「`background`はあるのに`color`が無い」パターンを疑うとよい
（`grep -n "background:var(--card)" web/assets/*.css` などで拾える）。

### 4. 今回踏んだ罠

**ページャーの矢印ボタン、`class="pn nav"` の "nav" がヘッダーの `.nav`（ナビ帯）と
名前が衝突していた。** `app.css` の `@media (max-width:639px)` 内に
`.nav{margin:11px calc(-1 * var(--pad)) -12px; ...}` というスマホ幅専用ルールがあり、
本来はヘッダーのナビ帯用なのに、同じ`nav`というクラス名を持つページャーの矢印ボタンにも
効いてしまい、`margin-top:11px; margin-bottom:-12px` が乗って位置がズレていた。
PC幅（639px超）ではこのメディアクエリ自体が発動しないので、**スマホ幅でだけ**症状が出る。
2026-08-29の`panelBtn`/`ttAddBtn`衝突と全く同じ種類の罠（クラス名を見た目の使い回しだけで
決めると、無関係な既存セレクタに引っかかることがある）。**クラス名を足す前に、そのクラス名が
既に別の場所で（別の意味で）使われていないか `grep` で確認すること。**

**`<dialog>` 要素は `background`/`color` を自分で指定しない限り、OS/ブラウザがダークモードでも
常にライトモード扱いになる。** このサイトはどこにも `color-scheme` プロパティを宣言していないため、
`prefers-color-scheme: dark` を検知しても `<dialog>` のUA既定色（`Canvas`/`CanvasText`）は
ライトのまま変わらない。中の要素だけ`--ink`等のダーク対応トークンで直しても、乗っている土台
（ダイアログ自体）がライトのままだと「白背景に白文字」のような組み合わせが起こり得る
（今回`.mpPick`は自前の`background`を持っていたので事なきを得たが、`#mpPickerClose`は
`background:none`だったため、ダイアログの白地に明るいグレー文字が乗ってほぼ見えなくなっていた）。
**ボタン単体の文字色だけでなく、乗っている土台がダークモードに対応しているかも確認すること。**

**`<option>` は `<select>` から `color` を継承しない。** `appearance:base-select` で
select自体に`color:var(--ink)`を指定しても、中の`<option>`はUA既定の黒固定のままで、
ダークモードで「黒文字が暗い背景に乗ってほぼ見えない」状態になっていた（見た目は薄暗いグレーに
見えて一見「効いているように」誤認しやすい）。`option`に直接`color`を指定して解決。
これも上の`<dialog>`と同じ「継承に任せると効かないフォーム系要素がある」パターン。

**`appearance:base-select` は select の `display` を上書きしていると内部レイアウトが崩れる。**
`#facSec select{display:block}` のように意図的に`display`を変えていた箇所で、
選んだ文字と▼アイコンを横並びにする仕組みが効かなくなり、▼が文字の下に落ちた
（`.mpRow select`など`display`を触っていないselectでは問題が起きなかった）。
新しいCSS機能を既存の`display`上書きと組み合わせるときは、その上書きの元々の目的
（今回は`[hidden]`を上書きするため）を保ったまま値だけ調整できないか確認すること。

---

## 2026-08-29 ｜ PR #83 前チェック：build.pyスキップ判断とshots.mjsにserver.pyが要る件 ｜ 松下(Claude) → 次の人

上の①②（カレンダー連携・詳細パネルからの時間割追加）をまとめてPR化する前に、
`web/CLAUDE.md` 3章のPR前チェックを実行した記録。コード変更は `.claude/launch.json` への
1エントリ追加のみ（下記）。

### 1. 何が動く状態か

    for t in web_split tokens layout shell_inject scoring_gate reviews; do
      python tools/test_$t.py
    done

→ 5本OK。`test_reviews.py` のみ後述の理由でNG。

    node tools/shots.mjs <出力先> http://localhost:8000

→ 14枚すべて成功（`server.py` を `--port 8000` で起動している前提）。
`.claude/launch.json` に `server-py`（`python server.py --port 8000`）を追加したので、
次回からは `preview_start({name:"server-py"})` で起動できる。

`python build.py` は**実行していない**（理由は次項）。

### 2. 何をしていないか

- **`build.py` はあえて実行していない。** この機械の `data/courses.json` は共通教育
  1,112件しか無く、公開中の `web/data/courses.built.json`（全所属7,877件）を上書きすると
  6,765件減る。今回の変更（web/assets/配下のJS/CSSのみ）はスコアリング・データ生成に
  一切触れていないので、build.pyを回す必要自体が無いと判断した
- **`test_reviews.py` の1件（実データの受講年が全件埋まっている）はNGのまま。**
  科目id `137199` の口コミデータで受講年が1件欠落している。`git diff origin/main` で
  このブランチが `data/`・`web/data/`・`reviews.py`・`build.py`・`test_reviews.py` の
  どれも変更していないことを確認済みで、**このPRとは無関係な既存のデータ品質の問題。**
  直していない（口コミデータの担当はしゅんやさん／wangさん）

### 3. 次の人が最初にやること

`test_reviews.py` のNG（科目id 137199）を、口コミデータ担当に伝えるか自分で直すかを判断する。
急ぐものではない（このPRをブロックしていない）。

### 4. 今回踏んだ罠

**`node tools/shots.mjs` は `python -m http.server`（プレーンな静的サーバ）の上では
一部の画面が撮れない。** `/kuchikomi` のような拡張子なしURLをこのサーバは解決できず
404になり、12枚目（kuchikomi）で失敗する。`server.py` は「拡張子が無いパスは.htmlとして
探す」処理を持っているので、**shots.mjsを使うときは必ずserver.py（`python server.py`）を
使うこと。** `.claude/launch.json` に `server-py` 設定を足したので次回はそちらを使えばよい。

---

## 2026-08-29 ｜ 科目一覧の詳細パネルから「私の時間割」に追加 ｜ 松下(Claude) → 次の人

wangからの依頼②。これで①②とも完了。ブランチは `fix/mypage-fav-term-note`。

配置ロジック（コンフリクト確認＋上書き確認＋複数コマ一括配置）が `mypage.js` にしか
無く `index.html` から呼べない問題は、本人と相談し、中身を `store.js`（app.js/mypage.js
両方が既に読む共有ファイル）に `rkStore.putCourse()` として移して解決した。
通年・不明（`term_group` が full/unknown）の科目は、本人確認のうえ両学期に同時に追加する。

### 1. 何が動く状態か

`web/assets/store.js` に `termsFor`／`slotsOf`／`putCourse`／`inTimetable` を追加。
`web/assets/mypage.js` の `putCourse` は9行の薄いラッパーに縮小（挙動は変えていない）。
`web/assets/app.js` の `detailHtml()` に「時間割に追加」ボタンを追加し、クリック処理を
`favBtn` と同じ委任パターンで実装。`web/assets/app.css` に `.ttAddBtn` のスタイルを追加
（`.panelBtn` と見た目は同じ）。

    python -m http.server 8123 --directory web
    # → http://localhost:8123/?c=<科目id>（PC幅・1024px以上でないと右カラムの詳細が出ない）

科目詳細パネル下部に「時間割に追加」ボタンが出る。押すと:

- 曜限がある科目：その科目の`term_group`に応じた学期（aki/haru確定なら1つ、full/unknownなら
  両方）に、複数コマも一括で配置。既に別の科目が入っているコマがあれば、対象学期をまたいで
  1回だけ上書き確認（`[秋・冬] 水2：〇〇` のように学期ラベル付き）
- 曜限が無い科目：対象学期の「曜限なし枠」に追加
- 成功すると、ボタンが「時間割に入っています」に変わる（星と同じ即時反映）
- `mypage.html`を開くと実際に時間割グリッドに反映されている

ブラウザconsoleで直接 `rkStore.putCourse(...)` を呼んで単体確認、実際にボタンをクリックして
end-to-endでも確認ずみ（`node --check` 3ファイルOK、`node tools/test_mypage.mjs` 43件OK、
`python tools/test_layout.py` OK＝既存のマイページ動作に回帰なし）。

### 2. 何をしていないか

- 時間割からの削除（外す）操作はこの入口には無い。既存のマイページ側のグリッド操作を使う
- 一覧のカード自体（`card()`）には追加していない。あくまで詳細パネルのみ
- 通年・不明科目を「両学期に追加」とした結果、片方の学期だけ外したいケースは考慮していない
  （現状は両学期ともマイページ側で個別に外す必要がある）

### 3. 次の人が最初にやること

    git status  # fix/mypage-fav-term-note ブランチ上

①②とも完了。push・PR作成をするかどうかは本人に確認すること
（`web/CLAUDE.md` 3章の運用どおり、区切りがついたのでこのタイミングでまとめる想定）。

### 4. 今回踏んだ罠

**`app.js`（`courses.built.json`）の科目オブジェクトには `.slots` 配列が無く、
`day_period` の文字列（例:「水2」）しか持たない。** `mypage.js`（`timetable.json`）側は
既に `.slots` を持っていたため、最初「両方とも `.slots` がある」前提で実装し、動作確認で
初めて「一覧側の科目は必ず曜限なし扱いになる」バグに気づいた。`build.py` の `_SLOT`
正規表現（`[月火水木金][1-6]`）と同じ抽出をする `rkStore.slotsOf()` を足して解決。

**ボタンのCSSクラスに既存の `.panelBtn` をそのまま流用したところ、口コミ0件の科目で
`app.js` の `panelBtnFor`（`.panelBtn[data-id=...]` で口コミ件数ボタンを探す関数）が
新しいボタンを誤って口コミ一覧の開閉トグルだと誤認する事故が発生。** 見た目だけ共有し
（`app.css` で `.panelBtn,.ttAddBtn` にスタイルをまとめる）、クラス名自体は分けて解決。
**この手のクラス名の使い回しは、スタイルだけでなくクエリセレクタとしても使われていないか
確認してから流用すること。**

---

## 2026-08-29 ｜ カレンダー連携①振替授業日対応：単発予定の追加＋元の曜日の停止 ｜ 松下(Claude) → 次の人

前回（休講日対応）の続き。wangからの依頼①の残りだった振替授業日（10/16金→月曜授業、
11/5木→月曜授業）に対応した。**②（情報パネルから時間割に追加）はまだ未着手。**
ブランチは `fix/mypage-fav-term-note`。

本人に事前確認した2点: (1) 振替の単発予定は「カレンダーに追加」を押したときに自動で
一緒に入れる (2) 振替日は元の曜日（例: 10/16の金曜コマ）の通常進行も止める。両方その通り実装。

### 1. 何が動く状態か

`web/assets/mypage.js` に `TRANSFERS`／`transferSuspendDatesForDay`／`transferExtraDatesForDay`／
`transferRange`／`icsTransferEvent` を追加。`icsEvent`・`googleUrl`・`outlookUrl`・`buildICS`・
`onCalAddMethod`・`openCalAdd` を変更。

    python -m http.server 8123 --directory web
    # → http://localhost:8123/mypage.html

秋・冬学期タブで、月曜1限のみのコマに科目を入れて「カレンダーに追加」すると:

- **iCal**: 通常の月曜くり返し予定に加えて、10/16・11/5の日付に「（振替）科目名」という
  単発予定が2つ増える（ブラウザconsoleで `buildICS([{id:"t",title:"t",slots:["月1"]}])`
  を実行し、`DTSTART:20261016T0850`／`DTSTART:20261105T0850` の単発VEVENTを確認ずみ）
- 金曜1限のみのコマ（`slots:["金1"]`）で同様に確認すると、金曜のくり返し予定の`EXDATE`に
  `20261016`が入り、その日の通常の金曜回が正しく止まっている（10/16は本来金曜授業が
  休みで月曜授業だけが行われるため）ことを確認ずみ
- **Google/Outlook**: 月曜1限だけの科目で「カレンダーに追加」を押すと、通常の1回に加えて
  振替2件分のタブが開く（計3回。モーダルの件数表示 `tabCount` もこの数を反映するよう修正
  し、複数科目での実際のタブ数と一致することを確認ずみ）
- モーダルの注記文（秋・冬学期のみ）を「振替授業日には対応していません」から、
  対応済みである旨の文言に変更

### 2. 何をしていないか

- **春・夏学期（haru）の振替日（5/8金→水曜）は未収集。** `TRANSFERS.haru = []`のまま
- **wangからの依頼②（情報パネルから時間割に追加）は未着手。**
- Googleの`recur`でのEXDATE除外が実際に効くかは、前回同様引き続き未検証（振替の単発予定は
  くり返しを持たないので、この未検証事項の影響を受けるのは休講日除外の方だけ）
- テストは追加していない。ロジックはブラウザconsoleでの手動確認のみ

### 3. 次の人が最初にやること

    git status  # fix/mypage-fav-term-note ブランチ上

②（情報パネルから時間割に追加）に進むか、haru側の休講日・振替日を集めるかは本人に確認すること。

### 4. 今回踏んだ罠

特になし（前回のPDF取り違えの教訓をそのまま活かして、今回は最初からCELASの正しいURLで
データを確定できた）。

---

## 2026-08-28 ｜ カレンダー連携①祝日対応：秋・冬学期の休講日をEXDATEで反映 ｜ 松下(Claude) → 次の人

wang からの依頼2件（①祝日・振替授業日対応 ②情報パネルから時間割に追加）のうち①を実装した。
**振替授業日（②相当の扱い）は今回含まれていない。** ブランチは `fix/mypage-fav-term-note`。

（前回この項目に「学部ごとに休講日が違うかも」という懸念を書いていたが、CELAS発行の
全学共通教育学年暦を正しいURLで読み直した結果、その懸念は無かった。前回の記録は削除し、
この項目に差し替えている。）

### 1. 何が動く状態か

`web/assets/mypage.js` の「カレンダー連携」ブロック（`HOLIDAYS`／`CAL_SYNC_UNTIL`／
`isHoliday`／`holidayDatesForDay`／`nextDateFor`／`icsEvent`／`googleUrl`／`openCalAdd`）。

    python -m http.server 8123 --directory web
    # → http://localhost:8123/mypage.html

秋・冬学期タブで、休講日と重なる曜日のコマを「カレンダーに追加」すると:

- **iCal（.ics）**: `EXDATE` に休講日が正しく入る（曜日でフィルタ済み。ブラウザのconsoleで
  `icsEvent({id:"t",title:"t"},{day:"月",startPeriod:"1",endPeriod:"1"})` を実行して確認ずみ）
- **Outlook**: 単発の次回予定が休講日を自動で1週飛ばす（`nextDateFor` 側で対応。くり返し非対応なので
  これで十分）
- **Google**: `recur` パラメータに `EXDATE` を試験的に追加。**効くかどうかは未検証**（後述）
- 冬学期の繰り返し予定は 2027-02-08（月）で打ち切り（2/9以降は春休みのため）
- モーダルの注記文を、秋・冬学期のときだけ「iCal・Outlookは反映済み、Googleは未検証」に変更

秋・冬学期の休講日リスト（`HOLIDAYS.aki`。CELAS発行「令和8年度 全学共通教育 学年暦」
`R8_gakunenreki.pdf` を本人が2026-08-28に確認し確定）:

    2026-10-12（月・スポーツの日）　2026-11-02（月・大学祭）　2026-11-03（火・文化の日）
    2026-11-04（水・大学祭片付け）　2026-11-23（月・勤労感謝の日）
    2026-12-28〜31（月〜木・年末）
    2027-01-01（金・元日）　2027-01-11（月・成人の日）　2027-01-15（金）　2027-02-04（木）

判定ルールは「学年暦の丸数字（授業週番号）が付いていない平日＝休講日」という、本人が
PDF自身の凡例から確認した基準。2/9以降は本人の知識により「春休み」として一括で
繰り返し終了日（`CAL_SYNC_UNTIL.aki = 2027-02-08`）を早める形にした（個別の除外日にはしていない）。

### 2. 何をしていないか

- **振替授業日（10/16金→月曜授業、11/5木→月曜授業）には未対応。** 除外ではなく単発予定の
  追加になるため、性質が違う別実装が要る。②のタスクと合わせて着手する想定
- **春・夏学期（haru）の休講日は未収集。** `HOLIDAYS.haru = []`（空）のままなので、haru側は
  従来通り祝日にも予定が入る。モーダルの注記文もharuでは旧文言のまま
- **Googleの`recur`でのEXDATE除外が実際に効くかは未検証。** URLに正しく組み込まれることは
  確認したが、Google公式ドキュメントに記載が無く、ログインして実際にGoogleカレンダーに
  保存して除外が効くかまでは本人のアカウントでの確認が必要
- テストは追加していない（`tools/test_mypage.mjs` はカレンダー連携を見ていない。ロジックは
  ブラウザconsoleでの手動確認のみ）

### 3. 次の人が最初にやること

    git status  # fix/mypage-fav-term-note ブランチ上、コミット前

②（情報パネルから時間割に追加）に進むか、振替授業日対応をやるか、haru側の休講日を集めるかは
未確定。優先順位は本人に確認すること。

### 4. 今回踏んだ罠

**学年暦PDFのURLを取り違えていた。** 最初に使っていた
`www.sfs.osaka-u.ac.jp/.../academic_calendar2026.pdf` は外国語学部・人文学研究科向けの
学年暦で、全学共通のものではなかった（タイトル行で判明）。正しくは
`www.celas.osaka-u.ac.jp/.../R8_gakunenreki.pdf`（CELAS＝全学教育推進機構）。
学年暦PDFを使うときは、URLのドメイン・タイトル行の両方で「全学共通」かどうかを確認すること。

---

## 2026-08-28 ｜ マイページ：お気に入りの他学期科目に、次にする操作を書く ｜ 松下(Claude) → 次の人

本人（松下）が本番（https://rakuhan.nocode-sol.co.jp/mypage）を開いて
「お気に入りの授業に、時間割へ追加するボタンが無い」と報告したところから始まった項目。
**機能は正しく動いていて、文言だけの問題だった。**

### 1. 何が動く状態か

`web/assets/mypage.js` の `renderFavorites()` の1行（文言）＋コメント2箇所。
ブランチ `fix/mypage-fav-term-note`（コミット済み・**未push／PR未作成**）。

    python -m http.server 8123 --directory web
    # → http://localhost:8123/mypage.html

お気に入りに「いま見ていない方の学期」の科目があるとき、これまでは

    【総合】カーボンニュートラルと私たちの未来   金1   春・夏学期の科目です

とだけ出ていた。これは**状態の説明で、次に何をすればいいかを言っていない。**
学期タブは必ず「秋・冬」から始まる（`let term = "aki"`）ので、春・夏の科目しか
星を付けていない人は、開いた瞬間ボタンが1つも無い画面を見ることになる。

    【総合】カーボンニュートラルと私たちの未来   金1   春・夏学期に切り替えると入れられます

に変更。両方向（秋・冬タブ↔春・夏タブ）とローカルで確認ずみ。
タブを切り替えると「時間割に入れる」ボタンが出るところまで確認した。

### 2. 何をしていないか

- **タブの初期値（`let term = "aki"`）は変えていない。** 今日の日付から決める案（8月に開いたら
  春・夏を初期選択にする等）は、「いつ開いた人がどちらの学期を組みたいのか」を決める話で、
  9月末に秋の時間割を組みたい人と食い違う。wang に確認してから
- 文言を押したら該当タブに切り替わる案（B案）は採らなかった。触る範囲が増えるわりに
  得られるものが文言変更とほぼ同じだったため
- **`web/CLAUDE.md`（232行・松下の担当範囲と越えてはいけない線の正本）は、いまだに
  未コミットのまま手元にしかない。** 他の人・他の環境からは読めない。今回も触っていない
- テストは追加していない（文言のみの変更のため）。`tools/test_mypage.mjs` はこの文言を見ていない

### 3. 次の人が最初に打つコマンド

    git fetch origin && git log --oneline origin/main -3
    git checkout fix/mypage-fav-term-note   # この修正の続きを見るとき

PR は wang からの依頼2件（① カレンダー連携の祝日・振替授業日対応、
② 各授業の情報パネルから「私の時間割」に追加）とまとめて出す方針。

### 4. 踏んだ罠

- **「ボタンが無い」は、たいてい「条件を満たしていない」。** 実装漏れだと決める前に、
  その画面がどの状態で描かれているか（ここでは学期タブ）を先に見ること
- **wang が 8/28 に依頼した「お気に入り→時間割に直接入れる」は、8/27 の作業で実装ずみ。**
  ブラウザで確認した（押すと上の時間割に入り、表示が「時間割に入っています」に変わる）。
  作る前に画面で確かめること
- **`python -m http.server` はJSを強くキャッシュする。** HTML に `?v=2` を付けても
  `assets/mypage.js` は古いままで、直したはずの文言が出ない。ページ側で
  `fetch('/assets/mypage.js', {cache:'reload'})` を1回叩いてキャッシュを更新してから
  読み込み直すと確実（クエリ付きで fetch すると別物扱いになり効かない）
- Git Bash で `git commit -m @'...'@`（PowerShell のヒアストリング）は通らない。
  そのまま `@` が本文の先頭に入る。`git commit -F -` にヒアドキュメントを渡すこと

---

## 2026-08-27 ｜ マイページ：カレンダー連携の時刻・学期範囲を公式資料に合わせて修正 ｜ 松下(Claude) → 次の人

直前の項目（下の「② 本番実装」）で「1〜6限の時刻は想定値・未確認」と書いていたところに、
本人（松下）が全学共通教育の公式資料（授業開始・終了時間の表／令和8年度学年暦）を
提示してくれたので、それに合わせて直した。

### 1. 何が動く状態か

`web/assets/mypage.js` の変更のみ。手順は直前の項目と同じ
（`python -m http.server 8123 --directory web` → `/mypage.html`）。

- **1〜6限の時刻を公式の表どおりに修正。** 3〜6限が正午休みの分ずれていた
  （旧: 13:00-14:30 → 新: 13:30-15:00 など、4限まで全部30分ずつ後ろ倒し）
- **学期の開始日・終了日（`TERM_RANGE`）を令和8年度の学年暦から追加。**
  「秋・冬学期」＝10/1〜翌3/31、「春・夏学期」＝4/1〜9/30。これに伴い2つ直った：
  - カレンダーに追加したとき、**学期が始まる前の日付を最初の予定にしてしまうバグを修正。**
    今日（8/27）に秋・冬学期の科目を追加すると、直すまでは「次の月曜＝8/31」（学期開始前）が
    最初の予定になっていた。学期開始日（10/1）を下限にしたことで「学期が始まってから最初に
    来るその曜日」（10/5月曜など）に直った
  - 毎週のくり返しに **終了日（`RRULE:UNTIL`）を設定。** 前回までは学期が終わっても
    永遠にくり返る作りだった
- **モーダルの説明文に「祝日や大学祭による休講・振替授業日には対応していません。」を追加。**
  下記「何をしていないか」の内容を、コードのコメントだけでなく使う人にも見える形にした

### 2. 何をしていないか

- **祝日・大学祭による休講日、「金曜だけど月曜の時間割で授業」のような振替授業日には
  対応していない。** 本人と相談し、今回は保留と決めた（[3] 参照）。理由は、
  (a) 学年暦の画像1枚から全ての例外日を正確に拾いきれる自信が無い、
  (b) 年度が変わるたびに作り直しが必要になる、の2点
- **`TERM_RANGE` は令和8年度（2026年度）の日付を直書きしている。** 2027年度の学年暦が
  出たら `mypage.js` の `TERM_RANGE` を書き換える必要がある（次の年度の学年暦が出た時点で
  誰かが気づけるように、この HANDOFF と `mypage.js` 側のコメント両方に書いた）
- オリエンテーション期間中の最初の授業日（例：春学期は4/1開始でも実際の初回授業は
  4/10・4/13から）までは反映していない。「学期開始日以降でその曜日が最初に来る日」を
  最初の予定にしているだけなので、学期の最初の1〜2週は実際の初回授業日より早い日付に
  なることがある
- 実機（スマホ）確認・build.py・test_mypage.mjs・shots.mjs は前回から変わらず未実行
  （理由は直前の項目を参照）
- git commit はこれから行う。push・PR作成はまだ

### 3. 次の人が最初にやること

祝日・振替授業日への対応（上記「何をしていないか」1点目）をやるかどうかは保留のまま。
必要になったら、学年暦の例外日をリスト化して `mypage.js` に持たせる作業になる
（先に本人に確認してから着手すること。勝手に決めない）。

それ以外は直前の項目（PERIOD_TIMES確認）が完了したので、実機確認 → PR前チェック → PR作成へ進める。

---

## 2026-08-27 ｜ マイページ：カレンダー連携（追加・全部追加・削除）を本番実装／外すときに確認を追加 ｜ 松下(Claude) → 次の人

ブランチ `feat/mypage-calendar-sync` で作業。**まだ commit していない**（作業ツリーに変更が残っている）。
下の「① モックアップ」の続きで、ユーザー承認を得て本番の `web/` 側に実装した。モックHTML
（`tools/mockup_calendar.html`）は役目を終えたので削除ずみ。

### 1. 何が動く状態か

```bash
python -m http.server 8123 --directory web   # または .claude/launch.json の "web-static"
# http://localhost:8123/mypage.html → 空きマスをタップして科目を1つ入れる
```

- マスの右上に小さいカレンダーのアイコンが出る。タップすると iCal/Outlook個人/Outlook365/Google の
  4択モーダル（添付いただいた画像と同じ構成）。選ぶとアイコンがチェック印に変わり、
  もう一度タップすると「カレンダーから削除」の案内モーダルに切り替わる
- 見出し右の「全てカレンダーに追加」で、埋まっている科目をまとめて同じモーダルに渡せる
  （iCalは1ファイルにまとめてダウンロード、Outlook/Googleは科目の数だけタブが開く）
- **マスをタップして時間割から外すとき、今までは確認なしで即座に外れていたが、
  「ブラウザの確認ダイアログ（`confirm()`）」を挟むようにした**（今回の依頼どおり）

動作確認は Browser pane から `javascript_tool` で、ICS本文の中身・Google/OutlookへのURL・
連続コマ（金4金5金6の実験など）が1つの予定にまとまること・全部追加時の件数表示・
外す確認のキャンセル/OKの両方・390px幅でのレイアウト崩れ無しを確認した
（`git log` に載る前提のコードなので、スクリーンショットではなく実際にDOMを操作して確認）。

### 2. 何をしていないか（ここが一番大事）

- **1〜6限の時刻（`mypage.js` の `PERIOD_TIMES`）は「一般的な阪大の想定値」で、
  公式教務の時間割と突き合わせていない。** 8:50/10:30/13:00/14:40/16:20/18:00 開始という
  よくある区切りを仮置きしただけ。**違っていたら学生が実際の授業と違う時間の予定を
  カレンダーに入れてしまう。**PRを出す前に、正しい時刻を知っている人（wang？政岡？）に
  確認してもらってから公開してほしい
- **学期の開始日・終了日がこのアプリのデータに無い。** そのため「次にその曜日が来る日」を
  起点に、終わりを指定しない毎週くり返しにしてある。学期が終わっても消えないので、
  使う側が自分でカレンダーから消す前提（「サイト上の「追加ずみ」の印だけ消す」ボタンは
  あくまでサイト側の記録を消すだけで、実際のカレンダーの予定は消えない）
- **Outlookの簡易リンクは繰り返し予定に対応していない。** 次の1回だけが追加される
  （Googleとの違いはモーダルの説明文で断ってはいるが、目立たせてはいない）
- **実際にダウンロードした .ics ファイルを Google/Outlook/Apple のカレンダーアプリに
  取り込んで正しく表示されるかまでは確認していない。** 確認したのはURLの組み立てと
  ICSのテキストの形（`DTSTART`/`DTEND`/`RRULE` 等）だけ
- **実機（スマホ）は未確認。** ブラウザ幅390pxでの崩れは無いことだけ確認した
- **`python build.py` は今回も実行していない。** 前回（8/27の検索機能追加時）と同じ理由で、
  手元の `data/courses.json`（1,112件）が `courses.built.json`（7,877件）より少なく、
  安全装置で止まる。今回の変更は `courses.built.json` に触れていないので実害は無い
- **`node tools/test_mypage.mjs` と `tools/shots.mjs` は未実行。** playwright 未インストール
  （前回と同じ既知の制約）
- git commit / push / PR作成は、していない

### 3. 次の人が最初にやること

```bash
git status   # store.js / mypage.html / mypage.css / mypage.js の変更を確認
```

1. **`PERIOD_TIMES`（`web/assets/mypage.js` 内）の時刻が正しいか確認する。** 正しい値が
   分かればそこの6行を差し替えるだけで直る
2. 実機（iPhone・Android）で一度触ってみる
3. 問題無ければ commit → `python3 build.py` 等のPR前チェック → PR作成

### 4. 踏んだ罠

- **`<button>` の中に `<button>`（カレンダーアイコン）を入れると、スクリーンリーダー的に
  おかしくなる（ネストした対話要素）。** `.mpCellWrap` という `<div>` を挟んで、
  「外すボタン」と「カレンダーアイコンのボタン」を兄弟要素にすることで解決した
  （マス本体のクリック判定とカレンダーアイコンのクリック判定が別物になり、
  `stopPropagation()` も不要になった）
- Google カレンダーの「予定を追加」URLは `recur` パラメータで毎週くり返しに対応できるが、
  Outlookの簡易リンク（`deeplink/compose`）には同等のパラメータが無い。無理に付けても
  Outlook側が何をするか保証できないので、**Outlookは「次の1回だけ追加される」と
  正直にモーダルの説明文に書いた**
- カレンダーから削除する予定を「開く」ボタンは、確度の低いURL（Outlookの特定の日を
  ピンポイントで開くURL）を作るのをやめ、Googleは実在が確実な「日別表示」URLへ、
  Outlookは週表示のトップへ、と誠実さを優先して案内先を下げた
- 本番の `web/CLAUDE.md` の「app.css / mypage.css に裸の色を書かない」ルール
  （`tools/test_tokens.py` が見張っている）に引っかからないよう、追加した色は
  すべて既存の `var(--brand)` `var(--brand-text)` `var(--band-light-*)` 等の
  トークンだけで組んだ（新しい色トークンは1つも足していない）

---

## 2026-08-27 ｜ マイページ：カレンダー連携UIのモックアップ（デザイン検討中・未実装） ｜ 松下(Claude) → 松下自身（次回続き）

本番コードへの変更なし。`tools/` にモックHTMLを1枚作っただけの段階。

### 1. 何が動く状態か

```bash
python -m http.server 8124   # リポジトリ直下で（.claude/launch.json の "repo-root" でも可）
# http://localhost:8124/tools/mockup_calendar.html を開く
```

`web/assets/tokens.css` `app.css` `mypage.css` を読み込んで本番と同じ見た目で、
①1コマだけ追加 ②時間割まるごと追加 ③追加ずみからの削除 の3導線をクリックで試せる。
ボタンを押しても実際のファイル生成・外部サイトへの遷移は起きない（画面内の状態が変わるだけ）。

### 2. 何をしていないか

- **iCal生成・Google/Outlookの実際の連携リンクは未実装。** ボタンは全部モック（alertとトースト表示のみ）
- **「全部まとめて追加」で表示する回数（例：5回）は今のサンプルデータに合わせた固定文言。** 本番では
  実際に埋まっているコマ数を数えて出す必要がある
- カレンダーからの削除は、サイト側にOAuth連携が無い前提で「削除は各カレンダーアプリ側でやってもらう」
  設計にしている。**これで良いか、本人（松下）の判断待ち。** Google/Outlook APIで直接削除する方向に
  するなら設計から見直しが必要（OAuth同意画面が増える等、影響が大きいので提案のみに留めた）
- スマホ幅（390px）での見た目は未確認。PCの1280pxでのみ確認した
- モックは `tools/` 配下（web/ には置いていない＝直下 CLAUDE.md の「開発者用ファイルはtools/へ」に合わせた）

### 3. 次の人（＝次回の自分）が最初にやること

上記URLを開いて実際に触り、①②③のUI・文言・削除の設計方針（「サイト側では消せない」で良いか）に
OKが出たら、`web/mypage.html` `web/assets/mypage.css` `web/assets/mypage.js` へ本実装として反映する。

### 4. 踏んだ罠

- `.claude/launch.json` の既存 `web-static` は docroot が `web/` なので、`tools/` 配下から
  `../web/assets/...` を読むモックはそのままでは404になる。リポジトリ直下を配信する
  `repo-root`（ポート8124）を launch.json に追加して回避した
- 削除確認モーダルの文言で「『月2 ◯◯』の予定を削除してほしい」の `◯◯` を科目名に置換するJSを
  書き忘れ、`◯◯` のまま出ていた。Browser paneでの動作確認（get_page_text）で発見して修正した
  ―― 見た目の確認だけでなく実際にモーダルを開いてテキストを読むまで気づかなかった

---

## 2026-08-27 ｜ マイページ：時間割ピッカーに検索・背景クリックで閉じるを追加 ｜ 松下(Claude) → 次の人

PR #78 で `main` にマージ・push 済み（マージコミット `e1be70b`）。

### 1. 何が動く状態か

```bash
python -m http.server 8123 --directory web   # または .claude/launch.json の "web-static"
# http://localhost:8123/mypage.html を開き、時間割の空きコマ（候補が多い月1がおすすめ・97件）を押す
```

- `web/mypage.html`：ピッカーの `<dialog id="mpPicker">` に `<input id="mpPickerSearch">` を追加
- `web/assets/mypage.js`：
  - `openPicker`/`renderPickerList` に分割し、検索欄に1文字打つたびに科目名（`c.title`）で
    即座に絞り込む。空文字なら全件、該当0件なら「検索語に一致しない」旨のメッセージに出し分け
  - `boot()` に、`<dialog>` 自身をクリック（＝背景／中身の無い余白をクリック）したときだけ
    `close()` する処理を追加（`e.target === e.currentTarget` で判定。`::backdrop` はDOMノードでは
    ないため、背景クリックは dialog 要素自身がターゲットになる、という仕様を利用）
- `web/assets/mypage.css`：`#mpPickerSearch` と `#mpPickerClose` を追加。閉じるボタンは
  今までブラウザ標準の見た目のままだったので、口コミフォームの `.fbCancel`（`feedback.css`）と
  同じ枠線・角丸8px・`--soft` 文字色に揃えた

動作確認は Browser pane から `javascript_tool`／`get_page_text` で、検索の絞り込み・0件表示・
検索欄クリアで全件に戻る・科目選択で時間割に反映されモーダルが閉じる・別コマを開き直すと検索欄が
リセットされる・背景クリックで閉じる／中身クリックでは閉じない、を確認済み。

### 2. 何をしていないか

- **`python build.py` は実行していない。** 手元の `data/courses.json`（1,112件）が現在の
  `web/data/courses.built.json`（7,877件）より大幅に少なく、build.py 自身が
  「上書きすると6,765件減る」と警告して停止した。今回の変更は courses.built.json に触れて
  いないので実害は無いが、**手元の courses.json は古い／一部データの可能性が高い。**
  次に build.py を回す人は、まず最新の courses.json を揃えてから
- **`node tools/shots.mjs` は未実行。** playwright 未インストール（`node_modules/playwright` 無し）
  に加え、このスクリプトの撮影対象（`VIEWS`）に `/mypage` が入っていないため、走らせても
  今回の変更は写らない
- **実機（スマホ）での見た目・タップ操作は未確認**
- `tools/test_reviews.py` は失敗中（`受講年が全件埋まっている` ／ id `137199`）だが、
  **`git stash` して main の状態でも同じ失敗を確認済み。今回の変更とは無関係の既存不具合**
  （口コミ集計データ側。担当は しゅんや／wang）

### 3. 次の人が最初にやること

特に無し。上記「何をしていないか」の build.py・shots.mjs・実機確認・test_reviews は
残作業として認識だけしておく。

### 4. 踏んだ罠

- **`build.py` は入力件数が今の built.json より大きく減ると安全装置で止まる**
  （`--allow-fewer-courses` で強行できるが、今回は「手元データが古いだけ」と判断して見送るのが正解）
- **Windows のターミナルは既定 `cp932`。** `✗` 等の記号を `print` する Python が
  `UnicodeEncodeError` で落ちる（`test_reviews.py` がこれで初見は失敗内容が読めなかった）。
  `PYTHONIOENCODING=utf-8` を前に付けて再実行すると中身が読める
- **Claude Browser の `javascript_tool` はページ内で `const` 宣言した変数が次回実行にも残る**
  （別スクリプトとして分離されない）。2回目以降で `Identifier ... has already been declared`
  になったら `(function(){...})()` で包む
- **`tabId` を省略すると、複数タブがある状態で存在しないタブに実行されることがあった。**
  毎回 `tabId` を明示する
- **この項目自体、区切り時に指示なしで書く決まりだったのに、最初は口頭（チャット）で
  出すだけで終えて HANDOFF.md への追記を忘れた。** ユーザーの指摘で気づいて追記。
  「区切りがついたら」の判定を自分でしたつもりでも、実際に書き終えるまでは区切りにしない

---

## 2026-08-27 ｜ フィルタUI改善：学部セレクトを拡大／卒業要件チップを折りたたみ ｜ 松下 → 次の人

しゅんやさんの Discord 指摘（フィルタの並び順・学部ボタンが小さい）に対応。
並び順は「しゅんやさんに先に確認してから」の方針だったが、本人（松下）の判断で
**確認前に実装まで進めた**（下記「何をしていないか」参照）。

### 1. 何が動く状態か

```bash
python -m http.server 8123 --directory web   # または .claude/launch.json の "web-static"
# http://localhost:8123 を開き、レールの並びが 学年→卒業要件/学部→学期 になっていること、
# 「学部を選ぶ」セレクトが押しやすい大きさになっていること、
# 「卒業要件の区分でしぼる」が既定で閉じていることを確認
```

- `web/index.html`：「学期」セクションを「学年」セクションの下に移動。
  `buildFaculty()`（app.js）が `years.parentNode.insertBefore(sec, years.nextSibling)`
  で「学年」の直後に卒業要件/学部セクションを差し込む仕組みを利用し、
  index.html側の並び替えだけで見た目の順序を **学年→卒業要件/学部→学期** にした
  （app.js側の変更は不要だった）
- `web/assets/app.css`：`#facSec select`（`#facSel` 学部・`#trackSel` トラック）を
  幅いっぱい・パディング11px14px・枠線ありに拡大（旧: margin-bottomのみでブラウザ既定の細いまま）
- `web/assets/app.js`（`buildFaculty()`）：「卒業要件の区分でしぼる」のチップ本体
  (`#divs`) を既定で閉じ、`#divsTog` ボタンを押すと開く形に変更。
  既存の `#divTog`/`#divsOff`（卒業要件外の区分の開閉）と同じ `hidden` 属性パターンを流用。
  すでに区分を選んだ状態で作られた場合は開いた状態で始まる（`state.division.size > 0` 判定）
  ―― ただし今の実装には区分をURL等から復元する経路が無いので、この分岐は現状常に「閉じる」側を通る

動作確認は Browser pane から `javascript_tool` で `#divsTog.click()` → `#divs.hidden` の
true/false 切り替え、学年チップ押下後も選択中の区分チップと開閉状態が保持されること、
`aside`内の `h2` の並びが `学年→卒業要件の区分でしぼる→学部からさがす→学期` になっていることを確認済み
（`load()` の再描画で状態が壊れない）。

### 2. 何をしていないか

- **並び順「学年→学部→学期」は、しゅんやさんの原文を松下＋Claudeで解釈した結果であり、
  しゅんやさんご本人の確認はまだ取れていない。** 原文「学年→学部→学年」は学年が
  2回出て矛盾していたため、学年→学部→**学期**（使用頻度が低い学期を最後に送る）と
  解釈して実装した。**しゅんやさんから別の意図だと返答があれば、並び順は再調整が必要。**
  index.html の「学期」セクションを動かすだけで直せる仕組みなので、修正自体は軽い
- **`web/CLAUDE.md` の app.js を今回直接編集した。** 同ファイルの担当表では
  「カードと詳細のHTML以外のapp.jsはwang担当・松下は編集しない」となっているが、
  今回は本人が「その担当ファイルの話はどっか行ったので全部実装してOK」と明言したため実施。
  ドキュメント側（web/CLAUDE.md 1章・オーナー表・7章）も同じ会話内で実態に合わせて更新ずみ
- **PR前チェック（`build.py` → `tools/test_*.py` → `node tools/shots.mjs`）は未実行。**
  今回はローカル静的サーバ＋ブラウザのJS実行で見た目と挙動だけ確認した
- git commit / push はしていない。作業ツリーに変更が残っている状態
- **最初、この作業を origin/main を fetch/pull せずに始めてしまった。** 気づいた時点で
  26コミット遅れており（マイページ・お気に入り・LINEログインの Phase 1 マージ含む）、
  下の「踏んだ罠」に手順を残した

### 3. 次の人が最初にやること

```bash
git status   # app.css / app.js / index.html / HANDOFF.md の変更を確認
python3 build.py
for t in web_split tokens layout shell_inject scoring_gate reviews; do python3 tools/test_$t.py; done
node tools/shots.mjs /tmp/rk
```

しゅんやさんに並び順（学年→学部→学期で実装した旨）を確認してもらう。
違う意図だった場合は `web/index.html` の「学期」セクションの位置を
動かすだけで直せる（`buildFaculty()` が「学年」の直後に差し込む仕組みなので、
「学期」をどこに置くかだけで並びが決まる）。

### 4. 踏んだ罠

- **作業に入る前に `git fetch origin && git log --oneline origin/main -3` をやらず、
  26コミット遅れた状態のまま編集してしまった。** web/CLAUDE.md 3章に書いてある
  手順そのものだったのに、最初は踏まなかった。気づいたのはユーザーからの
  「最新のリポジトリ状態にしてから編集した？」という確認がきっかけ。
  復旧手順：`git stash push -- <編集した追跡ファイルだけ>`
  （web/CLAUDE.md など今回のセッション中に追加した未追跡ファイルは対象に含めない）→
  `git merge --ff-only origin/main` → `git stash pop`。
  app.css・app.js・index.html は編集した行が upstream の変更と重ならず自動マージできたが、
  **HANDOFF.md は「ルールの直下に追記する」という同じ場所に両者が挿入していたため
  コンフリクトした。** `git checkout --ours -- HANDOFF.md` でupstream版に戻し、
  自分のエントリを手で先頭に挿し直した
- **Browser pane が非表示だと `computer`（クリック・スクリーンショット）が
  タイムアウトする。** `javascript_tool` で `element.click()` を直接呼ぶ・
  `getComputedStyle` で確認する形に切り替えたら通った。見た目のピクセル単位の
  最終確認はまだ本物の画面で見ていないので、次の人は一度目視してほしい
- `.chips[hidden]{display:none}` が既にCSS側にあったので、`#divs` にも新しいCSSを
  足さずに `hidden` 属性だけで開閉できた。もし今後 `.chips` を使わない要素を
  同じ手で開閉したいなら、このルールが無いので別途CSSが要る
- **（今回とは無関係・未確認のまま残す）** pull 後の初回読み込みで1度だけ
  `Uncaught ReferenceError: rkStore is not defined at app.js:1415` をコンソールで見た。
  store.js は defer無しで app.js より先に読み込まれる並びなので通常は起きないはず。
  同じタブで何度リロードしても再現せず、画面（一覧・チップ・facSecの中身）は
  正常に描画されていたので、今回のBrowser pane環境固有の一過性の現象の可能性が高い。
  wangさんの Phase 1 マージとは無関係な今回の変更では触っていない箇所なので直していない。
  **実機・別ブラウザで再現するようなら報告してほしい**

---

## 2026-08-27 ｜ マイページ・お気に入り・開屏の問診（Phase 1）を main にマージ ｜ wang

### 1. 何が動く状態か

**本番に入っている**（`27caceb`）。ログインは一切要らない。状態は全部ブラウザの localStorage。

- **6限がグリッドに出る** ―― `PERIODS` が 1..5 だったため、**6限にしか開かれない29件**が
  空きコマグリッドから永久に辿れなかった。`server.py:81` / `app.js` の2箇所に散っていたので
  `tools/test_periods.mjs` で3箇所の一致を見張る
- **お気に入り**（☆/★）―― 一覧のカードと詳細パネル。絞り込みにも並び替えにも効かない、ただのしおり
- **開屏の問診** ―― 学部・学年を一生に一度だけ聞く。**降りるのは問診そのもので、設問ごとではない**
- **/mypage** ―― プロフィール／私の時間割（5×6・学期ごとに独立）／お気に入り。
  星＝候補、コマに入れて確定、の2段構え
- **LINE bot** ―― 学年 → 学部 → 優先度。学年の設問から「答えたくない」を外し、
  降り口を greeting の1箇所に揃えた（サイト側と同じ線）

```bash
git pull
cd web && python3 -m http.server 8140 &
for f in tools/test_*.mjs; do node "$f" http://localhost:8140 || echo "FAIL $f"; done
for f in tools/test_*.py; do python3 "$f" >/dev/null || echo "FAIL $f"; done
kill %1
```

### 2. 何をしていないか

- **Phase 2（LINE ログインと端末間の同期）は未着手。** 設計だけ在る
  （`docs/plans/2026-08-26-line-login-mypage-design.md` の4章）。
  方式は「署名リンク＋リンクコード」で、**LINE Login チャネルの新規申請は不要**。
  ただし前提が2つ未了 ―― **プライバシーポリシーが全サイトに1つも無い**（4.1）と **D1 未接続**
- **`docs/plans/…-plan-phase1.md` の参考コードは初版のまま。** 実装中に**12件の欠陥**が
  そこで見つかり、コード側だけ直した。**この plan から写経しないこと。**
  実際に落ちた版はコードそのものが正
- **口コミ投稿ページの時間割とはデータを共有していない**（意味が違う：マイページ＝これから受ける／
  kuchikomi＝もう受けた）。共有しているのは `osaka_u_settings`（学部・学年）だけ
- **既存の赤2件は直していない**（このブランチ由来ではない・main でも赤）：
  `tools/check_division_ui.mjs` の NG 2件、`tools/shots.mjs` が消えた `/progress.html` を撮っている

### 3. 次の人が最初にやること

```bash
git pull                       # 本体の checkout は 6c925eb のままなので必ず
python3 tools/test_index_gate.mjs   # ページを足したら必ずここを通る（一覧は自動導出に変えた）
```

新しいページを足すときは `templates/shell.html` だけ直して注入を流す:
```bash
python3 -c "
import build
parts = build.read_shell()
print('注入:', [p.name for p in build.PAGES if build.inject_shell(p, parts)])"
```

### 4. 踏んだ罠

- **plan に書いた参考コードを信じすぎた。** レビューが12件の欠陥を見つけ、うち3件は
  実害があった ―― スマホで星が押せない（重なって pointer events を奪っていた）、
  「相性」の数字を押すと詳細でなくお気に入りが切り替わる、
  `requirements.json` の取得に失敗すると問診が**リロードしても抜けられない**行き止まりになる。
  **全部レビューで見つかった。書いた本人には見えていなかった**
- **dispatch する「必ず走らせるテスト」の一覧を絞ると回帰が抜ける。** 4本だけ挙げていたため
  `test_sort.mjs`（問診の幕が pointer events を奪う）と `test_tokens.py`（裸の色）の
  2件の回帰が3タスク分すり抜けた。**`tools/test_*` は全部走らせる**
- **UI を駆動するスクリプトは全部 `rk_onboarded` を立ててから goto する。**
  とくに `tools/shots.mjs` ―― PR のスクショ差分 CI が使うので、忘れると
  **全ページのスクショが問診の幕になり、差分レビューが静かに無意味になる**（エラーは出ない）
- **生成ページの衝突を `git checkout --ours` で片付けてはいけない。** 自動マージ済みの
  main 側の変更（canonical・OGP・description・hero）まで捨てる。`git merge-file` で三方マージし、
  そのあと `inject_shell()` を流す。しかも **`全学部の科目` は `<title>` と description の本文に居る**ので、
  canonical だけ見ても取り違えに気づけない
- **`main` は作業中に4回進んだ**（`eaf4f9b`→`3e42d25`→`eaf4f9b`→`10d939c`→`6c925eb`）。
  設計を書く前と書き終えた後の2回 `git log` を見ること

---

## 2026-08-26 ｜ スマホのヘッダを2段に組み直した（ロゴ行と menu 行）｜ 次の人へ

`main` へ直接入れた（見た目だけの変更で、データにも API にも触っていない）。
触ったのは `web/assets/app.css` の狭い画面ブロックと `web/assets/tokens.css` のトークン2本だけ。

### 1. 何が動く状態か

**スマホで「ロゴ＋阪大 全学部の科目＋Designed by GUILD」が1行に収まり、
ナビはその下の別の帯になった。** ヘッダの高さは 390px 幅で 183px → 139px。

```bash
python3 -m http.server 8142 --directory web &
python3 tools/test_layout.py && python3 tools/test_tokens.py && python3 tools/test_shell_inject.py
node tools/test_index_gate.mjs && node tools/test_feedback.mjs
```

やったこと2つ。

- **`.lockup` を `flex-wrap:nowrap` に。** 以前は GUILD だけが2行目に落ち、
  ロゴ／GUILD／ナビの3段だった。折らない代わりに **519px 以下でロゴを
  `clamp()` で画面幅に追従**させる（`h1 .wm` は clamp(17px,5.7vw,28px)）。
  clamp の上限＝等倍の値なので 520px 側との境目で段差が出ない
- **ナビを一段下の帯にした。** `margin` を負にして header の左右 padding を
  打ち消し、画面幅いっぱいに `--on-dark-band`（白 6%）＋上罫 `--on-dark-band-line`。
  399px 以下は 4項目が1行に入らないので **2×2 のグリッド**に組む
  （flex の折り返し任せだと 3＋1 になり、余った1つが迷子に見えた）

幅ごとの実測（`.h1 + .by` が親に収まるか、添え書きが折れないか）：
240/280/300/320/360/375/390/412/428/430/480/520/600/639 の全部で横スクロール無し。
**319px 以下は1行に入らないので、そこだけ以前どおり2段に戻す**（`max-width:319px`）。

### 2. 何をしていないか

- **640〜900px（タブレット）は直していない。** この幅は**前から**同じ壊れ方をする
  ―― `.hd` が横並びのまま lockup が内部で折れ、GUILD が2行目に落ちてヘッダが 124px になる。
  `git stash` して測っても同じ数字だったので、今回の変更が原因ではない。
  直すなら「2段に組む」処理を 639px から ~915px まで引き上げることになり、
  タブレットのヘッダの形が変わる決定になるので手を付けなかった
- **添え書き「阪大 全学部の科目」も一緒に縮んでいる**（13px → 428px 幅で 12.4px、
  390px 幅で 11.3px）。ロゴだけ縮めて添え書きを 13px 固定にすると、360px 幅の端末で
  ロゴを 18px まで落とさないと入らない。両方を少しずつ譲る形にしてある
- **PC（640px 以上）は1行も触っていない。** 変更は全部 `max-width` のメディアクエリ内

### 3. 次の人が最初に打つコマンド

```bash
curl -s https://rakuhan.nocode-sol.co.jp/assets/app.css | grep -c 'on-dark-band'   # 2 なら反映ずみ
node tools/shots.mjs shots/hdr http://127.0.0.1:8142   # 01/07/12/14 がヘッダの確認用
```

### 4. 踏んだ罠

- **`app.css` に裸の `rgba()` は書けない。** `tools/test_tokens.py` が落とす。
  帯の色は `tokens.css` にトークンとして足す（今回 `--on-dark-band` 系2本を追加）。
  文字ではないのでコントラスト表には載せない、という既存の `--shadow-*` と同じ扱い
- **「1行に収まるか」は目視では分からない。** 390px では収まって 375px で添え書きが
  2行に折れる、という差が出た。`h1` と `.by` の `getBoundingClientRect()` を
  幅ごとに出して数字で確かめること。playwright は `node_modules/` に入っている
  （リポジトリ直下で実行しないと `ERR_MODULE_NOT_FOUND`）
- **`flex-wrap:nowrap` ＋ `min-width:0` は、入らなくなっても黙って重なる。**
  280px で「ラ」が左に切れ、添え書きと GUILD が重なっていたのに
  `scrollWidth === clientWidth` のままで、はみ出し検査では捕まらなかった

## 2026-08-26 ｜ 宣伝リンク /l/<slug> から開くと一覧が出なかった（本番の事故・修正ずみ） ｜ 次の人へ

`main` へ直接入れた（利用者から「開いても科目が出ない、何かボタンを押すと出る」と報告）。

### 1. 何が動く状態か

**14本の計測リンクから開いても、トップと同じように一覧が出る。**

```bash
node tools/test_index_gate.mjs   # OK 33件（相対パス fetch の検査を3件追加）
```

原因は **`/l/<slug>` は転送しないので、ページの基準URLが `/l/` になる**こと。
app.js がデータを相対パス（`fetch("data/courses.built.json")`）で取っていたため
`/l/data/courses.built.json` を叩き、Worker がそれを「知らない slug」と見て 404 を返す。
404 の本文 `not found` を `.json()` に食わせて例外 → 起動処理ごと止まり、
一覧が「読み込み中…」のまま固まっていた。**トップから開いた人には起きない**ので、
公開から気づくまで時間がかかった。宣伝で配ったリンクだけが壊れているという最悪の形。

直したのは **app.js 側（3本の fetch を絶対パス `/data/…` に）** だけ。Worker では直さない
―― `/l/` 配下で「slug かデータファイルか」を判定する仕組みを入れると、slug を足すたびに壊れる。

### 2. 何をしていないか

- **kuchikomi.js など他ページのスクリプトは元から絶対パス。** 検査は index.html が
  読む `<script src="/assets/…">` 全部を見るので、今後どれかが相対に戻れば落ちる
- **`/l/<slug>` 以外の配信経路は触っていない。** noindex・no-store・転送しない方針もそのまま

### 3. 次の人が最初に打つコマンド

```bash
curl -s https://rakuhan.nocode-sol.co.jp/assets/app.js | grep -c 'fetch("/data/'   # 3 なら反映ずみ
```

### 4. 踏んだ罠

- **「転送しないURL」を足したら、そのページが使う相対パスは全部道連れになる。**
  script/css は元から `/assets/…` だったので画面は出た。出たぶん「壊れている」と
  見えず、データだけが静かに落ちていた。**画面が出ることは、動いていることではない**
- 再現は wrangler なしでできる。web/ を配る素の HTTP サーバに
  「`/l/<既知slug>` は index.html、`/l/` の他は 404」を足すだけで本番と同じ形になる

---

## 2026-08-26 ｜ おすすめ順を「検証ずみが先」に変えた（公開基準②の未達を解消） ｜ wang → 次の人

ブランチ `feat/wang-verified-first`（作業ツリー `../rakutan-verified`）。
**ランキングの並び順を変えたので、サービスの見え方が変わります。**

### 1. 何が動く状態か

**おすすめ順の第1キーが「テストの難しさが確認できているか」になった。** 相性はその次。

```bash
python3 tools/test_recommend_order.py     # 27件（サーバ不要）
cd web && python3 -m http.server 8201 &
node tools/test_sort.mjs http://localhost:8201        # 13/13
node tools/test_conditions.mjs http://localhost:8201  # 18/18
```

| | 前 | 後 |
|---|---|---|
| おすすめ上位（重複除く） | 371件 | 176件 |
| うち検証ずみ | **0件（0%）** | **176件（100%）** |
| 1年・とにかく軽い の先頭 | 97.4点「拘束は軽い」口コミ0件 | 82.9点「軽め」口コミ3件 |

**これで ROADMAP 5章の公開基準②「おすすめ上位100件が検証ずみで埋まっている」を満たす。**
8/18 の項に書いてあった「一番目立つ場所が一番あやしい」（検証していないから
薦めている状態）が、ここで解消された。ROADMAP 自身が「収集ではなく表示で解く」
と書いていたとおりの手当て。当時の在庫は158件、いまは556件ある。

**先頭の点数は下がる**（97→83前後）。これは劣化ではなく、**根拠のある科目に入れ替わった**
ということ。点数の高い未検証の科目は消えたわけではなく、検証ずみの後ろに並んでいる。

### 2. 何をしていないか

- **「楽単度順」「口コミの多い順」などの他の並び替えは触っていない。** 利用者が
  自分で選んだ順序を勝手に組み替えないため。変えたのは既定の「おすすめ順」だけ
- **口コミを増やす手当てではない。** 門（同じ科目に中身の違う口コミ3件・
  `reviews.py` の `MIN_FOR_SCORING`）を通ったのは今も2科目だけ。
  144件が120科目に散っているため（1件だけ＝108科目／2件＝10／3件＝1／4件＝1）。
  **同じ科目に3件揃わないと門は開かない** ―― 量ではなく集中が要る
- **`data/courses.json`（全所属7,877件の生データ）は手元に無い。** 手元にあるのは
  8/20 の1,112件版。だから `build.py` を普通に流すと科目が減る（安全弁が止めてくれる）

### 3. 次の人が最初に打つコマンド

```bash
git pull
python3 tools/test_recommend_order.py
```

**生データを持っていない人が並び順だけ直したいとき**は、焼き済みの JSON から
preset_top だけ組み直せる:

```bash
python3 build.py --represet     # courses は触らない。順位だけ焼き直す
```

### 4. 踏んだ罠

- **順序を直す場所は3つある。** `build.py` の `preset_key()`（＝正本。LINE が読む
  `preset_top`）、`server.py` の `search()`、`web/assets/app.js` の `byFit`。
  **本番は静的配信なので、app.js を直さないと利用者には何も変わらない**
- **`build.py` が流せなかった。** 全所属ぶんの生データが手元に無く、1,112件で
  上書きしかけて安全弁に止められた（`--allow-fewer-courses` を付けてはいけない場面）。
  → `--represet` を足して、焼き済みの JSON から順位だけ組み直せるようにした。
  順序のロジックは `rank_presets()` の1か所のまま
- **テストは「わざと壊して落ちること」まで確かめた。** 未検証の科目を上位に
  差し込んだら 2件落ちて、戻したら通った。落ちないテストは無いのと同じ
- **`str.replace()` を count 無しで使って自分の関数を再帰にした。** 切り出した
  関数の中身と呼び出し側が同じ文字列だったため。`RecursionError` で気付いた

---

## 2026-08-26 ｜ 🚨 301 で本番を2分止めた／独自ドメインは Cloudflare を向いていない ｜ wang → 次の人

旧ドメインを独自ドメインへ 301 で寄せる変更（PR #70）を入れたら**本番が壊れた**ので
revert した（PR #71）。**同じことを試す前に、この項を必ず読むこと。**

### 1. 何が動く状態か

**元に戻っている。**（17:19:44 に復旧を確認。壊れていたのは 17:17:27〜17:19:44 の約2分20秒）

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://rakuhan.nocode-sol.co.jp/   # 200
curl -sSI https://rakuhan.nocode-sol.co.jp/l/kasai | grep -i x-robots-tag      # noindex（意図どおり）
curl -sS https://rakutan-db.wjy20050815.workers.dev/line/health                # ok
node tools/test_index_gate.mjs                                                # 22件
```

### 2. 何が起きたか ── 独自ドメインは Cloudflare を向いていない

```
dig +short rakuhan.nocode-sol.co.jp   → 162.43.39.4                    ← Cloudflare ではない（nginx の VPS）
dig +short rakutan-db.…workers.dev    → 104.21.54.33 / 172.67.223.27   ← Cloudflare
```

**利用者 → nginx（162.43.39.4）→ 旧ドメイン（Cloudflare・Worker）** という経路。
nginx が Host を書き換えずに渡しているので、**Worker から見た Host は常に旧ドメイン**。
だから「Host が旧ドメインなら独自ドメインへ 301」が独自ドメインのアクセスにも当たり、
転送先がまた nginx を通って**ループ**した。独自ドメインの全ページが 301 を返す状態。

**ここから出る結論を3つ、必ず覚えておくこと:**

1. **Worker のコードでは2つのドメインを区別できない。** ホスト名で分岐する仕組み
   （301・ドメイン別の noindex・出し分け）は、いまの構成では全部この罠を踏む。
   `worker/index.js` の `CANONICAL_HOST` が「Worker が走る経路」でしか効かないのは
   そのままにしてあるが、**あれもホスト判定なので当てにしないこと**
2. **`workers_dev = false` は絶対にやってはいけない。** 旧ドメインは「LINE の Webhook 用に
   残してある予備」ではなく、**独自ドメインの上流そのもの**。消すとサイトごと落ちる
3. **旧ドメインを検索から外す手段は canonical だけ。** 実際それは効いている
   （両ドメインとも `<link rel="canonical">` が独自ドメインを指している）

### 3. 次の人が最初にやること

301 をやり直したいなら、**先にインフラ側**。リポジトリだけでは解けない。

- **案A（おすすめ）**: 独自ドメインを Cloudflare の Custom Domain として Worker に直付け
  （DNS を Cloudflare へ向ける）。nginx の1段が消え、Host も正しく届く。
  アクセス元IPも正しくなる（**いまは全リクエストが nginx の IP に見えている**）
- **案B**: nginx 側に `proxy_set_header Host $host;` を入れてもらい、Worker 側の判定を戻す
- どちらも `nocode-sol.co.jp` を持っている側（吉村さん）の作業。
  **9/2 の履修登録が終わるまでは触らないほうが安全**

### 4. 踏んだ罠

- 🚨 **「本物のランタイムで確かめた」でも足りなかった。** `wrangler dev` に `Host:` を付けて
  4パターン検証し、テスト29件を通し、`--dry-run` も通してからマージした。
  **それでも壊れたのは、本番のリクエストが nginx を1段挟むことを知らなかったから。**
  ローカルで再現できるのは「自分が想定した経路」だけ
- **見るべきだったのは `dig` 1発だった。** 最初の調査で `server: nginx/1.28.3 (Ubuntu)` という
  レスポンスヘッダを見ていたのに流した。**Cloudflare の Worker のはずなのに
  `server: cloudflare` でない**時点で、構成が想定と違う
- **80秒デプロイのおかげで巻き戻しは速い。** 気づいてから revert PR → マージ → 復旧まで
  2分20秒。**原因の切り分けより先に戻す**判断でよかった（宣伝の最中だった）
- **revert は HANDOFF ごと巻き戻る。** PR #70 の引き継ぎ記録も一緒に消えたので、
  この項で書き直している。**記録を残したいなら revert とは別コミットで書く**

---

## 2026-08-26（追記）｜ 旧ドメインの noindex は効いていなかった（本番実測） ｜ wang → 次の人

ブランチ `fix/wang-index-gate-truth`。**サイトの挙動は変えていない**（コメントとテストの訂正）。

### 1. 何が動く状態か

公開は成立している。本番で確かめた結果:

```
https://rakuhan.nocode-sol.co.jp/          x-robots-tag なし   ← 検索に載る
https://rakuhan.nocode-sol.co.jp/l/kasai   noindex, nofollow  ← 計測リンクは載せない
https://rakutan-db.…workers.dev/           x-robots-tag なし   ← ★効いていない
https://rakutan-db.…workers.dev/l/kasai    noindex, nofollow
```

★の行が、直前の変更で意図していたものと違う。**旧ドメインのページを検索から
外しているのは、いま `<link rel="canonical">` だけ**（本番のHTMLに出ていることは確認ずみ）。

### 2. 何をしていないか

- **`run_worker_first` を入れていない。** これを入れればページも Worker を通り、
  ホスト判定が効く。9/2 のピークを前に配信経路を変えたくないので今日は見送り。
  入れるなら `wrangler.toml` の `[assets]` に
  `run_worker_first = ["/", "/about", "/ads", "/kuchikomi", "/partners"]`
  （ページ表示1回につき Worker が1回走る。JSON・CSS・JS はアセットのまま）
- 実害は小さいと判断した。旧ドメインはどこにも貼っていない（宣伝リンクは全部
  独自ドメイン、`worker/index.js` の `SITE_URL` も独自ドメイン）ので、
  クローラが辿り着く経路自体がほぼ無い

### 3. 次の人が最初に打つコマンド

```bash
git pull
node tools/test_index_gate.mjs
curl -sI https://rakutan-db.wjy20050815.workers.dev/ | grep -i x-robots-tag   # 出ないのが現状（canonical で守っている）
```

### 4. 踏んだ罠

- 🚨 **Workers の静的アセットは Worker スクリプトより先に配られる。**
  `export default { fetch }` に書いたヘッダ操作は、**アセットが存在するパスには届かない**。
  `/l/<slug>` には効いて `/` には効かなかったのはこれが理由（`/l/` はアセットが無いので
  Worker が走る）。8/18 から noindex が効いていたのも `_headers`＝アセット側の仕組みだったから。
  **「Worker に書いたのに効かない」ときは、まず同名のアセットが無いか疑う**
- **テストが通っても本番が同じとは限らない。** `test_index_gate.mjs` は Worker の関数を
  直接呼ぶので、アセットが先に配られる経路を再現しない。**通ったあとに本番を curl したから
  見つかった** ―― ヘッダ回りは deploy 後の実測までやること

---

## 2026-08-26 ｜ noindex を外して公開した（＋重複URLの後始末） ｜ wang → 次の人

ブランチ `feat/wang-open-index`（作業ツリー `../rakutan-open`）。

### 1. 何が動く状態か

**検索エンジンに載る状態になった。** 8/18 から付けていた `noindex` を外し、
外した瞬間に生まれる「同じ本文の重複URL」を同じ変更で塞いである。

```bash
node tools/test_index_gate.mjs      # 23件（サーバ不要・Worker を直接呼ぶ）
```

| URL | 検索 | なぜ |
|---|---|---|
| `https://rakuhan.nocode-sol.co.jp/` ほか5ページ | **載る** | ここが正本 |
| `/l/<slug>` 14本 | 載らない | トップと同じ本文を14個のURLで返しているため |
| `rakutan-db.wjy20050815.workers.dev` 全部 | 載らない | 独自ドメインと同じ本文。LINE の Webhook 用に生かしてある |

入れたもの:

- `web/robots.txt` ── 全 Disallow をやめ、`Sitemap:` 行を足した
- `web/_headers` ── `X-Robots-Tag` を削除（ここにはもう規則が無い。コメントだけ）
- `web/sitemap.xml`（新規）── 5ページ。手書き
- 5ページに `<link rel="canonical">` ── クエリ付きURL（`?year=2&sem=haru…`）も正本へ寄る
- `worker/index.js` ── `/l/` と 旧ドメインに `X-Robots-Tag: noindex` を付ける。
  ルータを `route()` に切り出し、`fetch()` はホスト名を見て包むだけにした

### 2. 何をしていないか

- ★**Cloudflare Web Analytics のビーコンが本番の HTML に入っていない。**
  13:07 に入れた計測リンク14本（`/l/<slug>`）は、**いま何も数えていない**。
  `wrangler.toml` に `[observability]` も無いのでサーバ側の経路別集計も出ない。
  ダッシュボードでサイトを登録してトークンを取り、`templates/shell.html` に
  `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"…"}'></script>`
  を足せば全ページに入る。**今夜の宣伝の効果は、これが入るまで測れない**
- **旧ドメインを 301 で寄せてはいない。** LINE Developers に登録した Webhook URL が
  旧ドメインの可能性があり、確認せずに転送を入れると Bot が止まるため。
  確認できたら 301 に変えたほうが検索上はきれい（`GET` だけ転送し `/line/webhook`・`/api/*` は残す）
- **科目の個別URL（`/?c=<id>` 7,877件）は sitemap に入れていない。** 中身は JS で
  組み立てるので、全部レンダリングしに来るとは限らない。やるなら `build.py` で生成する
- **Search Console への登録はしていない**（sitemap を出しただけ）。インデックス状況を
  見たいなら登録が要る。ドメインの所有権確認は `nocode-sol.co.jp` 側の権限が要る

### 3. 次の人が最初に打つコマンド

```bash
git pull
node tools/test_index_gate.mjs
curl -sI https://rakuhan.nocode-sol.co.jp/        | grep -i x-robots-tag   # 何も出なければ公開できている
curl -sI https://rakuhan.nocode-sol.co.jp/l/kasai | grep -i x-robots-tag   # noindex が出るのが正しい
```

### 4. 踏んだ罠

- **`web/_headers` に `/l/*` の規則を書いても効かない。** `/l/<slug>` は
  `env.ASSETS.fetch("/")` でトップの本文を引いているので、付くヘッダは「`/`」のもの。
  パス規則はアセットの側で解決されるため、Worker が作ったURLには届かない。
  → noindex は Worker のコードで付けている
- **robots.txt で `/l/` を Disallow するのは逆効果。** 取りに来なくなると
  noindex ヘッダが読まれず、URL だけが検索結果に残る。「取りに来させて、載せるなと言う」が正しい
- **`/data/` も Disallow してはいけない。** 画面の中身は `courses.built.json` を
  読んでから組み立てるので、塞ぐと Google からは空のページに見える
- **worktree には `node_modules` が無い**ので `test_sort.mjs` / `test_conditions.mjs` /
  `smoke.mjs` が `ERR_MODULE_NOT_FOUND` で落ちる。`ln -s ../rakutan-db/node_modules node_modules`
  で借りれば動く（終わったら消す。3本とも通ることは確認ずみ）

---

## 2026-08-26 ｜ 学部を変えても前の学部の区分が効き続けていたのを直した ｜ wang → 次の人

ブランチ `feat/wang-division-scope`。

### 1. 何が動く状態か

**学部を変えると、その学部だけの区分（`only` 付き）の選択が外れる。**
共通の区分（情報教育科目など）は残る ―― 学部は「どの区分が自分に必要か」を
並べるための軸でしかないので、外す理由が無い。

```bash
cd web && python3 -m http.server 8151 &
node tools/check_division_ui.mjs http://localhost:8151 390   # 41項目（13a〜13d を追加）
```

直前の状態（9学部の区分を入れた直後）はこうなっていた:

1. 経済学部を選ぶ →「必修科目」を押す（7,877 → 45件）
2. 理学部へ変える → **chip は画面から消えるのに、条件だけ効き続ける**
3. 理学部の画面なのに、出ているのは経済学部の必修45件

押した覚えのない絞り込みが残り、**その原因が画面のどこにも出ていない**のが問題。
外国語学部と工学部しか無かったころは、2つの学部を行き来する人が少なく目立たなかった。

### 2. 何をしていないか

- **URL からの復元は元々していない**（復元しているのは `?c=`＝科目IDだけ）。
  なので「共有リンクに他学部の区分が入っている」経路は今のところ無い。
  LINE から絞り込み付きのリンクを返す話（HANDOFF 2026-08-26「既定の絞り込み」項の
  ★1つめ）を実装するときは、**復元側にも同じ捨て方が要る**
- `server.py` 側は触っていない。API は画面が送ったものを絞るだけなので、
  画面の state を直せば両モードとも直る

### 3. 次の人が最初に打つコマンド

```bash
git pull
cd web && python3 -m http.server 8151 &
node tools/check_division_ui.mjs http://localhost:8151 390
node tools/check_division_ui.mjs http://localhost:8151 1280
```

### 4. 踏んだ罠

- **`load()` の「0件になった区分は捨てる」処理では間に合わない。**
  `division_facets` は**区分で絞る前**に数えているので、他学部の区分も
  件数を持っていて 0 にならない。学年・学期を変えたときは効くが、
  学部を変えたときは効かない ―― 別の入口が要る
- **`.chip.on` を全部クリックして選択を外すテストは、学年・学期・プリセットの
  chip まで押す。** あちらには `data-d` が無いので `#facSec .chip.on[data-d]` に
  絞る。11 の既存コードも同じ書き方に直した（通ってはいたが、たまたま）

---

## 2026-08-26 ｜ 外国語学部・工学部以外の9学部に「必修／選択必修／専攻科目」を付けた ｜ wang → 次の人

ブランチ `feat/wang-faculty-divisions`（作業ツリー `../rakutan-wang-senmon`）。

### 1. 何が動く状態か

**学部を選ぶと、その学部の履修表の行がそのまま chip になる。** これまで下段に
区分が出たのは外国語学部（14区分）と工学部（1区分）だけで、残り9学部の
**2,850件は全部「その他」に入っていた**。いまは「その他」が 103件。

```bash
cd web && python3 -m http.server 8143 &
open http://localhost:8143      # → 学部を選ぶ → 理学部
python3 tools/test_senmon.py                       # 9学部の区分・学科
node tools/check_division_ui.mjs http://localhost:8143 390   # 37項目
```

| 学部 | 必修 | 選択必修 | 専攻科目 | 学科セレクタ |
|---|---:|---:|---:|---|
| 文学部 | 1 | ― | 476 | ― |
| 人間科学部 | 92 | 4 | 235 | ― |
| 法学部 | 165 | 1 | 293 | 法学科／国際公共政策学科 |
| 経済学部 | 45 | 12 | 50 | ― |
| 理学部 | 323 | 68 | 272 | 数学／物理学／化学／生物科学科 |
| 医学部 | 195 | ― | 20 | 医学科／看護学／放射線技術科学／検査技術科学 |
| 歯学部 | 35 | ― | 7 | ― |
| 薬学部 | 124 | ― | 39 | ― |
| 基礎工学部 | 152 | 48 | 199 | 電子物理／化学応用／システム／情報科学科 |

出所は**大阪大学の学部規程の別表**（規程集）で、CELAS の卒業要件表とは別系統。
`tools/fetch_senmon.py` が別表を `data/senmon_tables.json` に落とし、
`tools/senmon.py` が実行時にそれを引く。**HTML（`data/raw/`）は git に無いので、
生成物のほうを追跡している**（`data/faculty_requirements.json` と同じ扱い）。

**選択必修の chip は、紙に選択必修の段がある5学部にだけ出る。** 学部ごとに
chip の枚数が違うのは仕様（紙の行に合わせているため）。

### 2. 何をしていないか

- ★**単位数のバッジを出していない**（chip は「○」扱いで数字なし）。別表が持っている
  のは科目1件ずつの単位数で、区分ごとの必要単位は本文に散っている
  （法学科は必修4単位、国際公共政策学科は16単位）。**数字を猜うと卒業要件の捏造**なので
  入れていない。入れるなら学部ごとに本文を読むこと
- ★**文学部の必修は1件だけ。** 規程に科目の別表が無く、本文が名指しするのは
  「文学部共通概説」と「卒業論文」の2つ（卒業論文は課網に無いので実データでは1件）。
  残りの必修28単位は「所属する専修の講義及び演習」＝**学生の属性**なので割れない。
  専修まで割るなら文学部の履修案内が要る
- **別表に名前が無い科目は「専攻科目」に入っている**（人科48・理104・基礎工70・
  経済29・薬28・医11・法9・歯6件）。一致率は 82〜98%（文学部を除く）。
  ずれの多くは表記（経済学部の「上級マクロ経済１ 【旧→上級マクロ経済Ⅰ】」＝
  ローマ数字と算用数字）。**救っても行き先は同じ**（別表側も選択科目）なので
  今回は追っていない。必修に化ける可能性があるものは無い
- **学科・コースで扱いが変わる科目は必修にしていない。** 基礎工「応用数理Ｃ」は
  機械科学コースだけ選択必修で他6コースは選択、薬学部は3コースの指示が
  揃わない9件。工学部で必修を付けなかったのと同じ判断
- **人間科学部の「人間科学コース（英語プログラム）」の別表4は使っていない**
  （KOAN の科目名と2件しか一致しない）。使ったのは別表3
- **`build.py` は流していない。** `data/courses.json` は共通教育1,112件しか手元に
  無く、全所属7,877件を持っている人しか流せない（護りが正しく止める）。
  今回変えたのは区分の付け方だけなので `tools/redivide.py` で
  `web/data/` の3ファイルだけを焼き直した。**全所属を持っている人は
  `python3 build.py` を流せばよい。結果は同じ**

### 3. 次の人が最初に打つコマンド

```bash
git pull && git checkout feat/wang-faculty-divisions
python3 tools/test_senmon.py && python3 tools/test_engineering.py
cd web && python3 -m http.server 8143 &
node tools/check_division_ui.mjs http://localhost:8143 390
```

別表を取り直したいとき（規程が改正されたとき）だけ:

```bash
python3 tools/fetch_senmon.py --fetch   # 9学部ぶん取得（2秒間隔）→ JSON 再生成
python3 tools/redivide.py               # web/data/ を焼き直す
```

### 4. 踏んだ罠

- ★**ナンバリングは1件とは限らない。** `09CSSS3F206,09MASC3F206,…` のように
  **カンマ区切りで複数**入る科目が全体で551件ある（基礎工130／工学部151／法89／人科72）。
  先頭だけ見ると、7学科に開いている科目が1学科の科目に化ける。
  **`tools/engineering.py` が実際にそうなっていた**ので直した ――
  工学部の学科の内訳が `shizen 201→165` などと動いたのはこれが理由で、
  データが変わったからではない。またがる44件は学科を None にした
  （app.js は学科を持たない科目を必ず通すので、学科を選んでも消えない）
- **規程集の別表は rowspan と colspan が縦横に効く。** 展開しないと「必修科目」が
  科目名の**後ろ**の列に来て、列の位置で意味を引けない。`tools/kitei.py` の
  `grid()` が展開する。展開の添字を1つ間違えると静かにずれるので
  `tools/test_senmon.py` の `test_grid_expands_rowspan_and_colspan` を残してある
- **同じ学科名の表が3回出る**（高度教養／専門基礎教育科目／専門教育科目）。
  節の見出しは節の先頭の表の直前にしか無いので持ち回る必要がある。
  さらに1つの本文に節名が複数出るので、**最後に現れたもの**を採る
  （最初にしていて理学部が2学科ぶんしか取れなかった）
- **歯学部の「選択」の印は科目名の後ろに付く**（「口腔科学演習(＊)」）。
  括弧を落とす正規化を先に通すと印ごと消えるので、印の判定は生の字面でやる
- **`check_division_ui.mjs` の chip 数の期待値が壊れていた。** 上段に出るのは
  `only` の無い区分だけなのに全区分を数えていて、外国語学部の14区分が入った
  2026-08-25 から2項目が落ちたままだった（`main` でも落ちる）。今回直した
- **worktree には `node_modules` も `data/courses.json` も無い**（どちらも gitignore）。
  `ln -s ../rakutan-db/node_modules .` と `data/` の3つを symlink して動かした

---

## 2026-08-26 ｜ 常に0件だった条件チップ3つを直した ｜ wang → 次の人

ブランチ `feat/wang-fix-conditions`。

### 1. 何が動く状態か

**「出席なし」「レポートのみ」「集中講義」が、押せるのに1件も出ない状態だった。**
判定のほうが間違っていて、データは正しかった。

```bash
python3 tools/test_conditions.py                      # 件数を検算
cd web && python3 -m http.server 8144 &
node tools/test_conditions.mjs http://localhost:8144  # 画面の数字どおり絞れるか
```

| チップ | 前 | 後 | 判定 |
|---|---|---|---|
| 出席なし | 0件 | **1,536件** | 内訳が最後まで分かっている ＋ attendance キーが無い ＋ 毎回小テストも無い |
| レポートのみ | 0件 | **482件** | 同上 ＋ report>0 ＋ exam も attendance も無い（実データでは全件 report 100%）|
| 集中講義 | 0件 | **191件** | `term === "集中"` |

**原因**：`scrape/parse.py:152` が
`{k: v for k, v in buckets.items() if v > 0}` で **0% の項目をキーごと落としている**。
つまり `attendance == 0` や `exam == 0` は構造上ありえない。0% は「キーが無い」として表れる。
集中講義のほうは、`class_format` の実値が 演習科目/講義科目/実習科目/実験科目 の4種だけで、
**"集中講義" という値がそもそも存在しない**。

### 2. 何をしていないか

- **`eval_unclassified` が残っている411件と、内訳が取れていない152件は、
  「出席なし」「レポートのみ」に入れていない。** 未分類の残りに出席や試験が
  隠れている可能性があるため。**黙って「なし」と名乗らせない**、という判断
- **「レポートのみ」なのに「出席なし」でない科目が1件ある**（083119 海事政策論）。
  レポート100%だが本文に毎回小テストの記述があり、成績には効かないが毎週の拘束はある。
  `tools/test_conditions.py` がこの例外ごと固定してある
- **`day_period` が「他」の1,060件を集中講義とは見なしていない。** あれは
  「曜限が決まっていない」であって別物（通年305・秋冬210 を含む）。
  最初これで判定しようとして、データを見て取りやめた
- **集中講義191件は全部が学部の専門科目で、共通教育には1件も無い。**
  `data/courses.json` が共通教育1,112件ぶんしか無い環境で `server.py` を動かすと、
  このチップは**正しく0件になる**。`tools/test_conditions.mjs` は母数7,000件未満なら
  「0件でないこと」の判定を飛ばす
## 2026-08-26 ｜ 専攻語を選ぶと学部共通科目が消えていたのを直した ｜ 次の人へ

ブランチ `feat/fs-track-scope`。

### 1. 何が動く状態か

**外国語学部＋スペイン語を選んでも、学部共通・高度教養・兼修語学が消えなくなった。**

```bash
cd web && python3 -m http.server 8143 &
open http://localhost:8143      # 学部＝外国語学部 → 専攻語＝スペイン語
```

| 区分 | 直す前（スペイン語） | 直した後 |
|---|---|---|
| 学部共通 地域系 | **2 / 121** | 121 |
| 高度教養 | 7 / 75 | 75 |
| 兼修語学 | 16 / 157 | 157 |
| 兼修語学（高度国際性） | 4 / 84 | 84 |
| 学部共通 特設 | 16 / 19 | 19 |
| 専攻科目 講義・演習／専攻語／教職 | そのまま絞る | 変えていない |

**25専攻すべてで同じ**（1専攻だけ直したのではない）。学部共通は科目の側から
トラックを外したので、どの専攻を選んでも通る。
`test_shared_divisions_are_visible_from_every_track` が25専攻ぶん検算する。

### 1-b. main を取り込むときに見つけた build.py のバグも直した

`build.py` の時間割の投影が `timetable_rows(courses)` ―― **built ではなく元データ**を
見ていて、`track` は `base` にしか入れていなかった。つまり **build.py は
timetable.json に track を一度も書いたことが無い**。それまで値が入っていたのは
手で当て直していたぶんで、`0b17580`（KOANリンクの焼き直し）で**2,525件が丸ごと
null になった**。口コミ画面（`web/kuchikomi.html`）の学科・専攻語の絞り込みが
黙って全通しになる。

`base["track"] = c["track"] = track(c)` の1行で直した。すぐ上の `c["tags"]` と
同じ書き戻し方。**`tools/test_timetable.py` の①がこれを見張っていて、
origin/main はいま実際に落ちる**（2,525行が食い違う）。マージ後は通る。

原因は `foreign_studies.track_of()` が**ナンバリング9文字目の言語コードだけ**を
見ていたこと。このコードは専攻に縛られない科目にも入っている ――
`（学共-地域系）アメリカ史概論a` は `10FOST3BL02` で L（英語）を持つが、
学部共通科目なので全専攻が履修できる。同じ `3B?02` に【専攻科目】もいるので、
**ナンバリングだけでは絶対に割れない。名前の接頭マーカーでしか割れない。**

直し方は「トラックは区分から決める」。`TRACK_BOUND_DIVISIONS`
（専攻語実習・演習／【専攻科目】／教職）に入る区分だけがトラックを持ち、
それ以外は言語コードがあっても `None`。`division.track()` が科目名も
渡すようになったので、`engineering.track_of()` も第2引数を受ける（見ない）。

`courses.built.json` と `timetable.json` の `track` を **435件 → null** にした。
`division` / `division_source` は1件も動いていない（HEAD と全フィールド比較ずみ）。

### 2. 何をしていないか

- ★**`build.py` で焼き直していない。** この機械の `data/courses.json` は
  1,112件しか無く（全所属は 7,877件）、`build.py` が護りで止める。
  2026-08-25 と同じやり方で、**`track` フィールドだけ**を build.py が呼ぶのと
  同じ `tools.division.track()` で当て直した。**政岡さんの焼き直し待ち**
- **教職（〜語科教育法）はトラックを残した。**【専攻科目】マーカーは無いが、
  科目名の言語がそのまま専攻語で、他専攻の学生に出しても選べない。
  マーカー基準で機械的に外すと 49件が全専攻に出る。判断が要るので明示しておく
- **兼修語学はトラックを外した。** 兼修語学は専攻語の「ほかに」学ぶ言語で、
  専攻で絞ると自分の専攻語だけが残り、選ぶ意味が反転する。
  チェックシートの【同一言語で修得】の行があるので「自分の専攻語の兼修」も
  在り得る ―― どちらにせよ絞らないのが正しい
- **画面には何も足していない。** 「専攻を選んでも学部共通は消えません」と
  書くかどうかは決めていない

### 3. 次の人が最初に打つコマンド

```bash
git pull
python3 tools/test_conditions.py
cd web && python3 -m http.server 8144 &
node tools/test_conditions.mjs http://localhost:8144
python3 tools/test_foreign_studies.py    # 2,016件の内訳＋トラックの付き方
python3 tools/test_engineering.py
python3 tools/test_division.py
cd web && python3 -m http.server 8143 &
```

### 4. 踏んだ罠

- **`CONDITIONS` は `server.py` と `web/assets/app.js` の両方にある。**
  本番は静的配信なので、実際に絞り込んでいるのは app.js のほう。
  server.py だけ直すと本番は0件のまま、という直し漏れが起きる。
  それを見張るのが `tools/test_conditions.mjs`（チップの数字と、押した結果の
  件数を突き合わせる。期待値は書かない ―― 書くと .py と二重管理になる）
- **「0件のチップは異常」は、全所属ぶんのデータがあるときだけの話。**
  母数で判定を分けないと、データ不足を不具合として落としてしまう
- 件数を検算するテストで `import server` すると、ダミーデータの警告が
  テスト出力に混ざる。`contextlib.redirect_stdout` で飲み込んでいる
- `tools/test_foreign_studies.py` の `main()` が**ファイル途中**にあり、
  その後ろで定義した `test_track_of_language` などが `globals()` に無く
  **走っていなかった**。`main()` を末尾へ移した。テストを足すときは位置に注意
- `courses.built.json` は `json.dumps(..., separators=(",", ":"))` で
  **末尾改行なし**。手で当て直すときに `+ "\n"` を付けると全文が差分になる
- worktree には `data/courses.json` が無い（gitignore）。本体から symlink すると
  テストの実データ検算が通る
- **`tools/test_tokens.py` は main 由来で落ちている**（私の変更ではない）。
  `app.css` に裸の hex `#06C755`（LINE緑）`#6228D7 / #EE2A7B / #F9CE34`
  （Instagram グラデ）が入った。SNS のブランド色はトークンに寄せられないので、
  テスト側に除外を足すのが筋。手を付けていない
- **この機械では `build.py` の検算ができない。** `data/courses.json` が1,112件で、
  しかもその中に外国語学部・工学部の科目が1件も無い（所属13だけ）。
  `--allow-fewer-courses` で流しても track は0件のままなので、
  build.py の修正は `tools/test_timetable.py` で確かめること

---

## 2026-08-26 ｜ 既定の絞り込みを「すべての学年・すべての学期」にした ｜ wang → 次の人

ブランチ `feat/wang-default-all`。

### 1. 何が動く状態か

**サイトを開いた瞬間に 7,877件が出る**（それまでは 1年・秋冬 で 319件）。

```bash
cd web && python3 -m http.server 8142 &
open http://localhost:8142        # 件数が 7,877、学年も学期も「すべて」が選択中
```

最初に見た人へ、まず**扱っている量**を見せるため。空きコマグリッドの数字も
全部入りになる（月1が 6件 → 160件）。絞り込みはそこから始めてもらう。

`web/assets/app.js` の `state` と `server.py` の `search()` の**両方**を変えてある。
片方だけだと、手元（API モード）と本番（静的）で初期表示が違う。

`index.html` の学年ラベルも直した ―― 「履修できない科目は出しません」は
既定で絞っていない状態と噛み合わないので「選ぶと履修できない科目を外します」。

### 2. 何をしていないか

- ★**LINE から来た人の既定は未対応。** サイトへ直接来た人＝すべて、
  **LINE 公式アカウントから来た人＝あちらのアンケートの回答を既定に**、
  というのが本来やりたいこと。絞り込みは全部クエリ文字列
  （`?year=2&sem=haru&…`）なので、`worker/index.js` が返すリンクに
  クエリを載せれば済むはず。**ユーザーから「後でやる」と明示されている**
- ★**条件チップのうち3つが、全7,877件に対して常に0件になる。**
  既定が全件になったぶん目立つようになったが、**前からこうだった**（私の変更が
  原因ではない）。直すには意味の決めが要るので手を付けていない:

  | チップ | 判定 | 実態 |
  |---|---|---|
  | 出席なし | `eval_ratio.attendance === 0` | キーが在る 6,045件のうち **0 は1件も無い**（採点に出席が入る科目だけキーが付くので、0 にはならない）。本当に出したいのは「キーが無い＝出席が評価に入らない」科目のはず |
  | レポートのみ | `eval_ratio.exam === 0` | 同じ。キーが在る 3,655件のうち 0 は1件も無い |
  | 集中講義 | `class_format === "集中講義"` | `class_format` の実値は 演習科目/講義科目/実習科目/実験科目 の4種だけ。**"集中講義" という値は存在しない**。集中講義は `day_period` が「他」（1,060件）のほうに出ている |

  **`CONDITIONS` は `server.py` と `app.js` の両方にある。直すなら両方**
- 初回描画は 899ms（iPhone 相当・静的配信・実測）。7,877件をなめて内積を取るが、
  描画は PAGE_SIZE=24 なので体感は変わっていない

### 3. 次の人が最初に打つコマンド

```bash
git pull
cd web && python3 -m http.server 8142 &
node tools/test_sort.mjs http://localhost:8142
```

### 4. 踏んだ罠

- 学年・学期のチップはトグルではなく**ラジオ**（押した値がそのまま state になる）。
  既定を変えても `tools/shots.mjs` や `tools/test_sort.mjs` の
  `click('[data-y="all"]')` は空振りせずそのまま通る
- `?c=<科目id>` の共有リンクは、既定が全件になったことで
  **「共有された科目が一覧に無い」ケースが減った**（app.js の該当コメントは
  まだ「普通に起きる」と書いてあるが、頻度は下がっている）

---

## 2026-08-26 ｜ 口コミの件数で並べ替えられるようにした（＋科目名順のバグ修正） ｜ wang → 次の人

ブランチ `feat/wang-review-sort`。

### 1. 何が動く状態か

**「口コミあり」を押しているときだけ、並び替えに「口コミが多い順」「口コミが少ない順」が出る。**

```bash
cd web && python3 -m http.server 8140 &     # 静的＝本番と同じ経路
node tools/test_sort.mjs http://localhost:8140
python3 server.py --port 8181 &             # API モードでも同じテストが通る
node tools/test_sort.mjs http://localhost:8181
```

- 押していないと6,000件以上が0件で並び、「少ない順」はほぼ全科目が同点になって
  並び替えとして意味を持たないので、選択肢ごと出さない
- **チップを外したら並び替えも `fit` に戻す。** 戻さないと、意味を失った並び順のまま
  一覧が残り、しかも選択中の値がドロップダウンから消えて
  「何順で並んでいるのか画面から読めない」状態になる
- 同じ件数のときは相性順に落とす（「口コミあり」でも1件の科目が一番多いので、
  同点が大量に出る）

★**ついでに「科目名順」のバグを直した。** `web/assets/app.js` に `title` の分岐が
無く、選んでも相性順のままだった。**本番は静的配信で server.py を通らない**ので、
ドロップダウンにあるのに何も起きない状態が続いていた。

### 2. 何をしていないか

- ★**「科目名順」は server.py と app.js で並びが揃っていない。** わざと。
    - app.js … `localeCompare("ja")`＝ICU。ラテン→かな→漢字、【人文】等は重みが低い
    - server.py … Python 既定＝コードポイント順（標準ライブラリに日本語の照合順序が無い）

  **本番＝静的配信なので利用者に見えるのは app.js のほう。** 揃えるために app.js を
  コードポイント順へ落とすと、本番の並びを悪くして開発用サーバに合わせることになる。
  差があること自体を `tools/test_sort.mjs` がモード別に固定してある
- **「口コミが多い順」を LINE Bot からは使えるが、UIは無い**（`/api/courses?sort=reviews_many`）
- **「あなたに合う N件」の枠は並び替えに追従しない**（従来どおり）。
  追従させると「科目名順」のときに “名前が前の5件” を「あなたに合う5件」と呼ぶことになる

### 3. 次の人が最初に打つコマンド

```bash
git pull
cd web && python3 -m http.server 8140 &
node tools/test_sort.mjs http://localhost:8140
```

### 4. 踏んだ罠

- **一覧の先頭には `.picks`（あなたに合う N件）が別枠で出る。** 並び順を確かめる
  テストは `#list > .card` に限定しないと、追従しないこの5件を数えて必ず落ちる
  （最初これで落ちた）
- **`server.py` だけ見ていると並び替えのバグに気付けない。** 本番は静的配信で
  `app.js` の `queryLocal()` が並べている。片方にだけ分岐を足すと、
  開発中は正しく動いて本番だけ動かない
- チップの `onclick` では `load()` より**先に**並び替えを戻すこと。
  後だと、外した直後の1回だけ意味を失った並び順のまま描いてしまう

---

## 2026-08-26 ｜ 口コミ投稿の学年を「いまの学年」に確定した（#38 の意味を戻す） ｜ wang → 次の人

ブランチ `feat/wang-kuchikomi-gakunen`。**同じ日に #38 で一度「受講した学年（西暦）」に変えたが、意味が違っていた。**

### 1. 何が動く状態か

`/kuchikomi` は**2つの時間**を別々に持つようになった。

| 場所 | 何を聞くか | 送信 JSON | 例 |
|---|---|---|---|
| ①「いまの学年」 | **書いた人の現在の学年** | `grade` | `"4年"` |
| ②モーダル「2 受講年度」 | **その科目を受けた年度**（科目ごと） | `yearTaken` | `"2023年度"` |

**なぜ①が「いまの学年」なのか**：口コミを読む人が「自分より上の学年の人が先に受けている」と
分かると、同じ内容でも効き方が違う。書いた人の現在地はそのための情報で、
「いつ受けたか」とは別に要る。ラベルを「学年」ではなく**「いまの学年」**にしてあるのは、
半分の人が反対の質問に答えると、この値が全部使えなくなるから。

### 2. 何をしていないか

- ★**この「いまの学年」はサイトに出ていない。出す経路がまだ無い。**
  GAS のシートには入るが、`tools/ingest_reviews.py` は `grade` 列を読んでおらず、
  `reviews.py` の `_PUBLIC` / `public_rows()` にも入っていない。
  **「先輩が受けている」を画面に出すには、この5か所を通す必要がある**:
  シートの列 → `ingest_reviews.normalize()` → `data/reviews.json` →
  `reviews._PUBLIC` → `build.py` → `app.js` の詳細パネル。
  しゅんやさんのシートに `grade` 列が出ているかの確認が最初
- **学年での科目の絞り込みは復活させていない**（#38 で外したまま）。理由は2つ:
  ①ここに来る人はもう受け終わった科目を探している ―― 1年配当を隠すと
  1年のときに受けた科目に口コミを書けない。②そもそも聞いているのが
  **いまの学年**なので、履修可能かの判定には使えない値。
  一覧は長い（文学部・春夏で 1,672件）が、探しに来た科目が出ないほうが悪い
- **`app.js`（科目をさがす側）の学年フィルタはそのまま。** あちらは
  「これから履修できるか」で目的が違う

### 3. 次の人が最初に打つコマンド

```bash
git pull
python3 server.py     # → /kuchikomi。①で学年、②で年度、両方が別々に入ることを見る
```

### 4. 踏んだ罠

- **`localStorage` に一時的に `grade:"2024年度"` を保存した版が本番に出た**（#38、同日）。
  いまは選択肢に無い値なので未選択で開き、送信ボタンは押せないまま
  ―― 黙って壊れないことは実機で確認ずみ。**選択肢に無い値を `select.value` に
  代入しても例外は出ず、無言で未選択になる**。復元時は必ず在ることを確かめる
- **「学年」は日本語として二通りに読める**（何年生か／どの年度か）。
  ラベルを「いまの学年」まで書き切らないと、集まる値が混ざる

---

## 2026-08-26 ｜ 口コミ投稿の「学年」を「受講した学年（西暦）」に変えた ｜ wang → 次の人

ブランチ `feat/wang-kuchikomi-year`。

### 1. 何が動く状態か

`/kuchikomi` の1つめの入力が **「学年（1年〜博士）」から「受講した学年（2026年度〜2021年度以前）」** になった。

```bash
python3 server.py     # → localhost:8000/kuchikomi
```

- 選択肢は `takenYears()` が**今年から作る**。モーダルの「2 受講年度」も同じ関数から作るので、
  年が変わったときに片方だけ古くなることが無い（べた書きに戻さないこと）
- モーダルの受講年度は、上で選んだ年が**初期値として入る**。科目ごとに違うならその場で変えられる
- 送信 JSON の `grade` は `"2024年度"` の形になった（キー名と列はそのまま）

### 2. 何をしていないか

- ★**学年（`eligible_years`）での科目の絞り込みをやめた。** これは意図した変更。
  ここに来る人は**もう受け終わった科目**を探しているので、「4年」を選んだ人から
  1年配当の科目を隠すと、1年のときに受けた科目に口コミを書けなくなっていた。
  一覧は長くなる（文学部・春夏で 1,153 → 1,672件）が、探しに来た科目が出ないほうが悪い。
  **`app.js`（科目をさがす側）の学年フィルタはそのまま** ―― あちらは
  「これから履修できるか」なので目的が違う
- **しゅんやさんに連絡していない。** シートの `grade` 列の中身が
  「2年」から「2024年度」に変わる。`yearTaken` 列と同じ値が入ることになるので、
  片方を落とすかどうかは本人の判断（`ingest_reviews.py` はどちらも読んでいない）
- **古い localStorage（`grade: "2年"`）が残っている人**は、その値が選択肢に無いので
  未選択で開く。送信ボタンは押せないまま（＝黙って壊れない）ことを実機で確認ずみ

### 3. 次の人が最初に打つコマンド

```bash
git pull
python3 server.py     # → /kuchikomi で年を選び、モーダルに引き継がれるか見る
node tools/test_feedback.mjs http://localhost:8000
```

### 4. 踏んだ罠

- **選択肢に無い値を `select.value` に代入しても、例外は出ない。** 無言で未選択のままになる。
  「選んだはずなのに送れない」になるので、`localStorage` から戻すときは
  **選択肢に在ることを確かめてから**代入する（学部の復元でも同じ対処をしている）
- **年をべた書きにすると必ずずれる。** 上の「受講した学年」とモーダルの「受講年度」で
  一覧が違うと、上で選んだ年がモーダルの選択肢に無い、という状態が起きる。
  同じ関数から作ること

---

## 2026-08-26 ｜ LINEログインとマイページの設計（実装はまだ） ｜ wang

### 1. 何が動く状態か

**動くコードはまだ無い。設計が1枚決まった状態。**
`docs/plans/2026-08-26-line-login-mypage-design.md`（未コミット）。

決まったこと（再提案しないために要点だけ。理由は本文6章）：

- **2フェーズに分ける。** Phase 1（9/2まで・開屏の問診／お気に入り／私の時間割／
  マイページ）は**全部 localStorage で、バックエンドも LINE の設定変更も要らない**。
  Phase 2（9/2以降・端末間の同期）だけが D1 とプライバシーポリシーを待つ
- **ログイン方式は署名リンク＋リンクコード。LIFF も OAuth も採らない。**
  LINE Login チャネルの新規申請は不要
- **グリッドは2枚のまま**（左のレール＝空きコマ探し／マイページ＝自分の時間割）。
  kuchikomi の時間割とも共有しない。共有するのは `osaka_u_settings` だけ

**調査の途中で見つかったバグが1つ。設計とは独立に先へ出せる：**

```bash
python3 -c "
import json,collections
d=json.load(open('web/data/timetable.json'))
only6=[c for c in d if (c.get('slots') or []) and all(s[1:]=='6' for s in c['slots'])]
print('6限にしか出ない科目:', len(only6))"
# → 29
```

`PERIODS` が `1..5` なので、**6限にしか開かれない29件が空きコマグリッドから
永久に辿れない**（6限のコマを持つ科目は72件、うち29件が6限のみ。
9学部にまたがる。博物館学・理科教育法Ⅲ/Ⅳ・実践血液学など）。
`CLAUDE.md` が「入口は空きコマグリッド」と書いている、その入口から届かない。

### 2. 何をしていないか

- **実装は1行もしていない。** Phase 1 の plan は書いた
  （`docs/plans/2026-08-26-line-login-mypage-plan-phase1.md`・8タスク64ステップ、
  各タスクが「失敗するテストを書く → 落ちるのを確かめる → 実装 → 通す → commit」）。
  **Phase 2 の plan はまだ**（D1 とプライバシーポリシーが要るので急がない）
- **6限の修正もまだ。** `PERIODS` は3箇所（`server.py:81`／`app.js:3`／`app.js:762`）に
  ばらばらに在り、1箇所漏らすと片方のモードでだけ壊れる。
  修正には `tools/test_periods.mjs`（3箇所の一致を見る）を必ず添える
- **`line.me/R/oaMessage/{basicId}/?{text}` が「友だちでない相手」に
  どう振る舞うか未実測。** スマホのログインを1タップにできるかがこれ次第。
  駄目なら「友だち追加 → コードを貼る」に落とす（設計4.4に代替を書いてある）
- **公式アカウントの basic ID を誰も控えていない。** 設計4.7の表に、
  人が用意する4つ（basic ID／`LINK_SIGNING_SECRET`／D1／プライバシーポリシー本文）をまとめた
- **プライバシーポリシーが全サイトに1つも無い。** Phase 2 の最初の一歩はこれ

### 3. 次の人が最初に打つコマンド

```bash
git pull
sed -n '1,60p' docs/plans/2026-08-26-line-login-mypage-design.md   # 設計を読む
grep -n 'PERIODS' server.py web/assets/app.js                      # 6限バグの3箇所
```

### 4. 踏んだ罠

- **この設計を書いている最中に main が3回進んだ**（`b1e3152` → `3e42d25` → `eaf4f9b`）。
  読んだ時点のコードで設計すると、`web/kuchikomi.html` の存在も新ドメインも見落とす。
  **設計を書く前と書き終えた後の2回 `git log` を見ること**
- **`osaka_u_settings` は既に在り、`{grade, semester, faculty, department}` が入っている。**
  問診の保存先を新設しかけたが、kuchikomi が先に作っていた。
  新しい鍵を切る前に `grep -rn localStorage web/assets/` を打つ
- **署名リンクをスマホで押すと LINE の内蔵ブラウザが開く。**
  cookie はそこに置かれるが、その人のお気に入りは Safari の localStorage に在る。
  「ログインしたのにデータが合流しない」。リンクコード（設計4.4）は
  この一点のために向きを逆にしてある

---

## 2026-08-25 ｜ 意見箱（サイトへのご意見・改善要望）を足した ｜ wang

しゅんやさんの「意見箱的なのって一番下にあるイメージ」への実装。
外部フォームへ飛ばさず、**サイトの中で書いて閉じられる**形にした。

### 1. 何が動く状態か

**フッタの一番下 ―― GUILD の運営表記の“さらに下”に入口がある。**

```
footer
 ├ 免責（KOAN で確認してください）
 ├ 学生団体 GUILD が運営しています。大阪大学の公式サービスではありません。
 └ 💡 サイトへのご意見・改善要望     ← ここ。押すとモーダルが開く
```

```
モーダル（本文 必須 / 返信先 任意 / 送信元URL 自動）
  → POST /api/feedback   worker/index.js
  → Discord webhook       env.FEEDBACK_DISCORD_WEBHOOK
  → 「サイトへのご意見」チャンネルに流れる
```

- **入口の正本は `templates/shell.html` ひとつ。** ボタンも `<dialog>` も
  `<script>` もフッタ部品に入れてあるので、index / about の両方へ build.py が注入する
- `<head>` の資源にも正本が要ったので、**`PART:HEAD` を新設**した
  （`build.py` の `read_shell()` が読む部品名に `"HEAD"` を足し、
  両ページの `</head>` 直前に `<!--SHELL:HEAD-->` を置いた）
- 見た目は `web/assets/feedback.css`、動きは `web/assets/feedback.js` に独立させてある。
  **`app.css` / `app.js` は一切触っていない**（1ファイル1オーナー）
- **Worker はクライアントを信じない。** 本文1000字・返信先200字・送信元URL200字で
  自分で切る。空なら 400、honeypot が埋まっていれば 200 を返して黙って捨てる
  （400 を返すと bot に検知を教えることになる）
- **webhook 未設定なら 503。** 画面には「いまは受け取れませんでした」と出る。
  受け取ったふりをして捨てるのが一番たちが悪いので、そこだけは黙らせていない
- 本文に `@everyone` と書かれても飛ばない（`allowed_mentions: {parse: []}`）

```bash
node tools/test_feedback.mjs      # 27件（配線・境界値・honeypot・503・405）
python3 tools/test_shell_inject.py # 22件（正本が1つであること）
```

### 2. 何をしていないか

- ★**Discord 側の webhook をまだ作っていない。** これが無いと 503 のまま。
  チャンネル → 設定 → 連携サービス → ウェブフック → 新規ウェブフック で URL を作り、
  `npx wrangler secret put FEEDBACK_DISCORD_WEBHOOK` で登録する。**登録するまで公開しても意味がない**
- **投稿を保存していない**（D1 未接続）。Discord に流すだけなので、
  チャンネルを消したら履歴も消える。集計や再読み込みが要るようになったら D1 へ
- **レート制限を入れていない。** honeypot 1個だけ。同じ人が連投すればそのまま全部流れる。
  荒らされたら Cloudflare 側の Rate limiting rules か Turnstile を足すのが先で、
  Worker にカウンタを持たせるのは（KV が要るので）最後
- **返信の導線が無い。** 返信先を書いてもらっても、こちらから返す手段は人力
- **`courses.built.json` は焼き直していない**（前項と同じ理由。全所属の `courses.json` がこの機械に無い）。
  `build.py` は外殻注入の関数だけを呼んだ

### 3. 次の人が最初に打つコマンド

```bash
cd ~/Developer/rakutan-wang-feedback     # ブランチ feat/wang-feedback の worktree
node tools/test_feedback.mjs
python3 -m http.server 8151 --directory web   # 画面だけ見るなら
# ↑ 静的配信には /api/feedback が無いので「いまは受け取れませんでした」が正しい挙動
npx wrangler dev                          # Worker ごと動かすならこちら
```

本番に出す前に **必ず** webhook を登録する:

```bash
npx wrangler secret put FEEDBACK_DISCORD_WEBHOOK
```

### 4. 踏んだ罠

- **`build.py` をそのまま流してはいけない。** 外殻注入と同時に `courses.built.json` を
  焼き直そうとするが、この機械には全所属の `courses.json` が無い。
  外殻だけ入れたいときは `read_shell()` / `inject_shell()` を直接呼ぶ
- **`read_shell()` の部品名はハードコードだった**（`("HEADER", "FOOTER")`）。
  ページ側にマーカーを置くだけでは増えない。build.py 側にも部品名を足す
- **失敗メッセージを赤にしなかった。** tokens.css は色の役割を
  「押せるもの(--brand)」「データ目盛り(--scale-*)」に割り振ってあり、
  ここで4つ目の赤を足すと `--scale-heavy`（重い科目）と見分けがつかなくなる
- **共有の作業ツリーで作業していない。** `~/Developer/rakutan-db` は main のまま。
  この作業は `git worktree add ~/Developer/rakutan-wang-feedback -b feat/wang-feedback` で分けた

---

## 2026-08-25 ｜ 口コミ投稿を別サイトからサイト内へ取り込み、全学部・全学年に対応 ｜ wang → 次の人

ブランチ `feat/wang-kuchikomi-inline` → **main にマージして本番へ出しました**。

### 1. 何が動く状態か

**ナビの「口コミを書く」が外部サイトへ飛ばなくなり、`/kuchikomi` で完結する。**
科目は「1年生用テンプレート 2,157件」ではなく、**全学部・全学年 6,808件**から選ぶ。

```bash
git checkout feat/wang-kuchikomi-inline
python3 server.py                # → http://localhost:8000/kuchikomi
python3 tools/test_faculty.py    # 全7,877件の学部内訳
python3 tools/test_timetable.py  # timetable.json が courses.built.json と一致するか
```

| | 前（Netlify） | 後（/kuchikomi） |
|---|---|---|
| 科目データ | app.js に直書き 2,157件・1年生のみ | `web/data/timetable.json` 6,808件・全学部全学年 |
| 学部 | 9（コード内の固定表） | 11（`requirements.json` が正本） |
| 学科 | 学部ごとに1つのダミー | 工学部5学科・外国語学部25専攻語は**科目まで絞る**。他は名前のみ |
| 見た目 | 独自CSS・ライトのみ | `tokens.css`。暗地と reduced-motion が効く |
| 集中講義・土曜 | 入口なし | **第3セクション「時間割に無い科目」1,069件** |
| 保存先 | GAS | **同じ GAS**（変えていない） |

判定の正本は `tools/faculty.py` 1本。**共通教育はナンバリング頭2桁（13・14）で採る** ――
`category` を先に見ると、KOAN が検索フォームを返した12件（「年度」に化けている）が
どの学部にも属さず消える。逆に学部の判定は `category` を採る ―― 教職課程（`63`）の21件は
ナンバリングだと存在しない学部「63」に落ちるが、`category` は開講学部を正しく持っている。

`build.py` が `web/data/timetable.json` を焼く。`courses.built.json` は 12MB あり、
時間割に要るのは科目名・担当・曜限・学部・学年だけ（**gzip 531KB → 135KB**）。
`reviews.built.json` を分けたのと同じ理由。

### 2. 何をしていないか

- ★**`build.py` を流していない。** この worktree に `data/courses.json` が無い（.gitignore）ので、
  **`build.py` が使うのと同じ関数 `build.timetable_rows()`** を `courses.built.json` に当てて
  `timetable.json` を作った（2026-08-25 の `division` と同じ手）。
  **全所属の `courses.json` を持っている人は一度 `python3 build.py` を流して、
  `tools/test_timetable.py` が通ることを確認してほしい**（ずれたらこのテストが落ちる）
- ★**しゅんやさんへの連絡が済んでいない（人がやること）。** README 7章の担当表では
  口コミ収集はしゅんやさん（フォーム運用）。**GAS もスプレッドシートも変えていない**が、
  送信 JSON のうち次の2点でシートの見え方が変わる。**取り込みに影響が無いか見てもらうこと**
  （`ingest_reviews.py` が読むのは科目コードなど別の列なので、取り込み自体は無傷のはず）:
    - `faculty` / `department` が内部キー（`'let'` `'eng-all'`）ではなく
      **表示名（`'工学部'` `'電子情報工学科'`）**になった。学部の一覧を卒業要件表ベースに
      変えて、以前のキーが存在しなくなったため
    - 時間割に無い科目の行は `day` が KOAN の原文（`'他'` `'土3'`）で **`period` が `null`**。
      曜限の数字をでっち上げないため
- **同じ科目に何度でも投稿できる。** 送信済みの記憶は localStorage だけなので、
  別の端末・別のブラウザからは何も知らない状態で入れる。重複は
  `ingest_reviews.py` 側の重複判定に任せている（元の別サイト版と同じ）
- **修士・博士を選んでも学部科目が出る。** データが学部科目しか無いため、
  学年での絞り込みを掛けていない（0件にはしない、という判断）
- **`index.html` の隠し投稿フォーム（`#sheet` / `#fab` / `CAN_POST=false`）は触っていない。**
  D1 を待っている別物。**サイト内に投稿フォームが2つある状態**なので、
  D1 を繋ぐ人はどちらを残すか決めること
- **時間割のグリッドは月〜金×1〜6限のまま。** 土曜9件は第3セクション側に出る
  （グリッドに土曜の列は足していない。9件のために全学生の画面を1列広げない）
- **`term_group` が `unknown` の科目**は、時間割のグリッドでは出ない（6件・app.js と同じ扱い）。
  一方で**第3セクションでは276件すべてを両方の学期に出している** ―― こちらで落とすと
  その科目は永久に投稿できないため。選択肢は optgroup「学期が分からない科目」で分けてある
- **公開時の noindex 解除は未対応。** `/kuchikomi` も `web/_headers` の
  `X-Robots-Tag` を被る。8/26 に2行消すときに一緒に効く

### 3. 次の人が最初に打つコマンド

```bash
git checkout feat/wang-kuchikomi-inline
python3 build.py                    # ★全所属の courses.json を持っている人だけ
python3 tools/test_timetable.py     # ↑を流したあと必ず。ずれたら落ちる
python3 tools/test_faculty.py
python3 server.py                   # → /kuchikomi を実機の幅で触る
```

### 4. 踏んだ罠

- **`.hidden{display:none}` は CSS の最後に置かないと効かない。** `.timetable-grid{display:grid}`
  のような後勝ちの `display` に負ける。`.chips[hidden]` で踏んだのと同じ事故。
  ただし `.modal-overlay.hidden` と `.toast.hidden` は消え方を見せたいので、
  そこだけ `display` を明示して除外している
- **`courses.built.json` に `faculty` を足す案は捨てた。** 7,877件に1フィールド足すと
  raw +162KB。**トップページが毎回背負う**ことになるので、時間割だけが読む
  別ファイルに寄せた。判断（`tools/faculty.py`）は共有し、データは共有しない
- **worktree では `tools/smoke.mjs` が必ず落ちる。** `data/courses.json` が無く
  ダミー30件になり、既定の絞り込み（1年・秋冬）で0件 → `.card` が出ないため。
  README の罠⑥そのもの。**本体から `data/courses.json` をコピーすれば通る**
  （確認後に消すこと）。`/kuchikomi` 自体は `timetable.json` しか読まないので
  worktree でも CI でも本番と同じ中身が出る
- **`「金3,金4,金5」のように複数コマの科目**は、1つ埋めると該当する全マスが埋まる。
  これは別サイト版からの仕様。いまは科目が自分の曜限（`slots`）を持っているので、
  全データを舐めて探す必要が無くなった

---

## 2026-08-25 ｜ 絞り込みを3段にし、専攻語・学科のセレクタを足した ｜ wang

### 1. 何が動く状態か

**画面が3段になった。**

```
上  卒業要件の区分でしぼる   ← 全学部に共通の区分（only の無いもの）
中  学部からさがす [▾]      ← ＋トラック [専攻語▾ / 学科▾]
下  ○○学部だけの区分        ← only 付きの区分。学部を選ぶまで丸ごと隠れる
```

**トラック**は「これが決まると科目の顔ぶれが変わる」軸で、区分とは別。
外国語学部＝専攻語25、工学部＝学科5。ナンバリング由来で、`"軸:値"` の形で
`courses.built.json` の `track` に焼いてある（例 `fs_lang:K` `eng_dept:denshi`）。

- **専攻語**：ナンバリング9文字目。専攻語実習594件で実測し、**25コードすべてが
  1言語に定まり混在0件**。専攻科目（3B）も同じ位置なので、ドイツ語を選ぶと
  専攻語と専攻科目が一緒に絞れる（2年秋冬で 161→8件、講義 55→4件）
- **学科**：ナンバリング3〜6文字目。履修案内の「学科目分属」章と各学科の
  課程表ページに KOAN の科目名が載っているか1件ずつ突き合わせて確認（708/711一致）。
  略称からの推測ではない

**トラックは同じ軸を持つ科目の中でだけ効く。** トラックを持たない科目
（共通教育・学部共通科目など）は必ず通す ―― 落とすと上段の共通区分が
まるごと0件になる。

**工学部の区分は「専門教育科目」1つだけ。これが正しい状態。**
教育課程表は列がコースになっていて、同じ科目が電気工学コースでは ◎必修、
通信工学コースでは ―（履修不可）。**必修か選択かは科目の属性ではなく学生の属性**で、
第2外国語と選択外国語について division.py が書いているのと同じ理由で割れない。
区分を1つ置いたのは、無いと700件が画面上「その他」に入ってしまうため。

**「学年を変えると結果が空になる」バグも直した。** 選んでいた区分が0件になっても
選択が残り、chip は disabled なのに条件だけ効き続けていた（「専攻語 1年実習」を
選んだまま2年へ切り替える等）。0件になった選択は自動で外す。

```bash
python3 tools/test_foreign_studies.py   # 専攻語コードの一意性も検算する
python3 tools/test_engineering.py       # 学科の内訳
python3 server.py
```

### 2. 何をしていないか

- ★**今回も `courses.built.json` を `build.py` で焼いていない**（前項と同じ理由。
  全所属の `courses.json` がこの機械に無い）。`division` / `division_source` / `track`
  の3つだけを、build.py が呼ぶのと同じ関数で当て直した。**政岡さんの焼き直し待ち**
- **工学部の授業形態（講義／演習／実験）は区分にしなかった。** 課程表のあの列は
  行を読みやすくするための grouping であって卒業要件の単位ではなく、
  711件中543件（76%）が講義科目で絞り込みとしても効かない。
  科目が重いかどうかは4軸の点数がすでに答えている
- **履修案内PDFの ★☆◆ を取り込んでいない。** 突き合わせは検証ずみ（668/695＝96%一致）で、
  KOAN側に実在するのは **★高度国際性涵養38件／◆卒業要件外18件／☆高度教養14件**。
  668件に対して薄いので区分（chip）にはせず、
  **◆はカードのタグ、☆は既存の kodo_kyoyo へ合流**が妥当だと判断した。未着手
- **応用自然科学科の PRST と APPH** は、課程表で4コースが同じページに列で並ぶため
  どちらが物理工学でどちらが応用物理学か確定できなかった。**学科はどちらも
  応用自然科学科なので学科単位では影響しない。** コースまで割るならここを先に

### 3. 次の人が最初に打つコマンド

```bash
git pull
for f in tools/test_*.py; do python3 "$f" >/dev/null || echo "FAIL $f"; done
python3 build.py          # ★全所属の courses.json を持っている人だけ
```

### 4. 踏んだ罠

- **トラックで「持たないもの」を落としてはいけない。** 最初 `track` が一致しない
  科目を全部落としたら、ドイツ語専攻を選んだ瞬間に上段の共通区分が全部0件になった。
  同じ軸を持つ科目の中でだけ比べる（`c.track.startsWith(axis)` を先に見る）
- **トラックの値は軸名を前に付ける。** 外国語学部の `L`（英語）と工学部の学科キーが
  同じ空間に入ると衝突する。`fs_lang:L` / `eng_dept:denshi` の形にしてある
- **工学部の教職8件は `08` ではなく `63TECS` で始まる。** 工学部所属だが
  ナンバリングの入口に来ない。`08` で数えると711ではなく700件
- **PDFの記号は行ではなく「コース列の数」だけ印字される。** ◆を数えて
  「卒業要件外が93件」と読んだが、1行がコース4列に ◆ を4つ出しているだけで、
  実際は39行だった。記号を数えるときは行で数えること

---

## 2026-08-25 ｜ 外国語学部をチェックシートの区分で絞れるようにした ｜ wang → 政岡

### 1. 何が動く状態か

**外国語学部を選ぶと、学部チェックシートの行がそのまま chip として出る。**
これまで学部の専門科目は区分が1件も無く、外国語学部の学生には
2,016件が全部「その他」の1個に入っていた。

```bash
python3 tools/test_foreign_studies.py   # 2,016件の内訳を1件単位で検算する
python3 server.py                       # → 学部を選ぶ → 外国語学部
```

| chip | 件数 | 判定の根拠 |
|---|---|---|
| 専攻語 1年実習 / 2年実習 / 演習 | 162 / 161 / 271 | 科目名の数え方（〇〇語1〜5／11〜15／ローマ数字） |
| 専攻科目 講義 / 演習 | 299 / 427 | `【専攻科目】` ＋ 名前の講義・演習 |
| 学部共通 方法論 / 地域系 / 特設 | 71 / 121 / 19 | 科目名の `（学共-…）` |
| 兼修語学 / 同（高度国際性） | 157 / 84 | 科目名の `＜兼修＞` `＜兼修（高度）＞` |
| 高度教養教育科目 | 75 | 科目名の `（高度教養）`（共通教育と同じ区分キー） |
| 研究外国語 / 卒業論文 / 教職 | 49 / 50 / 49 | ナンバリング `001` / `4B002` / 末尾 `03` |

**専攻語の3分割は出所の違う2つの信号が594件すべてで一致している**
（科目名 ↔ `eligible_years`）。`test_senkogo_agrees_with_eligible_years` が
それを毎回検算するので、どちらかの取得が壊れたら落ちる。

`「卒業要件外の区分を隠す」が効かないバグも直した`。原因は CSS で、
`.chips{display:flex}` がブラウザ既定の `[hidden]{display:none}` に勝っていた
（`.slotBar[hidden]` と同じ対処を `.chips[hidden]` にも入れた）。

### 2. 何をしていないか

- ★**`courses.built.json` を `build.py` で焼き直していない。**
  この機械の `data/courses.json` は共通教育1,112件ぶんしか無く（gitignore）、
  流すと6,765件が消える（build.py が止めてくれた）。なので
  **焼き上がりの `division` / `division_source` だけを `tools.division.divide`
  で当て直した**。build.py が使うのと同じ関数なので、全所属の
  `courses.json` を持っている人が `python3 build.py` を流せば同じ値になる。
  **次に誰かがビルドしたとき、上の表と件数が合うか見てほしい**（テストが落ちれば分かる）
- **他の10学部はまだ手つかず。** 外国語学部だけ科目名に
  `【専攻科目】`『（学共-…）』が入っていて、工学部711件・理学部667件・文学部490件は
  科目名に何の印も無い。同じ手は使えないので、各学部の教育課程表かナンバリングから
  別途起こす必要がある。仕組みの側（`only` 付きの区分・`tools/<学部>.py`）は
  もう入っているので、足すのはファイル1枚
- **`【専攻科目】` の21件は区分を付けていない**（「ハンガリー研究入門」「書道」
  「日本語教育実習」など）。名前に講義とも演習とも書いていないものを
  「入門なら講義だろう」で倒すと必ず外れる。画面では「その他」に入る
- **チェックシートの3行は作らなかった**：国際交流科目（7,877件のどこにも該当が無い）、
  選択科目（他大学・他学部）（科目の属性ではない）
- **`category` が「年度」に化けている12件を直していない**（`scrape/` は政岡さん担当）。
  詳細は下の「4. 踏んだ罠」

### 3. 次の人が最初に打つコマンド

```bash
git pull
python3 tools/test_foreign_studies.py    # 2,016件の内訳
python3 tools/test_division.py           # 共通教育1,112件（回帰していないこと）
python3 build.py                         # ★全所属の courses.json を持っている人だけ
```

### 4. 踏んだ罠

- **`category` は信用できない。** KOAN が検索フォームを返した科目が12件あり、
  `shozoku` に表のラベル「年度」が入っている（`day_period_raw` は所属の
  ドロップダウン全部を飲み込んでいる）。実体は全部共通教育で、
  1,100 + 12 = 1,112 が合う。`shozoku_cd` は正しく `13` のままなので、
  `scrape/parse.py:170` が `shozoku` 文字列を無条件に信じているのが原因。
  **幸い壊れているのは `category` だけ**で、`day_period`・`term_group`・
  `eligible_years`・`division` は全部正常（1件ずつ確認した）。
  なので今回の外国語学部の判定は `category` ではなく
  **ナンバリングの `10FOST`** を入口にしてある（2,016件すべてが持ち、
  他学部には1件も現れない）
- **`卒業論文（教務係テスト２)`** が卒業論文50件に混ざっている。KOAN 側の
  教務のテストデータ。落とすなら `scrape/` 側で
- **ナンバリングは1科目に複数入ることがある**（カンマ区切り。全体で385件、
  最多9個）。外国語学部では「〜語科教育法」49件が
  `10FOST2BB03,63TECS1U000` で外語＋教職の二重所属。
  いまの `division` は単値なので先頭のコードしか見ていない。
  「教職課程の科目としても出したい」なら、区分を複数持てるようにする別の話
- **`高度教養教育科目` の chip が全学部で 75件 になった。** 中身は全部
  外国語学部の科目だが、CELAS の注記どおり高度教養は他学部でも開講され、
  他学部の学生も履修できる（外国語学部のチェックシート自身が
  「高度教養教育科目（他学部・他研究科等）」と書いている）。
  これまでは0件で押せない chip だったので、実質これが初めて中身が入った

---

## 2026-08-25 ｜ 全所属 7,877件をビルドしてサイトに載せた ｜ 政岡 → wang

### 1. 何をしたか

**KOAN の学部ぶん全所属 7,877件を取得・統合し、`courses.built.json` を焼き直しました。**

```bash
# 取得（12学部・約5時間。共通教育と語学は取得ずみ）
python3 scrape/fetch.py --shozoku "0:00" --out data/raw/f00      # 学部ごとに12回

# 統合（14ディレクトリ）
python3 scrape/parse.py --raw data/raw --raw data/raw/lang   --raw data/raw/f00 --raw data/raw/f01 ... --raw data/raw/f10

# 学年（14所属・約20分）
python3 scrape/years.py --shozoku "0:13" --shozoku "0:14"   --shozoku "0:00" ... --shozoku "0:10"

python3 build.py
```

```
科目数        1,112 → 7,877件
              （共通教育 1,112 ／ 語学 1,160 ／ 学部専門 5,605）
充足率        98.1%
判定できた科目   560 → 3,591件
情報不足       552 → 4,286件

1年が履修できる  1,015 → 2,175件（2.1倍）
2年            4,310件
3年            6,685件
4年            7,533件
```

**口コミは減っていません**（89科目/112件 → 120科目/144件）。#25 のマージ後に流したためです。

| 所属 | 件数 | | 所属 | 件数 |
|---|---|---|---|---|
| 13 全学教育推進機構 | 1,112 | | 07 薬学部 | 163 |
| 14 マルチリンガル（語学） | 1,160 | | 08 工学部 | 711 |
| 00 文学部 | 490 | | 09 基礎工学部 | 402 |
| 01 人間科学部 | 333 | | 10 外国語学部 | 2,016 |
| 02 法学部 | 459 | | 05 医学部（医） | 48 |
| 03 経済学部 | 107 | | 0A 医学部（保） | 167 |
| 04 理学部 | 667 | | 06 歯学部 | 42 |

### 2. 何をしていないか ── ⚠️ 転送量が6.5倍になっています

| | 従来 | 今回 |
|---|---|---|
| `courses.built.json` | 1.7MB | **11.29MB** |
| gzip 後（実際に流れる量） | **83KB** | **536KB** |

8/18 に「1,496,620 → 83,637 bytes（gzip で −94.4%）」と最適化された部分が、**件数7倍に伴って 536KB まで戻っています。**

**利用のほとんどがスマホなので、初回表示が体感で重くなる可能性があります。**

ただし **データは正しいので、表示側の工夫（ページング・分割・遅延読み込み）で後から解決できます。** 取り直しは不要です。

`build.py` と `web/assets/app.js` は担当外なので**触っていません。** 軽くするかどうか、するとしていつやるかの判断をお願いします。

その他：

| 項目 | 状況 |
|---|---|
| `METHOD_RULES` | 学部専門ぶんの未分類が増えています（担当は wang） |
| 学科の対照表 | 未作成（8/24 の項の略称一覧が材料） |
| `web/data/requirements.json` | `build.py` が新規に生成しました。中身は未確認 |
## 2026-08-24（2） ｜ 語学科目を取り込み、2,272件にした ｜ 政岡 → wang

### 1. 何をしたか

**語学（`0:14` マルチリンガル教育センター）1,160件を取得し、共通教育と統合しました。**

```bash
python3 scrape/fetch.py --shozoku "0:14" --out data/raw/lang     # 約45分
python3 scrape/parse.py --raw data/raw --raw data/raw/lang
python3 scrape/years.py --shozoku "0:13" --shozoku "0:14"        # 約5分
```

```
総件数            2,272件（共通教育 1,112 ＋ 語学 1,160・コード重複0）
充足率            99.5%（2,260/2,272）
eligible_years が空   0件
1年生が履修できる    1,015 → 1,808件（+793・78%増）

英語 608 ／ ドイツ語 185 ／ 中国語 145 ／ フランス語 116 ／ スペイン語 14
```

**しゅんやさんが指定した CELAS のページ**（https://www.celas.osaka-u.ac.jp/education/syllabus/）と突き合わせたところ、**教養教育系・専門教育系はすでに全部入っていて、欠けているのは国際性涵養教育系＝語学だけ**でした。今回でその範囲がそろいます。

### 変えたファイル（`scrape/`）

| ファイル | 変更 |
|---|---|
| `fetch.py` | `--shozoku` を追加。所属を指定して取得できる |
| `parse.py` | `--raw` を**複数指定できる**ように。取得先を並べると1つの `courses.json` に統合される |
| `years.py` | `--shozoku` を**複数指定できる**ように ＋ **encoding のバグ修正**（下記） |

所属コードは `koan.py` の docstring 参照。`0:13`＝共通教育、`0:14`＝マルチリンガル。

### 2. 何をしていないか

| 項目 | 状況 |
|---|---|
| `build.py` の実行 | **未実施。`courses.built.json` は触っていません。** wang が口コミ取り込みのたびに作り直しているファイルなので、タイミングを合わせたい |
| `METHOD_RULES` | 語学ぶんの未分類が新たに出ています（`MSチームズの…投稿` 13件、`Research Log evaluation` 11件 など）。担当は wang |
| 学部の専門科目（5,617件） | **取得だけ先に走らせています**（`data/raw/f00`〜`f10`・約3時間）。方針が決まったときに待たなくて済むように。使うかどうかは別判断 |
| 学科の対照表 | 未作成（前の項参照） |

### 3. 次の人が最初に打つコマンド

```bash
git checkout main && git pull
python3 build.py        # data/raw/ が手元に無くても courses.json があれば流せる
```

`data/courses.json`（7,877件・約12MB）と `data/raw/`（HTML 7,877件・約1GB）は **`.gitignore` なので git では運ばれません。** 手元で作り直すには `fetch.py` から必要で、**合計6時間ほどかかります。**

### 4. 踏んだ罠

**罠⑩：`parse.py` を流し直すと `eligible_years` が全件消える。**

既知の注意書きどおりですが、**7,877件が一度に0になる**ので影響が大きいです。

```
parse.py 実行後   eligible_years が空: 7,877件 ／ 1年が履修できる: 0件
years.py 実行後   eligible_years が空:     0件 ／ 1年が履修できる: 2,175件
```

`eligible_years` が空だと `server.py` と `web/assets/app.js` の学年フィルタで**全部弾かれます**（画面の既定は1年）。つまり **`parse.py` だけ流して終えると、7,877件に増やしても画面には1件も出ません。** エラーも警告も出ないので、**`parse.py` と `years.py` は必ずセットで流してください。**

**罠⑪：長時間の取得中に `git checkout` すると、走行中のスクリプトが別のコードに入れ替わる。**

12学部の取得（約5時間）を回している最中に、別件の検証のため `git checkout main` しました。その瞬間 `scrape/fetch.py` が `--shozoku` を持たない main の版に戻り、**残り7学部が全部これで落ちました。**

```
fetch.py: error: unrecognized arguments: --shozoku 0:0A
```

f00〜f04（2,056件）は取得ずみだったので実害は再実行だけで済みましたが、**長時間ジョブ中はブランチを触らない**か、**別ディレクトリに clone して検証する**のが安全です。
`fetch.py` は取得ずみを飛ばすので、やり直しは残りぶんだけで済みます。

---

## 2026-08-25 ｜ PR #25 の衝突を解いて main に合わせられる状態にした（政岡さん依頼③） ｜ wang

政岡さんの 8/25 01:03 の依頼「③ #25 をマージして `data/reviews.agg.json` を最新にしてください」への対応。
生データ `data/reviews.json` は gitignore なので、agg を焼けるのは wang だけ、というのが依頼の理由。
## 2026-08-24（15） ｜ main を取り込み、口コミ表示を「見た目の側だけ」全部入れた ｜ 松下

`feat/matsushita-kuchikomi-panel` に `origin/main`（UI 作り直し後）を取り込み、
口コミ表示の CSS とマークアップを入れた。**`app.js` は wang さんの担当なので1行も触っていない**
（「app.js を誰が書くか」は wang さんが出す、で決着）。app.js に必要なことは
仕様書にまとめて Discord へ渡した。

### 1. 何が動く状態か

```bash
git checkout feat/kuchikomi-batch2      # 9591aef（main 0433220 を取り込みずみ）
python3 build.py && python3 server.py   # → http://localhost:8000
for t in web_split tokens layout shell_inject scoring_gate reviews division requirements eligibility; do python3 tools/test_$t.py; done
python3 -m http.server 8141 --directory web & node tools/smoke.mjs http://localhost:8141
node tools/check_division_ui.mjs http://localhost:8141
```

- **`data/reviews.agg.json` は生データ 144 件から焼き直して差分ゼロ**を確認した
  （`reviews.dump_agg(reviews.aggregate(reviews.load()))` の出力が、ブランチにコミット済みのものと1バイトも違わない）。
  main 側は 32 科目／36 件のままなので、**この PR を合わせた瞬間に素と産物が揃う**
- 衝突は3本。`HANDOFF.md`（両側の追記 → 日付順に並べ直しただけ・欠落なし）、
  `web/data/courses.built.json`（build.py の産物 → 手で直さず焼き直し）、
  `web/assets/app.js`（自動マージで解決。担当教員＝main 側と「その他（…）」の原文表示＝本ブランチ側は別の箇所）
- python テスト9本すべて OK。`smoke.mjs` 319件・コンソールエラーなし。`check_division_ui.mjs` 19項目すべて OK

### 2. 何をしていないか

- **`shots`（スクショ差分）の失敗は直していない。**`05-search-mobile` で `.card` を 30 秒待って落ちる。
  これは #25 のせいではなく**開いている PR 全部で落ちている**既知の穴で、
  直しは **PR #27（`feat/wang-shots-koma`）にある**（そのブランチでだけ success）。
  #27 を先に main へ入れれば以後の PR から緑になる
- **`Workers Builds` の fail も #25 由来か未確認**（main の同ジョブは success）。マージ後のデプロイで確認が要る
- build.py の警告2本は前からの穴で今回も残る：口コミ 144 件のうち **31 科目分が科目DBに無い**
  （全部 `191xxx` 台＝語学。KOAN の所属 `0:13` に語学が入っていないため。政岡さんが取得中の所属 `0:14` が入れば埋まる）、
  回答が割れている科目 4 件（`135349`／`135357`／`135093`／`191111`）

### 3. 次の人が最初に打つコマンド

```bash
gh pr view 25 && gh pr merge 25 --merge     # 合わせたら約80秒で本番へ自動デプロイ
```

マージが済んだら政岡さんに「③ 完了」と伝える。政岡さん側の④（`git pull` → `build.py` → PR）が動き出せる。

### 4. 踏んだ罠

**産物の衝突を手で解こうとしない。** `web/data/courses.built.json` は 1.7MB の build.py の出力で、
衝突マーカーごと手で直すと素（`courses.json` ＋ `reviews.agg.json`）と食い違った産物が残る。
`git checkout --theirs` で main 側を採ってから `build.py` で焼き直すのが正解。
`HANDOFF.md` の 2026-08-24（追記）の項と同じ罠で、**2回目**。

---

## 2026-08-25 ｜ 全科目に担当教員名を出した ｜ wang

`feat/wang-instructor`（`main` から分岐）。**`web/index.html` と `web/assets/app.css`
は1行も触っていない**――松下さんの担当なので、既存クラス（`.meta`）を使い回している。
触ったのは `web/assets/app.js` と `data/courses.sample.json` の2つだけ。

データ側はもともと入っていた（`courses.json` の `instructor`、1,112件すべて充足、
`build.py` の `KEEP` にも `worker/index.js`（LINE）にも既にある）。
**出していなかったのは画面だけ**だったので、画面に出した。

### 1. 何が動く状態か

```bash
git checkout feat/wang-instructor
python3 build.py
python3 -m http.server 8141 --directory web
node tools/smoke.mjs http://localhost:8141
```

- **一覧のカード**：曜限のとなりに担当教員（`.meta` の2項目め）。
  これで「電磁気学通論 金1」が3つ並んでも、木村／横田／田之上 で行を選び分けられる。
  「日本国憲法」4コマも同様。**教員名を出す理由そのもの**（README「教員名の扱い」）
- **詳細**：`担当教員：…` の行で全員。複数担当は KOAN が最大16名・94文字持っている
- 3名以上のカードは「先頭 ほかN名」に畳む。1〜2名はそのまま並べる

| 確認 | 結果 |
|---|---|
| `tools/smoke.mjs` 静的8141 / API8142 | 両方コンソールエラーなし・319件 |
| `tools/check_division_ui.mjs` 390px | 19項目すべて OK（「9 横はみ出しなし 0px」含む） |
| python テスト8本（`test_layout` `test_web_split` `test_tokens` `test_division` `test_requirements` `test_scoring_gate` `test_reviews` `test_eligibility` `test_shell_inject`） | 全 OK |
| 390px / 1280px の `document.body` 横はみ出し | 0px |

### 2. 何をしていないか

- **検索・並び替え・集計に `instructor` を足していない。足さないこと。**
  README「教員名の扱い」の禁止事項①。`queryLocal()` の検索対象は今まで通り `title` だけ。
  「この先生の他の科目」も作っていない。`app.js` の該当箇所にコメントで残してある
- 禁止事項②（**口コミ本文に教員個人への言及を書かせない**投稿ガイドライン）は**未対応**。
  投稿フォームの注意書きは松下さんの担当ファイル。今回の変更で教員名が画面に出た分、
  「〇〇先生は〜」と書かれる確率は上がる。**次に投稿導線を触る人が入れてほしい**
- 表記ゆれは直していない。KOAN の姓名区切りは全角空白と半角空白が混在している
  （`堀 一成` と `中原　理沙`）。**事実として来た文字列をそのまま出している**。
  正規化すると別人判定の材料を1つ捨てることになるので、直すなら別タスクで
- `app.css` を触っていないので、教員名だけの色分け・省略記号（`…`）は無い。
  長い行は折り返す（390px でカードの `.meta` が2行になる科目がある）
python3 scrape/parse.py --raw data/raw --raw data/raw/lang
python3 scrape/years.py --shozoku "0:13" --shozoku "0:14"
python3 build.py        # ← ここは要相談
```

`data/raw/` は `.gitignore` なので **git では運ばれません。** 手元に無い人は `fetch.py` から必要です（共通教育45分＋語学45分）。

### 4. 踏んだ罠

**罠⑧：`eligible_years` を入れ忘れると、取り込んでもサイトに1件も出ない。**

`server.py:128` と `web/assets/app.js:292` が
`if (state.year !== "all" && !(c.eligible_years || []).includes(+state.year)) continue;`
となっていて、**`eligible_years` が空の科目は学年フィルタで全部弾かれます。**
そして**画面の既定は「1年」**です。

つまり `fetch` → `parse` だけで終えると、**1,160件を取り込んだのに画面は何も変わりません。**
エラーも警告も出ないので、原因が分かりにくいところです。**`years.py` まで回して初めて出ます。**

**罠⑨：`years.py` にも encoding のバグがありました（罠⑦と同型・3ファイル目）。**

```python
doc = json.loads(COURSES.read_text())                     # encoding 無し
COURSES.write_text(json.dumps(doc, ensure_ascii=False))   # encoding 無し
```

Windows の既定は cp932 なので、UTF-8 の `courses.json`（日本語）を読み書きすると壊れます。
両方に `encoding="utf-8"` を足しました。

**`tools/eligibility_survey.py`（罠⑦）と合わせて2件目です。ファイルを読み書きする箇所は
`encoding` を明示するのが安全だと思います。** 他にも残っている可能性があります。

---

## 2026-08-24 ｜ 履修対象（学部・学科）を全1,112件から抽出 ｜ 政岡 → wang

### 1. 何をしたか

**キャッシュ済みの詳細HTML 1,112件から履修対象を抽出しました。KOANには1回もアクセスしていません。**

```bash
python3 tools/eligibility_survey.py
```

```
詳細ページ 1112 件 ／ 欄が見つからなかったもの 0 件

  661  全学部
  446  学部の指定あり     ← 全体の 40%
    5  （空）

学部ごと（446件）
  171 工 ／ 91 基 ／ 56 理 ／ 36 医 ／ 11 外 ／ 10 経 ／ 9 法 ／
  8 外１ ／ 8 経・薬 ／ 8 人・文 ／ 8 医・歯 ／ 7 薬 ／ 7 外２ ／
  6 人 ／ 5 歯 ／ 2 文・外 ／ 1 文 ／ 1 薬・医 ／ 1 歯２８〜・薬

学科の略称（対照表の材料）
  55 工（理） ／ 40 工（然） ／ 29 基（シ） ／ 28 基（電） ／
  25 工（電） ／ 19 工（地） ／ 14 工（環） ／ 12 医（医） ／
  11 基（情） ／ 9 基（化） ／ 9 基（化・シ・情） ／ 8 工（電・地） ／
  8 理（化） ／ 8 理（数・化・生） ／ 7 工（自・環） ／ 7 医（看）
```

16件サンプルでの見積もり「3割ほどに学部の制限」に対し、**実測は 40%（446/1,112）**でした。

### 2. 何をしていないか

| 項目 | 状況 |
|---|---|
| `parse.py` への統合 | **未着手。** `courses.json` にはまだ入っていません。足すかどうかの判断待ち |
| 学科の対照表 | **未作成。** 上の略称一覧が材料です（実際に出た値だけ、という方針どおり） |
| 語学科目（`0:14`）の取得 | **未着手。** 1,160件・40〜45分の見込み。方針確認待ち |
| 学籍番号の範囲 | 絞り込みには使わない方針のまま（raw をそのまま表示） |

### 3. 次の人が最初に打つコマンド

```bash
git checkout feat/wang-instructor && python3 build.py
python3 -m http.server 8141 --directory web &
node tools/smoke.mjs http://localhost:8141
# 3コマ並ぶ科目で効果を見る：検索窓に「電磁気学通論」「日本国憲法」
```

`main` へのマージは `web/assets/app.js` の `card()` / `detailHtml()` / `showDetail()`
の3か所。松下さんの `feat/matsushita-kuchikomi-panel` とは**別の行**を足しているので、
衝突しても両方残せば解決する。

### 4. 踏んだ罠

- **`.meta span+span::before{content:"・"}` と `white-space:nowrap` を同時に使うと行が突き抜ける。**
  人名は姓と名の間が全角空白なので、素で出すと「モ／ハーチ　ゲルゲイ」のように
  人名の途中で折り返す。氏名ごとに `nowrap` を掛けたら、今度は CSS が入れる「・」が
  `nowrap` の内側に入り、**「・」は行頭に来られない文字（行頭禁則）なので直前でも改行できず**、
  16名の科目で `scrollWidth 821px / clientWidth 346px` まではみ出した。
  → 入れ物を `<bdi>`（`span+span` に当たらない）にして「・」は自分で書き、
  さらに**「・」の後ろに `<wbr>`** を置いた。`nowrap` の外に改行機会を作らないと
  Chromium は要素の境目でも折り返さない。ここは3回作り直している
- **`data/courses.sample.json` に `instructor` が無かった。**
  `data/courses.json` は `.gitignore` 対象なので、`git pull` しただけの人が見るのは
  サンプルの方。そのままだと「実装したのに画面に出ない」に見える。
  ダミー教員A〜を30件に足した（S003=2名、S019=4名、S026=6名で「ほかN名」も確認できる）
- 教員名が無い科目では `<span>` ごと出さないこと。空文字の span を置くと
  CSS が「・・」を作る。「担当教員なし」と書くのも駄目 ―― 取れていないだけなのに
  「担当がいない」という事実に見える
- **本番の自動デプロイを「無い」と誤診した。**`.github/workflows/` に deploy 系が
  無いのを見て「手動デプロイが要る」と判断し、`npx wrangler deploy` を打った。
  実際は Cloudflare の **Workers Builds（GitHub App）** が `main` を拾って
  自動デプロイしていて、私の手動デプロイはその**51秒後**（＝無駄打ち。
  `No updated asset files to upload` はその証拠）。
  マージ直後に `curl` して古かったのは、**ビルド完了前に見に行っただけ**だった。
  → **リポジトリ内の workflow だけ見て「自動デプロイは無い」と判断しないこと。**
  確認は `gh api repos/<owner>/<repo>/commits/<sha>/check-runs`。README 冒頭に追記した

---

## 2026-08-25 ｜ 第1外国語を総合英語・実践英語に分けた／所属14が丸ごと未取得と判明 ｜ wang

「学部ごとの卒業要件が足りない」という指摘を受けて各学部の一次資料を当たった。
結果、**いちばん大きいのは要件表ではなくデータの穴**だった。②を先に読んでほしい。

### 1. 何が動く状態か

```bash
git checkout feat/wang-lang1-split          # 7bd7324
python3 tools/fetch_requirements.py          # CELAS 11学部（約22秒）
python3 tools/fetch_lang_split.py            # 各学部規程から第1外国語の内訳（約18秒）
python3 build.py
python3 -m http.server 8140 --directory web
node tools/check_division_ui.mjs http://localhost:8140 390
```

区分が14→16になった（総合英語・実践英語を追加）。学部を選ぶと
「総合英語 6単位」「実践英語 2単位」がバッジで出る。

テストは Python 9本、受け入れ19項目 ×（静的390/1280・wrangler390/1280）＋smoke が OK。

### 2. 何をしていないか ―― ここが本題

- **所属14「マルチリンガル教育センター」1,165件が丸ごと未取得。**
  `scrape/koan.py` は `jShozokucdSubjects=0:13`（共通教育科目）だけを見ている。
  KOAN で確認すると 0:13 の総数はちょうど1,112で、**外国語科目は1件も含まれない**。
  漏れではなく、取得範囲がもともと含んでいない。内訳（KOAN一覧から実測）：

  | | 件数 | 区分 |
  |---|---|---|
  | 総合英語 | 589 | `lang1_sogo` |
  | ドイツ語185・フランス語116・中国語144・ロシア語44 | 316 | `lang2` |
  | 国際コミュニケーション演習・地域言語文化演習・多文化コミュニケーション | 193 | `global` |
  | 英語選択・スペイン語・イタリア語・朝鮮語・ギリシャ語・ラテン語 | 43 | `lang_opt` |
  | 実践英語 | 4 | `lang1_jissen` |
  | 特別外国語演習・専門日本語・総合日本語 | 20 | 判定できず |

  取れば科目数は1,112→2,277とほぼ倍になる。**第1外国語・第2外国語・選択外国語・
  グローバル理解のチップが0件なのは全部これが原因。**
- **判定規則は先に入れてあるので、取得できた瞬間に効く。** `tools/division.py` の
  `_divide_multilingual()`。ナンバリングが `14CMLE` で始まる科目にだけ当たる。
- **専門教育科目・専攻語科目・第Ⅰ/第Ⅱ選択科目などは入れていない。** 学部が開講する
  科目で、課網の共通教育にもマルチリンガルにも無く、ラクハンが持ちようがないため
  （方針：課網に実在する区分とだけ重ねる）。
- 高度教養教育科目・アドヴァンスト・セミナー・高度国際性涵養教育科目は
  **どこの所属にあるか未確認**。いまも0件のまま
- PR は出していない。本番にも入れていない

### 3. 次の人が最初に打つコマンド

```bash
git fetch origin && git checkout feat/wang-lang1-split
PYTHONIOENCODING=utf-8 python3 tools/test_division.py
python3 tools/division_survey.py | head -20
```

**政岡さんへ：** `scrape/koan.py` の `Koan.search(shozoku=...)` はもう引数で
所属を切り替えられる。`"0:14"` を足すだけで一覧は取れる（実測ずみ・1,165件）。
詳細ページも同じ `detail()` で取れた（`jikanwariShozokucd` は `14`）。
2秒間隔なので詳細まで含めて40分ほど。取れたら `division` は自動で入る。

### 4. 踏んだ罠

- **KOAN の「共通教育科目」は外国語科目を含まない。** 1,112という数字が
  CELAS の公表値と一致していたので、全部取れているとずっと思っていた。
  実際は所属が13と14に分かれていて、14を一度も見ていなかった
- **総合英語と実践英語はナンバリングが同じ**（どちらも `14CMLE1BLB3`）。
  所属13 ではナンバリングで区分を判定できたので同じ手が使えると思ったが使えない。
  題名で分けるしかない
- **第2外国語と選択外国語は科目の属性ではない。** 同じドイツ語の科目でも、
  その学生が第2外国語として選んだかどうかで区分が変わる（人間科学部規程ほか）。
  絞り込みの入口としては「名指しの4言語＝第2外国語」に寄せてあるが、
  **単位計算に使ってはいけない**
- **卒業要件の一次資料は学部ごとに形式がバラバラ。** 理学部は1枚の行列表、
  人間科学部は履修方法つきの階層リスト、工学部は学科×コース、
  外国語学部は Excel の計算シート。統一スキーマは作れない。
  一方で**学部規程（規程集の HTML）は11学部でほぼ同じ書き方**なので、
  マルチリンガルの内訳はそこから機械的に取れた
- **検索結果に大阪経済大学（osaka-ue.ac.jp）が混ざる。** 「人間科学部 124単位」
  などと出てくるが別の大学。`osaka-u.ac.jp` 以外は捨てること
- 内訳の合計が CELAS の第1外国語と一致するかを `fetch_lang_split.py` が検算する。
  ここを外すと単位事故なので、合わなければ止まる

---

## 2026-08-24 ｜ 学部を選ぶと卒業要件の区分でしぼれるようにした ｜ wang

しゅんやさんの指摘②「学部学科を選べない」への答え。`feat/wang-division-filter`
（`main` から分岐）。**`web/index.html` と `web/assets/app.css` は1行も触っていない**
――松下さんの担当で、`feat/matsushita-kuchikomi-panel` が同じ場所を触っているため。
セクションは `app.js` が作って rail に差し込み、CSS は既存クラスを使い回している。

> このブランチは `main` から分岐しているので、松下さんの口コミ表示（`feat/matsushita-kuchikomi-panel`）
> はまだ入っていない。マージ時に `app.js` の先頭（`state` の定義）と `queryLocal()` で
> 小さく衝突する。**どちらも追記なので、両方残せば解決する。**

### 1. 何が動く状態か

```bash
git checkout feat/wang-division-filter
python3 tools/fetch_requirements.py     # 要件表（約22秒。すでに JSON は入っている）
python3 build.py
python3 -m http.server 8140 --directory web
node tools/check_division_ui.mjs http://localhost:8140 390
```

rail の「学年」の下に **「学部からさがす」** が出る。学部を選ぶと、
自分の卒業要件にある区分が単位数バッジ付きで上に並び、要件外は折りたたまれる。
区分は複数選択（OR）。

| | |
|---|---|
| `e8810c2` | 要件表パーサ（`tools/requirements_parse.py`・テスト7件） |
| `f26bec1` | CELAS 11学部の取り込み（`tools/fetch_requirements.py`） |
| `326f936` | 科目→区分の推定（`tools/division.py`・テスト8件） |
| `9452adc` | `build.py` に区分と要件表を通す |
| `a667b99` | `server.py` の区分絞り込み |
| `addf6ae` | 画面（`app.js`）＋受け入れ確認19項目 |
| `6320bf4` | 「その他」の調査ツール（`tools/division_survey.py`） |

テストは `test_requirements` `test_division` `test_layout` `test_web_split`
`test_tokens` `test_scoring_gate` が OK。
受け入れ確認は **静的390px / 静的1280px / API 390px の3通りで19項目すべて一致**。

### 2. 何をしていないか

- **マルチリンガル教育科目（総合英語・実践英語・第2外国語）が1件も無い。**
  いまの1,112件に含まれていない。だから `第1外国語` `第2外国語` `選択外国語` の
  チップは**必ず0件**で押せない。**ここが政岡さんへの最優先の依頼。**
  区分の枠だけ先に用意してあるので、データが入れば画面は自動で埋まる
- **区分は推定であって取得ではない。** 1,112件中1,063件を科目名の接頭辞
  （【人文】等）とナンバリングから推定し、49件は `null`（画面では「その他」）。
  `division_source` に `title` / `numbering` / `scrape` が入っている。
  政岡さんの取得フィールド（`division_scraped`）が来れば**自動で優先される**ので、
  推定規則を消す作業は要らない
- **「その他」49件の内訳は `python3 tools/division_survey.py` で出る。**
  35件が `1V`（キャリアデザイン系）、残りが `1A/1D/1E/1P/1B`。
  高度教養教育科目・グローバル理解のどちらかだと思われるが**確かめていない**
- **学科の段は作っていない。** CELAS を実測したら、同じ学部の中では
  必要な区分の集合が学科間で同じで、違うのは数字だけだった
  （理学部の専門基礎 25/25/25/24）。だから数字は `24〜25単位` と幅で出している
- **単位の合計・不足数の計算はしていない。** 「あと何単位」を出すには
  履修済みの入力が要り、「ログイン不要」と衝突する。要件表は読み物として出すだけ
- **アドヴァンスト・セミナーと高度教養教育科目は `＊`（便覧参照）**なので、
  バッジは「便覧で確認」と出る。数字は出せない（CELAS が出していない）
- **ブラウザのアドレス欄に絞り込みは出ない。** いまの絞り込み（学期・学年・条件・
  コマ）がどれも出していないので、ここだけ変えると挙動が揃わないため
git checkout feat/matsushita-kuchikomi-panel   # 44d6f54
python -m http.server 8123 --directory web
```

コミット6本：

| | |
|---|---|
| `4c1d7b7` | main の取り込み（コンフリクト2ファイルを解決） |
| `fc692dd` | 注意帯（`tokens.css` に `--alert-face`/`--alert-ink`、`app.css` に `.card.unscored`/`.rvAlert`/`.bandNote`） |
| `d56e7ce` | HANDOFF |
| `f090ebf` | 1件ずつのブロック（`.pEntry`/`.pYear`/`.pOld`/`.pLine`/`.pNote`/`.pEmpty`） |
| `5969be3` | 置き場所（`.panelBtn`/`.pList`/`.panelHead`/`.panelClose`、`index.html` に `#panel`） |
| `44d6f54` | 投稿フォームの設問を正典へ（`.row4` 追加） |

- main の取り込みで解決した2ファイル
  - `web/index.html` … main 側を丸ごと採用。旧枝の432行は `git show ab99da7:web/index.html`
  - `HANDOFF.md` … 両方の項目を残した
- テストは `tokens` `web_split` `layout` `shell_inject` `scoring_gate` が OK

### 2. 何をしていないか

- **`app.js` を変えていないので、画面を開いても注意帯も1件ずつのリストも出ない。**
  CSS とマークアップだけが先に入っている状態。必要な差分は仕様書（352行）にある
- **投稿フォームは半分だけ新しい。** `index.html` は正典6問になったが、`app.js` の
  `checkSend()` はまだ `workload`/`grading` を見ているので**送信ボタンは永久に disabled**。
  `CAN_POST=false` なので実害は無い
- **手順8（`?c=<科目id>` と `history.pushState`）は未着手。** app.js だけの話。
  目的は Android の戻るボタンで、いまはシートが開いていても戻るでページごと離脱する
- **注意帯の強さは松下が「少し強い」と感じている。** 今回は変えずに置いた。
  全部そろってから wang さんと相談する。強さの正体は色ではなく面積で、
  390px 実測で帯はカードの高さの30%・4行。文言を1行にすると 17%・36px まで落ちる
  （色は動かさずに済む）
- `tools/test_tokens.py` の CONTRAST に `--alert-face`/`--alert-ink` の行を足していない
  （tools/ は担当外）。足すまでこの組み合わせは自動検査されない。wang さんへ依頼ずみ
- `.pReport`（通報リンク）は移していない。通報フォームの URL が無く、
  `web/CLAUDE.md` にも「通報導線は廃止か書き漏れか未確認」とあるため
- `.rvAlert .go` の文言「タップして中身を見る ↓」は PR #24 のまま。PC と噛み合っていない
- PR は出していない

### 3. 次の人が最初に打つコマンド

```bash
git fetch origin && git checkout feat/wang-division-filter
PYTHONIOENCODING=utf-8 python3 tools/test_division.py
python3 -m http.server 8140 --directory web &
node tools/check_division_ui.mjs http://localhost:8140 390
```

**政岡さんへ：** 取れたら科目に `division_scraped` を入れてください。
値は14個のうちのどれか（`tools/requirements_parse.py` の `DIVISIONS`）。
入れば `tools/division.py` が最優先で拾い、推定を上書きします。
優先順位は ① マルチリンガル教育科目そのもの ② `division_survey.py` の49件。

### 4. 踏んだ罠

- **CELAS の要件表は `rowspan` の結合が「合計単位数」を意味する。**
  `人文科学系/社会科学系/自然科学系/総合型` の4行が1セルに結合されていて、
  値 `6` は「人文が6単位」ではなく「**4区分あわせて6単位**」。
  工学部・医学部はアドヴァンスト・セミナーまで巻き込んだ5行結合。
  **設計中に LLM へこの HTML を読ませたら、外国語学部でここを外した**
  （「人文6・社会/自然/総合は表記なし」と出た）。卒業要件の数字を外すのは
  単位事故なので、`tools/requirements_parse.py` を通すこと。**目視転記も禁止**
- **ナンバリング `1V` を一律で「健康・スポーツ教育科目」に倒してはいけない。**
  接頭辞なし179件のうち35件が `キャリアデザインと公共哲学`
  `オン・キャンパス・インターンシップ` `アカデミック・リテラシー入門` で、
  倒すとこの35件が卒業要件の計算に混ざる。スポーツ・健康系の語を含むものだけ
  採り、残りは `null` にした。`METHOD_RULES` の「未分類が満点に化けていた」
  （2026-08-20）と同じクラスの話
- **`server.py` は `build.py` を通さず `data/courses.json` を直接読む。**
  だから `build.py` に区分を足しただけでは **API 側は全件が「その他」になる**。
  起動時に `COURSES` へ焼く必要がある（`server.py` 57行目付近）。
  実装中にこれで一度 0 件になった
- **python.org 版 Python の `urllib` は証明書を持たず SSL 検証に失敗する。**
  `curl` は通るのに Python だけ落ちる。`requests` を使えばよい
  （`scrape/koan.py` が既に使っている。新規依存ではない）
- **`server.py` を起動しっぱなしで API を叩くと、古いコードの応答が返る。**
  検証前に `pkill -f server.py` すること。これで一度「実装が効いていない」と
  誤診した
- 受け入れ確認で**件数を絶対値で書かないこと**。画面の既定は `year=1 / sem=aki`
  なので、API を `year=all` で叩いた数（76件）とは違う（画面では8件）。
  チップに出ている件数と突き合わせる形にしてある

---

## 2026-08-24（追記）｜ main を取り込んで PR #25 の衝突を解いた ｜ wang
git fetch origin && git checkout feat/matsushita-kuchikomi-panel
PYTHONIOENCODING=utf-8 python tools/test_tokens.py
python -m http.server 8123 --directory web
```

`app.js` を書く人へ：Discord の仕様書のとおり。CSS とマークアップはもう存在するので、
クラスを吐く・データを取ってくる・置き場所を `isDesktop()` で分ける、の3つだけ。

### 4. 踏んだ罠

- **`python build.py` は Windows で落ちる。** 警告の `⚠` が cp932 で出力できず
  `UnicodeEncodeError`。**落ちる前に `web/data/*.built.json` を上書きしてしまう。**
  回避は `PYTHONIOENCODING=utf-8 python build.py`（`build.py` は担当外なので直していない）
- **そもそも build.py を流す必要が無い。** main に入っている `courses.built.json` が
  本番ビルドそのもので、1,112科目／口コミ付き89／`scored:true` 2／`scored:false` 87 と
  本番の実測に一致する。**手元でビルドし直すと逆に壊れる**
  （手元の `data/reviews.json` はダミー1件・112バイト。ビルドすると口コミ1件まで落ちる）
- `tools/test_reviews.py` は1件落ちる（「実データの受講年が全件埋まっている」）。
  原因は上のダミー。gitignore 対象なので本物を持っていない人は必ず落ちる。**元から**
- **PR #24 のコードには古い箇所が3つある。**そのまま写すと事故る
  - `--warn` / `--warn-soft`（新しい色相）は決定Bで却下ずみ → `--alert-*` の地の反転
  - `@media (min-width:900px)` の固定パネル（`.panel` + `body.panelOpen`）は決定Aで捨てる。
    1280px の実測で `.inspector` に隙間なく重なり、「口コミを見る」ボタンごと覆う
  - `.row2/.row4 button.on` の `color:#fff` … オレンジの面に白は 3.64:1 で足りない。
    `--brand-ink`（黒）が正
- **サイト内の投稿フォームは、直す前から `server.py` に受け取ってもらえない状態だった。**
  `do_POST` は 2026-08-21 に正典のキーへ移り、`workload`/`grading` を捨てていたので、
  従来のフォームから送っても 400（missing choice）。`CAN_POST=false` で塞がっていて
  露見しなかっただけ。**フォームのキーを変えるときは `server.py` と一緒に変えること**
- Browser ペインが開いていないとスクリーンショットが撮れない。代わりに計算後のスタイルと
  座標を JS で実測すれば、コードを読まずに確認できる形になる。
  なお `scrollIntoView` は滑らかスクロールで直後の採寸に間に合わない ――
  `scrollTo({behavior:'instant'})` ＋強制レイアウトで測ること

### 5. CI が全 PR で落ちている（こちらの変更が原因ではない・担当外なので直していない）

PR #24 を出したら `shots`（スクショ差分）と `Workers Builds` の両方が落ちた。
調べたところ**開いている PR 全部**（#23 #24 #25 #26）で同じ2つが落ちていて、
`shots` は 2026-08-21 まで遡って**10回中10回失敗**している。誰の変更のせいでもない。

`web/CLAUDE.md` には「PR を出すと before/after が自動で並びます。見た目の変更は
そこで確認します」と書いてあるが、**その画像は一度も出来ていない。**

**`shots` の原因は特定した。**

`data/courses.json` は .gitignore 対象なので CI には無く、`server.py` は
`data/courses.sample.json`（30件）へ落ちる。ところがサンプルの30件は
**`eligible_years` を1件も持っていない。** `/api/courses` の既定は `year=1` で
`int(year) in c["eligible_years"]` を要求するので、30件すべてが弾かれる。

手元で CI と同じ状態（`git clone` はまさに gitignore 済みファイルが無い状態）を作って確認：

```
/api/health           → {"courses":30,"is_sample":true}
/api/courses          → count 0     ← ここ
/api/courses?year=all → count 30
```

結果 `#list` が空になり、`tools/shots.mjs` の6枚目
（`06-detail-desktop`・`waitForSelector(".card")`）が30秒でタイムアウトして落ちる。
1〜5枚目は `.card` を待たないので撮れてしまい、失敗が6枚目まで見えない。

直し方は2つ。どちらも担当外なので手を付けていない。
- `data/courses.sample.json` に `eligible_years` を入れる（データ側）
- `tools/shots.mjs` が `/?year=all` を開く（CI 側）

**ついでにもう1つ。** `tools/shots.mjs` の11枚目は `/progress.html` を開くが、
`progress.html` は `tools/` へ移動ずみで `web/` に無い（直下 CLAUDE.md の
「開発者用のファイルを web/ に置かない」に従った移動）。ここも古い。

`Workers Builds` の失敗理由は Cloudflare のダッシュボード側にあり、こちらからは読めない。
main では成功、開いている PR では全滅、PR #19（wrangler.toml を直した回）だけ成功、
という分布だった。

### 6. データについて1件、報告（データ担当へ）

`135327`【総合】カーボンニュートラルと私たちの未来 の口コミに
**「誰かに出席カードの記入頼めば行かなくていいです」** が入っている。
代返のすすめなので、公開前の一次スクリーニングで落とす対象だと思う。

もう1つ。`135093`【社会】行動学の考え方 は集計が 出席「たまに」だが、
1件ずつ読むと「なし」と「毎回」で、**たまにと言った人は1人もいない**
（`conflicts:["attendance"]` が立っている）。これはバグではなく、
1件ずつ読める場所が要る理由そのもの。

---

## 2026-08-23（14） ｜ 口コミパネルの作り直し（3件の門・注意喚起・詳細パネル・投稿フォーム正典化） ｜ 松下

wangさんの `feat/kuchikomi-panel`（データ側）を受けて、依頼txt【1】〜【8】を実装。
方針変更（口コミ3人分そろうまで採点に使わない）の受け皿を画面側に作る作業。
`web/index.html` のみ変更。データ側（`build.py` `reviews.py` `server.py`）は触っていない。

### 1. 何が動く状態か

```bash
git checkout feat/kuchikomi-batch2      # 51e7468
python3 build.py && python3 server.py   # → http://localhost:8000
for t in web_split tokens layout shell_inject scoring_gate reviews; do python3 tools/test_$t.py; done
```

PR #25 が CONFLICTING だったので `origin/main` を取り込んだ。衝突は
`web/data/courses.built.json` の1本だけで、build.py の出力なので手で直さず焼き直した。
テストは6本とも通る。口コミは **144 件／120 科目**のまま。

**取り込みが必要だった理由**：分岐後に main へ入った学期フィルタ（779211a／27c62b5）が
built JSON に `term_group` を足していた。分岐側の古い産物のまま合わせると
`web/assets/app.js` の `state.sem` による絞り込みが**黙って効かなくなる**。
焼き直した産物には `term_group` と `exam_bring_raw` が同居する（`137157` で両方確認）。

### 2. 何をしていないか

**PR #25 はまだマージしていない。** レビューは通していないので、合わせるかは読んだ人の判断。

`build.py` が出す警告2本は今回も残っている（前からの穴、今回の変更とは無関係）：

- **口コミ 144 件のうち 31 科目分が科目DBに無い**（全部 `191xxx` 台＝語学科目）。
  KOAN の所属 `0:13` に語学が入っていないため。`reviews.built.json` には載るが、
  科目ページには結び付かない
- 回答が割れている科目 4 件（`135349`／`135357`／`135093`／`191111`）

### 3. 次の人が最初に打つコマンド

```bash
git fetch && gh pr view 25
```

### 4. 踏んだ罠

**新しい口コミは、マージ前にもう本番へ出ていた。**

`243ef07`「KOAN 公式シラバスへ直リンク」（8/24 00:45）が、汚れた作業ツリーで焼かれていた
`web/data/reviews.built.json`（7,144 → 31,117 バイト）と `courses.built.json` を巻き込んで
コミットしていた。それが `89b9a6b` で main に入り、そのまま自動デプロイされた。
本番の `reviews.built.json` は 8/23 時点ですでに 120 科目／144 件だった。

**より悪いのはこちら**：産物だけが main にあり、その素である `data/reviews.agg.json`
（main では 32 科目のまま）と `data/sonota.json` は main に無かった。
つまり **main 上で `build.py` を一度流すだけで、口コミが 36 件へ黙って巻き戻る**状態だった。
この PR を合わせると素と産物が揃うので、そこで解消する。

**教訓：産物（`web/data/*.built.json`）を無関係なコミットに混ぜない。**
コミット前に `git status` ではなく `git diff --cached --stat` を見る。

## 2026-08-24 ｜ 口コミ108件を取り込み・「その他（…）」を台帳にした ｜ wang

### 1. 何が動く状態か

```bash
git checkout feat/kuchikomi-batch2
python3 build.py && python3 server.py     # → http://localhost:8000
for t in web_split tokens layout shell_inject scoring_gate reviews; do python3 tools/test_$t.py; done
```

口コミ **36 → 144 件／32 → 120 科目**。しゅんやさんのフォームの
08-19（med）・08-20（econ）・08-21（es/econ/hum/med）分です。テストは6本とも通ります。

3件の門を越えて**採点に効くのは 135327・135349 の2科目だけ**です。
`135851`／`135889`／`137717` は3件ありますが中身が1バイト違わず同一（`n_distinct=1`）なので
門は開いていません。8/21 に入れた名寄せがそのまま効いています。

**受講年**：6件だけ 2025 です（`137643`／`137553`／`137717`×3／`137661`）。
2026年度秋冬は10月開始なので、8月に「1年 autumn」を答えられるのは前年度の履修者だけです。
しゅんやさん本人に確認ずみ（「48〜53行は2025年度秋冬を医学部の生徒が答えてくれた」）。

**新しく `data/sonota.json`（「その他（…）」の台帳）を置きました。**
自由記述なので、選択肢のように既定値へ寄せず、1件ずつ人が判断して残す形にしています。

```bash
python3 tools/ingest_reviews.py <export.tsv>   # 未登録の言い回しは value:null で追記＋警告
# data/sonota.json に value と why を書いてから ↓
python3 tools/ingest_reviews.py x --renorm     # 取り込みずみの行にも遡って効く
```

原文は `attendance_raw` ／ `exam_bring_raw` に必ず残るので、判断は何度でもやり直せます。
この回は8件が変わりました（例：`137157` の「その他（持ち帰り形式）」が**持込不可→可**、
`135249` の「その他（分からない）」が**毎回→未回答**）。

**畳んだ値の横に原文を添えて画面に出します** ―― `持ち込み: 可（持ち帰り形式）`。
持ち帰りかオンラインかは学生の判断材料になるので、`可`／`不可` に畳んだままだと情報が落ちます。
集計に `exam_bring_raw` を足し（`可`／`不可` と答えた行は対象外＝添えるものが無い）、
`web/assets/app.js` の `reviewHtml()` が `その他（…）` の中身だけ取り出して括弧で足します。
実データでの表示は `137157 → 可（持ち帰り形式）`／`135139 → 可（cle上で実施）`。

**note を後から直すときは ingest を流し直さないこと。** 重複判定キーが
`(course_id, at, note)` なので、直した note は「新しい行」として増えます。
`data/reviews.json` を直接直してから `python3 -c "import reviews; reviews.dump_agg(...)"`
（または `--renorm`）で agg を焼き直してください。今回もその手順で4行を差し替えています
（**切れていた文が全文の先頭と一致することを確かめてから**差し替える ―― 同じ科目の
別人のコメントを踏み潰さないため）。

### 2. 何をしていないか

- ~~note が3件、途中で切れたまま~~ → **2026-08-24 にしゅんやさんから全文をもらい、埋めました。**
  マージを止める理由はもう無くなっています。
- **`191xxx` の穴が 8 → 31 科目に広がりました。** 語学の口コミが集まり始めたのに
  `courses.json` にID帯ごと無いので画面に出せません。件数が増えた分、優先度も上がっています → 政岡さん

### 3. 次の人が最初に打つコマンド

```bash
python3 tools/ingest_reviews.py <export.tsv> --dry-run
```

**PDF ではなく TSV でもらってください**（ファイル → ダウンロード → タブ区切り）。
今回 PDF から起こしたせいで note が3件欠けました。

### 4. 踏んだ罠

- **`ingest_reviews.py` が生データを書いた直後に `ModuleNotFoundError: No module named 'reviews'`
  で落ちていました。** `python3 tools/xxx.py` で起動すると `sys.path[0]` が `tools/` になるためです。
  質が悪いのは**落ちる前に `data/reviews.json` は書けている**こと ―― 失敗したと思って流し直すと、
  重複判定のおかげで行は増えないのに**コミット対象の agg だけ古いまま**残ります。直しました。
- **「その他」を既定値へ寄せると必ず事故ります。** 出席は一律 `2`（毎回）に寄せていたので
  「その他（分からない）」＝未回答が**最大の拘束**として数えられ、持ち込みは `可` 以外を全部
  持込不可にしていたので「その他（持ち帰り形式）」―― 持込可より緩い ―― が**持込不可**でした。
  どちらも「聞いていないことを答えたことにする」側の間違いです。
git checkout main && git pull
python3 tools/eligibility_survey.py                  # 手元に data/raw/detail/ が要ります
python3 tools/eligibility_survey.py --csv out.csv    # 一覧が要るとき
```

`data/raw/detail/` は `.gitignore` なので **git では運ばれません。** 手元に無い人は先に `scrape/fetch.py`（約45分）が必要です。

### 4. 踏んだ罠

**罠⑦：`Path.read_text()` に `encoding` を書かないと、Windows では静かに0件になる。**

`tools/eligibility_survey.py` の54行目が `f.read_text(errors="replace")` で、**encoding の指定がありませんでした。**

Windows の既定は **cp932** なので、UTF-8 で保存された HTML を読むと文字化けし、「履修対象」の文字列が見つからず **1,112件すべてが「欄が見つからない」** になります。`errors="replace"` のせいで**例外も出ません。静かに0件になります。**

```
修正前  詳細ページ 1112 件 ／ 欄が見つからなかったもの 1112 件
修正後  詳細ページ 1112 件 ／ 欄が見つからなかったもの    0 件
```

macOS / Linux は既定が UTF-8 なので **そちらでは再現しません。** 手元で 16/16 通っていたのはそのためです。`encoding="utf-8"` を足して直しました（本PR）。

**同種の箇所が他にもあるはずです。** ファイルを読むところは `encoding` を明示するのが安全です。
python -m http.server 8123 --directory web   # 静的＝本番と同じ。ここでは投稿は押せない
python server.py --port 8140                 # API＝投稿まで一通り試せる
```

`http://localhost:8123`（または `8140`）を開いて：

- 【1】口コミがあるのに数字に入っていない科目（`scored:false`）は、カードの枠が
  オレンジになり「口コミ N件 ― まだ数字には入っていません」の帯が出る。
  band の下に「※ テストの難しさは誰も確認していません」が出る科目もある
- 【2】カードを開いて「口コミを見る」→ パネルが開く（390px未満は下から全画面、
  900px以上は右380px固定カラム）
- 【3】パネルの中身は1人1ブロック。`null` は「―」、3年以上前の回答には
  「n年前の情報」
- 【4】カードの一言リストは無くなり、パネルだけで読める。`conflicts` が
  立っている項目は該当チップがオレンジ＋⚠になる（実データには無いので
  未確認、下記「していないこと」参照）
- 【5】「口コミを書く」フォームは `in_class`/`out_class`/`taken_year` を聞く形に
  変更。テスト・レポートは「あった？」で分岐する
- 【6】パネルを開くと URL に `?c=<科目id>` が付く。閉じ方（✕・幕・Esc・
  ブラウザの戻る）はどれでも同じように閉じ、戻るボタンでサイトごと
  抜けることは無い。`?c=<id>` 付きURLを直接開くとそのパネルが自動で開く
- 【7】パネルの1件ずつに「報告」リンク（`REPORT_FORM_URL` が空文字の間は
  出ない。URLができたら `web/index.html` 内でこの定数に入れるだけ）
- 【8】口コミ0件の科目にも「口コミを見る」が出るようになった。パネルの中身は
  受け皿の有無で分かれる：無ければ「まだ誰も書いていない」だけ、あれば
  「一緒に投稿しよう」＋ボタン
- おまけ：「口コミを書く」ボタン（画面下固定）を常時表示に変更（松下指示）。
  受け皿がまだ無いときに送信を押すと「まだ投稿を受け付けていません」と出て、
  答えた内容は消えない
- 見た目の座り（角丸・余白・フォントサイズ・色のコントラスト等）は
  **松下さんが目視確認ずみ**（Claude側はスクリーンショットが撮れない環境
  だったため、`javascript_tool` での数値・DOM確認までしかしていない）

### 2. していないこと

- `conflicts`（⚠・回答の割れ）は実データに1件も無いため、本物のデータでは
  未確認です。ブラウザ上で一時的にデータを書き換えて表示だけ確認しました
  （ファイルは触っていません）。試すなら `data/reviews.json` に食い違う行を
  1つ足して `build.py` を流してください（下の「踏んだ罠」を読んでから）
- `taken_year_before:true` のケース、3年以上前のケース（「n年前の情報」表示）
  も実データに無く未確認です
- `CAN_POST` を `true` にする本体（D1連携）自体には着手していません。今回は
  「常時ボタン表示＋受け皿が無ければ安全に断る」設計にしただけです
- `tools/test_reviews.py` `tools/test_scoring_gate.py` は実行していません
  （`data/` `reviews.py` を触っていないので対象外と判断しましたが、実行しての
  確認はしていません）
- コミット・push・PR はまだです。区切りとして今ここに置いています

### 3. 次の人が最初にやること

```bash
python -m http.server 8123 --directory web
```

ブラウザで `http://localhost:8123` を開く（**`file://` ではなく
`http://localhost` で始まっていることを確認** ―― 下の罠参照）。
「口コミ」の欄の「口コミあり」チップを押すと、口コミ付き科目だけ24件に絞れます。
投稿まで試したいときは `python server.py --port 8140` → `http://localhost:8140`。

### 4. 踏んだ罠

- **`data/reviews.json` に旧キー（`workload`/`grading`）のテスト投稿が1件、
  最初から残っていました。** `build.py` を実行すると、これが
  `reviews.agg.json`（24科目分の集約）を押しのけます。0件では無いので
  `build.py` の安全弁（`n_rv == 0` で止める処理）が効かず、**黙って23科目分の
  口コミが消えます。** 今回は `build.py` を一度も実行していません。実行する
  前に、このファイルを一旦どかすかどうか確認してください
- **`file://` で `index.html` を直接開くと、データの `fetch` がブラウザに
  ブロックされて「読み込み中…」のまま止まります。** カードが1件も出ないので
  「口コミを見る」ボタンにもたどり着けません。必ず `http://localhost` 経由で
  開いてください
- APIモード（`server.py`）で `/api/courses?year=1` が0件を返す既知の不具合に
  遭遇しました。**`HANDOFF.md` に既に記録済み・wang担当・今回の変更とは無関係**
  です。確認中は `state.year = "all"` にするか、学年チップで「すべて」を
  選んでください
- 「口コミを書く」ボタンを常時表示にする指示を受けたとき、送信ボタンの
  `if (!CAN_POST) return;` を直さずにボタンだけ表示すると、**5問答えて
  送信しても何も起きず、答えた内容も見えなくなる**という事故になるところ
  でした（受け皿が無いのに送信ボタンを出さない、という元の設計判断が
  避けていた失敗そのもの）。ボタンの常時表示とセットで、押したときの
  フィードバックも直しています

---

## 2026-08-22 ｜ UI 作り直し v2 を実装した（9タスク・ブランチ上） ｜ wang

### 1. 何が動く状態か

```bash
git checkout feat/wang-redesign-v2
python3 build.py && python3 server.py     # → http://localhost:8000
```

**PC で開くと3カラムになります。** 左：絞り込み／中：一覧／右：詳細。
About ラクハン（`/about`）が増えました。初回だけロゴを筆順で書き出す演出が入ります。

テストは6本、全部通ります。

```bash
for t in web_split tokens layout shell_inject scoring_gate reviews; do python3 tools/test_$t.py; done
```

| コミット | 内容 |
|---|---|
| `refactor:` | index.html から CSS と JS を外出し（スクショ5枚が MD5 一致＝見た目ゼロ変化） |
| `feat:` トークン | 色を「操作色」と「データ目盛り」に分離（旧 B-1 解消） |
| `fix:` 検索窓 | 最上部 → 一覧直上のツールバーへ |
| `feat:` 3カラム | 768 / 1024 / 1440 の3段 |
| `feat:` ページング | 無限スクロール撤去、24件ずつ |
| `feat:` 外殻 | shell.html を build.py が注入。ナビ・GUILD 表記（旧 B-2 解消） |
| `feat:` About | 7節の新ページ |
| `feat:` 演出 | 筆順オープニング＋ヒーロー |
| `test:` | スクショを11枚（4段＋About＋ダーク）へ |

**実測して分かった色の話**（`web/assets/tokens.css` のコメントに残してあります）

- `#DB6209` は明地で **3.35〜3.64:1** しかなく、**小さい文字には使えません**。
  文字用に `--brand-text #A84A06` を分けました
- **白をオレンジの面に載せると 3.64:1** で足りません。`--brand-ink` は白ではなく `#1A1A1A` です。
  ブランド色は変えられないので、載せる文字のほうを変えました
- 条件タグの緑は**作り直し以前から 4.34:1** で足りていませんでした。`--scale-light-text` を分けて解消

### 2. 何をしていないか

- ~~松下さんの合意待ち~~ → **2026-08-22 に合意をもらい、main へマージ・本番反映ずみです。**
  本番 https://rakutan-db.wjy20050815.workers.dev/ で3カラムとオープニング演出が見られます。
  `noindex` は**まだ付いたまま**です（外すのは 8/26。`web/robots.txt` と `web/_headers`）
- **推薦枠（あなたに合うN件）は現状 出ません。** 門（口コミ3件）を越えた科目が0件だからで、
  これは正しい状態です。経路が生きていることは、`scored` な科目を3件でっち上げて確認ずみ
- **About の GUILD 紹介文は最小限**です。メンバーの実名は載せていません（全員の同意が未取得）
- **口コミフォームの URL は `magnificent-scone-0d2071.netlify.app`** を
  `templates/shell.html` と `web/about.html` の2箇所に書いています。変わったら両方直すこと
- **スマホ実機での確認をしていません。** `python3 server.py --host 0.0.0.0` で見てください。
  Playwright の 390px では通っていますが、実機は別です
- `score.py` / 並び順 / 4軸の重みは**一切触っていません**。
  ROADMAP 1章の「おすすめ順を検証ずみ優先に」は**未決定のまま**です

### 3. 次の人が最初にやること

```bash
git checkout feat/wang-redesign-v2 && python3 build.py && python3 server.py
node tools/shots.mjs /tmp/rk    # 11枚。4段＋About＋ダークが見られます
```

松下さんの返事待ち。合意が取れたら PR を出してスクショ差分をチームで見る。

### 4. 踏んだ罠

- **`renderPage` が初回描画でも `scrollIntoView` を呼んでいて、
  ページを開いた瞬間にヘッダが画面外へ流れていました。**
  スクショを撮って初めて気づきました。ページ送りのときだけ動かすよう直しています。
  **「動くはず」と思って書いたコードほど、目で見るまで信用しないこと**
- **`tools/test_web_split.py` が Task5 以降ずっと落ちていました。**
  ページング化で消した `renderMore` をまだ探していたのに、
  そのタスクで別のテストしか流していなかったので気づきませんでした。
  **タスクごとに毎回テストを全部流すこと。** 1本だけ流すと、
  自分が壊した場所以外は見えません
- **日本語の段落で、HTML の改行がそのまま空白として見えていました**
  （「を、 シラバスに」のような隙間）。英語では起きないので気づきにくい。
  `<p>` と `<li>` の中の改行＋字下げは畳んでください
- **`app.js` はワークベンチ専用で、`#list` が無いページでは途中で落ちます。**
  About に読み込ませたら、そこから下（ナビの現在地）が全部動きませんでした。
  ページ共通のものは `web/assets/shell.js` へ置いてあります
- **オープニング演出を横並びにするまで、「ラ」がただの絵に見えていました。**
  縦に積むと「ラ」＋「クハン」が1語に見えず、筆順で書く意味が消えます
- **デプロイ設定がリポジトリのどこにも入っていません。**
  `wrangler.toml` も `.github/workflows/deploy.yml` も無く、`.wrangler/` は空です。
  main への push を Cloudflare 側（ダッシュボード）が拾って建てている、という状態です。
  そのため「新しく増えた `web/assets/*` や `about.html` がちゃんと配られるか」を
  **push するまで確認できませんでした**（結果は全部 200 で問題なし。
  `/about.html` は `/about` へ 307 で寄せられます）。
  設定がダッシュボードにしか無いので、**誰かが消したら復元手順が誰にも分かりません。**
  wrangler の設定をリポジトリに置くことを、公開後の宿題にしてください

---

## 2026-08-22 ｜ UI 作り直し v2 の設計を決めた（実装はまだ0行） ｜ wang

### 1. 何が動く状態か

**コードは1行も変えていません。決まったのは設計です。**

```bash
git checkout feat/wang-redesign-v2
sed -n '/^## 8\./,$p' ROADMAP.md      # 設計の全文（8.0〜8.11）
```

- `ROADMAP.md` に **8章「UI 作り直し v2」** を追加。決定事項8つ、レイアウト段組、
  デザイントークン、ページ構成、一覧のページング、オープニング演出、ファイル構成、検証方法まで
- `CLAUDE.md` の「動かしてはいけない前提」を**2つ書き換え**（下記「踏んだ罠」参照）

**なぜやるか：** PC で開くと 560px の1列のままです。`web/index.html` に
**幅ベースの `@media` が1つも無い**（あるのは `prefers-color-scheme` の2つだけ）。
PC 用のレイアウトはこれまで一度も作られていません。
ラクハンを GUILD の第1号サービスとして外に出すので、ここで土台を作り直します。

**ついでに片づく既知の宿題：** 旧 B-1（主色が2つある）、旧 B-2（フッターに GUILD の記載が無い）。

### 2. 何をしていないか

- 🚨 **松下さんの合意がまだ取れていません。** `web/index.html` は担当表（README 7章）で
  松下さんのファイルです。今回はほぼ全面書き換えになるので、**本人の返事が来るまで着手しません。**
  `feat/matsushita-mobile-ui` は main と差分ゼロなので、コード上の衝突はありません
- **実装は0行。** `web/` は1文字も触っていません
- **About の本文が未執筆。** 構成7節は決めましたが中身はこれから。
  メンバーの実名は載せない方針（全員の同意が取れていないため）
- **「あなたに合う5件」の選定ロジックが未定。**「検証ずみの科目から選ぶ」とだけ決まっています
- **`#DB6209` の明地コントラストを実測していません。** 「オレンジの小さい文字は使わない」で
  回避する方針ですが、数値は実装時に測ります（暗地は 5.1:1 と既存コメントに記録あり）
- **本一覧の並び順は触りません。** ROADMAP 1章の「おすすめ順を検証ずみ優先に」は**未決定のまま**です。
  今回足すのは視覚的に独立した推薦枠だけで、並び順の決定を先取りしていません

### 3. 次の人が最初にやること

```bash
git checkout feat/wang-redesign-v2 && sed -n '/^## 8\./,$p' ROADMAP.md
```

読んだうえで、**松下さんへの依頼（Discord）の返事を待つ。** 合意が取れてから実装計画を作ります。

### 4. 踏んだ罠

- **`CLAUDE.md` の前提を読んだまま作業すると、PC 対応そのものが規約違反に見えます。**
  「モバイルファースト ―― 履修登録はスマホでやる。**PCで綺麗でも意味がない**」と書いてありました。
  前半は正しいが後半は間違い。**先に前提のほうを直しました。**
  規約に合わない作業をするときは、黙って破らずに規約を直すこと
- **実装が自分の規約を破っていました。** 「空の検索窓を最上部に置かない」と `CLAUDE.md` にあるのに、
  `web/index.html` の `.wrap` の**先頭**が検索窓でした。今回あわせて直します
  （消さずに、一覧直上のツールバーへ移す。具体的な科目名で調べたい人は実在するため）
- **`tools/shots.mjs` は22日間ずっと 1280px の PC スクショを撮っていました。**
  「PC が 560px の縦棒」は毎 PR の画像に写っていたのに、誰も壊れていると言わなかったので直りませんでした。
  **スクショを撮ることと、それを見て指摘することは別の作業です**

---

## 2026-08-21（12） ｜ 口コミが採点に効き始める人数の門を入れた（3件） ｜ wang

### 1. 何が動く状態か

```bash
python3 tools/test_scoring_gate.py    # 21件 通過
python3 build.py
```

**1件の口コミで総合値が半分になっていたのを止めました。**
実測: 「力学詳論I」が1人の回答で **78.0 → 41.6（拘束は軽い → やや重め）**。
テストの難易度は load に最大44点効くので、証言1本が総合値の半分を左右します。

方針（8/21）: **いまの我々に大量の口コミを集める力は無い**（全1,112科目に対し
36件、1科目あたり最大3件）。だから採点で薄く効かせるのではなく、
**数字には触れず「口コミがあります、中身を見て自分で判断してください」と出す。**
判断を学生に返します。

- `reviews.MIN_FOR_SCORING = 3` ―― 門。集まってきたら**上げる方向で**見直す
- `c.reviews.scored` が False の間、`score.py` は口コミを一切読まない
  （テスト難易度・持ち込み可否・レポート語数の3つとも）
- **表示は今まで通り全部出ます。** 件数・数値・一言・1件ずつ、全部。
  消えるのは採点への影響だけ
- 重複は人数に数えません（`n_distinct`）。1人が3回送っても3人分にはならない。
  実際 135851 は3件→実質1人、135581 は2件→実質1人でした

`needs_review: true` と band「拘束は軽い」は既存の仕組みで、そのまま使っています。
試験軸の根拠欄に「口コミN件あり ― 人数が足りず数字には未反映」が出ます。

### 2. 何をしていないか ―― 🚨 ここを読まずに公開しないでください

- 🚨 **門の副作用で、12科目が「前より軽く見える」ようになりました。**
  「力学詳論I」は 41.6 → **73.5 に戻ります**。1人が「テスト難しい（6/10）」と
  言っているのに、人数が足りないので数字に入らないためです。
  band は「拘束は軽い」（＝「軽め」とは言っていない）、`needs_review` も
  立っていますが、**「とにかく軽い」で並べ替えると上位に来ます。**
  → **カード上の「口コミを確認して」の出し方が弱いと、この方針は事故になります。**
     松下さんへの依頼で最優先にしてあります
- 門を越えた科目は**現時点で0件**です。つまり今この瞬間、口コミは採点に
  1ミリも効いていません。これは意図した状態です
- 3という数字に強い根拠はありません。2だと1組の食い違いで平均が真ん中に
  寄るだけ、という理由で3にしています。運用しながら見直してください
- `score.py` の重み・軸そのものは触っていません。門を足しただけです

### 3. 次の人が最初に打つコマンド

```bash
git checkout feat/kuchikomi-panel && python3 build.py
python3 tools/test_scoring_gate.py && python3 tools/test_reviews.py
```

### 4. 踏んだ罠

- **`reviews.agg.json` を焼き直す必要があります。** `scored` / `n_distinct` が
  入ったので、古い agg を持っている人（生データ無しの人）は門が効きません。
  `python3 -c "import reviews; reviews.dump_agg(reviews.aggregate(reviews.load()))"`
- **門を `n` で判定しないこと。** 重複投稿が実在するので `n_distinct` で見ます。
  `n` で見ると、同じ人が3回送るだけで門が開きます

---

## 2026-08-21（11） ｜ 口コミを1件ずつ読める形にした（データ側）／投稿フォームのキー不一致を直した ｜ wang

科目カードの中に集計値と一言を全部積む今の形は、件数が増えると破綻します。
「口コミを見る」で1件ずつ読む詳細パネルに移すことにしました。
**この回はデータ側だけです。画面（`web/index.html`）は松下さんに渡します。**

### 1. 何が動く状態か

```bash
python3 tools/test_reviews.py     # 25件 通過
python3 build.py                  # web/data/reviews.built.json が出る
python3 server.py --port 8000     # /data/reviews.built.json が同じ形で返る
```

**① 口コミ1件ずつを別ファイルに焼くようにした** ―― `web/data/reviews.built.json`

```json
{"135851": [
  {"taken_year":2026, "taken_year_before":false,
   "attendance":2, "in_class":2, "out_class":null,
   "exam_hard10":null, "exam_bring":null, "report_words":null,
   "note":"…"}
]}
```

新しい順に並べて渡します（画面側でのソートは不要）。7.0KB／32科目。

`courses.built.json` に混ぜなかったのは、あれが1,614KBあって絞り込みのたびに
全件なめているからです。**件数に比例して伸びるものをそこに置かない。**
詳細パネルを最初に開いた時だけ取りに行けば足ります。

`server.py` も**同じURL** `/data/reviews.built.json` で返します。画面側が
「APIモードならこっち、静的ならあっち」と分岐しなくて済むように。
分岐を作ると、片方でしか再現しないバグの置き場所ができます。

**② 平均が消していた「意見の食い違い」を拾うようにした** ―― `c.reviews.conflicts`

出席「なし」と「毎回」の平均は「たまに」です。**誰も経験していない値**が出ます。
CLAUDE.md が禁じている「単一の数字に潰す」そのものでした。
割れた項目名を `conflicts: ["attendance"]` として集計に添えます。平均は今まで通り
出るので**採点は1ミリも変わりません**。画面はここに⚠を出してください。

しきい値は「隣り合う回答は割れとしない」で引いています（`reviews.py` の `_SPREAD`）。
3段階は両端が揃ったときだけ、10段階の難易度は4以上開いたときだけ。1段の違いまで
拾うと、複数件ある科目のほとんどに⚠が付いて意味を失います。

**③ 🚨 投稿フォームのキーが集計と一致していなかったのを直した**

```
server.py が保存していたキー : attendance / workload / grading
reviews.py が読んでいたキー  : attendance / in_class / out_class / exam_hard10
```

**サイトのフォームから入った口コミは、attendance と note 以外まるごと
集計から落ちていました。** テストの難易度（一番効く軸）ごと消えます。
`CAN_POST=false` で投稿口が閉じていたので露見していなかっただけで、
D1 を繋いだ瞬間に事故になる状態でした。

`workload`（課題の量）と `grading`（成績の付き方）は**捨てました**。前者は
`in_class`／`out_class` の2軸に対応が付かず、後者は正典側に該当項目がありません。
無理に寄せると「聞いていないことを答えたことにする」ことになります。
**フォーム側を正典（＝しゅんやさんのフォーム＝`data/reviews.json`）に合わせます。**

**④ 受講年（`taken_year`）を持つようにした**

口コミが増えたとき、学生が最初に知りたいのは「これは何年の話か」です。
2023年の「過去問が出回ってる」は2026年には成り立ちません。
既存36件は**全て 2026 として backfill 済み**（8/18-19 に集めた分なので確実）。

### 2. 何をしていないか

- 🚨 **`web/index.html` は1行も触っていません。** 詳細パネル・カードの分割・
  フォームの5問目・⚠の表示、全て松下さん待ちです。今の画面は今まで通り動きます
  （smoke 静的／API 両方 ✓）
- 🚨 **APIモードで投稿ボタンを押すと今は失敗します。** フォームが旧キーを送るので
  サーバが 400 で弾きます。松下さんがフォームを直すまでこのままです。
  **静的配信（本番）は `CAN_POST=false` なので影響ゼロ。** 黙って2項目捨てる
  以前の挙動より、見えて失敗する方が正しいと判断しました
- **⚠が実データで確認できません。** 複数件ある科目は3つだけ（135581／135327／
  135851）で、どれも割れていません。松下さんは `data/reviews.json` に手で
  食い違う行を足して確認してください
- **重複投稿・スパム対策なし。** D1 待ち
- **`口コミ1件で相性が出る` 問題は放置。** `score.py` が1件でも `exam_hard` が
  入れば総合値を出します。1人の証言で「軽め」が付くのは件数が増えると危ういですが、
  採点の正本を触る話なので今回は分離しました
- **通報の飛び先が無い。** Google フォームを誰かが作る必要があります

### 3. 次の人が最初に打つコマンド

松下さん（`web/index.html`）:

```bash
git fetch && git checkout feat/kuchikomi-panel
python3 build.py
python3 -m http.server 8140 -d web    # → localhost:8140（静的＝本番と同じ）
curl -s localhost:8140/data/reviews.built.json | head -c 400   # 受け取る形
python3 tools/test_reviews.py         # データ側を触ったら必ず
```

やることの一覧は Discord に投げた依頼を見てください。優先順は
パネル本体 → カードの分割 → 5問目 → ⚠ → 受講年の表示 → URL反映 → 通報 → 0件。

### 4. 踏んだ罠

- **`at` を "2026-08-18" に正規化しかけた。** `tools/ingest_reviews.py` の重複判定
  キーが `(course_id, at, note)` なので、書き換えると次のインジェストで36件が
  全部「新しい行」として重複します。**`at` は触らないこと。**
  そもそも投稿日≠受講時期なので、公開形には `at` を入れていません
- **`data/reviews.json` は .gitignore です。** backfill した `taken_year` は
  **自分の手元にしかありません。** 古いコピーで `build.py` を回すと受講年が
  黙って消えます。気付けるよう build.py が警告を出すようにしました：
  `⚠ 受講年が入っていない口コミ N 件`。**これが出たら焼かずに止めてください**
- **`191xxx` の8科目分の口コミが宙に浮いています**（191169／191265／191289／
  191330／191469／191610／191731／191872）。`courses.json` にこのID帯が丸ごと
  無く、画面には出しようがありません。**散発的な誤番号ではなくID帯ごと欠けている**
  ので、取得側の穴だと思います → 政岡さん
- **135851 の3件が1バイト違わず同一です**（同日08-19・全項目一致・一言なし）。
  `ingest_reviews.py` の重複判定は**既存データとしか比べておらず、同じ取り込み
  バッチの中の重複を見ていません**（105行目）。同じ回答が3人から来ただけの
  可能性もあるので**消していません。しゅんやさんにフォームの生ログの確認を
  お願いしたい。** 現状「口コミ3件」と表示され、パネルには同じカードが3枚並びます
## 2026-08-21 ｜ 口コミを持っていない人でも再現できるようにした＋未決事項の棚卸し ｜ wang

### 1. 何が動く状態か

**口コミの生データを持っていない人でも、wang と同じ数字が出せます。**

```bash
git pull && python3 build.py     # 口コミの生データは要りません
```

`data/reviews.json`（生データ・gitignore）が無くても
`data/reviews.agg.json`（集約ずみ・追跡する）から同じ結果になります。
**両者から作った `built.json` が sha256 まで一致することを確認ずみ。**

### 2. 直した問題（実際に再現した）

`data/reviews.json` は gitignore なので、**取り込んだ本人以外が `build.py` を
流すと、口コミ入りの `built.json` を口コミ抜きで黙って上書きしていました。**

```
口コミが載った科目  24 → 0
判定できた科目     558 → 555
警告              なし
```

3段構え：① 集約ずみを追跡する（中身は `built.json` に載せているものと同じ）
② `reviews.resolve()` が出どころを決める（生データ → 無ければ集約）
③ それでも0件になるなら **`build.py` が中止する**（`--allow-no-reviews` で強行可）

⚠️ `dump_agg()` で `sort_keys=True` を使うとキー順だけ変わり、
「中身は同じなのに差分が出る」状態になります。使わないこと。

### 3. 次の人が最初に打つコマンド

```bash
git checkout main && git pull && python3 build.py
node tools/smoke.mjs http://localhost:8140     # 静的
```

---

## 🔴 未決事項（ここから再開する）

**公開まであと5日（8/26）／履修登録まで12日（9/2）。**

### A. いますぐ判断が要るもの

**A-1. 学則に触れうる口コミ3件が本番で公開中**

```
135327  誰かに出席カードの記入頼めば行かなくていいです   ← 代返
135316  オープンチャットに入れば勝ち確です              ← 答案の共有
134157  他の学部の問題入手出来れば簡単
```

8/21 14:25 の PR #20 マージで本番に出ました。`noindex` 中かつ未宣伝なので
見た人はまだ少ないはずですが、**公開リポジトリの git 履歴には既に残っています。**

**学生団体が運営するサイトにこれを載せるのは、大学から止められる典型例です。**
取り下げる場合は `data/reviews.json` の該当行に `"publish": false` を立てるだけ
（`reviews.py` が対応ずみ）。**本文だけ落ち、件数と数値は採点に効いたまま**です
――「その口コミが無かったこと」にはしません。

**A-2. 口コミが36件。判定線は100件**

ROADMAP v6 の 8/25 Go/No-Go は「口コミ100件以上」。いま36件。
残り5日。**催す・基準を下げる・公開を遅らせる のどれか。**

**A-3. 語学科目がデータベースに1件も無い**

口コミ36件のうち**8件（25%）が語学**で挂けられていません（`191xxx` 台）。
共通教育（所属 `0:13`）ではなく別の所属。**1年生の必修の多くが語学なので、
穴としては学年の次に大きい。** 取り方は `scrape/years.py` と同じ要領でいけます。

### B. 決まっていない設計判断

**B-1. サイト全体のアクセント色が緑のまま**
ロゴは `#DB6209`（ブランドオレンジ）、UIは `--go` `#0e7c66`（緑）。
主色が2つある状態。`--go` を差し替えれば全部変わる（14箇所）。

**B-2. フッターに GUILD の記載が無い**
ブランド資料では **Timeline資料のレッドライン「学生団体であることを明記」**
への対応として、フッター／About に「学生団体 GUILD が運営しています」を出す、
と決まっています。**いま入っていません。公開前に必須。**

**B-3. ブランド資料（rk-plan）と実装がズレている**
資料は「濃色の上ではマークも白抜き」「lockup は横並び」ですが、
実装は「濃色帯・縦組み・ラだけオレンジ・文字は白」です。
**実装のほうが後の決定**なので、資料を追従させないと第2の「v4 過期PDF」になります。

### C. 人に投げてある・返事待ち

| | 状態 |
|---|---|
| **しゅんや** 口コミの追加収集 | 36件で止まっている。フォーム自体は動いている |
| **笠井 → きむら** LINEチャネル | 最終ライン 8/19 を過ぎたまま音沙汰なし |
| **きむら** `preset_top` の構造変更 | 学年が1段入った（`preset_top["1"][プリセット名]`）。**既定は "1"**。伝わっているか未確認 |
| **松下** `web/index.html` | wang が何度も触っています（FAB・学年チップ・ロゴ）。見た目の調整は本人待ち |
| **政岡** データ品質チェック | 8/20 に指摘あり、対応ずみ（PR #16） |

### D. 覚えておくこと

- **8/26 公開当日、最初にやること**: `web/robots.txt` を削除し、
  `web/_headers` の `X-Robots-Tag` の行を消す。**忘れると検索に一切載りません。**
- `parse.py` を流し直すと `eligible_years` が消えます。流したら `scrape/years.py` も。
- サイト内の4タップ投稿フォーム（`server.py` の `POST /api/reviews`）は
  実際に使っているフォームと設問が違います（3問 vs 6問）。

---

## 2026-08-20（10） ｜ 口コミが「絞り込めるのに中身が見えない」のを直した ｜ wang

### 1. 何が動く状態か

`web/index.html` は `c.reviews` を**一度も表示していませんでした**。使っていたのは
絞り込みの判定（`口コミあり`）と投稿の POST だけです。だから「口コミあり」で24件に
絞れるのに、絞った先のカードは他の科目と見た目が同じでした。

```bash
python3 build.py
python3 -m http.server 8140 -d web     # → localhost:8140
```

**足したもの2つ**

- **カード頭に「口コミ N件」のバッジ** ―― 絞り込んだ結果が一目で分かる
- **詳細を開くと「口コミ」ブロック** ―― 出席／授業中の課題／授業外の課題／
  テストの難易度（x/10）／持ち込み／レポートの語数、そして**一言**

**一言（本文）も公開するように方針を変えました。** それまで `build.py` が
`courses.built.json` から `notes` を落としていたので、本文はサイトに一切
届いていませんでした。数字だけでは「なぜ楽なのか」が伝わらず、口コミの一番効く
部分（「理解はしないときついです」など）が学生に見えていませんでした。

現在: 24科目・**一言15件**が公開されます（20件のうち、共通教育に無い科目ぶん5件は
載る先が無いため）。

### 2. 何をしていないか ―― ここが一番大事

- 🚨 **審査（censorship）は入れない、という判断です（2026-08-20）。いま20件すべて
  そのまま出ます。** 一度 `publish: false` で1件止めた状態にしましたが、方針として
  外しました。
  **止める口だけは残してあります** ―― `data/reviews.json` の行に `"publish": false` を
  足すと本文だけ落ちます（既定は載せる）。止めても行は残るので、その口コミの出席や
  テスト難易度は件数にも採点にも効き続けます。使うかどうかは運用の判断。
- **20件すべてに目を通しました。教員名への言及は0件です**（README 5章の禁止事項2）。
  持ち込み可の科目で「持ち込み用紙に丸写し」は合法、「レポートを通じてテスト問題を
  教えてくれる」は教員側の行為なので、どちらも問題なしと判断しています。
- **ただし1件、性質が違うものが出ます。** 135327 の
  「誰かに出席カードの記入頼めば行かなくていいです」は**代返の指南**です。
  学生団体が運営する公開サイトに載る以上、大学から止められうる種類のものだという
  認識だけは残しておきます（`CLAUDE.md` の「過去問そのものは載せない」と同じ族）。
  **止めない判断をしたのは wang です。** 後で問題になったときにこの行を見ればよいように、
  判断そのものを記録として置いておきます。
- ⚠️ **投稿フォームに「教員個人への言及を書かないでください」の注意書きがまだありません。**
  README 5章の禁止事項2が要求しているものです。**本文を公開するようになった以上、
  投稿を開ける前に必ず入れてください。** シートの説明文は PR #18 が同じ行を
  触っているので、コンフリクトを避けてこちらでは入れていません。**#18 に足すのが筋です。**
- **審査は人の目だけです。** NGワードも通報導線もありません。36件だから読めただけで、
  400件になったら回りません。
- 語学科目など**共通教育に無い科目の口コミ（5件）は表示されません**。科目データが
  無いので載る先がないだけで、`reviews.json` には残っています。

### 3. 次の人が最初に打つコマンド

```bash
git checkout feat/wang-review-display && python3 build.py
python3 -m http.server 8140 -d web
# → 「口コミ」枠で絞る →「力学詳論I」を開く
```

**いまは1件も止めていません。** 将来止めたくなったら `data/reviews.json` の該当行に
`"publish": false` を足して `python3 build.py` を流し直すだけです。

### 4. 踏んだ罠

- **`data/reviews.json` は gitignore です。** つまり `publish: false` を将来使っても、
  **その審査結果は git に乗りません。** ファイルを持っている人（いまは wang と政岡さん）が
  build.py を流したときだけ効き、**別の人が流すと止めたはずの本文が出ます。**
  審査を始めるなら、まず結果の持ち方を決めること。いまは審査していないので実害はありません。
- **公開した本文は git 履歴に永久に残ります。** `courses.built.json` は追跡対象で、
  リポジトリは public です。**後から消しても履歴からは消えません。** 本文を出す判断は
  一度きりで取り消せない、という前提で扱うこと。
- **`n` と一言の数は一致しません。** 本文を止めても件数は残る設計なので、
  「口コミ2件」なのに一言が1件、という表示は正常です。
- 画面の集計値は**複数件なら平均**です（出席1.5なら「たまに」寄り）。
  1件のときだけその1件の値そのものになります。

---

## 2026-08-20（7） ｜ 絞り込みに「口コミあり」を足した ｜ wang

### 1. 何が動く状態か

絞り込みに **「口コミあり」** が増えました。現在 **24件**。API・静的サイトの
どちらでも同じ数字が出ます。

**置き場所は「条件」ではなく、その下の新しい「口コミ」枠です。**
「条件」は科目の属性（出席なし・持ち込み可…）を並べる場所で、「口コミあり」は
**データの出所**の話なので種類が違います。同じ列に混ぜると、学生には
「出席なしの隣にある、もう1つの科目の特徴」に見えてしまいます。

```bash
python3 server.py                                  # → localhost:8000
python3 -m http.server 8140 -d web                 # → 静的（Cloudflare相当）
node tools/smoke.mjs http://localhost:8140         # コンソールエラーなしを確認済み
```

判定は `reviews.n > 0`。口コミが1件でも入っている科目だけが残ります。
KOAN から取れない5つ（定員／レポート本数／字数／時間外学習／毎回小テスト）が
埋まっているのはこの科目だけなので、**「シラバスの形だけで出した数字」と
「人が確認した数字」を学生が区別できる**ようになります。

ブラウザで実際にチップを押して確認しました（1015件 → 24件、コンソールエラーなし）。
API側の facet と静的側の facet が全チップで一致することも確認済み
（`出席なし0 / レポートのみ0 / 持ち込み可4 / 1限以外881 / 集中講義0 / 小テストなし755 / 口コミあり24`）。

### 2. 何をしていないか

- ⚠️ **`web/index.html` を触りました（松下さんの担当ファイル）。** 足したのは
  `CONDITIONS` の1行だけです。**このオブジェクトは `server.py` の `CONDITIONS` と
  同じ内容でなければならず、ファイル内のコメントにも「片方だけ足さないこと」と
  書いてあるため、server.py 側だけ足すと静的サイトでチップが機能しません。**
  松下さん、消したい・書き方を変えたい場合は遠慮なく言ってください。
  チップのHTML・CSS・並び順のロジックには一切触れていません（チップは
  `META.conditions` から自動生成されるので、追加のUI実装は不要でした）。
- 見出しは「口コミ」＋サブ「シラバスの形だけで出した数字か、人が確認した数字か」に
  しました。**`.bar`（件数と並び替えの行）に置く案も考えましたが採りませんでした** ――
  あの行は「結果の見せ方」で、これは「どの結果を出すか」なので性質が違うのと、
  390px 幅だと件数＋トグル＋並び替えセレクトで横が詰まるためです。
  CSS は既存の `.chips` / `.chip` をそのまま使っていて、**新しいスタイルは1行も
  足していません**（松下さんが後から見た目を変えるときに邪魔をしないため）。
- `/api/openapi.json` に `cond` パラメータの記述がそもそもありません（今回とは
  無関係の既存の抜けです）。触っていません。

### 3. 次の人が最初に打つコマンド

```bash
git fetch && git checkout feat/wang-cond-reviews
python3 -m http.server 8140 -d web &
node tools/smoke.mjs http://localhost:8140
```

口コミが増えたら件数も自動で増えます（`build.py` が `data/reviews.json` を
読んで焼くので、口コミ追加後は `python3 build.py` を流し直すこと）。

### 4. 踏んだ罠

- **`CONDITIONS` は `server.py` と `web/index.html` の2箇所にあります。**
  片方だけ足すと、API モードでは動くのに Cloudflare 上の本番（静的モード）では
  チップが出ない、という気づきにくい壊れ方をします。`web/index.html` 側の
  コメントにもその旨が書いてあります。
- **チップ自体は `META.conditions` から自動生成されます**（`#conds` / `#trust` は
  空の `<div>` で、中身は JS が描く）。条件を1つ足すのに必要なのは
  `server.py` と `web/index.html` の `CONDITIONS` に1行ずつだけです。
  どちらの枠に出すかは `web/index.html` の `TRUST_CONDS` に名前を入れるかで決まります
  ―― **`CONDITIONS` から抜いてはいけません**。抜くと `cond=` の値として
  API が受け付けなくなり、API モードで絞り込みが効かなくなります。

---

## 2026-08-20（6） ｜ 未分類の評価方法を拾えるようにした ｜ wang

政岡さんの「データ品質チェック 8/20分」への対応です。**指摘された数字はこちらでも
全部そのまま再現しました**（評価割合が欠けたまま点数が出ている科目 21件、うち
おすすめ11件、合計が100%未満 65件）。対応しました。

### 1. 何が動く状態か

```bash
python3 tools/rebucket.py && python3 build.py
```

これで `web/data/courses.built.json` が作り直されます（このブランチには結果もコミット済み）。

**何が変わったか**

| | before | after |
|---|---|---|
| 振り分けられない評価方法名 | 61種類・延べ74箇所（64科目） | **0** |
| 評価割合が100%未満なのに点数が出ている科目 | **21件**（うちおすすめ11件） | **0件** |
| 判定できた科目 | 560 | **554**（−6） |
| 1年生おすすめの母集合 | 132 | 133 |

**点数が上がった科目は0件です。** ズレが「実際より楽に見える」方向にだけ出ていた、
という政岡さんの見立てのとおりでした。影響を受けたのは65科目だけで、
残り1,047科目の採点結果は1ビットも動いていません（差分で確認済み）。

政岡さんが挙げたおすすめ11件のうち **6件がおすすめから外れ**、5件は点数が下がって残りました。

```
93.5 → 情報不足   【人文】日本語・日本文化を考えるB     作問・投稿・発問・解説 50%
89.7 → 情報不足   【社会】政治の世界                （※後述。原因が別）
89.0 → 情報不足   学問への扉（かけひきの科学）        成果物 50%・文献紹介 30%
89.0 → 情報不足   学問への扉（ものづくり＆ロボコン初級） 取組の姿勢 40% ほか
89.5 → 73.4      【総合】共生学の話題               授業後のコメントシート 40%
74.4 → 60.2      【社会】現代文化論                 リフレクションシート 30%
94.1 → 82.4      【自然】生命科学の世界              毎回のノート 40%
93.5 → 82.5      【人文】欧米の文化と社会を知るF      各回コメントシート 50%
90.8 → 87.4      【人文】欧米の政治・経済事情         各回のコメントシート 30%
90.8 → 87.4      【社会】マクロ経済学の考え方         練習問題 30%
89.5 → 88.3      統計学Ｃ-II                       対面での演習 20%
```

逆に1件、**新たに判定できるようになりました**：学問への扉（持続可能な開発のための経済学）
= 50.5「やや重め」。

**やったことは2つです。**

**① `METHOD_RULES` に2ルール追加**（`scrape/parse.py`）。61種類すべてを
attendance 42／report 19 に振り分けます。**既存ルールの後ろに足したので、
今まで分類できていた152種類の行き先は1件も変わっていません**（旧ルールと突き合わせて確認済み）。

**② 欠けたまま採点しないようにした**（`score.py`、`EVAL_TOTAL_MIN = 99.9`）。
成績評価の内訳の合計が100%に届かない科目には総合値を出さず「情報不足」にします。
`COVERAGE_MIN`（4軸のうちいくつ測れたか）とは別物で、**こちらは「軸の重み自体が
正しいか」**を見ています。あわせて、落とした項目を捨てずに
`eval_unclassified` に名前と%を残すようにしました（`courses.built.json` にも入ります）。

**②が本体です。** ①だけだと、KOAN に新しい書き方が出てきた瞬間に同じ事故が
また静かに起きます。②があれば、次からは「点数が出ない」という**見える形**で止まります。

### 2. 何をしていないか

- **`137135【社会】政治の世界` の原因が未確定です。** これだけ他の20件と原因が違います。
  `eval_raw` が `{期末試験: 80, 視聴覚資料についての小レポート: 10}` で
  **合計90%**、つまり振り分けの問題ではなく **KOAN の表そのものが90%なのか、
  `grading()` が行を1つ取りこぼしているのか**のどちらかです。
  `data/raw/detail/137135.html` はこちらの手元に無い（gitignore）ので確認できていません。
  **政岡さん、この1件だけ実物のシラバスと突き合わせてもらえますか。**
  いまは②の効果で「情報不足」になっているので、公開しても嘘は出ません。
- **61種類の振り分け先は、こちらの判断です。レビューを受けていません。**
  迷ったのは次の4つ。おかしいと思ったら言ってください。
  - `練習問題` → attendance（毎回提出の想定。課題＝report とも読める）
  - `作問・投稿・発問・解説` → report（成果物と読んだ。毎回投稿なら attendance）
  - `プログラミングの実施` → report（授業内実施なら attendance）
  - `感想文`（数回に一度実施） → attendance
- **画面での見え方は確認していません。** `web/index.html` は松下さん担当なので触っていません。
  確認したのは API（`/api/courses/137135` が `情報不足` を返すこと）と静的JSONの数字までです。
- 口コミ由来の項目（`reviews`）には一切触っていません。

### 3. 次の人が最初に打つコマンド

**政岡さん（`data/raw/` を持っている人）** ―― こちらの `tools/rebucket.py` ではなく、
本筋の方を流してください。結果は同じになるはずです。

```bash
git fetch && git checkout feat/wang-eval-unclassified
python3 scrape/parse.py && python3 scrape/years.py && python3 build.py
git diff --stat web/data/courses.built.json     # 差分が出なければ一致
```

最後に「振り分けられなかった評価方法」の一覧が**空で出ること**を確認してください。

**もう一度品質チェックを回すなら**、確認してほしいのはこの2つです。

```bash
python3 - <<'EOF'
import json
d=json.load(open("web/data/courses.built.json",encoding="utf-8"))
MIN=80.0   # score.py の EVAL_TOTAL_MIN と同じ値にすること
bad=[c for c in d["courses"] if c.get("eval_ratio")
     and sum(c["eval_ratio"].values())<MIN and c["rakutan"]["overall"] is not None]
left=[c for c in d["courses"] if c.get("eval_unclassified")]
print("大きく欠けたまま点数が出ている:", len(bad), "件（0であること）")
print("振り分けられない項目が残る:", len(left), "件（0であること）")
print("内訳が100%に満たない科目:", [(c["id"], c["rakutan"]["eval_captured"])
      for c in d["courses"] if (c["rakutan"]["eval_captured"] or 100) < 99.9])
EOF
```

### 4. 踏んだ罠

- **追加ルールは必ず `METHOD_RULES` の末尾に置くこと。** `bucket_of()` は最初に
  当たったルールで確定するので、先頭に入れると「小テストは試験より先に判定する」
  という既存の順序依存が壊れます。末尾に足す限り既存の分類は動きません。
- **`scrape/parse.py` を流し直すと `eligible_years` が消えます**（parse.py の docstring）。
  `scrape/years.py` を続けて流す必要があり、KOAN をもう一度叩くことになります。
  `data/raw/` は gitignore なので**持っていない人はそもそも parse.py を実行できません**。
  そのために `tools/rebucket.py`（`eval_raw` から振り分けだけやり直す）を足しました。
  振り分けの規則は `scrape.parse.bucket_of` を import して使っているので、正本は1つのままです。
- **「61種類を分類しても判定は 543→546（+3件）」という以前の数字を、
  やらない理由に使わないこと。** あれは「新しく判定できるようになる科目の数」で、
  今回のは「すでに判定されているが数字が間違っている科目の数」です。別の軸です。
  実際、今回の対応で判定できる科目は **560→554 と6件減りました**。
  README の「欠損を平均で埋めない」に照らせば、この −6 は正しい方向の −6 です。
- **`COVERAGE_MIN` と `EVAL_TOTAL_MIN` を混同しないこと。** 前者は「4軸のうち
  いくつ測れたか」、後者は「その軸の重みが実物と合っているか」。
  今回の21件は `COVERAGE_MIN` を**通過していました**（coverage は足りていた）。
  重みの元になる `eval_ratio` の方が間違っていたので、前者だけでは止まりません。
- **`match()` の「口コミが1件入ると出ます」は嘘になる場合があります。** 内訳が
  欠けている科目は口コミでは直らない（シラバス側の問題）ので、文言を分けました。

### 追記（同日）── しきい値を 100% ではなく 80% にした

上の②を入れた直後、`EVAL_TOTAL_MIN` を **99.9 → 80.0** に緩めました。
`137135【社会】政治の世界`（内訳の合計が90%）は**判定を出します**。

**理由。** 軸の重みは残った内訳から正規化して決まる（`dynamic_weights`）ので、
90% 読めていれば科目の形はもう決まっています。残り10%がどの軸に乗っても
順位はほとんど動きません。1割の不足で判定ごと捨てるのはやり過ぎでした。
実際に害があったのは **20〜70% しか読めていない**科目に 89.0（かなり楽）が
付いて1年生のおすすめに載っていた方で、そこは 80% のしきい値でも止まります。

**影響は1科目だけです**（口コミ36件を取り込んだ現在の main と比較）。

```
137135 【社会】政治の世界   情報不足 → 89.7「拘束は軽い」  captured 90%
判定できた科目             557 → 558
1年おすすめ                133 → 133（政治の世界が入り、宇宙地球科学IIが100位から押し出された）
```

`eval_raw` の合計が100%未満なのは **1,112件中この1件だけ**なので、
しきい値を80にしても他の科目には一切触りません（差分で確認済み）。

なお この科目は 期末試験80% ＋ 小レポート10% で、**レポート中心ではなく試験中心**です。
それでも「軽め」ではなく **「拘束は軽い」** が付きます ―― 試験の難しさは
KOAN に書いていないので断言しない、という既存の `pending` の扱いがそのまま効いています。

**これに伴い、上の「2. 何をしていないか」の 137135 の件を下げます。** 判定は
出るようになったので、政岡さんへのお願いは **「急ぎではないが、`grading()` が行を
取りこぼしていないかだけ実物と突き合わせてほしい」** に変わります。取りこぼしなら
他の科目にも出うるパーサのバグ、KOAN の表が本当に90%ならこのままで問題ありません。

---

## 2026-08-20 ｜ 口コミを初めて採点に流した ｜ wang

### 1. 何が動く状態か

**実データの口コミ36件が入りました。24科目に反映されています。**

```bash
python3 tools/ingest_reviews.py <フォームの書き出し.tsv>   # data/reviews.json に取り込む
python3 build.py                                        # 採点し直す
```

### 2. 一番大事なこと ── 口コミは実際に判定をひっくり返した

```
力学詳論I    78.0「拘束は軽い」 →  41.6「やや重め」   難易度 8/10
統計学Ｃ-I   74.4「拘束は軽い」 →  55.4「標準」      難易度 7/10
化学基礎論Ａ  86.9「拘束は軽い」 →  77.9「軽め」      難易度 2/10
```

力学詳論I の口コミは「**理解はしないときついです**」。
**シラバスだけでは 78点で1年生に薦めていた科目です。** 口コミ1件で止まりました。
「テストの形は軽いが難しさは未検証」を `拘束は軽い` として保留しておいた判断が、
実データで正しかったことになります。

判定できた科目 554 → 557、うち3件は「情報不足」から抜けました。

### 3. これまで繋がっていなかった配線

**`data/reviews.json` は書かれるだけで、一度も読み戻されていませんでした。**
`score.py` は `course["reviews"]` を見る作りなのに、それを入れるコードが
どこにも無く、口コミ→採点の経路は最初から通っていません。

`reviews.py` を追加して、そこに集約と合流を閉じ込めました。
`build.py` と `server.py` の**両方**で、採点の前に合流させています
（順番が逆だと反映されない。片方だけだと2モードで数字がズレる）。

フォームの10段階（1:簡単〜10:難しい）は `score.py` の `exam_hard`（0〜2）に
換算しています。**シラバスに書いてある事実は口コミで上書きしません。**
口コミが埋めるのは「シラバスに載っていないもの」だけです。

### 4. 決めてほしいこと・気づいたこと

**① 語学科目がデータベースに1件も入っていません。**
口コミ36件のうち**8件（25%）が語学**で、時間割コードは `191xxx` 台。
これは共通教育（所属 `0:13`）ではなく別の所属です。
**1年生の必修の多くが語学なので、穴としては学年の次に大きい。**

**② 口コミの本文は公開物に入れていません。**
`web/data/courses.built.json` には件数と難易度だけを載せ、`notes` は落としています。
理由は下の③。載せるかどうかは判断が要ります。

**③ 内容に問題のある口コミが混じっています。**
```
「誰かに出席カードの記入頼めば行かなくていいです」   ← 代返
「オープンチャットに入れば勝ち確です」              ← 答案の共有
「他の学部の問題入手出来れば簡単」
```
**学生団体が公開するサイトにこれを載せるのは、大学から止められる典型例です。**
採点には影響しません（本文は数値化していない）が、**公開前に方針が要ります。**

**④ `data/reviews.json` は gitignore されています。**
つまり**このファイルを持っている人しか再ビルドできません。**
いま本番の数字を出せるのは wang のPCだけです。運用として要検討。

**⑤ サイト内の4タップ投稿フォームは、実際のフォームと設問が違います。**
`server.py` の `POST /api/reviews` は attendance/workload/grading の3問ですが、
実際に使っているフォームは出席・授業中課題・授業外課題・テスト（持込・難易度）・
レポート（語数）の6問です。**サイト内投稿を作るときは実フォームに合わせること。**

---

## 2026-08-18（5） ｜ ロゴを入れた ｜ wang

### 1. 何が動く状態か

ヘッダがテキストの「ラクハン」から**ロゴ（マーク＋ロゴタイプ）**になりました。
**ファビコンも入れました**（それまでは無地でした）。

ブランド案の資料 https://rk-plan-8f3a2c.vercel.app/#s4 に合わせています。

### 2. ブランドの決まりごと（勝手に変えないところ）

- **色は `#DB6209`（ラクハン オレンジ）の単色。グラデーション禁止。**
  阪大公式カラー（青系）を意図的に避けて、**公認誤認のリスクを色の段階で断つ**という
  理由で決まった色です。`--brand` トークンに入れてあります。
- **ロゴ本体はコンテナを持ちません。** 角丸の四角に白いグリフを入れる形は
  資料側で明確に否定されています（既視感の正体はその型そのもの、という理由）。
  ベタ地＋白抜きは**アプリアイコン適用形**で、ファビコンだけがこれです。
- マークはカタカナの「ラ」。線幅一定・2ストローク・丸端。

### 追記（同日）── マークを「ラ」の字形として組んだ

**マークがカタカナの「ラ」そのものなので、マーク＋「クハン」で1語として読ませます。**
位置は元どおり、ヘッダ左の横組み。マーク以外は白なので、地は濃色
（ブランド資料の SUMI `#1A1A1A`）です。

実装で気をつけたところ：

- **マークの `viewBox` をインクの外周に切り直しました**（`0 0 64 64` → `11 10 41 45`）。
  元の viewBox は上下左右に余白があり、そのままだと「ラ」と「ク」の間だけ空いて
  1語に見えません。
- **読み上げは `h1` の `aria-label` にまとめました。** マークを画像として置くと
  「ラ」が飛ばされて「クハン」だけ読まれます。

⚠️ **ここはブランド資料と違います。** 資料の「濃色の上・写真の上」の適用形は
**マークも白抜き**（`markRaku(64, "#FFFFFF")`）で、
「マークだけオレンジ、文字は白」という組み合わせは資料に載っていません。
また資料の `lockup()` は**マークと「ラクハン」を並べる**形で、
**マークを「ラ」として使い回す**形ではありません。
**意図的な判断であれば問題ありませんが、食い違いは記録しておきます。**

免責バーはヘッダの下に移しました（濃色帯の上に淡いバーが乗ると、
帯が浮いて見えるため）。表示内容は変えていません。

### 3. 何をしていないか

- **サイト全体のアクセント色は緑（`--go` `#0e7c66`）のままです。**
  ロゴだけオレンジで、チップ・FAB・相性の数字は緑。**ここは未決定**（下記）。
- フッターの「学生団体 GUILD が運営しています」は入れていません（下記）。

### 4. 気づいたこと ── 2つ、決めてほしいことがある

**① アクセント色が2色ある状態です。**
ロゴ `#DB6209` とUIの `--go` `#0e7c66` が別系統。
ヘッダのバッジだけは色を外して衝突を避けましたが、
スクロールするとチップもFABも緑です。**ブランド色に寄せるかは要判断。**
`--go` を差し替えれば全部変わりますが、見た目が大きく変わるので勝手にやっていません。

**② フッターに GUILD の記載がありません。**
ブランド資料には「Timeline資料のレッドライン＝**学生団体であることを資料に明記**」
への対応として、**サイトフッター／About に『学生団体 GUILD が運営しています』を出す**
と書かれています。サービスロゴには入れない、出す場所を分ける、という整理です。
**いまのフッターにその一文がありません。** 公開前に入れておくべき項目だと思います。

---

## 2026-08-18（4） ｜ 履修できる学年を取得・既定を1年生に ｜ wang

### 1. 何が動く状態か

**学年で絞り込めるようになりました。既定は1年生です。**

```bash
python3 scrape/years.py     # 学年データを取り直す（約2分半）
python3 build.py && python3 server.py
curl 'localhost:8000/api/courses?year=1'    # 1015件
curl 'localhost:8000/api/courses?year=all'  # 1112件
```

画面は検索窓のすぐ下に「1年 / 2年 / 3年 / 4年 / すべて」のチップ。

### 2. 何をしていないか

- **LINE 側は未対応です。** `preset_top` の構造が変わりました（下記）

### 3. 次の人が最初に打つコマンド

```bash
git checkout main && git pull && python3 build.py
```

**きむらさんへ：`preset_top` の形が変わりました。** 学年で1段深くなっています。

```
旧  preset_top["とにかく軽い"]         → [id, ...]
新  preset_top["1"]["とにかく軽い"]     → [id, ...]   ← "1" は学年
                 "1"〜"6" の6学年ぶん入っています（医・歯学部は6年制）
```

**既定は "1"（1年生）を読んでください。** 1年生が履修できない科目を薦めないためです。

### 4. 踏んだ罠 ── 1年生が取れない科目が97件、しかも上位に食い込んでいた

**取得時の検索条件で学年（`nenji`）が空だったため、全学年の科目が入っていました。**

```
学年指定なし（これまでのDB）   1,112 件
1年生が履修できる               1,015 件   ← 97件（8.7%）が取れない
2年生                          1,077 件
3年生・4年生                    1,110 件
```

しかも**おすすめ上位134件のうち7件が1年生には履修できない科目**でした。
「熱学・統計力学要論 90.7」「電磁気学詳論II 91.2」など、**点数が高いので上位に来る。**
1年生が見て選ぼうとすると KOAN で弾かれます。公開後に必ず指摘される類のバグでした。

**シラバス詳細には `年次／Student Year` があるのに `courses.json` に取り込んでいませんでした。**
ただし詳細を1,112件取り直すと2秒間隔で37分かかるので、
**KOAN の検索の学年絞り込みを使い、学年ごとの一覧に出るかで判定**しています
（6学年 × 約11ページ ＝ 約66リクエスト、2分半）。これが `scrape/years.py` です。

⚠️ **`parse.py` を流し直すと `eligible_years` が消えます。** 流したら `years.py` も流してください。
`parse.py` の冒頭にも書いておきました。

### 5. ついでに直したバグ ── 開講所属が12件壊れていた

`category` が「年度」になっている科目が12件ありました（`138531` GIS入門 など）。

原因は `koan.py` の `list_rows`。**検索フォームと結果表を丸ごと含む外側の `<tr>` にも
`referW(` が入っている**ため、それをデータ行として拾い、`tds[1]` がフォームのラベル
「年度」になっていました。**各ページの先頭科目1件 × 12ページ ＝ 12件。**

本物のデータ行は9列（No.〜参照）なので、列数で弾くようにしました。実測で
1ページ100行・壊れ0件・先頭が `138531 / 全学教育推進機構` に戻ることを確認済みです。

`courses.json` 側の12件は、生HTMLが10件しか残っておらず `parse.py` を流し直せないため、
値が全件同一（全学教育推進機構）であることを根拠に直接補正しました。

---

## 2026-08-18（3） ｜ サービス名を「ラクハン」に確定・口コミ方針の転換 ｜ wang

### 1. 何が動く状態か

**サービス名が「ラクハン」に決まりました。** サイト・README・`server.py`・API のタイトルを一括で変更ずみ。
`楽単DB（仮）` はもうどこにも出ません。

```bash
git checkout main && git pull
python3 server.py     # → ヘッダが「ラクハン」になっていること
```

### 2. 何をしていないか

**おすすめ順の変更は、まだしていません（未決定）。** 理由は下の4番。

### 3. 次の人が最初に打つコマンド

日程・担当・判定基準は [ROADMAP.md](ROADMAP.md)（**v6 が最新**）。

**しゅんやさんへ：口コミは科目を選ばず、とにかく量を集めてください。**
「上位134件を狙う」方針は公開後にまわしました。自分が取った科目を書いてもらうのが最優先です。

### 4. 踏んだ罠 ── 量を増やしても「一番目立つ場所」は直らない

v5 では「おすすめ上位134件を埋める」を目標にしていましたが、**取り下げました。**
書いてくれる人数が読めない段階で「この科目を書いて」と指定できないためです。

ただし、科目を選ばずに集めると上位134件に当たる確率は **134/1,112 = 12%** しかありません。

```
口コミ 100件 → 上位134件に当たるのは期待値 12件
口コミ 200件 → 期待値 24件
口コミ 300件 → 期待値 36件
```

**量では上位が埋まりません。** 一方で **すでに検証ずみの科目が158件** あり、Top100 を埋めるには十分です。

→ **収集ではなく表示で解くべき**という結論になりました。
おすすめ順を「検証ずみ → 未検証」にすれば、どの科目に口コミが来ても最初の画面は常に根拠のあるものになります。

**ただしランキングの並び順はサービスの核なので、勝手に変えていません。**
決まってから実装します。触る場合は `score.py` ではなく `build.py` の `preset_top` と
`web/index.html` の `queryLocal()` の両方に同じ順序を入れる必要があります
（片方だけ直すと API モードと静的モードで並びがズレます）。

---

## 2026-08-18（2） ｜ 本番公開・6人体制への再配分 ｜ wang

### 1. 何が動く状態か

**本番が公開されました。** https://rakutan-db.wjy20050815.workers.dev

```
データ転送量  1,496,620 → 83,637 bytes （gzip で −94.4%）
配信エッジ    KIX（大阪）
noindex       効いている（8/26 に外す）
自動デプロイ  main にマージすると約80秒で反映
```

松下さんが残していた「デプロイ後に gzip を要確認」はこれで解決です。
**1.4MB が実際には 83KB しか流れません。**

**まだ学内に拡散しないでください。** 中身が揃うまで検索エンジンにも載せていません。

### 2. 何をしていないか

- **口コミの実データは0件**（`data/reviews.json` はダミー1行のまま）
- サイトからの投稿はできません。入口（FABボタン）ごと隠してあります。
  D1 ができたら `web/index.html` の `CAN_POST` を `true` にするだけで戻ります
- `METHOD_RULES` の61種類は未分類のまま（公開後に着手すると決めました。理由は下）

### 3. 次の人が最初に打つコマンド

```bash
git checkout main && git pull
```

**日程と担当は [ROADMAP.md](ROADMAP.md) を見てください。** v4以前のPDFは古いです。

### 4. 踏んだ罠 ── 数えてみたら想定と桁が違った

**「口コミ待ち916件」は、実際に埋めるべき数ではありませんでした。**

サイトが最初に薦める科目は、4プリセットの上位100件を重複除いて **134件だけ**です。
そのうち **130件が「テストの難しさ」だけ足りない**状態で、**「情報不足」は0件**。

→ 目標を「1,112件を埋める」から **「134件を埋める」** に変えました。6人×20科目で届きます。

**ただし副作用があります。** 上位に来ている科目は「試験はあるが難しさが未検証だから
重いと判定されていない」科目です。つまり**検証していないから薦めている**状態で、
一番目立つ場所が一番あやしい。ここを埋めずに公開しないでください。

**`METHOD_RULES` を `report` に分類すると、判定できる科目はむしろ減ります。**
レポート軸は本数・字数が要るのに、それはシラバスに載っていません。
重みだけ `report` に移って軸が測れず、`COVERAGE_MIN` を割ります。
実測：`attendance` だけ足す → +3件、`report` だけ足す → ±0件。**分類するなら `attendance` 側から。**

**61種類を全部分類しても判定は 543→546（+3件）です。** 王立明さんの離脱で
人を補充しなかったのはこの数字が根拠です。

---

## 2026-08-18 ｜ PR #1〜#4 マージ・Cloudflare 公開準備 ｜ wang

### 🚨 8/26 の公開当日、最初にやること

**`web/robots.txt` を削除し、`web/_headers` の `X-Robots-Tag` の2行を消す。**
これを忘れると、公開してもGoogleに一切載らない。公開前だけの措置です。

```bash
git rm web/robots.txt
# web/_headers から「X-Robots-Tag」の行を削除
```

### 1. 何が動く状態か

`main` に PR #1・#2・#3・#4 が全部入りました（8/14から止まっていたのが解除）。

```bash
python3 build.py && python3 server.py     # → http://localhost:8000
node tools/smoke.mjs http://localhost:8000   # APIモード
node tools/smoke.mjs http://localhost:8140   # 静的モード（cd web && python3 -m http.server 8140）
```

両モードとも 1,112件・先頭科目・相性の値まで一致、コンソールエラー0で確認済み。

### 2. 何をしていないか

- **Cloudflare Pages にはまだ繋いでいません。** 繋ぐ前の下ごしらえだけ済ませた状態。
- **口コミの実データは0件です。** `data/reviews.json` はダミー1行のまま。
  **1,112件中916件（82%）がこれ待ち**（情報不足552 ＋ テストの難しさ未評価364）。
  これは技術の問題ではなく、集まるかどうかの問題です。
- **静的サイトからは口コミを投稿できません**（`CAN_POST=false`）。
  投稿にはPages Functions＋D1が要りますが未着手。8/26に「準備中」のまま出すかは未決。

### 3. 次の人が最初に打つコマンド

```bash
git checkout main && git pull
```

きむらさんへ：LINE用のデータは `web/data/courses.built.json` の `preset_top` にあります。
4つのプリセット×上位100件のIDが入っているので、**LINE側に採点ロジックは一切要りません**。
Cloudflareに繋いだらHTTPSのURLを渡します。

### 4. 踏んだ罠

**PR #3 がGitHub上だけ「コンフリクト」と出て、手元では綺麗にマージできた。**
原因はコードではなく履歴の形です。#3 が #1 と #2 の両方の上に乗っていたため
**merge base が2つ**（交差履歴）になり、手元のgit（ort戦略）は仮想baseを作って解決できるのに、
GitHubの自動マージは2つのbaseを見た時点でコンフリクト判定していました。

→ 手元で `git merge origin/main` して push し直したら通りました。
**松下さんのコミットは書き換えていません**（rebaseもforce pushもしていない）。普通に `git pull` できます。
今後も「分岐の上にさらに分岐」を作ると同じことが起きます。

**`web/` に置いたものは全部そのまま公開されます。**
`progress.html` は開発者用の進捗ダッシュボードなのに `web/` にあったので、
そのままだと公開URLに晒され、しかも `/api/progress` が静的環境に無いので
永久にエラーを出すページになるところでした。`tools/progress.html` に移動済みです。
**ローカルでのURL（`localhost:8000/progress.html`）は変わりません。**

---

## 2026-08-16 ｜ ③ スマホ対応・表示速度・UI改善（タスク1） ｜ 松下

### ⚠️ 先に読む ── マージ順：**#1 → #2 → #3。#1と#2は Squash ではなく Merge で**

この作業は PR [#3](https://github.com/jiayi-ThE-CREATOR/rakutan-db/pull/3)（`feat/matsushita-mobile-ui`）です。
**#3 は #2 に依存しています。** 単独ではマージできません。

| PR | 中身 | 担当 |
|---|---|---|
| [#1](https://github.com/jiayi-ThE-CREATOR/rakutan-db/pull/1) | HANDOFF.md の②（全件取得・充足率） | 政岡 |
| [#2](https://github.com/jiayi-ThE-CREATOR/rakutan-db/pull/2) | 静的ビルド層（`build.py`・`courses.built.json` 他） | wang |
| [#3](https://github.com/jiayi-ThE-CREATOR/rakutan-db/pull/3) | 今回のスマホ対応・UI一式 | 松下 |

**なぜ依存するか：** `origin/main` には `build.py` も `web/data/courses.built.json` も無く、
`web/index.html` は API しか見ません（静的モードが存在しない）。#3 が変更している
`boot()` の静的フォールバックと `queryLocal()` は、**#2 が作った土台の上にあります。**
だから #3 を `origin/main` から切り直すことはできません（衝突するうえ、動きません）。

**Squash を避ける理由：** #3 のブランチは #1・#2 のコミットを含んだ状態のローカル `main` から
切られています。#1・#2 を **Merge**（コミットIDが保たれる）でマージすれば、#3 の差分は
GitHub側で自動的に `HANDOFF.md` と `web/index.html` の2ファイルだけに縮みます。
**Squash するとコミットIDが変わるため差分が縮まず、逆に衝突します。**

> #3 の差分が今10ファイルに見えるのはこのためで、松下が他人の担当ファイルを
> 触ったわけではありません。#3 自身のコミットは上記2ファイルのみです。

### 0. 最重要 ── 体感の遅さの原因は `server.py` 側。**まだ直っていない（担当外）**

**症状：空きコマを選ぶのは速いが、もう一度押して「解除」すると1秒弱かかる。**

原因は `server.py`（APIモード）が、絞り込み結果を**全件・`indent=2` で整形したJSON**で
返していること。`/api/courses` にページングが無い。

| 操作 | 応答時間(localhost) | 転送量 |
|---|---|---|
| 絞り込み（金5・51件） | 68ms | 142 KB |
| **解除（全件1,112件）** | **214ms** | **3,049 KB** |

解除だけ転送量が21倍になる。**これが「選択は速い・解除だけ遅い」という非対称の正体。**

**オーナーは wangさん（`score.py`・集計）か 政岡さん（本番環境）** ―― README 7章の担当表に
`server.py` の記載が無いため確定できず、松下の担当は `web/index.html` のみなので手を付けていない。
実測した選択肢:

| 案 | 全件レスポンス | 内容 |
|---|---|---|
| 現状 | 3,049 KB | `_send_json()` の `json.dumps(..., indent=2)` で整形して全件返す |
| 整形をやめる | 1,910 KB（−38%） | `indent=2` を外す1行変更 |
| **整形やめ＋先頭50件** | **81 KB（−98%）** | 画面は最初50件しか描画しない。残りは要求されていない |

**本番（Cloudflare Pages＝静的モード）では起きない**ことは実機で確認済み。
ただし LINE Bot も同じ `/api/courses` を使うので、**きむらさんの応答速度には直結する。**

### 1. 何が動く状態か

```bash
python -m http.server 8123 --directory web
```

変更したのは `web/index.html` のみ。新しい依存ライブラリは追加していない。
390px幅で確認。**すべて実測してから直した**（推測で直して2回外したため。下記4）。

**表示速度**

- 一覧を初回50件だけ描画し、スクロールで50件ずつ追加（無限スクロール）
- **本命：詳細パネル（4軸バー＋信頼度）を、開くまで作らない。** 閉じたままの `.detail` の中身が
  全DOMノードの56%（36,064中20,211）を占めており、誰も見ていない中身の分だけ重くなっていた
  → `card()` は空箱だけ出し、`detailHtml(c)` を初回オープン時に流し込む（`dataset.filled` で再利用）
- 口コミの科目プルダウンを、開いた時だけ組み立てる
  （以前は絞り込みのたび・検索窓の1文字ごとに最大1,112個の `<option>` を生成）
- 追加読み込み時、新しく増えたカードにだけクリック判定を付ける（以前は毎回全件走査＝雪だるま式）

| 指標 | 修正前 | 修正後 |
|---|---|---|
| DOMノード数 | 36,064 | 15,853（−56%） |
| 全件描画 | 95.9ms | 32.0ms（−67%） |
| レイアウト1回 | 413.6ms | 183.3ms（−56%） |
| 全部見た後に空きコマを押す（JS+レイアウト） | 39.7ms | 28.7ms（−28%） |

**UI**

- 選択中のコマが、下にスクロールしても画面上部に貼り付いて見えるバー（✕で解除、グリッドも連動）
- 詳細欄に「この科目の口コミを書く」ボタン。押すとその科目が選択済みでシートが開く
- 画面下の「口コミを書く」も、直前に詳細欄を開いた科目を自動選択
  （一度も開いていなければ従来どおり先頭の科目）
- フッター文言を実態に合わせて修正。「この画面は `/api/courses` を叩いているだけ」→
  「採点は `build.py` が確定させたもの」。API-first原則は変えておらず、静的配信での実装を言い換えただけ

**実機確認済み（2026-08-16・スマホ実機・松下）**

- 一覧・詳細パネル・投稿シートの**表示崩れが無い**ことを目視
- 今回足したUI（選択中コマの貼り付きバー、詳細欄の「この科目の口コミを書く」）が**実機で動く**
- スクロール・絞り込みが**引っかからない**

ただし**体感での確認であって、実機で描画時間の数値は測っていない**（下記2）。
どちらのモード（`:8123` 静的／`:8000` API）で見たかは記録していない。

### 2. 何をしていないか

- **体感の遅さ（上記0）は未修正。担当外。次の人が最初にやるのはここ**
- **実機で描画時間の数値は測っていない。** 上の表はすべてPCブラウザ上のJS計測で、実機換算
  （CPU約5倍遅い）の 28.7ms→約150ms は**見積もりであって計測値ではない**。
  実機で確かめたのは「引っかからない」という体感まで（上記1）
- **静的モードが「修正前から速かったのか」は不明。** 修正前を実機で測っていないため、
  上記の描画改善が体感に効いたのかは**証明できていない**。数値上の改善であることは確か
- **絞り込み時に結果リストの先頭へスクロールする変更は未実装。** 本人が採用を選択済み。
  390pxでは結果バーが `docY≈806` にあり、空きコマを押しても**画面内に結果が出ない**ため依然必要
- **通報導線（通報メールリンク）は未実装。** バグではなく元から無い。タスク3（8/23）の範囲
- **投稿の保存先（D1等）は未着手。** 送信は `CAN_POST=false` で無効のまま。タスク2（8/23）の範囲
- **デプロイ後に `Content-Encoding: gzip`（またはbr）が付いているかだけ要確認。**
  `courses.built.json` は gzip で 1,462KB→83KB（−95%）になり、初回表示は問題にならない見込み
- 未着手：`buildGrid()`・`buildConds()` の毎回の作り直し（実測 0.2〜0.4ms。放置でよい）

### 3. 次の人が最初に打つコマンド

**まず、どちらのモードで見ているかを確認する。**

```bash
python server.py
```

→ `http://localhost:8000` は**APIモード**。空きコマを1つ押してから**もう一度押して解除**し、
1秒弱かかるのを再現する。DevTools の Network で `/api/courses` が **3MB** 返していれば上記0の通り。
**直すのは `server.py` の `_send_json()` と `search()`（担当外）。**

```bash
python -m http.server 8123 --directory web
```

→ `http://localhost:8123` は**静的モード（本番と同じ）**。通信しないので解除も速いはず。
表示崩れの目視はスマホ実機で実施済み（上記1）なので、**やり直す必要はない。**
未確認なのは実機での描画時間の数値（上記2）。

### 4. 踏んだ罠

- **見ている画面と、直している画面が違った。** 本人は `:8000`（server.py＝APIモード）で
  見ていたのに、こちらは `:8123`（静的モード）で計測して直していた。**同じ `index.html` が
  モードによって全く違う経路で動く**（`boot()` が `/api/health` の応答で切り替える）ため、
  静的モード側をいくら速くしても体感は1mmも動かない。
  **速度の相談を受けたら、最初に「どのURLで見ていますか」を聞く。**
  `Get-NetTCPConnection -State Listen` でどのポートが上がっているかが分かる
- **症状の非対称性が一番の手がかりだった。** 「選択は速いが解除だけ遅い」は処理の重さでは
  説明できず、**データ量の差**でしか説明できない（51件=142KB vs 1,112件=3MB）。
  遅さを聞いたら「どちら向きの操作か」「何が増える方向か」を先に確認する
- **「無駄な処理を見つけた」＝「体感の原因を見つけた」ではない。** 最初にコードを読んで
  見つけた無駄を先に直したが、体感は変わらなかった。**測ってから直すべきだった。**
  犯人は「閉じた詳細パネルが全ノードの56%」という、読んでも気づけない場所だった
- **再現できた「遅い状況」が、実機では起きない状況だった。** `scrollY` を手で深い位置
  （143,185px）に置くと絞り込みが597msかかり犯人に見えたが、**390pxでは空きコマ・条件チップ・
  並び替えがすべて `docY≤806` にあり、押すには `scrollY≈0` でないと届かない。**
  **計測値を採用する前に、その状況が実機で起きるかを確認する**
- **キャッシュ：編集後に `force:true` で navigate しても古いコードが動く。
  URLにクエリ（`?v=2`）を足すまで直らない。** 同じセッション中に2回踏んで、
  `typeof buildReviewSelect` が `undefined` になり「実装が反映されていない」と一瞬誤診断した。
  次の人も必ず踏むと思ってほしい
- **この検証環境ではブラウザのペインが表示されず、スクリーンショットが撮れない／
  `requestAnimationFrame` が発火しない。** rAFで測ろうとすると30秒でタイムアウトするだけなので、
  速度は `document.body.offsetHeight` を読んで**強制レイアウトを同期的に走らせて測る**。
  見た目やクリック結果の確認も、`getComputedStyle`／`getBoundingClientRect` や
  `.click()` をJS実行で直接読む方法で代替できる

---

## 2026-08-14 ｜ ② 全件取得・充足率 ｜ 政岡 → 王力明・松下

### 0. 8/16 Go/NoGo ── **Go**（前倒しで確定させたい）

評価割合(%)の充足率 **1,110/1,112 = 99.8%**。判定ライン50%を大きく上回った。

8/16まで待っても数字は動かない。`METHOD_RULES` を拡張しても充足率は**上がる方向にしか
動かず**（今まで判定できなかった科目が判定できるようになるため）、取れなかった2件も
パーサ側の問題なので同じく上がる方向。**99.8% は下限**で、50%を割る筋が無くなった。

### 1. 何が動く状態か

KOAN 共通教育科目 **1,112件を全件取得**し、`data/courses.json` を生成済み。
取得 1,112/1,112・**失敗 0**。`--delay` は既定の2秒のまま、所要 約42分。

```bash
git pull
python3 scrape/fetch.py     # 全件・約42分。取得済みは飛ばすので再実行は数秒
python3 scrape/parse.py     # courses.json を再生成＋充足率を表示
python3 server.py           # courses.json を読んで起動
```

`data/raw/detail/` に1,112件のHTMLを保存済み（手元のみ・gitignore対象）。
**parse だけなら KOAN を叩かずに何度でもやり直せる。**

| 項目 | 充足率 |
|---|---|
| **評価割合(%)** | **1,110/1,112 = 99.8%** |
| 曜日・時限 | 1,112/1,112 = 100% |
| 授業形態 | 1,112/1,112 = 100% |
| 時間外学習の時間 | 16/1,112 = 1.4% |
| 持込可否 | 7/1,112 = 0.6% |

下2つが低いのは、KOANに無い項目として口コミで聞く設計になっている分。

### 2. 何をしていないか

| 項目 | 状況 |
|---|---|
| **`METHOD_RULES` の拡張** | **未着手。v4で王力明の担当のため意図的に触っていない**。振り分けられなかった評価方法は **61種類 / 74件**。⚠️ `parse.py` の表示は `most_common(20)` なので画面には上位20件しか出ない（見た目20種類・実数61種類）。未表示だった41種類に `エッセイ` `翻訳` `輪読` `積極性` `相互評価` `グループワーク` `Homework exercises` 等。既存ルールに寄せられそうなものが混じるので、61件そのままが新規追加ぶんではない |
| **評価割合が取れなかった2件** | **「取れない」ではなく「パーサが見つけていない」**。`131737 学問への扉（ものづくり工学入門III）` / `131533 学問への扉（水曜午後の工学系物理）`。2件とも `eval_raw` が空で、割合が空欄なのではなく成績評価テーブル自体が見つかっていない。**両方とも「学問への扉」**なので、この科目区分だけページ構造が違う可能性がある。未調査 |
| 定員・レポート本数・字数 | KOANに存在しないため未取得（口コミで聞く前提） |
| campus | 詳細ページに無いため未取得 |
| 全件でのエラー時リトライ強化 | 未実施（今回は失敗0で発動せず） |

#### 本番環境まわりの未解決 ── 3点セット（Discordで質問中・8/15の接続前に要判断）

**この3つは繋がっている。①だけ解いても②③が残る。**

**① `data/courses.json` がリポジトリに入らない。**
`.gitignore` 対象（「本番データ（口コミを含むため）」）。今日の1,112件はKOANのシラバスの
事実だけで口コミは1件も入っていないが、除外されている。**他の6人の手元に届かない。**

**② `courses.json` が無いと、黙って30件のダミーに切り替わる。**
`server.py` 27〜29行目。`courses.json` が無ければ `courses.sample.json` を読む。
**エラーが出ないので「動いているのに中身がダミー」に気づけない。**
①の結果、政岡以外の6人は現在この状態。

**③ `web/index.html` は `/api/courses` を叩いている＝Pythonサーバー前提。**
Cloudflare Pages は静的ホスティングなので `server.py` は動かない。そのまま繋ぐと
`/api/courses` が404になるはず。`functions/` `_worker.js` `wrangler.toml` いずれも無く、
`package.json` のスクリプトも `shots` のみで、ビルドの仕組みが存在しない。
v3にあった「スコア済みJSONを静的書き出しする方式にするかを週の頭に決める」が、
Cloudflare接続が政岡→wangに移った際に一緒に移ったのか未確定。

### 3. 次の人（王力明・松下）が最初に打つコマンド

```bash
git pull
python3 scrape/parse.py     # 手元に data/raw/ が無ければ先に fetch.py（約42分）
```

**王力明へ**：`METHOD_RULES` への追加は `parse.py` の再実行だけで反映される。
**`fetch` は不要**（KOANを叩き直さずに済む）。
未振り分けの**全61種類**を見るには、`parse.py` の `most_common(20)` を `most_common()` に変える。

### 4. 踏んだ罠

**罠③：Windows で `python` / `python3` が動かないPCがある。**
Microsoft Store のダミーが応答し、**エラーも出さずに終了コード49を返す**。
何も実行されないのに失敗にも見えないので原因が分かりにくい。
実体のあるPython（Anacondaなど）のパスを直接指定して解決した。
**まず `python --version` がバージョンを返すか確認すること。**

**罠④：全件を回す前に `--limit 10` を必ず一度通す。**
10件なら30秒で終わり、`fetch` は取得済みを飛ばすので全件実行時に無駄にならない。
45分回してから環境の問題に気づくのが一番高くつく。

**罠⑤：`parse.py` の未振り分け一覧は上位20件で打ち切られる。**
`most_common(20)` のため、実際に61種類あっても20種類しか表示されない。
最初この20件を全体だと思って報告しかけた。
wang の罠①（充足率10%）と同じ構造で、**表示された数字をそのまま結論にすると
次の人の作業量を見誤る。**

**罠⑥：`courses.json` が無いと、黙って30件のダミーに切り替わる。★次の人が確実に踏む**
`server.py` 27〜29行目で、`courses.json` が無ければ `courses.sample.json` を読む。
**エラーも警告も出ない。** `courses.json` は `.gitignore` 対象なので、
**`git pull` しただけの人は必ずこの状態になる。**
画面は普通に動くので、30件のダミーを本物だと思ったまま作業が進む。

起動したらまず件数を確認すること：

```bash
curl http://localhost:8000/api/health
```

`"courses": 1112` なら本物、`"courses": 30` ならダミー。
30だった場合は `scrape/fetch.py`（約42分）→ `scrape/parse.py` を先に実行する。

---

## 2026-08-13 ｜ ① スクレイパ v0 ｜ wang → 政岡

### 1. 何が動く状態か

KOAN の共通教育科目を、検索から詳細まで**通しで取得して JSON にするところまで動く**。
10件で実行し、成績評価の内訳（%）の充足率は **10/10 = 100%**。

```bash
python3 scrape/fetch.py --limit 10   # 一覧→詳細HTMLを data/raw/ に保存
python3 scrape/parse.py              # data/courses.json を生成＋充足率を表示
python3 server.py                    # courses.json があればそれを読む
```

`fetch` と `parse` は**意図的に分けてある**。抽出ロジックは必ず直すことになるが、
HTML がローカルにあれば `parse` は何度でもやり直せて、KOAN を叩き直さずに済む。
`fetch` は保存済みを飛ばすので、中断しても再実行で続きから。

### 2. 何をしていないか

| 項目 | 状況 |
|---|---|
| **全件（1,112件）での実行** | **未実施。10件は検索結果1ページ目の先頭なので偏っている可能性がある** |
| 全件での充足率 | 未確認。**これが 8/16 Go/NoGo の判定材料そのもの** |
| `METHOD_RULES` の網羅 | 不十分。評価方法は固定語彙ではない（「態度（積極性や協調性等）」「Class debate」「理解」が実在した）。未知の名前は `parse.py` が最後に一覧表示するので、それを見て足す |
| 定員・レポート本数・字数 | **KOAN に存在しない**。取れないので口コミの4タップで聞く |
| 持込可否・時間外学習の時間 | 本文中の書き方が一定でなく、10件では 0/10 |
| campus | 詳細ページに無い。後日ほかの手段で補う |
| エラー時のリトライ | `detail()` で1度だけフローを張り直す最低限のみ。全件で回すなら要強化 |

### 3. 次の人（政岡）が最初に打つコマンド

```bash
git pull
python3 scrape/fetch.py            # --limit なし＝全件。delay 2秒で約45分
python3 scrape/parse.py            # 充足率が出る ← これを Discord に貼る
```

`fetch` は途中で落ちても、もう一度同じコマンドで続きから。
**`--delay` を短くしないこと。** 45分を惜しんで失うものの方が大きい。

そのあと `parse.py` の出力末尾に「振り分けられなかった評価方法」が並ぶので、
`scrape/parse.py` の `METHOD_RULES` に足して `parse` を再実行（`fetch` は不要）。

### 4. 踏んだ罠

**罠①：成績評価テーブルの見出しは1行目とは限らない。**
最初 `trs[0]` を見出し行だと決め打ちして書いたら、充足率が **10%** と出た。
危うくその数字を「KOANが埋めていない」という結論にして Plan B を発動させるところだった。
**バグ由来の数字で重大判断をしかけた。** 行の位置ではなく、1セル目の文言（`評価方法` / `評価割合`）で探すのが正解。

**罠②：入れ子テーブルの外側を拾うと中身を全部含む。**
①を直したら今度は 0% になった。外側の大きい `<table>` にも「評価方法」「評価割合」の
文字が含まれるため、そちらにマッチして「授業サブタイトル」などを評価方法として拾っていた。
**これ以上 `<table>` を含まない一番内側だけを見る**ようにして解決（`parse.py` の `grading()`）。

どちらもコード中のコメントに残してある。抽出ロジックを触るときは先に読むこと。

### おまけ：確認済みの KOAN 仕様

`scrape/koan.py` の docstring に、検索パラメータ・ページング・詳細URLの実測値を全部書いてある。
ここは調べ直さなくてよい。
