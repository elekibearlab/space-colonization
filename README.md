[English](README.en.md) | 日本語

# Space-Colonization — 2D / 3D

葉や根が伸びる向きを決める点（アトラクタ）を置くと、枝がそこへ向かって分かれながら伸びていくアルゴリズムです。\
枝が点に届くとその点は消え、点がなくなるまで育ちます。樹木・根・葉脈のような形が、数行のルールから生まれます。\
画面上部のメニューで 2D・3D を切り替えて遊べます。

- **ブラウザで触る**:
  - [lab.elekibear.com/demos/space-colonization/](https://lab.elekibear.com/demos/space-colonization/)

| | |
|---|---|
| ![2D](docs/images/2d.png) | ![3D](docs/images/3d.png) |
| **2D** — 樹冠に向かって枝が伸びる | **3D** — 空間に伸びる枝 |

## できること

- **基本の動き**
  - 点の形のプリセット: 樹冠・傘・根・葉脈・サンゴ・ハート・なぞる（2D のみ。ドラッグで点を置く）
  - 3D は自動回転・ズーム
- **パラメータ**
  - 影響の半径・消す半径・枝の長さ
  - シード（同じ種なら同じ木になるので、撮り直しても同じ絵になる）
  - 色: 樹木・葉脈・根・ネオン（新しく伸びた枝ほど明るく光る）

## 技術構成

- React 19
- TypeScript
- Vite
- Three.js
- Vitest
- Prettier

## 起動方法

**必要なもの**

- [Node.js](https://nodejs.org/) 22.12 以上

リポジトリのフォルダで、次のコマンドを実行します。

```bash
npm install
npm run dev
```

表示された URL（通常は `http://localhost:5173/`）をブラウザで開きます。

右上の「JA | EN」を押すか、URL に `?lang=en` を付けると英語で表示します。末尾を `#3d` にすると 3D の画面から開きます。

## フォルダ構成

```
src/
  core/      空間コロニー化法のコアロジック。まずここを読む
  data/      木の形のプリセット
  view2d/    2D の画面
  view3d/    3D の画面
  ui/        2D と 3D で共通の部品
  shared/    キーボード操作・言語・色
tests/       テストコード
```

## コードの読みどころ

ロジックは `src/core/` にまとまっています。フレームワークや three に依存しない純粋なコードなので、ここを読むと仕組みが分かります。

1. **[`src/core/spaceColonization.ts`](src/core/spaceColonization.ts)** — 引き寄せる点 → いちばん近い枝を探す → 平均の向きへ 1 節伸ばす → 近づいた点を消す。2D も 3D も同じコード（2D は z = 0 のまま）
2. **[`src/core/params.ts`](src/core/params.ts)** — 影響半径・消す半径・枝の長さ・ノード数の上限
3. **[`src/data/presets.ts`](src/data/presets.ts)** — 木の形のプリセット（点をどこに撒くか、根をどこに置くか）
4. **[`src/shared/palette.ts`](src/shared/palette.ts)** — 古い枝と、生まれたばかりの枝の色
5. **[`src/view2d/scene/useTreeScene.ts`](src/view2d/scene/useTreeScene.ts)**・**[`src/view3d/scene/useTreeScene.ts`](src/view3d/scene/useTreeScene.ts)** — 固定の 1/60 秒で `step` を呼び、増えた枝を描き足す

木は「枝の節（ノード）」の配列と、「引き寄せる点（アトラクタ）」の配列でできています。\
`step` は 1 回で次の 2 つをします。

```ts
// 1. 各アトラクタは、影響半径の中でいちばん近い節を 1 つ探す
//    kill より近ければ食べられて消える。そうでなければ、その節を自分の方へ引く
pullX[nearest] += (a.x - node.x) / distance;   // 向きの単位ベクトルを足していく
pullCount[nearest]++;

// 2. 引かれた節は、引かれた向きの平均へ、length だけ伸びる（少しだけランダムを混ぜる）
const dx = pullX[i] / pullCount[i] + (tree.random() - 0.5) * JITTER;
tree.nodes.push({ x: parent.x + dx * length, /* ... */ parent: i, birth: tree.steps });
```

最初は点が遠すぎて、どの節も引かれないことがあります。そのときだけ `growTrunk` が、いちばん近い点へ幹を伸ばします。\
近い節を探すときは、節を `influence` の大きさのマス目に分けた `grid` を使うので、全部の節を見ずに済みます。

枝の太さは `branchWeights` で決めます。「その節の先にぶら下がる節の数」を、親は子より番号が小さいことを使って、後ろから 1 回なぞるだけで数えます。\
新しい枝が光るのは、`birth`（生まれたステップ）が最近の節だけ色を変えているからです。

## 参考

- Adam Runions, Brendan Lane, Przemyslaw Prusinkiewicz, "Modeling Trees with a Space Colonization Algorithm", *Eurographics Workshop on Natural Phenomena* (2007)

## ドキュメント

- [コードガイド](docs/code_guide.md) — 手を入れるときの決まり

## ライセンス

[LICENSE](LICENSE) を参照してください。
