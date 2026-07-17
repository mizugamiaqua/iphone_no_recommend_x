# iPhone で X (Twitter) の「おすすめ欄」を非表示にする

iPhone で使う X の「おすすめ」タブ・おすすめユーザー・トレンド枠を非表示にするためのツール集です。

- ホームの **「おすすめ」タブを非表示** にして、常に **「フォロー中」タブ** を表示
- タイムラインに挟まる **「おすすめユーザー」** を非表示
- タイムラインに挟まる **トレンド枠** を非表示

## 収録ファイル

| ファイル | 用途 |
| --- | --- |
| [`userscript/x-hide-recommendations.user.js`](userscript/x-hide-recommendations.user.js) | **推奨。** Safari + Userscripts アプリで動くユーザースクリプト。タブの自動切り替えまで行う唯一の方法 |
| [`css/x-hide-recommendations.css`](css/x-hide-recommendations.css) | CSS のみ版。Stay などの CSS 注入機能で使う場合向け |
| [`adguard/x-hide-recommendations.txt`](adguard/x-hide-recommendations.txt) | AdGuard for iOS のユーザールール / カスタムフィルタ版 |

---

## 1. ブラウザ(Safari)での使い方 — 推奨

### Userscripts アプリを使う方法

1. App Store から **[Userscripts](https://apps.apple.com/jp/app/userscripts/id1463298887)**(無料・オープンソース)をインストール
2. Userscripts アプリを開き、スクリプトの保存フォルダを設定(初回のみ)
3. `userscript/x-hide-recommendations.user.js` の内容を新規スクリプトとして保存
   - このリポジトリの [Raw 表示](../../raw/main/userscript/x-hide-recommendations.user.js) からコピーすると簡単です
4. **設定アプリ → アプリ → Safari → 機能拡張 → Userscripts** を有効化し、`x.com` へのアクセスを「許可」
5. Safari で <https://x.com> を開くと、「おすすめ」タブが消え、自動的に「フォロー中」が表示されます

> Stay など他のユーザースクリプト管理アプリでも同じスクリプトが使えます。

### ホーム画面にアプリのように追加する

Safari で `x.com` を開いた状態で **共有 → ホーム画面に追加** すると、アプリ感覚で「おすすめなし版 X」を起動できます(Userscripts の機能拡張はホーム画面から開いた場合にも適用されます)。

### AdGuard for iOS を使う方法

1. AdGuard の **フィルタ → ユーザールール** に `adguard/x-hide-recommendations.txt` の内容を貼り付け
2. `:has()` を使うルールがあるため、**「高度な保護 (Advanced Protection)」を有効化**(Safari 16.4 以降なら無効でもおおむね動作します)

※ AdGuard / CSS のみ版は要素を「隠す」ことしかできないため、タブの自動切り替えはできません。初回に一度「フォロー中」をタップすれば、以降は X が選択状態を記憶します。

---

## 2. 公式アプリ(X アプリ)での対応

**正直な制約:** iPhone の公式 X アプリは(脱獄しない限り)内部の表示をスクリプトや CSS で書き換えることができません。また X アプリは証明書ピンニングを使っているため、AdGuard 等の通信フィルタも効きません。「おすすめ」タブそのものをアプリ内から消す設定も X には存在しません。

そのうえで、実用的な対策は次の 2 つです。

### 方法 A: ショートカットで「アプリを開いたら Safari 版に飛ばす」(実質的な非表示)

上記のユーザースクリプトを入れた Safari 版へ自動で誘導することで、アプリを開いても「おすすめ」を見ずに済みます。

1. **ショートカット** アプリ → **オートメーション** タブ → 右上の **+**
2. **「アプリ」** を選択 → アプリに **X** を指定、「開いたとき」+「すぐに実行」を選択
3. アクションに **「URL を開く」** を追加し、URL に `https://x.com/home` を設定
4. 以降、X アプリを開くと自動で Safari の X(おすすめ非表示版)が開きます

### 方法 B: アプリ内で「フォロー中」タブを維持する運用

アプリの仕様として、ホーム上部のタブで **「フォロー中」を選択すると、その選択はしばらく記憶されます**。ただし X の仕様で、一定期間アプリを開かないと「おすすめ」に戻されることがあります。戻っていたら再度「フォロー中」をタップしてください(これはアプリ側の仕様で、外部から固定する手段はありません)。

---

## カスタマイズ

`userscript/x-hide-recommendations.user.js` の先頭にある `SETTINGS` で、機能ごとに ON/OFF できます。

```js
const SETTINGS = {
  hideForYouTab: true,      // 「おすすめ」タブを非表示
  forceFollowingTab: true,  // 自動で「フォロー中」に切り替え
  hideWhoToFollow: true,    // 「おすすめユーザー」を非表示
  hideTrends: true,         // タイムライン内のトレンド枠を非表示
  hideSidebar: true,        // (PC表示)右サイドバーのおすすめを非表示
};
```

## 注意事項

- X の画面構造(`data-testid` など)は予告なく変更されることがあります。動かなくなった場合はセレクタの更新が必要です。
- 本ツールは表示を隠すだけで、X のアカウント設定やアルゴリズムには影響しません。
