import { useCopy, useLocale } from "@/i18n/react"
import { trace, glow } from "@/lab/colors"
import { Resistor } from "@/lab/schematic"
import { FilmPlayer } from "../../FilmPlayer"
import { Draw, M, Scene, Svg, Sym, T, V, clamp01, easeInOut, enter, glide, lerp, localizeFilm, span, type FilmDef, type StageProps } from "../../kit"
import { AMP, Box, GOOD, HArrow, HEAT, LINE, MUTED, Outro, VOLT, riseFn, sceneO } from "../shared"
import timing from "./timing.json"
import audio from "./audio.mp3"

const COPY = {
  zh: {
    title: "光与距离传感器",
    outroHint: "拖动实验台里的光照，看灯什么时候亮",
    measTitle: "被测量",
    measSub: "现在有多亮",
    toolTitle: "工具",
    toolSub: "发出去，看它回不回来",
    above1M: "1 MΩ 以上",
    ldrWords: ["室内灯光", "光越强", "全黑", "阳光"],
    ldr: "光敏电阻",
    res: "阻值",
    ldrRule: "光越强，阻值越小",
    fixedR: "固定电阻",
    divider: "分压",
    threshold: "阈值",
    comparator: "比较器",
    darkLit: "天黑，灯亮",
    fastAcc: "要快、要准",
    tensMs: "几十毫秒",
    photodiode: "光电二极管",
    usLevel: "微秒级",
    lightInt: "光强",
    current: "电流",
    prop: "成正比",
    opamp: "运放",
    irPair: "红外对管",
    irLed: "红外发光管 · 发",
    phototrans: "光电三极管 · 收",
    paleObj: "前面的浅色物体",
    reflected: "反射回来",
    ambientIr: "阳光、灯光里的红外线：恒定，缓慢变化",
    remote38k: "遥控器：每秒闪 38000 次",
    receiver: "接收头",
    onlyRhythm: "只认这个节奏",
    recognized: "认得出",
    distEq: "距离 = ",
    soundSpeed: "声速",
    time: "时间",
    usModule: "超声波模块",
    obstacle: "障碍物",
    roundTripQ: "声音来回一趟，要走多久？",
    rangeTitle: "它能测多近、多远",
    blindZone: "盲区",
    under2cm: "2 cm 以内",
    noEcho: "没有回声",
    normalRange: "正常测距范围",
  },
  ja: {
    title: "光と距離のセンサー",
    outroHint: "下のラボで照度を動かして、ランプが点く位置を見よう",
    measTitle: "測定対象",
    measSub: "いまどれくらい明るいか",
    toolTitle: "ツール",
    toolSub: "飛ばして跳ね返りを見る",
    above1M: "1 MΩ 以上",
    ldrWords: ["室内照明", "光が強いほど", "真っ暗", "太陽光"],
    ldr: "フォトレジスタ",
    res: "抵抗値",
    ldrRule: "光が強いほど抵抗が小さい",
    fixedR: "固定抵抗",
    divider: "分圧",
    threshold: "しきい値",
    comparator: "コンパレータ",
    darkLit: "暗くなると点灯",
    fastAcc: "高速・高精度が必要",
    tensMs: "数十ミリ秒",
    photodiode: "フォトダイオード",
    usLevel: "マイクロ秒級",
    lightInt: "光強度",
    current: "電流",
    prop: "正比例",
    opamp: "オペアンプ",
    irPair: "赤外線センサ対",
    irLed: "赤外線 LED・送信",
    phototrans: "フォトトランジスタ・受信",
    paleObj: "前の白っぽい物体",
    reflected: "反射して戻る",
    ambientIr: "太陽光や照明の赤外線：一定または緩やか",
    remote38k: "リモコン：毎秒 38000 回点滅",
    receiver: "受信モジュール",
    onlyRhythm: "このリズムだけを通す",
    recognized: "認識できる",
    distEq: "距離 ＝ ",
    soundSpeed: "音速",
    time: "時間",
    usModule: "超音波モジュール",
    obstacle: "障害物",
    roundTripQ: "音が往復するのにかかる時間は？",
    rangeTitle: "測れる近さと遠さ",
    blindZone: "不感帯",
    under2cm: "2 cm 以内",
    noEcho: "反射波なし",
    normalRange: "通常の測定範囲",
  },
}

