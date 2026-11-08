# コードガイド

このサンプルに手を入れるときの決まり。いちばん大事なのは **「アルゴリズムの核が真っ先に読める」こと**。
機能を足すより、読んで分かることを優先する。作りは reaction-diffusion・boids サンプルにそろえている。

## 構成

React は画面の組み立てと操作パネルだけを担当し、描画は Three.js の API を直接書く（React Three Fiber は使わない）。

```
src/
  core/        ロジック。React も three も import しない。まずここを読む
    spaceColonization.ts    吸引点（アトラクタ）・木・1 ステップ（`step`）・太さ（`branchWeights`）。まずここを読む
    params.ts               影響の半径・消す半径・枝の長さと、ノード数の上限
    random.ts               種つきの乱数（同じ種なら同じ木）
  data/
    presets.ts           名前つきのプリセット（2D と 3D 共通）
  view2d/              2D の画面
  view3d/              3D の画面（view2d と同じ並び）
  ui/                  画面で使う React の部品
  shared/              部品ではない処理（言語・キーボード・色）
  App.tsx              タイトルと 2D / 3D のメニュー
tests/                 Vitest。core を直接テストする
```

## 依存方向

```
core  →  data  →  view2d / view3d  →  App
                     ↑
        shared  ───→  ui
```

- **view2d と view3d は直接 import し合わない**。両方で使うものは `ui/`（React の部品）か `shared/`（それ以外）に置く。
- `shared/` は three を import しない（`palette.ts` は色の表を返すだけで、テクスチャや頂点の色にするのは各 view）。

## コアロジックの要点

- `step` は **①各アトラクタが影響の半径内でいちばん近い枝を探す（近すぎたら食べる） → ②引かれた枝が、引いている点の向きの平均へ 1 つ伸びる** の 2 段。
- 最初の枝（根）がどのアトラクタからも遠いと何も起きないので、`reached` が立つまでは幹を最も近い点へ伸ばす。
- 近い枝の探索は、影響の半径を 1 マスにした格子（`grid`）で 3×3×3 マスだけ見る（2D は 3×3）。全部の枝と比べない。
- 2D は z = 0 の 3D として同じ関数で動かす（`dims: 2`）。

## 数値と見た目

- 2D の盤は 320 × 180 単位、3D の木は高さ約 100 単位。プリセットの `params3d` が 3D 用の値。
- 色は枝が生まれてからのステップ数で決める（`GLOW_STEPS`）。伸びている先端だけが光り、止まった枝は元の色に戻る。
- 色・太さ・表示は、動きや形に影響させない。

## 状態

- 再生中・速さ・数値・表示など UI に出す値は、各画面の React state に置く。
- 毎フレーム変わるもの（木・皿・描いた本数）は React state に入れず、`use***Scene` の ref に持つ。描画ループも React の外で回す。
- 画面の文字の決まり（`t({ ja, en })`・`?lang=en`・iframe の中では切り替えを出さない）は game-of-life と同じ。

## 命名・コメント・書式

- 命名・JSDoc・Prettier・`if` の本体を必ず `{ }` で囲む、などは game-of-life のコードガイドと同じ。
- コード中のコメントは英語で、**なぜその形にしたか**を書く。調整用の数値は名前付き定数にしてファイル先頭に置く。

## 確認

```bash
npm run typecheck
npm test
npm run format:check
npm run build
```
