#!/usr/bin/env node
// 發文檢查：只掃描 content/（會公開的內容）。有「錯誤」時 exit code = 1。
//   錯誤：缺 title、疑似金鑰/密碼、本機路徑、壞連結、連到未公開的 wiki/raw 頁、被追蹤的私人資料夾
//   警告：缺 date / tags
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs"
import { join, basename, relative } from "node:path"
import { execSync } from "node:child_process"

const CONTENT = "content"
const SKIP = new Set(["templates", "private", ".obsidian", "node_modules"])

function walk(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) {
      if (!SKIP.has(name)) out.push(...walk(p))
    } else if (name.endsWith(".md")) out.push(p)
  }
  return out
}
const clean = (s) => s.trim().replace(/^["']|["']$/g, "")
const norm = (s) => s.trim().toLowerCase()
const asArray = (v) => (Array.isArray(v) ? v : v ? [v] : [])

function parse(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return { fm: {}, body: src }
  const fm = {}
  let key = null
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (kv) {
      key = kv[1]
      const v = kv[2].trim()
      if (v.startsWith("[") && v.endsWith("]")) fm[key] = v.slice(1, -1).split(",").map(clean).filter(Boolean)
      else if (v === "") fm[key] = []
      else fm[key] = clean(v)
    } else {
      const li = line.match(/^\s*-\s+(.*)$/)
      if (li && key) {
        if (!Array.isArray(fm[key])) fm[key] = fm[key] ? [fm[key]] : []
        fm[key].push(clean(li[1]))
      }
    }
  }
  return { fm, body: src.slice(m[0].length) }
}

const SECRET_PATTERNS = [
  [/gh[pousr]_[A-Za-z0-9]{30,}/, "GitHub token"],
  [/github_pat_[A-Za-z0-9_]{30,}/, "GitHub token"],
  [/sk-[A-Za-z0-9_-]{20,}/, "API 金鑰（sk-…）"],
  [/AKIA[0-9A-Z]{16}/, "AWS 金鑰"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "私鑰"],
  [/(password|passwd|密碼|api[_-]?key|secret|token)\s*[:=：]\s*\S{6,}/i, "疑似密碼或金鑰"],
]
const PATH_PATTERNS = [
  [/[A-Za-z]:\\Users\\/, "Windows 本機路徑"],
  [/\/Users\/[^\s/]+\//, "macOS 本機路徑"],
  [/\/home\/[^\s/]+\//, "Linux 本機路徑"],
]

const files = walk(CONTENT)
const notes = files.map((f) => {
  const src = readFileSync(f, "utf8")
  const { fm, body } = parse(src)
  const prose = body.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "")
  const links = [...prose.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)].map((m) => m[1].trim())
  return { rel: relative(CONTENT, f), name: basename(f, ".md"), fm, src, links }
})

const index = new Map()
for (const n of notes)
  for (const k of [n.name, n.fm.title, ...asArray(n.fm.aliases)].filter(Boolean)) index.set(norm(k), n)

// 未公開頁面的名稱（用來給更精確的錯誤訊息）
const private_ = new Set()
for (const d of ["wiki", "raw"])
  for (const f of walk(d)) private_.add(norm(basename(f, ".md")))

const errors = []
const warns = []

for (const n of notes) {
  if (n.rel === "index.md" && !n.fm.title) continue
  if (!n.fm.title) errors.push(`${n.rel}: 缺少 title`)
  if (!n.fm.date && n.rel !== "index.md") warns.push(`${n.rel}: 缺少 date`)
  if (asArray(n.fm.tags).length === 0 && n.rel !== "index.md") warns.push(`${n.rel}: 沒有 tags`)
  for (const [re, label] of SECRET_PATTERNS) if (re.test(n.src)) errors.push(`${n.rel}: 含有${label}，不可公開`)
  for (const [re, label] of PATH_PATTERNS) if (re.test(n.src)) errors.push(`${n.rel}: 含有${label}，請移除`)
  for (const l of n.links) {
    if (index.has(norm(l))) continue
    if (private_.has(norm(l))) errors.push(`${n.rel}: [[${l}]] 指向未公開的 wiki/raw 頁，網站上會是壞連結`)
    else errors.push(`${n.rel}: 壞掉的連結 [[${l}]]`)
  }
}

// 被 Git 追蹤的私人檔案（在 CI 上 raw/wiki 本就不存在，只在本機有效）
try {
  const tracked = execSync("git ls-files raw wiki 日記 草稿 drafts journal .obsidian .env", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim()
  if (tracked) errors.push("以下私人檔案被 Git 追蹤，必須移出版控：\n    " + tracked.split("\n").join("\n    "))
} catch {
  /* 不在 git repo 內，略過 */
}

console.log(`掃描 content/ 共 ${notes.length} 篇`)
if (errors.length) console.log(`\n❌ 錯誤 (${errors.length})\n` + errors.map((e) => "  " + e).join("\n"))
if (warns.length) console.log(`\n⚠️  警告 (${warns.length})\n` + warns.map((e) => "  " + e).join("\n"))
if (!errors.length) console.log(warns.length ? "\n✅ 無錯誤（有警告請自行判斷）" : "\n✅ 全部通過")
process.exit(errors.length ? 1 : 0)
