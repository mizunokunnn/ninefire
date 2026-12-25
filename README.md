# 九つの灯籠

2人で離れて遊ぶ、スマホ向けの対戦カードゲームです。

- `index.html`：ゲーム本体（コンピューターとの練習もできます）
- `firebase-config.js`：Firebaseの接続設定（公開される前提の識別情報です）
- `database.rules.json`：Realtime Databaseのルール。変更したら、Firebaseの「ルール」タブに貼って公開します

`main` に入れた内容が、GitHub Pagesで公開されます。

## 神域（`kakine/`）

2人で離れて遊ぶ、天使と悪魔が壁で囲い合う陣取りゲームです。接続設定とデータベースのルールは「九つの灯籠」と共通です。

- `kakine/index.html`：画面と通信
- `kakine/engine.js`：ルールとコンピューターの思考