const CAPTIONS_JA = [
  "光は測定対象にもなり、飛ばして戻るかを見る道具にもなります。",
  "フォトレジスタは光が強いほど抵抗値が小さくなります。",
  "真っ暗で 1 MΩ 以上、直射日光下では数百 Ω になります。",
  "固定抵抗で分圧してコンパレータにつなぐと、暗くなったら自動で点くライトになります。",
  "速さと正確さが必要ならフォトダイオードを使います。電流が光強度に比例し、オペアンプで電圧に変えます。",
  "赤外線センサ対は送信と受信がペアになっており、前に明るい色の物体があると光が反射します。",
  "リモコンは赤外線を毎秒 38000 回点滅させることで、受信モジュールに見分けてもらいます。",
  "超音波測距では音波を出してエコーを待ち、時間 × 音速 ÷ 2 で距離を求めます。",
  "エコーが 5.83 ms で戻れば、距離は 1 m です。",
  "2 cm 以内は不感帯となり、4 m を超えるとエコーが返ってきません。",
  "下の実験で照度を動かして、いつランプが点灯するか見てみましょう。",
]

const LINES_JA: Record<string, string> = {
  intro: "光は測定対象にもなり、飛ばして戻るかを見る道具にもなります。",
  ldr: "フォトレジスタは光が強いほど抵抗値が小さくなり、真っ暗で 1メガオーム以上、日光下では数百オームになります。",
  lamp: "固定抵抗で分圧してコンパレータにつなぐと、暗くなったら自動で点くライトになります。",
  pd: "速さと正確さが必要ならフォトダイオードを使います。電流が光強度に比例し、オペアンプで電圧に変えます。",
  ir: "赤外線センサ対は送信と受信がペアになっており、前に明るい色の物体があると光が反射します。",
  rem: "リモコンは赤外線を毎秒 38000 回点滅させることで、受信モジュールに見分けてもらいます。",
  us: "超音波測距では音波を出してエコーを待ち、時間 × 音速 ÷ 2 で距離を求めます。",
  ex: "エコーが 5.83 ミリ秒で戻れば、距離は 1 メートルです。",
  lim: "2センチ以内は不感帯となり、4メートルを超えるとエコーが返ってきません。",
  outro: "下の実験で照度を動かして、いつランプが点灯するか見てみましょう。",
}

const RES = trace.second
const OUT = trace.second
const BACK = trace.third
const LIGHT = glow.amber

/*
 * 光与距离传感器, ~60 s. Scenes, each keyed to the words that introduce it:
 *   title → light as a quantity (sun on a sensor) and light as a tool (send out, see it return)
 *   → the photoresistor: brightness sets the kΩ reading → divider + comparator + lamp
 *   → photodiode (current ∝ light) into an op-amp → IR pair, light bounced off a pale surface
 *   → a 38 kHz flicker the receiver can pick out → ultrasonic ranging, a worked number
 *   → blind zone and range limit → "try it below".
 */

/** Short rays around a point, `o` scales their length and opacity. */
function Rays({ cx, cy, r, n = 10, len = 3.2, o, color = LIGHT }: { cx: number; cy: number; r: number; n?: number; len?: number; o: number; color?: string }) {
  if (o <= 0.01) return null
  return (
    <g stroke={color} opacity={o} strokeWidth={0.4}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2
        const r0 = r + 1
        const r1 = r + 1 + len * (0.4 + 0.6 * o)
        return <path key={i} d={`M${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0} L${cx + Math.cos(a) * r1} ${cy + Math.sin(a) * r1}`} />
      })}
    </g>
  )
}

