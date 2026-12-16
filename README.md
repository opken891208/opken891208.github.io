# 網工班學習歷程

這是我在網工班的學習部落格，記錄上課筆記與實作過程。

🌐 網站：https://opken891208.github.io

## 這個專案怎麼運作

```
Obsidian 寫筆記 (content/) ──► git push ──► GitHub Actions (Quartz 建置) ──► GitHub Pages 網站
```

1. 在本機用 Obsidian 寫 Markdown 文章，放進 `content/`。
2. 用 Git 記錄變更並推送到這個儲存庫。
3. GitHub Actions 自動執行發文檢查，通過後用 [Quartz](https://quartz.jzhao.xyz/) 建置成靜態網站。
4. GitHub Pages 把網站發布到上面的網址。

## 內容範圍

只有 `content/` 內 `draft: false` 的文章會公開。原始素材、整理用的筆記頁、草稿、日記與個人設定都不會上傳。

## 使用的工具

Obsidian、Git、GitHub（Actions、Pages）、Quartz v5、Node.js。

## 維護規則

- 一個 commit 只做一件事，說明用中文寫清楚改了什麼、為什麼改。
- 改壞了用 `git revert` 退回，不刪除歷史紀錄。
- 推送前先執行 `node scripts/publish-check.mjs`，錯誤必須為 0。


最後更新：2026-12-16（在 GitHub 網頁編輯測試）
