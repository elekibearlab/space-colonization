[English](README.en.md) | 日本語

# Space-Colonization — 2D / 3D

葉や根が伸びる向きを決める点（アトラクタ）の配置から、枝分かれを作るアルゴリズムです。\
枝が点に届くとその点は消え、点がなくなるまで育ちます。これにより、樹木・根・葉脈のような形が、数行のルールから生まれます。\
画面上部のメニューで 2D・3D を切り替えて遊べます。

- **ブラウザで触る**:
  - [lab.elekibear.com/demos/space-colonization/](https://lab.elekibear.com/demos/space-colonization/)

| | |
|---|---|
| ![2D](docs/images/2d.png) | ![3D](docs/images/3d.png) |
| **2D** — 樹冠に向かって枝が伸びる | **3D** — 空間に伸びる枝 |

## できること

- **基本の動き**
  - プリセット: 樹冠・傘・根・葉脈・サンゴ・ハート
  - ドラッグで点を置く（2Dのみ）
- **パラメータ**
  - 影響の半径・消す半径・枝の長さ
  - シード
  - 色: 樹木・葉脈・根・ネオン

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

右上の「JA | EN」を押すか、URL に `?lang=en` を付けると英語で表示します。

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

ロジックは `src/core/` にまとまっています。フレームワークやライブラリに依存しない純粋なコードなので、ここを読むと仕組みが分かります。

1. **[`src/core/spaceColonization.ts`](src/core/spaceColonization.ts)** — 引き寄せる点 → いちばん近い枝を探す → 平均の向きへ 1 節伸ばす → 近づいた点を消す。
2. **[`src/core/params.ts`](src/core/params.ts)** — 影響半径・消す半径・枝の長さ・ノード数の上限
3. **[`src/data/presets.ts`](src/data/presets.ts)** — 木の形のプリセット
4. **[`src/shared/palette.ts`](src/shared/palette.ts)** — 枝の色
5. **[`src/view2d/scene/useTreeScene.ts`](src/view2d/scene/useTreeScene.ts)**・**[`src/view3d/scene/useTreeScene.ts`](src/view3d/scene/useTreeScene.ts)** — 盤面への描画

木は「枝の節（ノード）」の配列と、「引き寄せる点（アトラクタ）」の配列でできています。\
`step` は 1 回で次の 2 つをします。

```ts
// 1. 各アトラクタは、影響半径の中でいちばん近い節（nearest）を引く
for (const a of tree.attractors) {
  // … nearest を探す。半径の中に節がなければ、点を残して次へ
  if (nearestSquared < kill * kill) {
    continue; // 枝が届いたので、点を消す
  }
  pullX[nearest] += (a.x - node.x) / distance; // 向きの単位ベクトルを足していく
  pullCount[nearest]++;
  alive.push(a);
}
tree.attractors = alive; // 残った点だけにする

// 2. 引かれた節は、向きの平均へ length だけ伸びる（少しだけランダムを混ぜる）
for (let i = 0; i < count; i++) {
  if (pullCount[i] === 0) {
    continue;
  }
  let dx = pullX[i] / pullCount[i] + (tree.random() - 0.5) * JITTER;
  // … 長さを 1 にそろえる
  tree.nodes.push({ x: parent.x + dx * length, /* y, z */ parent: i, birth: tree.steps });
}
```

最初は点が遠すぎて、どの節も引かれないことがあります。そのときだけ `growTrunk` が、いちばん近い点へ幹を伸ばします。\
近い節を探すときは、節を `influence` の大きさのマス目に分けた `grid` を使うので、全部の節を見ずに済みます。

枝の太さは `branchWeights` で決めます。「その節の先にぶら下がる節の数」を、後ろから数えます。

## 参考

- Adam Runions, Brendan Lane, Przemyslaw Prusinkiewicz, "Modeling Trees with a Space Colonization Algorithm", *Eurographics Workshop on Natural Phenomena* (2007)

## ドキュメント

- [コードガイド](docs/code_guide.md) — 手を入れるときの決まり

## ライセンス

[LICENSE](LICENSE) を参照してください。
