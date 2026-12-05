import * as React from "react"
import { useCopy, useLocale } from "@/i18n/react"
import { FilmPlayer } from "../../FilmPlayer"
import { Draw, M, Scene, Svg, T, V, enter, glide, lerp, localizeFilm, span, type FilmDef, type StageProps } from "../../kit"
import { AMP, HEAT, LINE, MUTED, Outro, VOLT, Box, HArrow, curve, rnd, riseFn, sceneO } from "../shared"
import timing from "./timing.json"
import audio from "./audio.mp3"

const COPY = {
  zh: {
    title: "传感器与信号调理",
    physTitle: "温度 · 光 · 重量",
    physSub: "世界上的物理量",
    mcu: "单片机",
    mcuSub: "只认电压和数字",
    outroHint: "拖动实验台里的放大倍数和平均次数",
    chainNames: ["传感器", "信号调理", "模数转换器", "单片机"],
    chainNotes: ["又小又吵", "放大、滤波", "变成数字", "读进来"],
    outTitle: "传感器交给你的信号",
    outCards: [
      { name: "模拟量", ex: "热敏电阻 · LM35" },
      { name: "数字量", ex: "DS18B20 · BME280" },
      { name: "开关量", ex: "霍尔开关 · 人体感应" },
    ],
    hiLo: "高 / 低",
    resolution: "分辨率",
    resSub: "读数有多细",
    accuracy: "精度",
    accSub: "读数有多准",
    readingVal: "读数 25.3 °C",
    trueBand: "真实值可能在这一段",
    adcRange: "转换器的量程",
    gainLabel: "放大 ",
    ampSmall: "信号太小，只用了量程的一小截",
    ampGood: "放大到正好占满量程",
    ampClip: "读数顶在最大值，波形被削平",
    saturated: "饱和",
    sensorRead: "传感器读数",
    trueTemp: "真实温度",
    iceWater: "冰水 ",
    boilWater: "沸水 ",
    reads: "读 ",
    idealLine: "理想：读数 = 真实",
    twoPointLine: "两点定一条线",
    sameTemp: "同一个温度，连读几次",
    eachDot: "每个点是一次读数，总在跳",
    meanVal: "平均值",
    noise: "噪声",
    avgCount: "平均次数 ",
    noiseDiv: "，噪声 ÷ √",
  },
  ja: {
    title: "センサーとシグナルコンディショニング",
    physTitle: "温度 · 光 · 重さ",
    physSub: "物理の世界の量",
    mcu: "マイコン",
    mcuSub: "電圧と数値しか読めない",
    outroHint: "下のラボで増幅率と平均回数を動かしてみよう",
    chainNames: ["センサー", "信号調整", "A/D 変換器", "マイコン"],
    chainNotes: ["小さくノイジー", "増幅・フィルタ", "数値に変換", "読み取る"],
    outTitle: "センサーが出力する信号",
    outCards: [
      { name: "アナログ量", ex: "サーミスタ · LM35" },
      { name: "デジタル量", ex: "DS18B20 · BME280" },
      { name: "スイッチ出力", ex: "ホールスイッチ · 人感" },
    ],
    hiLo: "High / Low",
    resolution: "分解能",
    resSub: "目盛りの細かさ",
    accuracy: "精度",
    accSub: "値の正確さ",
    readingVal: "読み取り 25.3 °C",
    trueBand: "真の値はこの範囲にある",
    adcRange: "ADC の測定範囲",
    gainLabel: "増幅 ",
    ampSmall: "信号が小さく、レンジの一部しか使えていない",
    ampGood: "レンジいっぱいにちょうど収まるよう増幅",
    ampClip: "読み取り値が上限に張り付き、波形が潰れる",
    saturated: "飽和",
    sensorRead: "センサー読み取り値",
    trueTemp: "真の温度",
    iceWater: "氷水 ",
    boilWater: "沸騰水 ",
    reads: "表示 ",
    idealLine: "理想：読み取り ＝ 真値",
    twoPointLine: "2点で直線を決める",
    sameTemp: "同じ温度を連続で何回か測る",
    eachDot: "各点が1回の測定値で、ふらついている",
    meanVal: "平均値",
    noise: "ノイズ",
    avgCount: "平均回数 ",
    noiseDiv: "、ノイズ ÷ √",
  },
}

