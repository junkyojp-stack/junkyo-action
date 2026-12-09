# Junkyo Accessibility Gate — JIS X 8341-3:2016 & WCAG 2.2 AA CI/CD Action & CLI

**[Junkyo（準拠）](https://junkyo.jp/)** が提供する、ゼロ依存の **JIS X 8341-3:2016 / WCAG 2.2 AA / EN 301 549 (EAA)** アクセシビリティ自動検査 GitHub Action ＆ CLI です。

本番公開後やステージング反映後に、Headless Chromium + `axe-core` + WCAG 2.2 拡張ルール（ターゲットサイズ `< 24px` 検出、ズーム禁止検出、スキップリンク検証）を用いて自動回帰チェックを実行できます。

---

## GitHub Actions での利用方法（5 行で導入）

`.github/workflows/accessibility.yml` に以下を追加してください：

```yaml
name: Accessibility Audit
on:
  push:
    branches: [main]
  pull_request:

jobs:
  junkyo-a11y:
    runs-on: ubuntu-latest
    steps:
      - name: Run Junkyo Accessibility Check
        uses: junkyojp-stack/junkyo-action@v1
        with:
          url: 'https://example.com'
          standard: 'jis2016' # jis2016 または wcag22
          fail-on: 'serious'  # critical | serious | moderate | minor
          # api-key: ${{ secrets.JUNKYO_API_KEY }} # 任意（Pro / Agency プラン用）
```

---

## ローカル CLI としての利用方法（Node.js 20+）

```bash
# 無料即時スキャン（APIキー不要）
node bin/junkyo-cli.js scan https://example.com --standard jis2016 --fail-on serious

# WCAG 2.2 / EN 301 549 (EAA) 基準 & JSON出力
node bin/junkyo-cli.js scan https://example.com --standard wcag22 --json

# Pro / Agency API キーを利用したスキャン
JUNKYO_API_KEY="jk_live_..." node bin/junkyo-cli.js scan https://example.com --standard wcag22
```

---

## 関連ツール ＆ 準拠ドキュメント（Junkyo プラットフォーム）

* **[Junkyo（準拠）トップページ・ライブ無料診断](https://junkyo.jp/)** — アカウント不要で 1 ページ即時診断
* **[Web制作会社・代理店向けホワイトラベル機能](https://junkyo.jp/agencies.html)** — 自社ロゴ入り納品レポート＆ROI 試算
* **[無料カラーコントラスト比チェッカー](https://junkyo.jp/tools/contrast-checker.html)** — WCAG 2.2 / JIS 7.1.4.3 即時判定
* **[JIS X 8341-3:2016 達成基準全 38 項目チェックリスト](https://junkyo.jp/guides/jis-x-8341-3-checklist.html)**
* **[JIS X 8341-3 附属書 JB 試験結果表示の書き方ガイド](https://junkyo.jp/guides/jis-x-8341-3-sample-report.html)**
* **[VPAT® 2.5Rev (WCAG 2.2 / EAA) 実務ガイド](https://junkyo.jp/guides/vpat-2-5-guide.html)**
* **[法人請求書払い・個別導入のご相談](https://junkyo.jp/contact.html)**

> **正直な検証範囲について（Honest Scope Note）**
> 本 Action / CLI による自動検査は、機械的に検証可能な達成基準（DOM構造・ARIA・コントラスト・ラベル・ターゲットサイズ等）を網羅的にチェックします。JIS X 8341-3:2016 附属書JB や VPAT 2.5Rev の正式な適合表明には、[Junkyo ワークスペース](https://junkyo.jp/#workspace) 上の目視・実キーボード検証チェックリストの併用が必要です。

---

## English Overview

**Junkyo Accessibility Gate** runs real Headless Chromium + `axe-core` + supplemental WCAG 2.2 checks against any public URL right inside GitHub Actions or local CI pipelines:

- Supports **`jis2016`** (JIS X 8341-3:2016) and **`wcag22`** (WCAG 2.2 AA / EN 301 549 / EAA)
- Fails builds deterministically on `critical`, `serious`, `moderate`, or `minor` violations
- Pairs seamlessly with [Junkyo Compliance](https://junkyo.jp/) for multi-page audits, interactive manual verification ledgers, **VPAT® 2.5Rev (HTML / Word)**, **JIS Annex JB**, and **zero-branding white-label agency reports**.

## License

MIT License — Copyright (c) 2026 [Junkyo](https://junkyo.jp)
