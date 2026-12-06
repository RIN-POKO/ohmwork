<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/cover-en-dark.png">
  <img alt="Ohmwork：手を動かして試せば、回路が見えてくる。右側には講座内でドラッグして回せる3DのArduino Uno" src="docs/images/cover-en-light.png">
</picture>

手を動かしながら学べるインタラクティブ電子回路講座です。すべてのテーマに、ドラッグやスライダーで数値を調整できる小さな実験ラボを備えました。オームの法則から高周波・PCB設計まで全57レッスンを収録し、最後には3種類の実在するオープンソース開発ボードを分解して読み解きます。登録不要で、スマートフォンからも学べます。

**[学習を始める →](https://rin-poko.github.io/ohmwork/)** · [中文](README.zh.md) · [English](README.en.md)

- **動かせる実験ラボ**：値を1つ変えると、計算式・グラフ・波形がリアルタイムに連動します
- **1分間のアニメーション解説**と、各レッスンに理解度を確認できる小テスト（解説付き）を収録
- **3Dビュー**：アンテナの指向性パターン、電磁波、開発ボード全体をドラッグで回転して観察できます
- **リファレンス**：12種類の計算ツール、回路記号早見表、用語集をいつでも参照できます

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-en-dark.gif">
    <img alt="正弦波を重ねて方形波を作るデモ：高調波スライダーを1から25へ動かすと合成波形が方形波に近づき、スペクトラムの棒が順に点灯する" src="docs/images/demo-en-light.gif" width="600">
  </picture>
</p>

## カリキュラム

5つのステージ、全13章・57レッスンで構成されています。各章の名前をクリックすると直接開けます。

| ステージ | 学べること | 章 |
| --- | --- | --- |
| **回路の基礎** | 電気の正体、回路の計算方法、よく使う基本部品 | [電気の基礎](https://rin-poko.github.io/ohmwork/learn/basics) · [基本部品](https://rin-poko.github.io/ohmwork/learn/components) · [交流と信号](https://rin-poko.github.io/ohmwork/learn/ac-signals) |
| **半導体とアナログ回路** | スイッチング、増幅、電圧の安定化 | [半導体素子](https://rin-poko.github.io/ohmwork/learn/semiconductors) · [アナログ回路](https://rin-poko.github.io/ohmwork/learn/analog) · [電源回路](https://rin-poko.github.io/ohmwork/learn/power) |
| **デジタル・マイコン・センサー** | 0と1から、外界を感知するシステムまで | [デジタル回路](https://rin-poko.github.io/ohmwork/learn/digital) · [マイコンと通信バス](https://rin-poko.github.io/ohmwork/learn/mcu) · [センサー](https://rin-poko.github.io/ohmwork/learn/sensors) |
| **無線と実践設計** | 高周波（RF）の入門から、回路図と基板の設計へ | [RFと無線](https://rin-poko.github.io/ohmwork/learn/rf) · [回路図の読み方](https://rin-poko.github.io/ohmwork/learn/schematics) · [回路とPCB設計](https://rin-poko.github.io/ohmwork/learn/design) |
| **実機ボード解析** | 実在のオープンソース開発ボードをブロックごとに解読 | [Arduino Uno](https://rin-poko.github.io/ohmwork/learn/boards/arduino-uno) · [Raspberry Pi Pico](https://rin-poko.github.io/ohmwork/learn/boards/raspberry-pi-pico) · [ESP32-DevKitC](https://rin-poko.github.io/ohmwork/learn/boards/esp32-devkitc) |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-en-dark.png">
  <img alt="Ohmworkのトップページ：左側のサイドバーにステージ別の全章と学習進捗、右側にキャッチコピーとオームの法則の実験台" src="docs/images/home-en-light.png">
</picture>

## ローカルでの実行

```bash
npm install
npm run dev    # http://localhost:5273（日本語がデフォルト、/zh で中国語、/en で英語）
```

[開発ドキュメント](docs/DEVELOPMENT.md) · [レッスン作成ガイド](docs/AUTHORING.md) · [設計ドキュメント](docs/DESIGN.md)（中国語）

## ライセンス

[MIT](LICENSE)。実機ボード解析においてメーカーの設計をもとに描き直した図版は元のライセンスを継承しており、各レッスンの末尾に「図版の出典」として記載しています。
