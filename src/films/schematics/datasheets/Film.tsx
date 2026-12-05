import * as React from "react"
import { useCopy, useLocale } from "@/i18n/react"
import { FilmPlayer } from "../../FilmPlayer"
import { Draw, Scene, Svg, T, V, enter, glide, localizeFilm, span, type FilmDef, type StageProps } from "../../kit"
import { AMP, FG, GOOD, MUTED, POWER, Pill, VOLT, riseAt } from "../shared"
import timing from "./timing.json"
import audio from "./audio.mp3"

const COPY = {
  zh: {
    title: "读懂数据手册",
    subtitle: "知道去哪一节找什么",
    pills: ["极限参数", "典型值", "曲线"],
    outroTitle: "动手查一查",
    outroSub: "输入降到 4.5 V，再切到「典型值」",
    maxNotEnough: "最大值：不够用",
    typEnough: "典型值：显示够用",
    structRows: [
      { name: "首页", note: "能不能用，最简单怎么接" },
      { name: "引脚定义", note: "每个脚叫什么" },
      { name: "极限参数", note: "绝对不能碰的线" },
      { name: "电气特性", note: "最小、典型、最大" },
      { name: "曲线", note: "随温度、电压怎么变" },
      { name: "封装尺寸", note: "画封装用" },
    ],
    ldoVinTitle: "一颗 LDO 的输入电压",
    absLabel: "极限参数",
    recLabel: "推荐工作条件",
    recOk: "各项指标有保证",
    unGuaranteed: "不保证",
    mayDamage: "可能损坏",
    absNote: "极限参数：不是能长期工作的线",
    elecRowTitle: "电气特性表的一行",
    mtmHeads: ["最小", "典型", "最大"],
    param: "参数",
    dropout: "压差",
    typNote: "常温下多数芯片，不保证",
    maxNote: "厂家保证的边界",
    worstNote: "设计按最坏情况：取对你不利的一头",
    minVinTitle: "输入至少要多少伏",
    out3v3: "输出 3.3 V",
    drop1v3: "压差 1.3 V",
    atLeast: "输入至少",
    typ4v4: "典型值算出 4.4 V",
    onlySome: "只保证一部分芯片能用",
    mosfetRow: "MOSFET 手册里的一行",
    rdsOn: "导通电阻",
    testCond: "测试条件",
    condPills: ["结温 25 °C", "VGS = 10 V", "标准测试板"],
    drv10: "10 V 驱动",
    drv33: "3.3 V 驱动",
    small: "小",
    muchLarger: "大不少",
    tjName: "结温",
    tjFormula: "= 环境温度 + 发热 × 热阻",
    upper125: "上限 125 °C",
    only4Left: "只剩 4 °C",
    allowedHeat: "允许的发热",
    ambientTemp: "环境温度",
    atTop: "额定用到顶",
    derateMargin: "降额：留出余量",
    hotterLess: "越热，能散的越少",
  },
  ja: {
    title: "データシートの読み方",
    subtitle: "どの節で何を探すかを知る",
    pills: ["絶対最大定格", "標準値", "特性曲線"],
    outroTitle: "自分でチェックしてみよう",
    outroSub: "入力を 4.5 V に下げて「標準値」に切り替えてみよう",
    maxNotEnough: "最大値：不足",
    typEnough: "標準値：足りるように見える",
    structRows: [
      { name: "表紙", note: "使えるか、最も基本的な接続" },
      { name: "ピン定義", note: "各ピンの名称と役割" },
      { name: "絶対最大定格", note: "絶対に超えてはならない境界" },
      { name: "電気的特性", note: "最小・標準・最大" },
      { name: "特性曲線", note: "温度・電圧による変化" },
      { name: "パッケージ寸法", note: "フットプリント作成用" },
    ],
    ldoVinTitle: "LDO の入力電圧",
    absLabel: "絶対最大定格",
    recLabel: "推奨動作条件",
    recOk: "各特性が保証される",
    unGuaranteed: "保証外",
    mayDamage: "破損の恐れ",
    absNote: "絶対最大定格：連続動作してよい値ではない",
    elecRowTitle: "電気的特性表の1行",
    mtmHeads: ["最小", "標準", "最大"],
    param: "パラメータ",
    dropout: "ドロップアウト",
    typNote: "常温の多数派であり保証値ではない",
    maxNote: "メーカー保証の境界",
    worstNote: "設計はワーストケース（不利な側）で行う",
    minVinTitle: "入力は最低何 V 必要か",
    out3v3: "出力 3.3 V",
    drop1v3: "ドロップアウト 1.3 V",
    atLeast: "最低入力",
    typ4v4: "標準値では 4.4 V",
    onlySome: "一部の個体しか保証できない",
    mosfetRow: "MOSFET データシートの1行",
    rdsOn: "オン抵抗",
    testCond: "測定条件",
    condPills: ["TJ = 25 °C", "VGS = 10 V", "標準評価基板"],
    drv10: "10 V 駆動",
    drv33: "3.3 V 駆動",
    small: "小さい",
    muchLarger: "かなり大きい",
    tjName: "ジャンクション温度",
    tjFormula: "= 周囲温度 + 発熱 × 熱抵抗",
    upper125: "上限 125 °C",
    only4Left: "残り 4 °C",
    allowedHeat: "許容損失",
    ambientTemp: "周囲温度",
    atTop: "定格いっぱい",
    derateMargin: "ディレーティング：余裕を持つ",
    hotterLess: "暑いほど放熱できる電力が減る",
  },
}

