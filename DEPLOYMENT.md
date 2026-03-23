# デプロイ手順（Render + Vercel + Neon）

本アプリは以下の無料サービスを組み合わせて公開できます。

| レイヤー | サービス | 備考 |
|---------|---------|------|
| フロントエンド | [Vercel](https://vercel.com) | 静的サイトとして配信 |
| API サーバー | [Render](https://render.com) | Node.js Web Service（無料プランはアイドル後スリープ） |
| データベース | [Neon](https://neon.tech) | サーバーレス PostgreSQL（無料枠 0.5GB） |

> **注意:** Render の無料プランは 15 分間アクセスがないとサービスがスリープします。
> 次のアクセス時に約 30 秒の起動時間（コールドスタート）が発生します。

---

## 手順 1 — Neon データベースのセットアップ

1. [neon.tech](https://neon.tech) でアカウントを作成し、新しいプロジェクトを作成します。
2. ダッシュボードの「Connection Details」から **Connection string** をコピーします。
   形式: `postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/dbname?sslmode=require`
3. ローカル環境でスキーマを Neon に適用します:

   ```bash
   DATABASE_URL="<neon-connection-string>" pnpm --filter @workspace/db run push
   ```

   > `@workspace/db` パッケージ（drizzle-kit）がマイグレーションを実行します。

---

## 手順 2 — GitHub にコードを push する

1. GitHub でリポジトリを新規作成します（パブリック / プライベートどちらでも可）。
2. ローカルで以下を実行します:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

---

## 手順 3 — Render で API サーバーをデプロイ

1. [render.com](https://render.com) でアカウントを作成します。
2. ダッシュボードから **New > Web Service** を選択します。
3. GitHub リポジトリを連携し、先ほど push したリポジトリを選択します。
4. Render は自動的に `render.yaml` を検出し、以下の設定を読み込みます:
   - ビルドコマンド: `npm install -g pnpm@10 && pnpm install --frozen-lockfile && ...`
   - スタートコマンド: `node --enable-source-maps artifacts/api-server/dist/index.mjs`
5. **Environment Variables** に以下を手動で追加します:

   | キー | 値 |
   |-----|---|
   | `DATABASE_URL` | Neon の Connection string |
   | `CORS_ORIGIN` | *(手順 4 の後で設定)* |

6. **Deploy** をクリックしてデプロイを開始します。
7. デプロイ完了後、割り当てられた URL をメモします。
   例: `https://interview-training-api.onrender.com`

---

## 手順 4 — Vercel でフロントエンドをデプロイ

1. [vercel.com](https://vercel.com) でアカウントを作成します。
2. ダッシュボードから **New Project** を選択し、GitHub リポジトリを連携します。
3. Vercel は自動的に `vercel.json` を検出し、ビルド設定を読み込みます。
4. **Environment Variables** に以下を追加します:

   | キー | 値 |
   |-----|---|
   | `VITE_API_URL` | Render の API URL（例: `https://interview-training-api.onrender.com`） |

5. **Deploy** をクリックしてデプロイを開始します。
6. デプロイ完了後、割り当てられた URL をメモします。
   例: `https://my-interview-app.vercel.app`

---

## 手順 5 — Render の CORS 設定を更新

フロントエンドからの API リクエストを許可するため、Render 側に Vercel の URL を設定します。

1. Render ダッシュボードで API サービスの **Environment** タブを開きます。
2. `CORS_ORIGIN` の値に Vercel の公開 URL を設定します。
   例: `https://my-interview-app.vercel.app`
3. **Save Changes** をクリックし、サービスを **Manual Deploy** で再デプロイします。

---

## 確認

- Vercel の URL をブラウザで開き、アプリが表示されることを確認します。
- 候補者を作成し、面接セッションが正常に動作することを確認します。
- LLM を使う場合は設定画面から API キーを入力します（キーはブラウザの localStorage にのみ保存され、サーバーには送信されません）。

---

## トラブルシューティング

| 症状 | 原因と対処法 |
|-----|------------|
| API が 502 / 503 を返す | Render がスリープ中。数十秒待ってからリロードしてください。 |
| CORS エラーが出る | `CORS_ORIGIN` が Vercel の URL と一致しているか確認してください（末尾スラッシュなし）。 |
| DB 接続エラー | `DATABASE_URL` が正しい Neon Connection string か確認してください。`?sslmode=require` が必要です。 |
| フロントエンドが API に到達できない | `VITE_API_URL` が Render の URL と一致しているか確認し、Vercel を再デプロイしてください。 |
