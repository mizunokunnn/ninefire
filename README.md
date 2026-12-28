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
- `kakine/lessons.js`：チュートリアルの問題

## 面影（`omokage/`）

2人で離れて遊ぶ、隠した5枚の札を質問で見破る推理ゲームです。接続設定とデータベースのルールは「九つの灯籠」と共通です。

- `omokage/index.html`：画面と通信
- `omokage/engine.js`：ルール、質問カード、コンピューターの思考

## はらっぱ（`harappa/`）

2歳と4歳の子ども向けの知育ゲームです。1台の端末だけで動き、通信はしません。

- `harappa/index.html`：画面
- `harappa/game.js`：4つの遊びと、声・音
- `harappa/art.js`：動物、果物、形の絵