const CAPTIONS_JA = [
  "データシートは何十ページもありますが、最初から読む必要はありません。どの節に何があるか知っていれば十分です。",
  "構成はほぼ共通です。表紙、ピン定義、絶対最大定格、電気的特性、特性曲線、最後にパッケージ寸法です。",
  "絶対最大定格は超えると壊れる境界線であり、連続動作できるラインではありません。",
  "設計では推奨動作条件だけを見ます。12 V 以内であれば各特性が保証されます。",
  "電気的特性には最小・標準・最大の3列があります。",
  "標準値は保証されないため、ワーストケースで計算する必要があります。",
  "出力 3.3 V、ドロップアウト最大 1.3 V なら、入力は最低 4.6 V 必要です。",
  "すべての数値の横には測定条件があり、条件が変われば数値も当てになりません。",
  "ジャンクション温度は周囲温度に、発熱と熱抵抗の積を足して求めます。",
  "121 °C となり、上限まで残りわずか 4 °C です。",
  "周囲が暑いほど放熱できる電力は減るため、部品はディレーティングして余裕を持たせます。",
  "下の実験台で入力を 4.5 V に下げ、「標準値」に切り替えてどう変わるか見てみましょう。",
]

const LINES_JA: Record<string, string> = {
  intro: "データシートは何十ページもありますが、最初から読む必要はありません。どの節に何があるか知っていれば十分です。",
  struct: "構成はほぼ共通です。表紙、ピン定義、絶対最大定格、電気的特性、特性曲線、最後にパッケージ寸法です。",
  abs: "絶対最大定格は超えると壊れる境界線であり、連続動作できるラインではありません。",
  rec: "設計では推奨動作条件だけを見ます。12 V 以内であれば各特性が保証されます。",
  mtm: "電気的特性には最小・標準・最大の3列があります。標準値は保証されないため、ワーストケースで計算する必要があります。",
  calc: "出力 3.3 V、ドロップアウト最大 1.3 V なら、入力は最低 4.6 V 必要です。",
  cond: "すべての数値の横には測定条件があり、条件が変われば数値も当てになりません。",
  tj: "ジャンクション温度は周囲温度に、発熱と熱抵抗の積を足して求めます。121 °C となり、上限まで残りわずか 4 °C です。",
  derate: "周囲が暑いほど放熱できる電力は減るため、部品はディレーティングして余裕を持たせます。",
  outro: "下の実験台で入力を 4.5 V に下げ、「標準値」に切り替えてどう変わるか見てみましょう。",
}

/*
 * 读懂数据手册, ~69 s. Scenes, each keyed to its line:
 *   title → the fixed structure of a datasheet → absolute maximum vs recommended range (a voltage bar)
 *   → min / typ / max row → 3.3 V + 1.3 V = 4.6 V → test conditions → junction temperature → derating curve → "try the lab".
 */
