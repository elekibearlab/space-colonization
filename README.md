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

## コードを読むには

[docs/code_guide.md](docs/code_guide.md) に、フォルダ構成と読む順番があります。

## ライセンス

[LICENSE](LICENSE) を参照してください。