const CAPTIONS_JA = [
  "マイコンが認識できるのは電圧と数値だけで、温度や光、重さはそのままでは電圧ではありません。",
  "センサーがそれらを電気信号に変え、整えてから ADC（A/D 変換器）へ送って読み取ります。",
  "出力はアナログ量、デジタル量、High/Low だけのスイッチ出力の3種類です。",
  "分解能は読み取り値がどれだけ細かいか、精度はどれだけ正確かを表します。",
  "0.0625 °C 刻みで読めても、実際の温度とは 0.5 °C ずれていることがあります。",
  "信号が小さすぎるときは先に増幅して、ADC の測定範囲を最大限に使います。",
  "ただし増幅しすぎると読み取り値が最大値に張り付きます。これを飽和と呼びます。",
  "読み取り値にズレがあるときは、氷水 0 °C と沸騰水 100 °C の2つの既知の点で校正します。",
  "読み取り値がふらつくときは、",
  "複数回測って平均を取ると、ノイズが回数の平方根に反比例して減ります。",
  "下の実験で増幅率を変えて、読み取り値がどう細かくなるか見てみましょう。",
]

const LINES_JA: Record<string, string> = {
  intro: "マイコンが認識できるのは電圧と数値だけで、温度や光、重さはそのままでは電圧ではありません。",
  chain: "センサーがそれらを電気信号に変え、整えてから ADC へ送って読み取ります。",
  out: "出力はアナログ量、デジタル量、High/Low だけのスイッチ出力の3種類です。",
  res: "分解能は読み取り値がどれだけ細かいか、精度はどれだけ正確かを表します。",
  ex: "0.0625 度刻みで読めても、実際の温度とは 0.5 度ずれていることがあります。",
  amp: "信号が小さすぎるときは先に増幅して、ADC の測定範囲を最大限に使います。",
  sat: "ただし増幅しすぎると読み取り値が最大値に張り付きます。これを飽和と呼びます。",
  cal: "読み取り値にズレがあるときは、氷水 0 度と沸騰水 100 度の2つの既知の点で校正します。",
  avg: "読み取り値がふらつくときは複数回測って平均を取ると、ノイズが回数の平方根に反比例して減ります。",
  outro: "下の実験で増幅率を変えて、読み取り値がどう細かくなるか見てみましょう。",
}

/*
 * 传感器与信号调理, ~59 s. Scenes, each keyed to the words that introduce it:
 *   title → a physical world that is not a voltage, and a microcontroller that only reads voltages
 *   → the chain sensor → conditioning → ADC → MCU, with the signal's shape under each stage
 *   → three output kinds → resolution (fine ticks) vs accuracy (an error band)
 *   → amplify to fill the ADC range, then too far: it clips (saturation)
 *   → two-point calibration → noise shrinking with averaging → "try it below".
 */
