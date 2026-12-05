/*
 * Ohmwork's own words, per language: its pages in the sidebar and ⌘K (toolbox, symbols), the home page's pitch
 * and reference cards, and the circuit kit (schematic switches, the 2D / 3D view). The shell, the lesson /
 * chapter / glossary pages, the lab kit, the film player and the account speak jim-learn/kit's words (with
 * this course's changes in src/site/text.ts). Lesson text lives in MDX (<slug>.mdx / <slug>.en.mdx), course
 * titles in src/curriculum (curriculum.en.ts), a widget's words beside the widget (useCopy).
 *
 * `en` is typed from `zh`, so a key added to one and not the other fails the type check.
 */
const zh = {
  nav: {
    tools: "工具箱",
    symbols: "符号速查",
    toolsKeywords: ["tools", "calculator", "计算器"],
    symbolsKeywords: ["symbol", "原理图符号"],
  },
  search: { tools: "工具" },
  home: {
    title: "动手拨一拨，电路就看懂了",
    lead: (lessons: number) => `每个概念都配一个能拖、能调、会动的小实验。从电压电流讲到传感器、射频和 PCB 设计，${lessons} 节课，一步一步来。`,
    toolsText: "色环、分压、限流电阻、滤波器……常用的计算器都在这里。",
    symbolsText: "原理图上的符号长什么样、叫什么、引脚怎么分。",
    glossaryText: "遇到没见过的词和缩写，来这里查一句话解释。",
  },
  kit: {
    switchOpen: "断开开关",
    switchClose: "闭合开关",
    view: "画法",
    flat: "平面",
    solid: "立体",
    solidLoading: "正在载入立体图",
    solidFailed: "这台设备画不出立体图，先看平面的。",
  },
}

export type SiteText = typeof zh

const en: SiteText = {
  nav: {
    tools: "Toolbox",
    symbols: "Symbols",
    toolsKeywords: ["tools", "calculator"],
    symbolsKeywords: ["symbol", "schematic symbols"],
  },
  search: { tools: "Tools" },
  home: {
    title: "Nudge it, and the circuit makes sense",
    lead: (lessons) => `Every idea comes with a small experiment you can drag, tune and watch move. From voltage and current to sensors, radio and PCB design: ${lessons} lessons, one step at a time.`,
    toolsText: "Color codes, dividers, LED resistors, filters… the everyday calculators.",
    symbolsText: "What schematic symbols look like, what they're called, which pin is which.",
    glossaryText: "A one-line explanation for every term and abbreviation in the course.",
  },
  kit: {
    switchOpen: "Open the switch",
    switchClose: "Close the switch",
    view: "View",
    flat: "2D",
    solid: "3D",
    solidLoading: "Loading the 3D view",
    solidFailed: "This device can't draw the 3D view, so here is the flat one.",
  },
}

const ja: SiteText = {
  nav: {
    tools: "ツールボックス",
    symbols: "回路図記号一覧",
    toolsKeywords: ["tools", "calculator", "計算ツール", "電卓"],
    symbolsKeywords: ["symbol", "回路図記号", "シンボル"],
  },
  search: { tools: "ツール" },
  home: {
    title: "動かして試せば、回路が見えてくる",
    lead: (lessons) => `すべての概念に、ドラッグして調整できる実験ラボを用意しました。電圧や電流の基礎からセンサー、無線・RF、プリント基板の設計まで、全 ${lessons} 課を順を追って学べます。`,
    toolsText: "カラーコード、分圧、LED電流制限抵抗、フィルタなど、よく使う計算ツールをまとめました。",
    symbolsText: "回路図に描かれる記号の形、名前、端子の見分け方を確認できます。",
    glossaryText: "講座に出てくる用語や略語を、1〜2文で手早く調べられます。",
  },
  kit: {
    switchOpen: "スイッチを開く",
    switchClose: "スイッチを閉じる",
    view: "表示",
    flat: "平面",
    solid: "立体",
    solidLoading: "3D表示を読み込んでいます",
    solidFailed: "この端末では3D表示を描画できないため、平面図を表示しています。",
  },
}

export const SITE_TEXT = { zh, en, ja }
