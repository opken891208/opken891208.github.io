---
title: Git 指令與發布流程
date: 2026-12-14
draft: false
tags: [git, github-pages, obsidian, quartz, 網工班筆記]
summary: 整理 Lab2 白板：用 Git 指令把本機文章上傳到 GitHub，再用 Quartz 與 GitHub Pages 變成網站。
---

## 這堂課的三個主題

1. **架構**：整個系統怎麼串起來（本機筆記 → 雲端儲存庫 → 網站）。
2. **Git 使用指令概念**：本機檔案怎麼用指令同步到遠端。
3. **多人協作**：多人透過同一個雲端儲存庫共同維護內容（待補充）。

## 發布流程總覽

1. 在本機用 **Obsidian** 寫 **Markdown** 筆記，檔案都是純文字，存在資料夾（Vault）裡。
2. 用 **Git** 把資料夾的變更記錄下來，推送到 **GitHub Repository**（雲端儲存庫）。
3. 推送後由 **GitHub Actions** 呼叫 **Quartz**，把 Markdown 筆記和 `[[雙向連結]]` 自動建置成靜態網站。
4. **GitHub Pages** 把網站免費發布到網路上，別人透過網址就能瀏覽。

白話版：寫筆記 → 存檔記錄 → 推到 GitHub → 自動變成網站。

## 為什麼用這些工具

- **Markdown**：用簡單的符號排版文章，純文字、跨平台、很適合版本控制。
- **Obsidian**：本機的知識庫工具，用雙向連結把零散的筆記串成網。
- **Quartz**：專門把筆記變成「數位花園」網站的靜態網站產生器。
- **GitHub**：雲端備份、保留歷史版本，也能讓多人一起編輯。
- **GitHub Pages**：直接讀取儲存庫內容並發布成網頁。
- **LLM Wiki / AI 輔助**：可以用大型語言模型協助整理摘要、分類標籤或維護知識庫，但內容需要自己確認。

## Lab2：本地與 GitHub 之間的 Git 流程

目標：把本機更新的文章，用 Git 指令傳到 GitHub。

### 做一次就好的準備

1. **建立帳號**：申辦 GitHub 帳號。
2. **遠端儲存空間**：在 GitHub 建立一個 Repository。
3. **本地安裝 Git CLI**：在自己的電腦安裝 Git 命令列工具。
4. **本地登入 GitHub 帳號**：完成連線授權。

### 每次上傳的指令

```bash
# 5. 把資料夾變成 Git 專用資料夾（只需要做一次）
git init

# 6. 選出這次要上傳的檔案，放進「暫存區」（全部加入可用 git add .）
git add <檔名>

# 7. 把暫存區的內容封裝成一個版本，並寫下說明（寫清楚改了什麼、為什麼改）
git commit -m "新增 Git 與發布流程的課堂筆記"

# 8. 把封裝好的版本推送到遠端 GitHub Repository
git push
```

第一次推送要先告訴 Git 遠端儲存庫在哪裡，之後只要 `git push` 即可：

```bash
git remote add origin https://github.com/<你的帳號>/<儲存庫名稱>.git
git push -u origin main
```

### 回到 GitHub 檢查

推送完成後，回到 GitHub 網站，確認檔案有出現在儲存庫、Actions 的部署是綠色勾勾，再打開網址確認網站有更新。

### 四個指令各做什麼

- `git init`：讓這個資料夾開始被 Git 追蹤。
- `git add`：選出要存檔的變更，放進暫存區。
- `git commit`：把暫存區存成一個版本，要寫清楚這次改了什麼。
- `git push`：把本機的版本上傳到 GitHub。

### 兩個好用的檢查指令

- `git status`：看目前有哪些檔案改了、哪些已經暫存。
- `git log --oneline`：看過去的版本紀錄。

## 我的心得

- 一個 commit 只做一件事，說明用白話寫清楚。
- 改壞了用 `git revert` 退回，不要刪掉紀錄重來。
- 推送之前先確認有沒有不該公開的檔案。

## 待確認

- 多人協作時，衝突怎麼處理，老師有沒有講到。

測試用，等一下拿掉
