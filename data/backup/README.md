# Alibaba account data backup (before 2027 non-renewal)

Backups were taken from the logged-in seller account `waxsam` on **2026-12-15**.
Keep this folder, the `scripts/` folder, and the site repo together.

The JSON / CSV / XLSX / scripts / this README are committed to the GitHub repo
`ljcheng1988/B2B-Toys-Website`. The `images/` folder (863 MB) is **excluded from
git** because of its size — copy that folder separately to an external drive or
cloud storage. The `images-manifest.json` (committed) lists every file so you can
verify the copy is complete.

## What is already backed up (automated)

| File | Content | Size / rows |
| --- | --- | --- |
| `alibaba-all-products-2026-12-15.json` | **All 1,119 products** (id, subject, model, image URLs, price, MOQ, status, group, detail URL, category, modified date) | 914 KB |
| `images/` + `images-manifest.json` | Local copy of every product photo (so images survive if the Alibaba CDN links go dead) | **1,119 files, 863 MB** |
| `alibaba-inquiries-2025-12-16_to_2026-12-15.xlsx` | Raw inquiry export downloaded from Alibaba (all fields, incl. buyer email/company/country/message) | 54 KB |
| `alibaba-inquiries-2025-12-16_to_2026-12-15.csv` | Same data as CSV, BOM + quoted fields, importable into any CRM / spreadsheet | **312 inquiries** |
| `../alibaba-die-cast-products.json` | The 101 die-cast candidates used for the site import (79 of them are live on thrivingelephant.xyz) | 84 KB |

Note: the site itself already serves 79 die-cast products with locally cached photos
under `site/images/products/alibaba-*.jpg`.

**Inquiry data quality (important):** of the 312 inquiries, only **72 contain a buyer
email**, 231 contain a company name, and none contain a phone number. Most TM
(TradeManager) inquiries hide contact details, and some buyers opt into privacy —
Alibaba will not reveal those in any export. So this CSV is a good record of
*what was asked*, but it is **not a complete contact list**. The order export and
CRM list below are needed to fill the gaps. Top buyer countries: US 54, IN 21,
PK 18, IQ 10, PH/BD/CO 9 each.

## What still needs MANUAL action (requires you)

1. **Order / transaction history** — `https://biz.alibaba.com/ta/list/scene/mainList.htm`
   → 导出订单 → 导出全部订单. Alibaba requires **SMS verification to the main
   account phone (158******22)**, which the agent cannot complete. Do this
   yourself and save the export here as `alibaba-orders-<date>.xlsx`.
   Order history contains buyer names, countries, products and amounts — the
   most valuable customer data after inquiries.

2. **Older inquiries (before 2025-12-16)** — the inquiry export tool only
   exports the **most recent 12 months** from the application date. That is why
   this export covers 2025-12-16 → 2026-12-15 (312 inquiries). Older inquiries
   cannot be bulk-exported, but Alibaba states that after the service expires you
   can **still log in and view them (including buyer emails)**. Before the account
   is closed, manually copy/screenshot any important older buyer contacts you want
   to keep. Do NOT rely on the export tool for older years.

3. **CRM customer list** — `https://alicrm.alibaba.com/#my-customer` showed
   "可营销客户 80" (80 marketable customers). The CRM sub-app uses a separate
   login and had no working bulk export during this session. Review the list and
   export/copy the contacts you care about. Much of this overlaps with the
   inquiry CSV, but confirm nothing is missing.

4. **Image bank / video bank** — `图片银行` and `视频银行` in My Alibaba may hold
   photos/videos not attached to a live product. The automated image backup above
   only covers photos referenced by the 1,119 products. Download anything extra
   from those banks manually.

5. **Account settings / email rules / RFQ templates** — export or screenshot any
   configured email accounts, auto-reply templates, RFQ templates, and shipping
   templates you want to reuse on your own site or another platform.

## Key facts from Alibaba's own export page (translated)

- Only the **main account** can request an inquiry export.
- After the export-通 service expires you can **still log in** and view inquiries
  (buyer emails included) exactly as before — no export is strictly required to
  read them.
- After expiry you can **still apply to export inquiries online**.
- Export covers 所有询价单 only; **已发送 and 彻底删除 inquiries cannot be exported**.
- Export is limited to the **latest 12 months** from the application date.
- `remark` is rich text; check the live platform for full detail.
- Some buyers opt into privacy — their contact details are hidden and stay hidden
  in exports.
- Avoid VPN while exporting; contact `tradeservice@service.alibaba.com` for issues.

## How to refresh these backups later

```bash
cd thrivingelephant-site
# 1) re-run the in-page API export (see conversation history / API endpoint)
#    to overwrite data/backup/alibaba-all-products-<date>.json
node scripts/backup-alibaba-images.js      # refresh local product photos
node scripts/convert-inquiries.js          # refresh inquiry CSV from the new xlsx
node scripts/analyze-inquiries.js          # report contact coverage / buyer countries
```

## Recommendation

The die-cast range is already live on `thrivingelephant.xyz`. For the remaining
~1,040 products, decide before 2027 whether they should be (a) published on the
site too, (b) kept only as this offline archive, or (c) dropped. Either way, keep
this backup folder plus the JSON/CSV/XLSX files in **two locations** (this repo
and an external drive/cloud) — do not rely on the Alibaba account as the only
copy after it lapses.
