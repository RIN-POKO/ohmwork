import { BatteryMedium, Binary, Combine, Divide, Hourglass, Lightbulb, Omega, Palette, RadioTower, Timer, Volume2, Waves, type LucideIcon } from "lucide-react"
import type { Locale } from "../i18n/locale.ts"

/*
 * The toolbox's list: names, icons, order and search words. The sidebar's ⌘K palette reads it, so it
 * stays free of the calculators themselves (those, with KaTeX, load with the tools page).
 * Ids are URLs (/tools/<id>): don't rename one that has shipped.
 *
 * vite.config.ts loads this file in plain Node (through seo.ts), so it imports with relative paths.
 */
export interface ToolMeta {
  id: string
  title: string
  titleEn: string
  titleJa: string
  icon: LucideIcon
  /** Extra words the ⌘K palette matches. */
  keywords: string[]
  /** The same in English, keeping the useful Chinese words so a search works in either language. */
  keywordsEn: string[]
  /** The same in Japanese. */
  keywordsJa: string[]
  /** The lesson that explains it: "basics/ohms-law". */
  lesson?: string
}

export interface ToolGroup {
  label: string
  labelEn: string
  labelJa: string
  tools: ToolMeta[]
}

export const TOOL_GROUPS: ToolGroup[] = [
  {
    label: "元件",
    labelEn: "Components",
    labelJa: "部品",
    tools: [
      {
        id: "color-code",
        title: "电阻色环",
        titleEn: "Resistor color code",
        titleJa: "抵抗カラーコード",
        icon: Palette,
        keywords: ["color code", "resistor", "色环", "色码", "读数", "E24", "E96"],
        keywordsEn: ["color code", "resistor", "bands", "E24", "E96", "电阻色环", "色环", "色码"],
        keywordsJa: ["color code", "resistor", "カラーコード", "抵抗", "E24", "E96"],
        lesson: "components/resistors",
      },
      {
        id: "led",
        title: "LED 限流电阻",
        titleEn: "LED resistor",
        titleJa: "LED電流制限抵抗",
        icon: Lightbulb,
        keywords: ["LED", "限流电阻", "current limiting", "压降"],
        keywordsEn: ["LED", "current limiting", "series resistor", "forward voltage", "限流电阻", "压降"],
        keywordsJa: ["LED", "電流制限抵抗", "直列抵抗", "順方向電圧"],
        lesson: "semiconductors/leds-zeners",
      },
      {
        id: "series-parallel",
        title: "电阻串联与并联",
        titleEn: "Series and parallel",
        titleJa: "抵抗の直列・並列",
        icon: Combine,
        keywords: ["series", "parallel", "串联", "并联", "等效电阻"],
        keywordsEn: ["series", "parallel", "resistor", "equivalent resistance", "串联", "并联", "等效电阻"],
        keywordsJa: ["series", "parallel", "直列", "並列", "合成抵抗"],
        lesson: "basics/series-parallel",
      },
    ],
  },
  {
    label: "电路",
    labelEn: "Circuits",
    labelJa: "回路",
    tools: [
      {
        id: "ohm",
        title: "欧姆定律与功率",
        titleEn: "Ohm's law and power",
        titleJa: "オームの法則と電力",
        icon: Omega,
        keywords: ["ohm's law", "V=IR", "欧姆", "电流", "电压", "功率"],
        keywordsEn: ["ohm's law", "V=IR", "current", "voltage", "resistance", "power", "欧姆", "电流", "电压", "功率"],
        keywordsJa: ["ohm's law", "V=IR", "オームの法則", "電流", "電圧", "抵抗", "電力"],
        lesson: "basics/ohms-law",
      },
      {
        id: "divider",
        title: "分压器",
        titleEn: "Voltage divider",
        titleJa: "分圧回路",
        icon: Divide,
        keywords: ["voltage divider", "分压", "分压电阻"],
        keywordsEn: ["voltage divider", "resistor divider", "分压器", "分压", "分压电阻"],
        keywordsJa: ["voltage divider", "分圧", "分圧抵抗"],
        lesson: "basics/voltage-divider",
      },
      {
        id: "battery",
        title: "电池续航",
        titleEn: "Battery life",
        titleJa: "電池の駆動時間",
        icon: BatteryMedium,
        keywords: ["battery", "mAh", "续航", "电池"],
        keywordsEn: ["battery", "mAh", "runtime", "capacity", "续航", "电池"],
        keywordsJa: ["battery", "mAh", "電池", "駆動時間", "容量"],
        lesson: "basics/power-energy",
      },
    ],
  },
  {
    label: "交流与射频",
    labelEn: "AC and RF",
    labelJa: "交流とRF",
    tools: [
      {
        id: "rc",
        title: "RC 时间常数与截止频率",
        titleEn: "RC timing and cutoff",
        titleJa: "RC時定数とカットオフ周波数",
        icon: Hourglass,
        keywords: ["RC", "time constant", "cutoff", "时间常数", "截止频率", "滤波"],
        keywordsEn: ["RC", "time constant", "cutoff frequency", "filter", "low-pass", "时间常数", "截止频率", "滤波"],
        keywordsJa: ["RC", "時定数", "カットオフ周波数", "フィルタ", "ローパス"],
        lesson: "ac-signals/rc-filters",
      },
      {
        id: "lc",
        title: "LC 谐振频率",
        titleEn: "LC resonance",
        titleJa: "LC共振周波数",
        icon: Waves,
        keywords: ["LC", "resonance", "谐振", "谐振频率"],
        keywordsEn: ["LC", "resonance", "resonant frequency", "tank circuit", "谐振", "谐振频率"],
        keywordsJa: ["LC", "共振", "共振周波数"],
        lesson: "ac-signals/resonance",
      },
      {
        id: "decibel",
        title: "分贝换算",
        titleEn: "Decibel converter",
        titleJa: "デシベル換算",
        icon: Volume2,
        keywords: ["dB", "dBm", "decibel", "分贝"],
        keywordsEn: ["dB", "dBm", "decibel", "gain", "ratio", "分贝"],
        keywordsJa: ["dB", "dBm", "デシベル", "利得", "比"],
        lesson: "ac-signals/spectrum",
      },
      {
        id: "wavelength",
        title: "频率与波长",
        titleEn: "Wavelength",
        titleJa: "周波数と波長",
        icon: RadioTower,
        keywords: ["wavelength", "frequency", "波长", "天线", "antenna"],
        keywordsEn: ["wavelength", "frequency", "antenna", "dipole", "波长", "天线"],
        keywordsJa: ["wavelength", "frequency", "波長", "周波数", "アンテナ", "ダイポール"],
        lesson: "rf/em-waves",
      },
    ],
  },
  {
    label: "数字与定时",
    labelEn: "Digital and timing",
    labelJa: "デジタルとタイマー",
    tools: [
      {
        id: "adc",
        title: "ADC 分辨率",
        titleEn: "ADC resolution",
        titleJa: "ADC分解能",
        icon: Binary,
        keywords: ["ADC", "LSB", "分辨率", "参考电压"],
        keywordsEn: ["ADC", "LSB", "resolution", "reference voltage", "bits", "分辨率", "参考电压"],
        keywordsJa: ["ADC", "LSB", "分解能", "基準電圧", "ビット"],
        lesson: "digital/adc-dac",
      },
      {
        id: "555",
        title: "555 无稳态振荡",
        titleEn: "555 astable",
        titleJa: "555非安定マルチバイブレータ",
        icon: Timer,
        keywords: ["555", "astable", "振荡", "占空比"],
        keywordsEn: ["555", "astable", "oscillator", "timer", "duty cycle", "振荡", "占空比"],
        keywordsJa: ["555", "発振", "タイマー", "デューティ比"],
        lesson: "analog/oscillators-555",
      },
    ],
  },
]

/** Every tool in on-screen order. The first is what /tools opens on a wide screen. */
export const TOOLS: ToolMeta[] = TOOL_GROUPS.flatMap((g) => g.tools)

export const toolPath = (id: string) => `/tools/${id}`

/** A tool's name and search words in a language. */
export function toolText(tool: ToolMeta, locale: Locale): { title: string; keywords: string[] } {
  if (locale === "ja") return { title: tool.titleJa, keywords: tool.keywordsJa }
  return locale === "en" ? { title: tool.titleEn, keywords: tool.keywordsEn } : { title: tool.title, keywords: tool.keywords }
}

/** A group heading in the tool list, in a language. */
export function toolGroupLabel(group: ToolGroup, locale: Locale): string {
  if (locale === "ja") return group.labelJa
  return locale === "en" ? group.labelEn : group.label
}
