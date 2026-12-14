# PinShi AI Advisor 上線檢查清單

## 架構說明
- 站體仍部署於 **Vercel**；Cloudflare 用於 DNS／Turnstile
- 聊天：Vercel AI SDK + OpenAI Responses API + File Search
- 諮詢摘要：Supabase
- 轉接：LINE `oaMessage` 預填（沿用既有 `lib/line-links.ts`）

## 必做設定
1. 在 Supabase 執行 [`supabase/migrations/001_advisor.sql`](../supabase/migrations/001_advisor.sql)
2. 建立 OpenAI Vector Store，記下 `vs_...`
3. 將種子文件上傳至 Vector Store（或後台 `/admin/advisor` → 知識庫）：
   - `content/advisor-kb/01-about-and-philosophy.md`
   - `content/advisor-kb/02-pricing.md`
   - `content/advisor-kb/03-trial-and-line.md`
   - `content/advisor-kb/04-admin-faq.md`
4. 建立 Cloudflare Turnstile（site key + secret）
5. 於 Vercel 設定環境變數（見 `.env.example`）
6. 設 `NEXT_PUBLIC_ADVISOR_ENABLED=1` 才會顯示浮動視窗

## 建議驗證
- [ ] 關 flag 時全站無 Advisor JS／FAB
- [ ] 開 flag 後桌面／手機可對話；手機 FAB 不擋 Sticky LINE
- [ ] 無 Vector Store 時仍可回覆，但價格等事實會保守導向 LINE
- [ ] Turnstile 失敗時拒絕 chat／handoff
- [ ] 同意後產生 `PS-` 編號、寫入 Supabase、開啟 LINE 預填（無姓名電話）
- [ ] GA4 可見 `advisor_open`／`advisor_line_redirect`（無摘要全文）
- [ ] `/admin/advisor` 需密碼；robots noindex
- [ ] `/privacy` `/terms` `/refund` `/admin` 不顯示 Advisor

## 營運注意
- 知識庫只放人工審過的文案；不要自動灌全站 HTML
- 修改價格後同步更新知識庫文件
- 監控 `advisor_usage_daily` 與 `ADVISOR_DAILY_TOKEN_CAP`
