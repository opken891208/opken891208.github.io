# 學習部落格

把這個資料夾當 Obsidian 筆記庫；`content/` 的文章經 Quartz 變成網站，發布在 `https://<你的帳號>.github.io`。

```
raw/ 素材 ──AI整理──► wiki/ 概念頁          （都不公開）
                          │
你寫 content/ 文章 ──► git push ──► GitHub Actions(Quartz) ──► GitHub Pages
```

## 資料夾

| 資料夾 | 用途 | 公開 |
| --- | --- | --- |
| `raw/` | 原始素材，只收不改 | 否 |
| `wiki/` | AI 整理的概念頁，含 `index.md`、`log.md` | 否 |
| `content/` | 你寫的文章 | 是 |

規則全文在 `AGENTS.md`（AI 每次動手前都會先讀）。

## 一次性建置（每步完成後再做下一步）

> 以下指令用 Git Bash / macOS Terminal / Linux 語法。Windows 用 PowerShell 的人，請告訴我，我給對應指令。

### 步驟 1：確認工具（需要安裝的先問你）

| 工具 | 為什麼要 | 檢查指令 |
| --- | --- | --- |
| Git | 版本控制與推送 | `git --version` |
| Node.js 24（含 npm） | 執行 Quartz 與檢查腳本 | `node -v` |
| GitHub CLI（選用） | 在終端機建立 repo、登入 | `gh --version` |
| Obsidian | 寫筆記 | 開啟應用程式 |

缺哪個，告訴我，我再說明安裝方式；你同意後才裝。

### 步驟 2：把 Quartz 放進這個資料夾

在你的筆記資料夾（此套件解壓縮的位置，且**已先把你原有的 .md 文章搬進 `content/`**）：

```bash
git init -b main
git clone --depth 1 https://github.com/jackyzha0/quartz.git _quartz_tmp
rm -rf _quartz_tmp/.git _quartz_tmp/.github _quartz_tmp/content   # 不要 Quartz 的版控、CI 與範例內容
cp -rn _quartz_tmp/. .          # -n：不覆蓋你已有的檔案
rm -rf _quartz_tmp
```

> 完成後 `ls` 應能看到 `quartz/`、`package.json`、`quartz.config.ts`。

### 步驟 3：安裝與設定

```bash
npm ci
npx quartz plugin install        # Quartz v5；若指令不存在代表你是 v4，略過並刪掉 deploy.yml 內該 step
```

編輯 `quartz.config.ts`：
- `pageTitle`：你的站名
- `baseUrl`：`<你的帳號>.github.io`（**不含 https://，也不含子路徑**，因為 repo 名稱就是帳號.github.io）
- `locale`：`zh-TW`

### 步驟 4：本機預覽

```bash
npx quartz build --serve
```
瀏覽器開 http://localhost:8080，看得到首頁與你的文章即成功。

### 步驟 5：登入 GitHub 並建 repo（需要你本人操作）

```bash
gh auth login
```
照畫面選 GitHub.com → HTTPS → 用瀏覽器登入授權。**帳密與授權都在瀏覽器完成，不要貼給任何人。**

```bash
gh repo create <你的帳號>.github.io --public --source=. --remote=origin
```

### 步驟 6：第一次存檔（一個 commit 只做一件事）

```bash
git add .gitignore AGENTS.md CLAUDE.md
git commit -m "新增規則檔與 .gitignore" -m "先定義三個資料夾用途與不可公開的項目，避免私人資料被上傳。"
git add .github scripts
git commit -m "新增自動部署與發文檢查" -m "推上 GitHub 後自動用 Quartz 建置並發布到 Pages。"
git add quartz package.json package-lock.json quartz.config.ts quartz.layout.ts tsconfig.json
git commit -m "加入 Quartz 網站程式" -m "用來把 content 轉成網站。"
git add content
git commit -m "加入首頁與既有文章" -m "把原有文章整理進 content，成為公開內容。"
git status          # 確認沒有 raw/ wiki/ .obsidian 出現在待提交清單
```

### 步驟 7：推送（**先停下來確認**）

```bash
git log --oneline   # 看將推送的 commit
git push -u origin main
```

### 步驟 8：開啟 Pages（需要你按按鈕）

GitHub 網站 → 你的 repo → **Settings → Pages → Build and deployment → Source 選「GitHub Actions」**。
再到 **Actions** 分頁，等 `Deploy Quartz site to GitHub Pages` 變成綠色勾勾（約 2～3 分鐘）。

網址：`https://<你的帳號>.github.io`

## Obsidian 設定

- 「開啟資料夾作為筆記庫」→ 選這個資料夾（含 raw、wiki、content）。
- 設定 → 檔案與連結：使用 Wikilinks 開啟；新連結格式選「最短路徑」。
- `.obsidian/` 已被 Git 忽略，個人設定不會公開。

## 日常流程

1. 素材丟進 `raw/`。
2. 請 AI：「整理 wiki」→ 產生/更新 `wiki/` 概念頁並寫 `log.md`。
3. 你在 `content/` 寫文章（`draft: true`），完成後自己改成 `false`。
4. `node scripts/publish-check.mjs`：必須 0 個錯誤。
5. `git add` 單一主題 → 中文 commit → **先告訴我/確認**再 `git push`。
6. 改壞了：`git revert <commit>`，不要 reset、不要刪紀錄。

## 注意

- `content/` 的文章**不要連到 `wiki/` 頁**，那些頁不公開，網站上會是壞連結；發文檢查會擋。想公開的概念，請另寫成 `content/` 文章。
- Obsidian 的 `wiki/` 與 `content/` 之間互連在本機正常，只是不會全部上網。
