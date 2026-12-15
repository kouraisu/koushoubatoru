# 無茶振り交渉バトル — 説得極限法廷

AI（Gemini）やローカル判定エンジンを相手に、理不尽な無茶振りを言葉と知略で論破し、制限ターン内に納得度100%を目指す交渉バトルゲームです。

## 収録案件

1. **案件 01: ゼノ・ヴァイス司令官** — 「あと5分で地球をレーザーで消滅させる」
2. **案件 02: 強欲魔王 ヴァルザーク** — 「勇者討伐の予算はゼロ円だ！」
3. **案件 03: AI裁判長 ジャッジ・ゼロ** — 「月曜朝の二度寝は終身刑」
4. **案件 04: 美食評論家 黒羽ゴロー** — 「150円のカップ麺に星はつけられん」

---

## GitHub Pages で公開する（静的ホスティング）

このリポジトリには GitHub Actions ワークフロー（`.github/workflows/deploy.yml`）が含まれており、**GitHub Pages 上でそのまま遊べる構成**になっています。

1. このリポジトリを GitHub にプッシュします（デフォルトブランチ `main`）。
2. GitHub リポジトリの **Settings > Pages** を開き、**Source** を **GitHub Actions** に変更します。
3. 自動ビルドが完了すると公開URLでゲームが動作します。
   - サーバーレスの静的環境では、キャラクターごとの弱点・NG判定・感情変化を備えた **ローカル判定エンジン** が自動起動します。
   - 別サーバー（Cloud Run / Render 等）にバックエンドをホストした場合は、Repository Variables の `VITE_API_BASE_URL` にサーバーURLを設定すると、GitHub Pages 上からでもリアルタイム AI 対戦に接続できます。

---

## ローカル環境・フルスタック（Gemini API 連携）で動かす

Node.js 22 以上を推奨します。

```bash
# 1. 依存パッケージのインストール
npm install

# 2. 環境変数の設定
cp .env.example .env
# .env 内の GEMINI_API_KEY にご自身のキーを設定してください

# 3. 開発サーバー起動 (http://localhost:3000)
npm run dev
```

本番ビルド＆起動:

```bash
npm run build
npm start
```

テスト＆型チェック:

```bash
npm test
npm run lint
```
