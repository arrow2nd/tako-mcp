# tako-mcp

[Octopus Energy API](https://developer.octopus.energy/docs/api/) の MCP サーバー。

電気・ガスの使用量、料金プラン、単価などを MCP ツール経由で取得できます。Claude をはじめとする LLM でのエネルギー使用状況の分析に活用できます。

## 特徴

- 電気・ガスの使用量データ取得
- 料金プロダクト一覧・単価検索（Agile の30分単位価格にも対応）
- 基本料金（スタンディングチャージ）の取得
- 郵便番号からのグリッド供給ポイント検索
- MPAN/MPRN/シリアル番号の自動解決（LLM コンテキストには露出しない）
- プライバシー重視: 住所等の個人情報はツールレスポンスから除外

## 必要条件

- Node.js 22+
- Octopus Energy の API キーとアカウント番号

## セットアップ

### API キーとアカウント番号の取得

メールアドレスとパスワードから、Kraken GraphQL API 経由で取得できます。

```bash
npx tako-mcp-get-credentials
```

対話的に Email / Password を入力すると、`OCTOPUS_API_KEY` と `OCTOPUS_ACCOUNT_NUMBER` が標準出力に出力されます。

```bash
# .env ファイルに直接書き出す場合
npx tako-mcp-get-credentials > .env
```

デフォルトでは Octopus Energy Japan の API (`https://api.oejp-kraken.energy/v1/graphql/`) を使用します。他リージョンの場合は `KRAKEN_GRAPHQL_URL` 環境変数で上書きしてください。

## 使い方

デフォルトは stdio トランスポートで動作します。

```bash
OCTOPUS_API_KEY=<token> OCTOPUS_ACCOUNT_NUMBER=A-AAAA1111 npx tako-mcp
```

### HTTP モード

`--http` フラグで Streamable HTTP トランスポートに切り替えられます。

```bash
OCTOPUS_API_KEY=<token> OCTOPUS_ACCOUNT_NUMBER=A-AAAA1111 npx tako-mcp --http
```

`PORT` 未指定時は空きポートが自動選択されます。

### 環境変数

| 変数名 | 必須 | 説明 |
|---|---|---|
| `OCTOPUS_API_KEY` | Yes | Octopus Energy API キー（Basic Auth のユーザー名として使用） |
| `OCTOPUS_ACCOUNT_NUMBER` | Yes | アカウント番号（例: `A-AAAA1111`） |
| `PORT` | No | HTTP モード時のポート番号（デフォルト: 自動選択） |

## MCP ツール一覧

| ツール | 説明 | 認証 |
|---|---|---|
| `get_account_info` | メーター情報と料金プラン履歴（住所は除外） | 必要 |
| `get_electricity_consumption` | 電気の使用量データ（期間グルーピング対応） | 必要 |
| `get_gas_consumption` | ガスの使用量データ（期間グルーピング対応） | 必要 |
| `list_products` | 利用可能な料金プロダクト一覧 | 不要 |
| `get_product` | プロダクト詳細（地域別料金含む） | 不要 |
| `get_electricity_rates` | 電気料金の単位料金（standard/day/night） | 不要 |
| `get_gas_rates` | ガス料金の単位料金 | 不要 |
| `get_standing_charges` | 電気・ガスの基本料金 | 不要 |
| `get_grid_supply_point` | 郵便番号からグリッド供給ポイントを検索 | 不要 |

## クライアント設定

### Claude Desktop / Claude Code

```json
{
  "mcpServers": {
    "tako-mcp": {
      "command": "npx",
      "args": ["-y", "tako-mcp"],
      "env": {
        "OCTOPUS_API_KEY": "<your-api-key>",
        "OCTOPUS_ACCOUNT_NUMBER": "A-AAAA1111"
      }
    }
  }
}
```

### HTTP モード

```json
{
  "mcpServers": {
    "tako-mcp": {
      "type": "http",
      "url": "http://localhost:<port>/mcp"
    }
  }
}
```

## 開発

```bash
npm install
npm run dev        # tsx で起動
npm run build      # tsup でバンドル
npm run typecheck  # 型チェック
npm run check      # Lint & フォーマット (Biome)
```

## ライセンス

MIT