function Stage({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = riseFn(t, still)
  const title = span(t, 0.25, b.chain - 0.15, 0.4, 0.3)
  const chain = sceneO(t, b.chain, b.out)
  const out = sceneO(t, b.out, b.res)
  const acc = sceneO(t, b.res, b.amp)
  const amp = sceneO(t, b.amp, b.cal)
  const cal = sceneO(t, b.cal, b.avg)
  const avg = sceneO(t, b.avg, b.outro)
  const outro = enter(t, b.outro - 0.3, 0.4)

  return (
    <>
      <Scene o={title}>
        <T x={50} y={11} size={7.2} weight={600} o={enter(t, 0.3, 0.6)} dy={rise(0.3)}>
          {c.title}
        </T>
        <Svg>
          <Box x={8} y={22} w={34} h={20} o={enter(t, b.phys - 0.2, 0.5)} />
          <Box x={58} y={22} w={34} h={20} o={enter(t, b.mcu + 0.3, 0.5)} />
          <HArrow x0={44} x1={56} y={32} p={enter(t, b.phys + 0.8, 0.6)} color={MUTED} />
        </Svg>
        <T x={25} y={29} size={3.2} weight={600} o={enter(t, b.phys, 0.5)} dy={rise(b.phys, 1)}>
          {c.physTitle}
        </T>
        <T x={25} y={36} size={2.4} color={MUTED} o={enter(t, b.phys + 0.4, 0.5)}>
          {c.physSub}
        </T>
        <T x={75} y={29} size={3.2} weight={600} o={enter(t, b.mcu + 0.4, 0.5)} dy={rise(b.mcu + 0.4, 1)}>
          {c.mcu}
        </T>
        <T x={75} y={36} size={2.4} color={MUTED} o={enter(t, b.mcu + 0.8, 0.5)}>
          {c.mcuSub}
        </T>
        <T x={50} y={27.5} size={3} color={MUTED} o={enter(t, b.phys + 1.2, 0.5)}>
          ?
        </T>
      </Scene>

      <Scene o={chain}>
        <Chain t={t} b={b} still={still} />
      </Scene>
      <Scene o={out}>
        <Outputs t={t} b={b} still={still} />
      </Scene>
      <Scene o={acc}>
        <Accuracy t={t} b={b} />
      </Scene>
      <Scene o={amp}>
        <Amplify t={t} b={b} still={still} />
      </Scene>
      <Scene o={cal}>
        <Calibrate t={t} b={b} />
      </Scene>
      <Scene o={avg}>
        <Average t={t} b={b} />
      </Scene>
      <Scene o={outro}>
        <Outro t={t} still={still} at={b.outro} hintAt={b.try} hint={c.outroHint} />
      </Scene>
    </>
  )
}

// ── the signal chain ─────────────────────────────────────────────────────────

function Chain({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const names = c.chainNames
  const at = [b.sens, b.cond, b.adc, b.adc + 1.1]
  const notes = c.chainNotes
  const ph = still ? 0 : t * 2
  const X = (i: number) => 4.25 + i * 24.5
  const cy = 38
  return (
    <>
      <Svg>
        {names.map((_, i) => (
          <Box key={i} x={X(i)} y={11} w={18} h={11} o={Math.max(enter(t, b.chain - 0.1, 0.6) * 0.55, enter(t, at[i], 0.45))} />
        ))}
        {[0, 1, 2].map((i) => (
          <HArrow key={i} x0={X(i) + 19} x1={X(i) + 23.5} y={16.5} p={enter(t, at[i + 1] - 0.3, 0.5)} color={MUTED} />
        ))}
        {/* 1: small and noisy */}
        <path d={curve((x) => cy + 1.6 * Math.sin((x - X(0)) * 0.9 + ph) + (rnd(Math.round((x - X(0)) * 3), Math.floor(ph * 2)) - 0.5) * 2.4, X(0), X(0) + 18, 50)} stroke={VOLT} opacity={enter(t, at[0] + 0.3)} />
        {/* 2: big and smooth */}
        <path d={curve((x) => cy + 6 * Math.sin((x - X(1)) * 0.9 + ph), X(1), X(1) + 18)} stroke={VOLT} opacity={enter(t, at[1] + 0.3)} />
        {/* 3: stair steps */}
        <path
          d={(() => {
            let d = ""
            for (let i = 0; i < 18; i++) {
              const y = cy - Math.round(6 * Math.sin(i * 0.9 + ph) * 0.75) * (6 / 4.5) * 1
              d += `${i ? "L" : "M"}${X(2) + i} ${y}L${X(2) + i + 1} ${y}`
            }
            return d
          })()}
          stroke={AMP}
          opacity={enter(t, at[2] + 0.3)}
        />
        <g stroke={LINE} strokeWidth={0.15} opacity={enter(t, b.sens + 0.2)}>
          {names.map((_, i) => (
            <path key={i} d={`M${X(i)} ${cy + 8} H${X(i) + 18}`} />
          ))}
        </g>
      </Svg>
      {names.map((n, i) => (
        <React.Fragment key={n}>
          <T x={X(i) + 9} y={16.5} size={2.8} weight={600} o={enter(t, at[i], 0.45)}>
            {n}
          </T>
          <T x={X(i) + 9} y={cy + 12} size={2.4} color={MUTED} o={enter(t, at[i] + 0.4, 0.45)}>
            {notes[i]}
          </T>
        </React.Fragment>
      ))}
      {["0110", "1011", "0101"].map((s, k) => (
        <T key={s} x={X(3) + 9} y={cy - 5 + k * 5} size={3.2} color={AMP} o={enter(t, at[3] + 0.3 + k * 0.15)} className="tabular">
          {s}
        </T>
      ))}
    </>
  )
}

// ── three kinds of output ────────────────────────────────────────────────────

function Outputs({ t, b, still }: StageProps) {
  const c2 = useCopy(COPY)
  const cards = [
    { x: 21, name: c2.outCards[0].name, ex: c2.outCards[0].ex, at: b.ana },
    { x: 50, name: c2.outCards[1].name, ex: c2.outCards[1].ex, at: b.dig },
    { x: 79, name: c2.outCards[2].name, ex: c2.outCards[2].ex, at: b.sw },
  ]
  const ph = still ? 0 : t * 1.5
  return (
    <>
      <T x={50} y={9} size={4} weight={600} o={enter(t, b.out, 0.5)} dy={riseFn(t, still)(b.out)}>
        {c2.outTitle}
      </T>
      <Svg>
        {cards.map((c) => (
          <Box key={c.name} x={c.x - 13} y={16} w={26} h={26} o={enter(t, b.out + 0.3, 0.6)} />
        ))}
        <path d={curve((x) => 33 + 4 * Math.sin((x - 8) * 0.55 + ph), 11, 31, 50)} stroke={VOLT} opacity={enter(t, cards[0].at + 0.2)} />
        <path
          d={curve((x) => (Math.floor((x * 0.32 + ph * 0.3) % 2) === 0 ? 28 : 35), 69.5, 88.5, 120)}
          stroke={AMP}
          opacity={enter(t, cards[2].at + 0.2)}
          strokeLinecap="butt"
        />
      </Svg>
      {cards.map((c) => (
        <React.Fragment key={c.name}>
          <T x={c.x} y={22} size={3.2} weight={600} o={enter(t, c.at, 0.45)} dy={riseFn(t, still)(c.at, 1)}>
            {c.name}
          </T>
          <T x={c.x} y={47} size={2.4} color={MUTED} o={enter(t, c.at + 0.3, 0.45)}>
            {c.ex}
          </T>
        </React.Fragment>
      ))}
      {["0110 1010", "1100 0111"].map((s, k) => (
        <T key={s} x={50} y={31 + k * 5.5} size={3.2} color={AMP} o={enter(t, cards[1].at + 0.3 + k * 0.2)} className="tabular">
          {s}
        </T>
      ))}
      <T x={79} y={39} size={2.4} color={MUTED} o={enter(t, cards[2].at + 0.5)}>
        {c2.hiLo}
      </T>
    </>
  )
}

// ── resolution vs accuracy ───────────────────────────────────────────────────

function Accuracy({ t, b }: Pick<StageProps, "t" | "b">) {
  const c = useCopy(COPY)
  const ticks = enter(t, b.fine, 0.9)
  const band = enter(t, b.off - 1.3, 0.7)
  const x0 = 12
  const x1 = 88
  const step = 1.25
  const n = Math.floor((x1 - x0) / step)
  let d = ""
  for (let i = 0; i <= n; i++) d += `M${x0 + i * step} 19 v${i % 8 === 0 ? 5 : 3}`
  return (
    <>
      <T x={12} y={9} size={3.2} weight={600} anchor="start" o={enter(t, b.res, 0.45)}>
        {c.resolution}
        <span style={{ marginLeft: "0.7em", fontSize: "0.72em", fontWeight: 400, color: MUTED }}>{c.resSub}</span>
      </T>
      <Svg>
        <Draw d={d} p={ticks} strokeWidth={0.2} stroke={MUTED} />
        <g opacity={enter(t, b.f1 - 0.2, 0.5)} stroke={AMP} strokeWidth={0.35}>
          <path d={`M${x0 + 20 * step} 27.5 V28.8 H${x0 + 21 * step} V27.5`} />
        </g>
        <g opacity={enter(t, b.acc, 0.5)}>
          <path d={`M${x0} 43 H${x1}`} stroke={LINE} strokeWidth={0.25} />
        </g>
        <rect x={lerp(50, 40, band)} y={39.5} width={lerp(0, 20, band)} height={6.5} rx={1.2} stroke={VOLT} strokeWidth={0.3} fill="none" opacity={band} />
        <circle cx={50} cy={43} r={1} fill={AMP} stroke="none" opacity={enter(t, b.acc + 0.5)} />
      </Svg>
      <T x={x0 + 20.5 * step} y={31} size={2.4} color={AMP} weight={600} o={enter(t, b.f1, 0.45)} className="tabular">
        <M>0.0625 °C</M>
      </T>
      <T x={12} y={37} size={3.2} weight={600} anchor="start" o={enter(t, b.acc - 0.2, 0.45)}>
        {c.accuracy}
        <span style={{ marginLeft: "0.7em", fontSize: "0.72em", fontWeight: 400, color: MUTED }}>{c.accSub}</span>
      </T>
      <T x={50} y={49} size={2.4} color={AMP} o={enter(t, b.acc + 0.5)} className="tabular">
        <M>{c.readingVal}</M>
      </T>
      <T x={lerp(50, 60, band) + 2} y={43} size={2.8} weight={600} anchor="start" color={VOLT} o={band} className="tabular">
        <M>±0.5 °C</M>
      </T>
      <T x={24} y={49} size={2.4} color={MUTED} o={band} anchor="middle">
        {c.trueBand}
      </T>
    </>
  )
}

// ── amplify, then clip ──────────────────────────────────────────────────────

function Amplify({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const FX = 14
  const FW = 76
  const top = 14
  const bot = 46
  const mid = (top + bot) / 2
  const half = (bot - top) / 2
  const gain = t < b.over - 0.2 ? glide(t, b.big + 0.2, 1, 8, 1.0) : glide(t, b.over - 0.2, 8, 16, 0.9)
  const ph = still ? 0 : t * 1.6
  // ×8 fills the range (peaks at 14 of 16 units), ×16 runs far past it
  const raw = (x: number) => 1.75 * gain * Math.sin((x - FX) * 0.35 + ph)
  const clamp = (v: number) => Math.max(-half + 0.4, Math.min(half - 0.4, v))
  const sig = enter(t, b.small - 0.2, 0.5)
  const pts: [number, number, boolean][] = []
  for (let i = 0; i <= 90; i++) {
    const x = FX + (FW * i) / 90
    const r = raw(x)
    pts.push([x, mid - clamp(r), Math.abs(r) > half - 0.4])
  }
  const full = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("")
  let clipped = ""
  pts.forEach((p, i) => {
    if (p[2] && i > 0 && pts[i - 1][2]) clipped += `M${pts[i - 1][0].toFixed(2)} ${pts[i - 1][1].toFixed(2)}L${p[0].toFixed(2)} ${p[1].toFixed(2)}`
  })
  const clipO = enter(t, b.over + 0.8, 0.5)
  const satO = enter(t, b.satw - 0.2, 0.45)
  return (
    <>
      <Svg>
        <Box x={FX} y={top} w={FW} h={bot - top} o={enter(t, b.amp, 0.5)} rx={0.8} />
        <path d={full} stroke={VOLT} opacity={sig} strokeWidth={0.45} />
        <path d={clipped} stroke={HEAT} opacity={sig * clipO} strokeWidth={0.8} />
      </Svg>
      <T x={FX - 1.5} y={top} size={2.2} anchor="end" color={MUTED} o={enter(t, b.amp + 0.3)} className="tabular">
        <M>3.3 V</M>
      </T>
      <T x={FX - 1.5} y={bot} size={2.2} anchor="end" color={MUTED} o={enter(t, b.amp + 0.3)} className="tabular">
        <M>0 V</M>
      </T>
      <T x={FX + FW} y={top - 3.4} size={2.4} anchor="end" color={MUTED} o={enter(t, b.full - 0.1)}>
        {c.adcRange}
      </T>
      <T x={FX} y={top - 3.4} size={3} anchor="start" weight={600} o={enter(t, b.big - 0.2, 0.5)} className="tabular">
        <span style={{ fontWeight: 400, color: MUTED }}>{c.gainLabel}</span>
        <M c={t > b.over ? HEAT : VOLT}>×{Math.round(gain)}</M>
      </T>
      <T x={50} y={50} size={3} color={MUTED} o={span(t, b.small - 0.1, b.big + 0.3, 0.4, 0.3)}>
        {c.ampSmall}
      </T>
      <T x={50} y={50} size={3} color={MUTED} o={span(t, b.big + 1.1, b.over - 0.1, 0.4, 0.3)}>
        {c.ampGood}
      </T>
      <T x={50} y={50} size={3} color={HEAT} o={enter(t, b.over + 1.0, 0.45)}>
        {c.ampClip}
      </T>
      <T x={50} y={top - 3.4} size={3.4} weight={600} color={HEAT} o={satO} scale={1 + 0.15 * (1 - enter(t, b.satw - 0.2, 0.5))}>
        {c.saturated}
      </T>
    </>
  )
}

// ── two-point calibration ───────────────────────────────────────────────────

function Calibrate({ t, b }: Pick<StageProps, "t" | "b">) {
  const c = useCopy(COPY)
  const gx = (r: number) => 24 + r * 0.5
  const gy = (v: number) => 44 - v * 0.34
  const axes = enter(t, b.cal, 0.6)
  const ice = enter(t, b.ice, 0.45)
  const boil = enter(t, b.boil, 0.45)
  const line = enter(t, b.boil + 0.3, 0.8)
  // what the uncalibrated sensor reads in ice water and in boiling water: off enough to see
  const ICE = 4
  const BOIL = 94
  return (
    <>
      <Svg>
        <Draw d={`M24 44 H78`} p={axes} />
        <Draw d={`M24 44 V8`} p={axes} />
        <Draw d={`M${gx(0)} ${gy(0)} L${gx(100)} ${gy(100)}`} p={enter(t, b.cal + 0.6, 0.8)} stroke="var(--faint-foreground)" strokeWidth={0.25} />
        <Draw d={`M${gx(ICE)} ${gy(0)} L${gx(BOIL)} ${gy(100)}`} p={line} stroke={VOLT} strokeWidth={0.4} />
        <circle cx={gx(ICE)} cy={gy(0)} r={1} fill={AMP} stroke="none" opacity={ice} />
        <circle cx={gx(BOIL)} cy={gy(100)} r={1} fill={AMP} stroke="none" opacity={boil} />
      </Svg>
      <T x={78} y={47.5} size={2.4} anchor="end" color={MUTED} o={axes}>
        {c.sensorRead}
      </T>
      <T x={22} y={8} size={2.4} anchor="end" color={MUTED} o={axes}>
        {c.trueTemp}
      </T>
      <T x={gx(ICE) + 9} y={gy(0) - 2.2} size={2.6} anchor="start" weight={600} o={ice} className="tabular">
        {c.iceWater}<M>0 °C</M>
        <span style={{ marginLeft: "0.7em", fontWeight: 400, color: MUTED }}>
          {c.reads}<M>4.0</M>
        </span>
      </T>
      <T x={gx(BOIL) + 1} y={5.5} size={2.6} anchor="end" weight={600} o={boil} className="tabular">
        {c.boilWater}<M>100 °C</M>
        <span style={{ marginLeft: "0.7em", fontWeight: 400, color: MUTED }}>
          {c.reads}<M>94.0</M>
        </span>
      </T>
      <T x={84} y={14} size={2.4} color={MUTED} o={enter(t, b.cal + 1.2)} anchor="middle">
        {c.idealLine}
      </T>
      <T x={88} y={26} size={2.6} color={VOLT} o={enter(t, b.boil + 1.0)} anchor="middle">
        {c.twoPointLine}
      </T>
    </>
  )
}

// ── averaging ───────────────────────────────────────────────────────────────

function Average({ t, b }: Pick<StageProps, "t" | "b">) {
  const c = useCopy(COPY)
  const FX = 8
  const FW = 54
  const level = 28
  const n = 36
  const shown = Math.min(n, Math.floor(((t - b.jump) / (b.mean - b.jump)) * n * 0.9 + 1))
  const meanP = enter(t, b.mean, 1.0)
  const bars = [
    { label: "N = 1", h: 1, at: b.root - 0.9 },
    { label: "N = 4", h: 0.5, at: b.root - 0.5 },
    { label: "N = 16", h: 0.25, at: b.root - 0.1 },
    { label: "N = 64", h: 0.125, at: b.root + 0.3 },
  ]
  const BH = 26
  return (
    <>
      <T x={FX} y={9} size={3.2} weight={600} anchor="start" o={enter(t, b.avg, 0.45)}>
        {c.sameTemp}
      </T>
      <Svg>
        <Box x={FX} y={14} w={FW} h={32} rx={0.8} o={enter(t, b.avg, 0.5)} />
        <path d={`M${FX} ${level} H${FX + FW * meanP}`} stroke={AMP} strokeWidth={0.45} opacity={meanP > 0 ? 1 : 0} />
        {Array.from({ length: Math.max(0, shown) }, (_, i) => {
          const x = FX + 2 + (i * (FW - 4)) / (n - 1)
          const noise = (rnd(i, 3) - 0.5) * 2
          const y = level + noise * 10 * (1 - 0.65 * meanP)
          return <circle key={i} cx={x} cy={y} r={0.75} fill={VOLT} stroke="none" opacity={enter(t, b.jump + (i / n) * (b.mean - b.jump) * 0.9, 0.2)} />
        })}
      </Svg>
      <T x={FX + FW / 2} y={50} size={2.4} color={MUTED} o={enter(t, b.jump + 0.8)}>
        {c.eachDot}
      </T>
      <T x={FX + FW - 1.5} y={level - 6.5} size={2.4} anchor="end" color={AMP} weight={600} o={meanP}>
        {c.meanVal}
      </T>

      <T x={78} y={9} size={3.2} weight={600} o={enter(t, b.root - 1.2, 0.45)}>
        {c.noise}
      </T>
      <Svg>
        <path d={`M69 ${14 + BH + 4} H90`} stroke={LINE} strokeWidth={0.2} opacity={enter(t, b.root - 1.2)} />
        {bars.map((br, i) => {
          const p = enter(t, br.at, 0.5)
          const x = 70 + i * 5.2
          return <rect key={i} x={x} y={14 + BH + 4 - BH * br.h * p} width={3.4} height={BH * br.h * p} fill={VOLT} stroke="none" opacity={0.85} />
        })}
      </Svg>
      {bars.map((br, i) => (
        <T key={i} x={71.7 + i * 5.2} y={14 + BH + 7.4} size={1.9} color={MUTED} o={enter(t, br.at + 0.2)} className="tabular">
          {[1, 4, 16, 64][i]}
        </T>
      ))}
      <T x={79.5} y={51.5} size={2.4} color={MUTED} o={enter(t, b.root + 0.2)}>
        {c.avgCount}<V>N</V>{c.noiseDiv}<V>N</V>
      </T>
    </>
  )
}

export const film: FilmDef = {
  title: "传感器与信号调理",
  audio,
  timing,
  poster: 5.2,
  Stage,
}

export default function SensorBasicsFilm() {
  const locale = useLocale()
  return <FilmPlayer film={localizeFilm(film, locale, COPY.ja.title, CAPTIONS_JA, LINES_JA)} />
}