function Stage({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const title = span(t, 0.25, b.struct - 0.45)
  const struct = span(t, b.struct - 0.25, b.abs - 0.45)
  const limits = span(t, b.abs - 0.25, b.mtm - 0.45)
  const mtm = span(t, b.mtm - 0.25, b.calc - 0.45)
  // the typical-value aside comes right after "四点六伏": keep the scene up through the gap so it can be read
  const calc = span(t, b.calc - 0.25, b.cond - 0.2)
  const cond = span(t, b.cond - 0.25, b.tj - 0.45)
  const tj = span(t, b.tj - 0.25, b.derate - 0.45)
  const derate = span(t, b.derate - 0.25, b.outro - 0.45)
  const outro = enter(t, b.outro - 0.1, 0.5)
  const rise = (at: number, d = 1.6) => riseAt(t, at, still, d)

  return (
    <>
      <Scene o={title}>
        <T x={50} y={19} size={8} weight={600} o={enter(t, 0.3, 0.6)} dy={rise(0.3)}>
          {c.title}
        </T>
        <T x={50} y={28.5} size={2.8} color={MUTED} o={enter(t, b.intro + 1.0)}>
          {c.subtitle}
        </T>
        <Pill x={26} y={38} o={enter(t, b.intro + 1.3)}>
          {c.pills[0]}
        </Pill>
        <Pill x={50} y={38} o={enter(t, b.intro + 1.6)}>
          {c.pills[1]}
        </Pill>
        <Pill x={74} y={38} o={enter(t, b.intro + 1.9)}>
          {c.pills[2]}
        </Pill>
      </Scene>

      <Scene o={struct}>
        <Struct t={t} b={b} still={still} />
      </Scene>
      <Scene o={limits}>
        <Limits t={t} b={b} still={still} />
      </Scene>
      <Scene o={mtm}>
        <MinTypMax t={t} b={b} still={still} />
      </Scene>
      <Scene o={calc}>
        <Calc t={t} b={b} still={still} />
      </Scene>
      <Scene o={cond}>
        <Cond t={t} b={b} still={still} />
      </Scene>
      <Scene o={tj}>
        <Junction t={t} b={b} still={still} />
      </Scene>
      <Scene o={derate}>
        <Derate t={t} b={b} still={still} />
      </Scene>

      <Scene o={outro}>
        <T x={50} y={15} size={6} weight={600} dy={rise(b.outro)}>
          {c.outroTitle}
        </T>
        <T x={50} y={23} size={2.8} color={MUTED} o={enter(t, b.lab)} dy={rise(b.lab, 1)}>
          {c.outroSub}
        </T>
        <Pill x={36} y={34} o={enter(t, b.outro + 0.4)} color={POWER}>
          {c.maxNotEnough}
        </Pill>
        <Pill x={64} y={34} o={enter(t, b.typ2 - 0.3)} color={GOOD}>
          {c.typEnough}
        </Pill>
        <Svg>
          <g opacity={enter(t, b.typ2)} transform={`translate(0 ${still ? 0 : Math.sin(t * 3.2) * 0.6})`} strokeWidth={0.45}>
            <path d="M50 42 V49 M47.6 46.6 L50 49 L52.4 46.6" />
          </g>
        </Svg>
      </Scene>
    </>
  )
}

const Sub = ({ children }: { children: React.ReactNode }) => <span style={{ fontSize: "0.62em", verticalAlign: "-0.25em", fontStyle: "normal" }}>{children}</span>

// ── structure ────────────────────────────────────────────────────────────────

function Struct({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = (at: number, d = 1.0) => riseAt(t, at, still, d)
  const rows = [
    { at: b.home, ...c.structRows[0] },
    { at: b.pins, ...c.structRows[1] },
    { at: b.absW, ...c.structRows[2] },
    { at: b.elec, ...c.structRows[3] },
    { at: b.curve, ...c.structRows[4] },
    { at: b.pkg, ...c.structRows[5] },
  ]
  const page = enter(t, b.struct, 0.6)
  const active = (i: number) => enter(t, rows[i].at, 0.3) * (i < rows.length - 1 ? 1 - enter(t, rows[i + 1].at, 0.3) : 1)
  return (
    <>
      <Svg>
        <g opacity={page}>
          <rect x={10} y={8} width={24} height={40} rx={1.2} stroke={MUTED} />
        </g>
        {rows.map((r, i) => {
          const y = 11 + i * 6.2
          const a = active(i)
          const seen = enter(t, r.at, 0.3)
          return (
            <g key={r.name}>
              <rect x={13} y={y} width={18} height={4.4} rx={0.6} fill={AMP} fillOpacity={0.12 * seen + 0.25 * a} stroke={a > 0.3 ? AMP : MUTED} strokeWidth={0.2} opacity={page} />
            </g>
          )
        })}
      </Svg>
      {rows.map((r, i) => {
        const y = 13.2 + i * 6.2
        const o = enter(t, r.at, 0.4)
        return (
          <React.Fragment key={r.name}>
            <T x={42} y={y + 3.2} size={3.6} weight={600} anchor="start" o={o} dy={rise(r.at)} color={i === 2 ? POWER : undefined}>
              {r.name}
            </T>
            <T x={66} y={y + 3.2} size={2.5} anchor="start" color={MUTED} o={o}>
              {r.note}
            </T>
          </React.Fragment>
        )
      })}
    </>
  )
}

// ── limits vs recommended ────────────────────────────────────────────────────

const vx = (v: number) => 10 + (v * 80) / 18

function Limits({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = (at: number, d = 1.0) => riseAt(t, at, still, d)
  const bar = enter(t, b.abs, 0.6)
  const red = enter(t, b.line - 0.1, 0.5)
  const note = enter(t, b.notwork - 0.2, 0.5)
  const green = enter(t, b.recW, 0.7)
  const twelve = enter(t, b.twelve - 0.1, 0.4)
  const gray = enter(t, b.twelve + 0.3, 0.5)
  const y = 30
  return (
    <>
      <T x={50} y={11} size={2.6} color={MUTED} o={bar}>
        {c.ldoVinTitle}
      </T>
      <Svg>
        <rect x={vx(0)} y={y - 1.6} width={vx(18) - vx(0)} height={3.2} rx={0.5} stroke={MUTED} opacity={bar} />
        <rect x={vx(15)} y={y - 1.6} width={vx(18) - vx(15)} height={3.2} fill={POWER} fillOpacity={0.35} stroke="none" opacity={red} />
        <rect x={vx(0)} y={y - 1.6} width={(vx(12) - vx(0)) * green} height={3.2} fill={GOOD} fillOpacity={0.35} stroke="none" />
        <rect x={vx(12)} y={y - 1.6} width={vx(15) - vx(12)} height={3.2} fill={VOLT} fillOpacity={0.22} stroke="none" opacity={gray} />
        <path d={`M${vx(15)} ${y - 5} V${y + 3.5}`} stroke={POWER} strokeWidth={0.5} opacity={red} />
        <path d={`M${vx(12)} ${y - 5} V${y + 3.5}`} stroke={GOOD} strokeWidth={0.5} opacity={twelve} />
      </Svg>
      <T x={vx(15) + 0.5} y={y - 8} size={3} weight={600} color={POWER} anchor="start" o={red} dy={rise(b.line)} className="tabular">
        15 V
      </T>
      <T x={vx(15) + 0.5} y={y - 12.4} size={2.4} color={POWER} anchor="start" o={red}>
        {c.absLabel}
      </T>
      <T x={vx(12) - 0.5} y={y - 8} size={3} weight={600} color={GOOD} anchor="end" o={twelve} dy={rise(b.twelve)} className="tabular">
        12 V
      </T>
      <T x={vx(12) - 0.5} y={y - 12.4} size={2.4} color={GOOD} anchor="end" o={enter(t, b.recW, 0.4)}>
        {c.recLabel}
      </T>
      <T x={vx(0) + 1} y={y + 8} size={2.6} anchor="start" color={GOOD} weight={600} o={green}>
        {c.recOk}
      </T>
      <T x={(vx(12) + vx(15)) / 2} y={y + 8} size={2.4} color={VOLT} o={gray}>
        {c.unGuaranteed}
      </T>
      <T x={(vx(15) + vx(18)) / 2 + 0.5} y={y + 8} size={2.4} color={POWER} o={red}>
        {c.mayDamage}
      </T>
      <T x={50} y={44} size={3.2} weight={600} color={POWER} o={note} dy={rise(b.notwork - 0.2)}>
        {c.absNote}
      </T>
    </>
  )
}

// ── min / typ / max ──────────────────────────────────────────────────────────

function MinTypMax({ t, b, still }: StageProps) {
  const cp = useCopy(COPY)
  const rise = (at: number, d = 1.0) => riseAt(t, at, still, d)
  const tbl = enter(t, b.mtm, 0.6)
  const cols = [
    { x: 52, at: b.min, head: cp.mtmHeads[0], val: "—" },
    { x: 68, at: b.typ, head: cp.mtmHeads[1], val: "1.1 V" },
    { x: 84, at: b.max, head: cp.mtmHeads[2], val: "1.3 V" },
  ]
  const hot = enter(t, b.worst - 0.2, 0.5)
  return (
    <>
      <T x={50} y={9} size={2.6} color={MUTED} o={tbl}>
        {cp.elecRowTitle}
      </T>
      <Svg>
        <g stroke="var(--border)" strokeWidth={0.15} opacity={tbl}>
          <path d="M10 21 H94 M10 31 H94" />
        </g>
        <rect x={76} y={15} width={16} height={22} rx={1.2} stroke={GOOD} strokeWidth={0.4} opacity={hot} />
      </Svg>
      <T x={12} y={18} size={2.4} color={MUTED} anchor="start" o={tbl}>
        {cp.param}
      </T>
      <T x={12} y={26} size={3.4} weight={600} anchor="start" o={tbl}>
        {cp.dropout}
      </T>
      {cols.map((c, i) => (
        <React.Fragment key={c.head}>
          <T x={c.x} y={18} size={2.6} color={MUTED} o={enter(t, c.at, 0.4)}>
            {c.head}
          </T>
          <T x={c.x} y={26} size={4} weight={600} o={enter(t, c.at + 0.1, 0.4)} dy={rise(c.at)} className="tabular" color={i === 2 && hot > 0.3 ? GOOD : undefined}>
            {c.val}
          </T>
        </React.Fragment>
      ))}
      <T x={60} y={37} size={2.4} color={MUTED} o={enter(t, b.typ + 0.4)}>
        {cp.typNote}
      </T>
      <T x={84} y={41} size={2.4} color={GOOD} o={enter(t, b.max + 0.4)}>
        {cp.maxNote}
      </T>
      <T x={50} y={49} size={3.4} weight={600} o={enter(t, b.worst)} dy={rise(b.worst)} color={GOOD}>
        {cp.worstNote}
      </T>
    </>
  )
}

// ── 3.3 V + 1.3 V ────────────────────────────────────────────────────────────

const sx = (v: number) => 10 + v * (80 / 6)

function Calc({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = (at: number, d = 1.0) => riseAt(t, at, still, d)
  const out = enter(t, b.out, 0.6)
  const drop = enter(t, b.drop, 0.6)
  const need = enter(t, b.need - 0.1, 0.4)
  const y = 28
  return (
    <>
      <T x={50} y={11} size={2.6} color={MUTED} o={enter(t, b.calc + 0.1)}>
        {c.minVinTitle}
      </T>
      <Svg>
        <rect x={sx(0)} y={y - 3} width={(sx(3.3) - sx(0)) * out} height={6} rx={0.6} fill={VOLT} fillOpacity={0.28} stroke={VOLT} strokeWidth={0.3} />
        <rect x={sx(3.3)} y={y - 3} width={(sx(4.6) - sx(3.3)) * drop} height={6} rx={0.6} fill={POWER} fillOpacity={0.28} stroke={POWER} strokeWidth={0.3} />
        <path d={`M${sx(4.6)} ${y - 7} V${y + 5}`} stroke={GOOD} strokeWidth={0.5} opacity={need} />
        <path d={`M${sx(4.4)} ${y - 4} V${y + 7}`} stroke={MUTED} strokeWidth={0.3} strokeDasharray="0.9 0.8" opacity={enter(t, b.need + 0.3, 0.4)} />
      </Svg>
      <T x={(sx(0) + sx(3.3)) / 2} y={y} size={3} weight={600} color={VOLT} o={out} className="tabular">
        {c.out3v3}
      </T>
      <T x={(sx(3.3) + sx(4.6)) / 2} y={y - 6.8} size={2.6} weight={600} color={POWER} o={drop} className="tabular" dy={rise(b.drop, 0.6)}>
        {c.drop1v3}
      </T>
      <T x={sx(4.6) + 1} y={y - 11} size={4.2} weight={600} color={GOOD} anchor="start" o={need} dy={rise(b.need)} className="tabular">
        4.6 V
      </T>
      <T x={sx(4.6) + 1} y={y - 6.8} size={2.4} color={GOOD} anchor="start" o={need}>
        {c.atLeast}
      </T>
      <T x={sx(4.4) - 1} y={y + 10} size={2.4} color={MUTED} anchor="end" o={enter(t, b.need + 0.3, 0.4)} className="tabular">
        {c.typ4v4}
      </T>
      <T x={50} y={46} size={2.6} color={MUTED} o={enter(t, b.need + 0.6)} dy={rise(b.need + 0.6, 0.8)}>
        {c.onlySome}
      </T>
    </>
  )
}

// ── test conditions ──────────────────────────────────────────────────────────

function Cond({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = (at: number, d = 1.0) => riseAt(t, at, still, d)
  // after the previous scene has gone (it stays up through the gap)
  const row = enter(t, b.cond + 0.2, 0.5)
  const vary = enter(t, b.vary - 0.2, 0.5)
  const barA = enter(t, b.vary, 0.7)
  const barB = enter(t, b.vary + 0.7, 0.9)
  return (
    <>
      <T x={50} y={9} size={2.6} color={MUTED} o={row}>
        {c.mosfetRow}
      </T>
      <T x={12} y={22} size={3.4} weight={600} anchor="start" o={row} dy={rise(b.cond + 0.2, 0.8)}>
        {c.rdsOn} <V>R</V>
        <span style={{ fontSize: "0.6em", verticalAlign: "-0.25em" }}>DS(on)</span>
      </T>
      <T x={56} y={15.5} size={2.4} color={MUTED} anchor="start" o={row}>
        {c.testCond}
      </T>
      <Pill x={66} y={21} o={enter(t, b.condW, 0.4)}>
        {c.condPills[0]}
      </Pill>
      <Pill x={66} y={28} o={enter(t, b.condW + 0.4, 0.4)}>
        {c.condPills[1]}
      </Pill>
      <Pill x={66} y={35} o={enter(t, b.condW + 0.8, 0.4)}>
        {c.condPills[2]}
      </Pill>
      <Svg>
        <rect x={36} y={41.2} width={6 * barA} height={3} rx={0.4} fill={GOOD} fillOpacity={0.4} stroke={GOOD} strokeWidth={0.25} />
        <rect x={36} y={46.8} width={40 * barB} height={3} rx={0.4} fill={POWER} fillOpacity={0.35} stroke={POWER} strokeWidth={0.25} />
      </Svg>
      <T x={12} y={42.7} size={2.6} anchor="start" o={vary} className="tabular">
        {c.drv10}
      </T>
      <T x={12} y={48.3} size={2.6} anchor="start" o={vary} className="tabular">
        {c.drv33}
      </T>
      <T x={44} y={42.7} size={2.4} color={GOOD} weight={600} anchor="start" o={barA}>
        {c.small}
      </T>
      <T x={78} y={48.3} size={2.4} color={POWER} weight={600} anchor="start" o={barB}>
        {c.muchLarger}
      </T>
    </>
  )
}

// ── junction temperature ─────────────────────────────────────────────────────

const tx = (c: number) => 10 + ((c - 20) * 80) / 110

function Junction({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = (at: number, d = 1.0) => riseAt(t, at, still, d)
  const frame = enter(t, b.formula + 1.0, 0.6)
  const num = enter(t, b.formula + 2.2, 0.5)
  const res = enter(t, b.res - 0.2, 0.6)
  const left = enter(t, b.left - 0.2, 0.5)
  const y = 40
  return (
    <>
      <T x={50} y={11} size={3.8} weight={600} o={enter(t, b.tj + 0.1)} dy={rise(b.tj + 0.1)}>
        <span style={{ color: POWER }}>{c.tjName}</span> {c.tjFormula}
      </T>
      <T x={50} y={21} size={3.2} color={MUTED} o={num} dy={rise(b.formula + 2.2, 0.8)} className="tabular">
        <V>T</V>
        <Sub>J</Sub> = 40 + 0.9 × 90
      </T>
      <Svg>
        <rect x={tx(20)} y={y - 2.2} width={tx(130) - tx(20)} height={4.4} rx={0.6} stroke={MUTED} opacity={frame} />
        <rect x={tx(20)} y={y - 2.2} width={(tx(121) - tx(20)) * res} height={4.4} rx={0.6} fill={POWER} fillOpacity={0.3} stroke="none" />
        <path d={`M${tx(125)} ${y - 5.5} V${y + 5}`} stroke={FG} strokeWidth={0.45} opacity={frame} />
        <path d={`M${tx(121)} ${y + 2.6} V${y + 5.5}`} stroke={POWER} strokeWidth={0.45} opacity={res} />
        <path d={`M${tx(121)} ${y + 8} H${tx(125)} M${tx(121)} ${y + 7} V${y + 9} M${tx(125)} ${y + 7} V${y + 9}`} stroke={POWER} strokeWidth={0.35} opacity={left} />
      </Svg>
      <T x={tx(20)} y={y + 5.5} size={2.2} color={MUTED} anchor="start" o={frame} className="tabular">
        20 °C
      </T>
      <T x={tx(125)} y={y - 9} size={2.6} weight={600} o={frame} anchor="middle" className="tabular">
        {c.upper125}
      </T>
      <T x={66} y={y + 12.5} size={4} weight={600} color={POWER} anchor="middle" o={res} dy={rise(b.res)} className="tabular">
        121 °C
      </T>
      <T x={77} y={y + 12.5} size={3} weight={600} color={POWER} anchor="start" o={left} className="tabular">
        {c.only4Left}
      </T>
    </>
  )
}

// ── derating ─────────────────────────────────────────────────────────────────

const dx = (c: number) => 14 + (c - 25) * 0.72
const dy = (p: number) => 46 - p * 28

function Derate({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = (at: number, d = 1.0) => riseAt(t, at, still, d)
  const axes = enter(t, b.derate, 0.6)
  const line = enter(t, b.hot, 1.4)
  const pt = enter(t, b.margin - 3.2, 0.4)
  const safe = enter(t, b.margin - 1.0, 0.5)
  void glide
  return (
    <>
      <Svg>
        <g opacity={axes} stroke={MUTED} strokeWidth={0.25}>
          <path d={`M14 ${dy(1.25)} V46 H90`} />
        </g>
        <Draw d={`M${dx(25)} ${dy(1.11)} L${dx(125)} ${dy(0)}`} p={line} stroke={POWER} strokeWidth={0.5} />
        <circle cx={dx(40)} cy={dy(0.9)} r={1} fill={VOLT} stroke="none" opacity={pt} />
        <circle cx={dx(40)} cy={dy(0.6)} r={1} fill={GOOD} stroke="none" opacity={safe} />
        <path d={`M${dx(40)} ${dy(0.9) + 1.8} V${dy(0.6) - 1.8} M${dx(40) - 0.8} ${dy(0.6) - 2.8} L${dx(40)} ${dy(0.6) - 1.8} L${dx(40) + 0.8} ${dy(0.6) - 2.8}`} stroke={GOOD} strokeWidth={0.3} opacity={safe} />
      </Svg>
      <T x={16} y={9} size={2.4} color={MUTED} anchor="start" o={axes}>
        {c.allowedHeat}
      </T>
      <T x={13} y={dy(1.11)} size={2.2} color={MUTED} anchor="end" o={axes} className="tabular">
        1.1 W
      </T>
      <T x={52} y={50.5} size={2.4} color={MUTED} o={axes}>
        {c.ambientTemp}
      </T>
      <T x={dx(25)} y={49.5} size={2.2} color={MUTED} o={axes} className="tabular">
        25 °C
      </T>
      <T x={dx(125)} y={49.5} size={2.2} color={MUTED} o={axes} className="tabular">
        125 °C
      </T>
      <T x={dx(40) + 3} y={dy(0.9) - 3.2} size={2.4} color={VOLT} weight={600} anchor="start" o={pt} dy={rise(b.margin - 3.2, 0.6)}>
        {c.atTop}
      </T>
      <T x={dx(40) + 3} y={dy(0.6) + 4.5} size={2.8} color={GOOD} weight={600} anchor="start" o={safe} dy={rise(b.margin - 1.0, 0.6)}>
        {c.derateMargin}
      </T>
      <T x={72} y={22} size={3} weight={600} color={POWER} o={line} dy={rise(b.hot, 0.8)}>
        {c.hotterLess}
      </T>
    </>
  )
}

export const film: FilmDef = {
  title: "读懂数据手册",
  audio,
  timing,
  poster: 3.6,
  Stage,
}

export default function DatasheetsFilm() {
  const locale = useLocale()
  return <FilmPlayer film={localizeFilm(film, locale, COPY.ja.title, CAPTIONS_JA, LINES_JA)} />
}