function Stage({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const A = span(t, 0.25, b.ldr - 0.15, 0.4, 0.3)
  const B = sceneO(t, b.ldr, b.lamp)
  const C = sceneO(t, b.lamp, b.pd)
  const D = sceneO(t, b.pd, b.ir)
  const E = sceneO(t, b.ir, b.rem)
  const F = sceneO(t, b.rem, b.us)
  const G = sceneO(t, b.us, b.lim)
  const H = sceneO(t, b.lim, b.outro)
  const outro = enter(t, b.outro - 0.3, 0.4)
  return (
    <>
      <Scene o={A}>
        <Title t={t} b={b} still={still} />
      </Scene>
      <Scene o={B}>
        <Ldr t={t} b={b} still={still} />
      </Scene>
      <Scene o={C}>
        <LampCircuit t={t} b={b} />
      </Scene>
      <Scene o={D}>
        <Photodiode t={t} b={b} />
      </Scene>
      <Scene o={E}>
        <IrPair t={t} b={b} />
      </Scene>
      <Scene o={F}>
        <Remote t={t} b={b} still={still} />
      </Scene>
      <Scene o={G}>
        <Ultrasonic t={t} b={b} />
      </Scene>
      <Scene o={H}>
        <Limits t={t} b={b} />
      </Scene>
      <Scene o={outro}>
        <Outro t={t} still={still} at={b.outro} hintAt={b.try} hint={c.outroHint} />
      </Scene>
    </>
  )
}

// ── title ────────────────────────────────────────────────────────────────────

function Title({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = riseFn(t, still)
  const ph = still ? 0 : t * 3
  const meas = enter(t, b.meas, 0.5)
  const tool = enter(t, b.tool, 0.5)
  // the pulse goes out and comes back
  const k = (t - b.tool - 0.6) / 2.4
  const cyc = still ? 0.5 : ((k % 1) + 1) % 1
  const out = clamp01(cyc * 2)
  const back = clamp01(cyc * 2 - 1)
  return (
    <>
      <T x={50} y={9} size={7} weight={600} o={enter(t, 0.3, 0.6)} dy={rise(0.3)}>
        {c.title}
      </T>
      <Svg>
        <Box x={6} y={17} w={40} h={28} o={enter(t, b.meas - 0.2, 0.5)} />
        <Box x={54} y={17} w={40} h={28} o={enter(t, b.tool - 0.2, 0.5)} />
        <g opacity={meas}>
          <circle cx={16} cy={32} r={3.2} fill={LIGHT} stroke="none" opacity={0.9} />
          <path d="M21 34 L34 38 M21 36.5 L29 38.5" stroke={LIGHT} strokeWidth={0.4} opacity={0.8 + 0.2 * Math.sin(ph)} />
          <rect x={33} y={38} width={8} height={4} rx={0.8} />
        </g>
        <Rays cx={16} cy={32} r={3.2} o={meas} />
        <g opacity={tool}>
          <rect x={58} y={28} width={6} height={9} rx={0.8} />
          <path d="M89 22 V42" strokeWidth={0.7} />
          <Draw d="M65 31 H88" p={out} stroke={OUT} />
          <Draw d="M88 34 H65" p={back} stroke={BACK} />
          <HArrow x0={80} x1={88} y={31} p={out > 0.2 ? 1 : 0} color={OUT} />
        </g>
      </Svg>
      <T x={26} y={21.5} size={2.8} weight={600} o={meas}>
        {c.measTitle}
      </T>
      <T x={26} y={47.5} size={2.4} color={MUTED} o={enter(t, b.meas + 0.5, 0.5)}>
        {c.measSub}
      </T>
      <T x={74} y={21.5} size={2.8} weight={600} o={tool}>
        {c.toolTitle}
      </T>
      <T x={74} y={47.5} size={2.4} color={MUTED} o={enter(t, b.tool + 0.5, 0.5)}>
        {c.toolSub}
      </T>
    </>
  )
}

// ── photoresistor ───────────────────────────────────────────────────────────

const ldrOhm = (l: number) => 1e6 * Math.pow(10, -3.5 * l)
function ohmFmt(r: number, above1M: string) {
  if (r >= 9.5e5) return above1M
  if (r >= 1000) return `${(r / 1000).toFixed(r >= 1e4 ? 0 : 1)} kΩ`
  return `${Math.round(r / 10) * 10} Ω`
}

function Ldr({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = riseFn(t, still)
  const L = t < b.dark - 0.2 ? glide(t, b.strong, 0.35, 0.75, 1.0) : t < b.sun - 0.2 ? glide(t, b.dark, 0.75, 0, 0.8) : glide(t, b.sun, 0, 1, 0.9)
  const R = ldrOhm(L)
  const word = t < b.strong ? c.ldrWords[0] : t < b.dark ? c.ldrWords[1] : t < b.sun ? c.ldrWords[2] : c.ldrWords[3]
  const parts = enter(t, b.ldrw, 0.5)
  return (
    <>
      <Svg>
        <circle cx={16} cy={28} r={4} fill={LIGHT} stroke="none" opacity={0.2 + 0.8 * L} />
        <Rays cx={16} cy={28} r={4} n={12} len={5} o={L} />
        {[24, 28, 32].map((y) => (
          <HArrow key={y} x0={26} x1={38} y={y} p={L > 0.05 ? 1 : 0} color={LIGHT} />
        ))}
        <g opacity={parts}>
          <path d="M50 15 V19.5 M50 36.5 V41" />
          <Sym x={50} y={28} scale={0.3}>
            <Resistor x={0} y={0} rot={90} variable />
          </Sym>
        </g>
      </Svg>
      <T x={50} y={46} size={2.6} o={parts} dy={rise(b.ldrw, 1)}>
        {c.ldr}
      </T>
      <T x={16} y={42} size={3} weight={600} o={enter(t, 0.1 + b.ldr, 0.5)} color={L < 0.1 ? MUTED : undefined}>
        {word}
      </T>
      <T x={80} y={21} size={2.4} color={MUTED} o={parts}>
        {c.res}
      </T>
      <T x={80} y={29} size={t > b.dark - 0.2 && t < b.sun ? 4.2 : 5} weight={600} color={RES} o={parts} className="tabular">
        <M>{ohmFmt(R, c.above1M)}</M>
      </T>
      <T x={80} y={37} size={2.4} color={MUTED} o={enter(t, b.strong, 0.5)}>
        {c.ldrRule}
      </T>
    </>
  )
}

// ── divider + comparator + lamp ─────────────────────────────────────────────

function LampCircuit({ t, b }: Pick<StageProps, "t" | "b">) {
  const c = useCopy(COPY)
  const X = 20
  const parts = enter(t, b.lamp, 0.6)
  const div = enter(t, b.div - 0.2, 0.5)
  const cmp = enter(t, b.cmp, 0.5)
  const on = enter(t, b.lampw, 0.5)
  return (
    <>
      <Svg>
        <path d={`M${X - 5} 10.5 H${X + 5}`} opacity={parts} />
        <Draw d={`M${X} 10.5 V13.5`} p={parts} />
        <Sym x={X} y={21} scale={0.25} opacity={parts}>
          <Resistor x={0} y={0} rot={90} variable />
        </Sym>
        <Draw d={`M${X} 28.5 V31.5`} p={parts} />
        <Sym x={X} y={39} scale={0.25} opacity={parts}>
          <Resistor x={0} y={0} rot={90} />
        </Sym>
        <Draw d={`M${X} 46.5 V49 M${X - 3.5} 49 H${X + 3.5} M${X - 2} 50.4 H${X + 2} M${X - 0.8} 51.8 H${X + 0.8}`} p={parts} />
        <circle cx={X} cy={30} r={0.8} fill="currentColor" stroke="none" opacity={div} />
        <Draw d={`M${X} 30 H34 V26 H44`} p={div} stroke={VOLT} />
        <Draw d={`M32 34 H44`} p={cmp} />
        <g opacity={cmp}>
          <path d="M44 20 V40 L62 30 Z" />
          {/* dark → LDR up → midpoint down: the midpoint goes to −, the threshold to +, so the output goes high in the dark */}
          <path d="M46 26 h2.4 M46 34 h2.4 M47.2 32.8 v2.4" strokeWidth={0.25} />
        </g>
        <Draw d={`M62 30 H76`} p={on} />
        <circle cx={82} cy={30} r={5} fill={LIGHT} stroke="none" opacity={0.85 * on} />
        <circle cx={82} cy={30} r={5} opacity={Math.max(on, cmp * 0.5)} />
        <Rays cx={82} cy={30} r={5} n={12} len={4} o={on} />
      </Svg>
      <T x={X} y={7.2} size={2.2} color={MUTED} o={parts}>
        <M>3.3 V</M>
      </T>
      <T x={X - 6} y={21} size={2.6} anchor="end" o={parts}>
        {c.ldr}
      </T>
      <T x={X - 6} y={39} size={2.6} anchor="end" o={parts}>
        {c.fixedR}
      </T>
      <T x={38.5} y={23.6} size={2.2} weight={600} color={VOLT} o={div}>
        {c.divider}
      </T>
      <T x={30} y={37.5} size={2.2} color={MUTED} o={cmp}>
        {c.threshold}
      </T>
      <T x={53} y={45} size={2.6} o={cmp}>
        {c.comparator}
      </T>
      <T x={82} y={42} size={2.6} weight={600} o={on}>
        {c.darkLit}
      </T>
    </>
  )
}

// ── photodiode into an op-amp ───────────────────────────────────────────────

function Photodiode({ t, b }: Pick<StageProps, "t" | "b">) {
  const c = useCopy(COPY)
  const pd = enter(t, b.pdw - 0.05, 0.5)
  const prop = enter(t, b.prop, 0.9)
  const amp = enter(t, b.tia, 0.5)
  const intro = enter(t, b.pd, 0.5)
  const bars = span(t, b.pd + 0.1, b.pdw - 0.35, 0.4, 0.35)
  return (
    <>
      <T x={50} y={9} size={3.2} weight={600} o={intro}>
        {c.fastAcc}
      </T>
      <Svg>
        <g opacity={bars}>
          <rect x={38} y={19.5} width={44} height={4} rx={0.8} fill={RES} stroke="none" opacity={0.8} />
          <rect x={38} y={31.5} width={1.2} height={4} rx={0.4} fill={AMP} stroke="none" />
        </g>
        {/* the diode: a triangle and bar, with light arriving */}
        <g opacity={pd}>
          <path d="M12 30 H20 M20 23 V37 L32 30 Z M32 23 V37 M32 30 H40" />
          <path d="M14 13 L21 20 M19.6 20 H21 V18.6 M20 11 L27 18 M25.6 18 H27 V16.6" stroke={LIGHT} strokeWidth={0.4} />
        </g>
        {/* current ∝ light */}
        <Draw d="M48 44 H68" p={prop} />
        <Draw d="M48 44 V20" p={prop} />
        <Draw d="M48 44 L66 26" p={prop} stroke={AMP} strokeWidth={0.55} />
        {/* the op-amp */}
        <g opacity={amp}>
          <path d="M76 20 V40 L92 30 Z" />
          <path d="M78 26 h2.4 M78 34 h2.4 M79.2 24.8 v2.4" strokeWidth={0.25} />
          <path d="M70 26 H76 M70 34 H76 M92 30 H96" />
        </g>
      </Svg>
      <T x={34} y={21.5} size={2.6} anchor="end" o={bars}>
        {c.ldr}
      </T>
      <T x={84} y={21.5} size={2.6} anchor="start" color={MUTED} o={bars}>
        {c.tensMs}
      </T>
      <T x={34} y={33.5} size={2.6} anchor="end" o={bars}>
        {c.photodiode}
      </T>
      <T x={42} y={33.5} size={2.6} anchor="start" color={AMP} weight={600} o={bars}>
        {c.usLevel}
      </T>
      <T x={26} y={45} size={2.6} weight={600} o={pd}>
        {c.photodiode}
      </T>
      <T x={58} y={47.5} size={2.2} color={MUTED} o={prop}>
        {c.lightInt}
      </T>
      <T x={48} y={17} size={2.2} color={AMP} o={prop}>
        {c.current}
      </T>
      <T x={50} y={24} size={2.6} anchor="start" weight={600} color={AMP} o={prop}>
        {c.prop}
      </T>
      <T x={84} y={45} size={2.6} weight={600} o={amp}>
        {c.opamp}
      </T>
      <T x={84} y={50} size={2.2} color={MUTED} o={enter(t, b.tia + 0.4, 0.5)}>
        <M>1 μA × 1 MΩ = 1 V</M>
      </T>
    </>
  )
}

// ── infrared pair ───────────────────────────────────────────────────────────

function IrPair({ t, b }: Pick<StageProps, "t" | "b">) {
  const c = useCopy(COPY)
  const base = enter(t, b.ir, 0.5)
  const surface = enter(t, b.ir + 1.0, 0.5)
  const go = enter(t, b.ir + 2.0, 0.9)
  const ret = enter(t, b.refl - 0.5, 0.9)
  return (
    <>
      <T x={50} y={9} size={3.2} weight={600} o={base}>
        {c.irPair}
      </T>
      <Svg>
        <path d="M18 20 H82" strokeWidth={0.9} opacity={surface} />
        <g opacity={base}>
          <rect x={42} y={38} width={6} height={7} rx={0.8} />
          <rect x={52} y={38} width={6} height={7} rx={0.8} />
        </g>
        <Draw d="M45 38 L50 20.8" p={go} stroke={VOLT} strokeWidth={0.45} />
        <Draw d="M50 20.8 L55 38" p={ret} stroke={VOLT} strokeWidth={0.45} />
        <circle cx={55} cy={41.5} r={4.2} fill={AMP} stroke="none" opacity={0.25 * ret} />
      </Svg>
      <T x={30} y={41.5} size={2.6} anchor="end" o={base}>
        {c.irLed}
      </T>
      <T x={70} y={41.5} size={2.6} anchor="start" o={enter(t, b.ir + 0.4, 0.5)}>
        {c.phototrans}
      </T>
      <T x={82} y={25} size={2.6} anchor="end" color={MUTED} o={surface}>
        {c.paleObj}
      </T>
      <T x={72} y={30} size={2.8} weight={600} color={VOLT} anchor="start" o={enter(t, b.refl, 0.5)}>
        {c.reflected}
      </T>
    </>
  )
}

// ── 38 kHz ──────────────────────────────────────────────────────────────────

function Remote({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const ph = still ? 0 : t * 22
  const sq = (x: number, y: number, a: number) => {
    let d = ""
    for (let i = 0; i < 40; i++) {
      const xx = x + i * 0.9
      const up = Math.floor((i + ph / 4) / 1) % 2 === 0
      d += `${i ? "L" : "M"}${xx.toFixed(2)} ${(up ? y - a : y + a).toFixed(2)}H${(xx + 0.9).toFixed(2)}`
    }
    return d
  }
  const sun = enter(t, b.rem, 0.5)
  const rc = enter(t, b.blink - 0.3, 0.5)
  const ok = enter(t, b.pick, 0.5)
  const flat = (x: number, y: number) => `M${x} ${y + 0.6 * 0} q4 -1.8 8 0 t8 0 t8 0 t8 0 t8 0`
  return (
    <>
      <T x={12} y={12} size={2.6} anchor="start" color={MUTED} o={sun}>
        {c.ambientIr}
      </T>
      <Svg>
        <path d={flat(12, 22)} stroke={MUTED} opacity={sun} />
        <path d={sq(12, 38, 2.2)} stroke={VOLT} strokeLinecap="butt" opacity={rc} />
        <Box x={66} y={14} w={28} h={30} o={enter(t, b.rem + 0.5, 0.5)} />
        <g opacity={enter(t, b.rem + 0.8, 0.5)}>
          <HArrow x0={54} x1={65} y={22} p={1} color={MUTED} />
          <path d="M57 19.5 l4 5 M61 19.5 l-4 5" stroke={HEAT} strokeWidth={0.45} opacity={ok} />
        </g>
        <g opacity={rc}>
          <HArrow x0={54} x1={65} y={38} p={1} color={ok > 0.1 ? GOOD : MUTED} />
        </g>
      </Svg>
      <T x={12} y={30} size={2.6} anchor="start" color={VOLT} weight={600} o={rc}>
        {c.remote38k}
      </T>
      <T x={80} y={26} size={2.8} weight={600} o={enter(t, b.rem + 0.5, 0.5)}>
        {c.receiver}
      </T>
      <T x={80} y={32} size={2.2} color={MUTED} o={enter(t, b.rem + 0.5, 0.5)}>
        {c.onlyRhythm}
      </T>
      <T x={80} y={40} size={2.8} weight={600} color={GOOD} o={ok}>
        {c.recognized}
      </T>
    </>
  )
}

// ── ultrasonic ranging ──────────────────────────────────────────────────────

function Ultrasonic({ t, b }: Pick<StageProps, "t" | "b">) {
  const c = useCopy(COPY)
  const SX = 20
  const WX = 82
  const out = clamp01((t - b.send) / 1.4)
  const back = clamp01((t - (b.send + 1.5)) / 1.4)
  const parts = enter(t, b.us, 0.5)
  const pulse = (x: number, color: string, dir: 1 | -1, o: number) => (
    <g stroke={color} opacity={o} strokeWidth={0.45}>
      {[0, 1.8, 3.6].map((d, i) => (
        <path key={i} d={`M${x - dir * d} 24 Q${x - dir * d + dir * 2.2} 30 ${x - dir * d} 36`} opacity={1 - i * 0.28} />
      ))}
    </g>
  )
  const showOut = out > 0 && out < 1
  const showBack = back > 0 && back < 1
  const f1 = enter(t, b.send, 0.5)
  const f2 = enter(t, b.half - 0.3, 0.5)
  return (
    <>
      <T x={50} y={11} size={3.4} o={enter(t, b.us, 0.5)}>
        <span style={{ opacity: f1 }}>
          <span className="text-muted-foreground">{c.distEq}</span>
          <span style={{ color: OUT }}>{c.soundSpeed}</span>
          <span> × </span>
          <span style={{ color: BACK }}>{c.time}</span>
        </span>
        <span style={{ opacity: f2 }}>
          <span> ÷ </span>
          <M>2</M>
        </span>
      </T>
      <Svg>
        <g opacity={parts}>
          <rect x={SX - 8} y={25} width={8} height={10} rx={0.8} />
          <path d={`M${WX} 20 V40`} strokeWidth={0.9} />
        </g>
        {showOut && pulse(lerp(SX + 2, WX - 3, easeInOut(out) * 0 + out), OUT, 1, 1)}
        {showBack && pulse(lerp(WX - 3, SX + 5, back), BACK, -1, 1)}
        <g opacity={enter(t, b.echo, 0.5)}>
          <path d={`M${SX} 43 H${WX}`} stroke={LINE} strokeWidth={0.25} />
          <path d={`M${SX} 43 H${lerp(SX, WX, out)}`} stroke={OUT} strokeWidth={0.5} />
          <path d={`M${WX} 45.5 H${lerp(WX, SX, back)}`} stroke={BACK} strokeWidth={0.5} />
        </g>
      </Svg>
      <T x={SX - 4} y={39} size={2.4} o={parts}>
        {c.usModule}
      </T>
      <T x={WX} y={16.5} size={2.4} color={MUTED} o={parts}>
        {c.obstacle}
      </T>
      <T x={50} y={50} size={3.4} weight={600} o={enter(t, b.ms, 0.5)} className="tabular">
        <M>
          <span style={{ color: OUT }}>343 m/s</span> × <span style={{ color: BACK }}>5.83 ms</span> ÷ 2 ={" "}
        </M>
        <span style={{ opacity: enter(t, b.m, 0.4), fontWeight: 600 }}>
          <M>1 m</M>
        </span>
      </T>
      <T x={50} y={17} size={2.2} color={MUTED} o={enter(t, b.echo, 0.5) * (1 - enter(t, b.ex, 0.4))}>
        <V>{c.roundTripQ}</V>
      </T>
    </>
  )
}

// ── blind zone and range ────────────────────────────────────────────────────

function Limits({ t, b }: Pick<StageProps, "t" | "b">) {
  const c = useCopy(COPY)
  const base = enter(t, b.lim, 0.5)
  const blind = enter(t, b.blind, 0.5)
  const far = enter(t, b.far, 0.5)
  return (
    <>
      <T x={50} y={12} size={3.2} weight={600} o={base}>
        {c.rangeTitle}
      </T>
      <Svg>
        <g opacity={base}>
          <rect x={8} y={25} width={6} height={10} rx={0.8} />
        </g>
        <Draw d="M14 30 H20" p={blind} stroke={HEAT} strokeWidth={1.2} />
        <Draw d="M20 30 H82" p={enter(t, b.lim + 0.4, 1.2)} stroke={GOOD} strokeWidth={1.2} />
        <path d="M82 25 V35" opacity={far} />
        <path d="M82 30 H92" opacity={far * 0.5} strokeDasharray="1 1.2" />
        <path d="M86 27 l4 6 M90 27 l-4 6" stroke={HEAT} strokeWidth={0.45} opacity={far} />
      </Svg>
      <T x={17} y={39} size={2.8} weight={600} color={HEAT} o={blind}>
        {c.blindZone}
      </T>
      <T x={17} y={44} size={2.4} color={MUTED} o={blind} className="tabular">
        <M>{c.under2cm}</M>
      </T>
      <T x={82} y={39} size={2.8} weight={600} o={far} className="tabular">
        <M>4 m</M>
      </T>
      <T x={89} y={44} size={2.4} color={MUTED} o={far}>
        {c.noEcho}
      </T>
      <T x={50} y={26} size={2.4} color={GOOD} o={enter(t, b.lim + 1.0, 0.5)}>
        {c.normalRange}
      </T>
    </>
  )
}

export const film: FilmDef = {
  title: "光与距离传感器",
  audio,
  timing,
  poster: 4.5,
  Stage,
}

export default function LightDistanceFilm() {
  const locale = useLocale()
  return <FilmPlayer film={localizeFilm(film, locale, COPY.ja.title, CAPTIONS_JA, LINES_JA)} />
}
