import type { Locale, TextOverrides } from "jim-learn/kit/config"

/*
 * Where Ohmwork's words differ from the kit's (jim-learn/kit text.ts): search and the glossary's example, and the
 * page descriptions the build writes. The build reads it in Node too (src/site/seo.ts), so it imports only types.
 */
export const TEXT: Partial<Record<Locale, TextOverrides>> = {
  zh: {
    search: { placeholder: "搜索课程、工具和术语" },
    glossary: { placeholder: "例如：阻抗、PWM、pull-up" },
    seo: {
      chapterDescription: (summary, n) => `${summary}共 ${n} 节课，每节配一个能动手调的交互仿真。`,
      lessonDescription: (summary, chapter, level, minutes) => `${summary}「${chapter}」一章，${level}，约 ${minutes} 分钟，边拖边看的交互仿真。`,
    },
  },
  en: {
    search: { placeholder: "Search lessons, tools and terms" },
    glossary: { placeholder: "For example: impedance, PWM, pull-up" },
    seo: {
      chapterDescription: (summary, n) => `${summary} ${n} lessons, each with an interactive simulation you can tune.`,
      lessonDescription: (summary, chapter, level, minutes) => `${summary} From “${chapter}”, ${level.toLowerCase()}, about ${minutes} minutes, with simulations you can drag.`,
    },
  },
  ja: {
    search: { placeholder: "レッスン、ツール、用語を検索" },
    glossary: { placeholder: "例：インピーダンス、PWM、プルアップ" },
    seo: {
      chapterDescription: (summary, n) => `${summary} 全 ${n} 課、各レッスンに動かして試せるシミュレーション付き。`,
      lessonDescription: (summary, chapter, level, minutes) => `${summary}「${chapter}」（${level}・約 ${minutes} 分）、ドラッグして試せるシミュレーション付き。`,
    },
  },
}
