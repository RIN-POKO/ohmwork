import { useCopy, useLocale } from "@/i18n/react"
import { Led, Mosfet, OpAmp, Resistor } from "@/lab/schematic"
import { FilmPlayer } from "../../FilmPlayer"
import { Draw, Scene, Svg, Sym, T, enter, localizeFilm, span, type FilmDef, type StageProps } from "../../kit"
import { AMP, Cross, FG, GOOD, Hl, MUTED, SECOND, VOLT, riseAt } from "../../schematics/shared"
import timing from "./timing.json"
import audio from "./audio.mp3"

const COPY = {
  zh: {
    title: "拆一块 Arduino Uno",
    bPwr: "电源",
    bUsb: "USB 转串口",
    bRst: "自动复位",
    bMcu: "主芯片 ATmega328P",
    bLed: "L 灯",
    page: "原理图一页 A3",
    each: "一块一块拆",
    guess: "先猜一猜",
    step: "再按「下一步」",
    pwrTitle: "电源：两路汇到 +5V",
    adapter: "适配器",
    cmp: "比较器",
    pwrCut: "适配器够高，USB 那一路断开",
    chipsTitle: "板上有两颗单片机",
    serial: "串口",
    usbToSer: "USB → 串口",
    runCode: "跑你的程序",
    rstTitle: "自动复位",
    viaCap: "经 100 nF",
    reset: "复位",
    again: "打开串口监视器 → 程序从头跑",
    ledTitle: "L 灯前面的运放",
    follower: "跟随器",
    alsoSck: "也是 SPI 时钟 SCK",
    ledNote: "运放几乎不取电流，时钟线感觉不到这颗灯",
  },
  ja: {
    title: "Arduino Uno を分解する",
    bPwr: "電源",
    bUsb: "USB-シリアル",
    bRst: "自動リセット",
    bMcu: "メイン IC ATmega328P",
    bLed: "L LED",
    page: "回路図は A3 で 1 枚",
    each: "ブロックごとに分解",
    guess: "まず予想する",
    step: "次に「次へ」を押す",
    pwrTitle: "電源：2 系統が +5V に合流",
    adapter: "アダプタ",
    cmp: "コンパレータ",
    pwrCut: "アダプタが十分高ければ USB 側を切断",
    chipsTitle: "基板上に 2 つのマイコン",
    serial: "シリアル",
    usbToSer: "USB → シリアル",
    runCode: "プログラムを実行",
    rstTitle: "自動リセット",
    viaCap: "100 nF 経由",
    reset: "リセット",
    again: "シリアルモニタを開く → 最初から実行",
    ledTitle: "L LED の手前のオペアンプ",
    follower: "フォロワ",
    alsoSck: "SPI クロック SCK を兼用",
    ledNote: "オペアンプはほとんど電流を引かず、クロック線に負荷をかけない",
  },
}

const CAPTIONS_JA = [
  "このレッスンでは、実在する基板 Arduino Uno を分解して読み解きます。",
  "回路図は A3 用紙 1 枚にすべて収まっています。",
  "分解すると、電源、USB-シリアル変換、自動リセット、メイン IC、そして L LED の 5 ブロックです。",
  "まず電源から見ましょう。",
  "USB と AC アダプタの 2 つの電源が、同じ 5 V ラインに合流します。",
  "コンパレータがアダプタ側を監視しており、電圧の半分が 3.3 V を超えると USB 側を切り離します。",
  "基板上には実は 2 つのマイコンが載っています。",
  "1 つが USB をシリアルに翻訳し、もう 1 つがあなたのプログラムを動かします。",
  "書き込みの前にパソコンが DTR を下げると、100 nF コンデンサを通じてメイン IC にリセットがかかります。",
  "10 kΩ の抵抗が 1 ms 後に元の電圧へ戻します。",
  "そのためシリアルモニタを開くたびに、プログラムは最初から動き直します。",
  "L LED ですら手前にオペアンプが挟まっており、クロック線の邪魔をしないようになっています。",
  "それでは 1 ブロックずつ分解して読んでいきましょう。",
  "各ブロックでまず予想し、それから「次へ」を押してください。",
]

const LINES_JA: Record<string, string> = {
  intro: "このレッスンでは、実在する基板 Arduino Uno を分解して読み解きます。回路図は A3 用紙 1 枚にすべて収まっています。",
  blocks: "分解すると、電源、USB-シリアル変換、自動リセット、メイン IC、そして L LED の 5 ブロックです。",
  power: "まず電源から見ましょう。USB と AC アダプタの 2 つの電源が、同じ 5 V ラインに合流します。",
  decide: "コンパレータがアダプタ側を監視しており、電圧の半分が 3.3 V を超えると USB 側を切り離します。",
  chips: "基板上には実は 2 つのマイコンが載っています。1 つが USB をシリアルに翻訳し、もう 1 つがあなたのプログラムを動かします。",
  reset: "書き込みの前にパソコンが DTR を下げると、100 nF コンデンサを通じてメイン IC にリセットがかかります。",
  back: "10 kΩ の抵抗が 1 ms 後に元の電圧へ戻します。そのためシリアルモニタを開くたびに、プログラムは最初から動き直します。",
  led: "L LED ですら手前にオペアンプが挟まっており、クロック線の邪魔をしないようになっています。",
  outro: "それでは 1 ブロックずつ分解して読んでいきましょう。各ブロックでまず予想し、それから「次へ」を押してください。",
}

/*
 * 拆一块 Arduino Uno, ~80 s. Scenes, each keyed to its line:
 *   title over a top view of the board → the same board, its five blocks named one by one
 *   → two supplies onto +5V, the comparator cutting USB → two microcontrollers, USB in, serial between
 *   → DTR falls, RESET dips and comes back in about 1 ms → D13 through a follower to the L LED
 *   → the board again, every block lit: "block by block, guess first".
 */

/** A top view of the board, 46 × 35 units with its connectors sticking out on the left. */
function Board({ o, lit = {} }: { o: number; lit?: Partial<Record<"pwr" | "usb" | "rst" | "mcu" | "led", number>> }) {
  if (o <= 0.01) return null
  return (
    <g opacity={o}>
      <rect x={27} y={15} width={46} height={35} rx={1.6} stroke={MUTED} fill="var(--background)" />
      {/* USB-B and DC jack, overhanging the left edge */}
      <rect x={23.5} y={18} width={9} height={8} rx={0.4} stroke={FG} />
      <rect x={24} y={38} width={9} height={8} rx={2} stroke={FG} />
      {/* header strips */}
      <rect x={41} y={16.2} width={30} height={1.6} rx={0.3} stroke={MUTED} />
      <rect x={45} y={47.2} width={25} height={1.6} rx={0.3} stroke={MUTED} />
      {/* 16U2, reset button, regulator, L LED, the 328P in its socket */}
      <rect x={36} y={22} width={4.5} height={4.5} rx={0.3} stroke={FG} />
      <rect x={35.5} y={17.2} width={3} height={3} rx={0.3} stroke={FG} />
      <circle cx={37} cy={18.7} r={0.9} stroke={FG} />
      <rect x={36} y={40} width={4} height={4} rx={0.3} stroke={FG} />
      <rect x={50} y={22} width={2} height={1.2} rx={0.2} stroke={VOLT} fill={lit.led ? VOLT : undefined} fillOpacity={(lit.led ?? 0) * 0.8} />
      <rect x={47} y={33} width={22} height={5} rx={0.4} stroke={FG} />
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i}>
          <circle cx={47.9 + i * 1.55} cy={32.3} r={0.25} fill={MUTED} stroke="none" />
          <circle cx={47.9 + i * 1.55} cy={38.7} r={0.25} fill={MUTED} stroke="none" />
        </g>
      ))}
      <Hl x={22.5} y={36.6} w={19.5} h={10.8} o={lit.pwr ?? 0} color={VOLT} />
      <Hl x={22.5} y={16.8} w={19.5} h={10.6} o={lit.usb ?? 0} color={AMP} />
      <Hl x={34.6} y={16.4} w={4.8} h={4.8} o={lit.rst ?? 0} color={SECOND} />
      <Hl x={46} y={31.4} w={24} h={8.2} o={lit.mcu ?? 0} color={GOOD} />
      <Hl x={49} y={21} w={4} h={3.2} o={lit.led ?? 0} color={VOLT} />
    </g>
  )
}

function BlockNames({ t, b, all }: { t: number; b: Record<string, number>; all?: number }) {
  const c = useCopy(COPY)
  const at = (beat: number) => (all != null ? all : enter(t, beat))
  return (
    <>
      <T x={21} y={42} size={2.6} anchor="end" color={VOLT} o={at(b.bPwr)}>
        {c.bPwr}
      </T>
      <T x={21} y={22} size={2.6} anchor="end" color={AMP} o={at(b.bUsb)}>
        {c.bUsb}
      </T>
      <T x={37} y={11.5} size={2.6} color={SECOND} o={at(b.bRst)}>
        {c.bRst}
      </T>
      <T x={58} y={53} size={2.6} color={GOOD} o={at(b.bMcu)}>
        {c.bMcu}
      </T>
      <T x={51} y={11.5} size={2.6} color={VOLT} o={at(b.bLed)}>
        {c.bLed}
      </T>
    </>
  )
}

function Stage({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const rise = (at: number, d = 1.6) => riseAt(t, at, still, d)
  const title = span(t, 0.25, b.blocks - 0.45)
  const board = span(t, b.board - 0.2, b.power - 0.45)
  const named = span(t, b.blocks - 0.2, b.power - 0.45)
  const power = span(t, b.power - 0.25, b.chips - 0.45)
  const chips = span(t, b.chips - 0.25, b.reset - 0.45)
  const reset = span(t, b.reset - 0.25, b.led - 0.45)
  const led = span(t, b.led - 0.25, b.outro - 0.45)
  const outro = enter(t, b.outro - 0.1, 0.5)

  return (
    <>
      <Scene o={title}>
        <T x={50} y={7.5} size={5.2} weight={600} o={enter(t, 0.3, 0.6)} dy={rise(0.3)}>
          {c.title}
        </T>
        <T x={85} y={32} size={2.4} color={MUTED} o={enter(t, b.page)} dy={rise(b.page, 1)}>
          {c.page}
        </T>
      </Scene>

      <Scene o={board}>
        <Svg>
          <Board
            o={1}
            lit={{ pwr: enter(t, b.bPwr) * named, usb: enter(t, b.bUsb) * named, rst: enter(t, b.bRst) * named, mcu: enter(t, b.bMcu) * named, led: enter(t, b.bLed) * named }}
          />
        </Svg>
      </Scene>
      <Scene o={named}>
        <BlockNames t={t} b={b} />
      </Scene>

      <Scene o={power}>
        <Power t={t} b={b} still={still} />
      </Scene>

      <Scene o={chips}>
        <Chips t={t} b={b} still={still} />
      </Scene>

      <Scene o={reset}>
        <Reset t={t} b={b} still={still} />
      </Scene>

      <Scene o={led}>
        <LedScene t={t} b={b} still={still} />
      </Scene>

      <Scene o={outro}>
        <Svg>
          <Board o={1} lit={{ pwr: 1, usb: 1, rst: 1, mcu: 1, led: 1 }} />
        </Svg>
        <BlockNames t={t} b={b} all={1} />
        <T x={86} y={24} size={2.8} weight={600} o={enter(t, b.each)} dy={rise(b.each, 1)}>
          {c.each}
        </T>
        <T x={86} y={31} size={2.4} color={MUTED} o={enter(t, b.guess)}>
          {c.guess}
        </T>
        <T x={86} y={36.5} size={2.4} color={MUTED} o={enter(t, b.step)}>
          {c.step}
        </T>
      </Scene>
    </>
  )
}

/** Adapter → D1 → U1 and USB → T1 meeting on +5V; the comparator watching half of VIN, then cutting USB. */
function Power({ t, b }: StageProps) {
  const c = useCopy(COPY)
  const ad = Math.max(0.35 * enter(t, b.power + 0.2), enter(t, b.pAd))
  const usb = Math.max(0.35 * enter(t, b.power + 0.5), enter(t, b.pUsb))
  const rail = enter(t, b.pRail)
  const cmp = enter(t, b.cmp)
  const half = enter(t, b.half)
  const cut = enter(t, b.cut)
  return (
    <>
      <T x={50} y={6.5} size={3} weight={600}>
        {c.pwrTitle}
      </T>
      <Svg>
        {/* adapter row */}
        <g opacity={ad}>
          <Draw d="M16 17 H40" p={enter(t, b.power + 0.2, 0.8)} stroke={VOLT} />
          <rect x={40} y={13.5} width={10} height={7} rx={0.5} stroke={FG} />
          <Draw d="M50 17 H66" p={enter(t, b.power + 0.6, 0.8)} stroke={VOLT} />
        </g>
        {/* USB row, cut at the end */}
        <g opacity={usb * (1 - 0.7 * cut)}>
          <Draw d="M16 42 H54" p={enter(t, b.power + 0.5, 0.8)} stroke={AMP} />
          <Sym x={58} y={42} scale={0.13}>
            <Mosfet x={0} y={0} rot={270} type="p" />
          </Sym>
          <Draw d="M62 42 H66" p={enter(t, b.power + 0.9, 0.4)} stroke={AMP} />
        </g>
        <Cross x={58} y={42} r={2} p={cut} />
        {/* +5V bus */}
        <Draw d="M66 17 V42" p={rail} stroke={VOLT} strokeWidth={0.5} />
        <Draw d="M66 29.5 H80" p={enter(t, b.pRail + 0.3)} stroke={VOLT} strokeWidth={0.5} />
        {/* comparator: tap on the adapter row, output to T1's gate */}
        <g opacity={cmp}>
          <Draw d="M30 17 V29.5 H36" p={enter(t, b.cmp, 0.6)} stroke={MUTED} />
          <path d="M36 25 V34 L43 29.5 Z" stroke={FG} />
          <Draw d="M43 29.5 H58 V38" p={enter(t, b.cmp + 0.4, 0.6)} stroke={cut > 0.5 ? VOLT : MUTED} />
        </g>
      </Svg>
      <T x={14} y={17} size={2.4} anchor="end" color={VOLT} o={ad}>
        {c.adapter}
      </T>
      <T x={45} y={17} size={2} o={ad}>
        U1
      </T>
      <T x={14} y={42} size={2.4} anchor="end" color={AMP} o={usb}>
        USB
      </T>
      <T x={58} y={47.5} size={2} o={usb}>
        T1
      </T>
      <T x={82} y={29.5} size={2.8} anchor="start" weight={600} color={VOLT} o={rail}>
        +5V
      </T>
      <T x={39} y={37.5} size={2} o={cmp}>
        {c.cmp}
      </T>
      <T x={28.5} y={23.5} size={2.2} color={MUTED} o={half} anchor="end">
        VIN/2 &gt; 3.3 V ?
      </T>
      <T x={50} y={52} size={2.4} color={VOLT} o={cut}>
        {c.pwrCut}
      </T>
    </>
  )
}

/** Two microcontrollers: the 16U2 turning USB into serial, the 328P running the sketch. */
function Chips({ t, b, still }: StageProps) {
  const c = useCopy(COPY)
  const two = enter(t, b.chips + 0.2)
  const trans = enter(t, b.trans)
  const run = enter(t, b.run)
  const rise = (at: number) => riseAt(t, at, still, 1.2)
  return (
    <>
      <T x={50} y={6.5} size={3} weight={600}>
        {c.chipsTitle}
      </T>
      <Svg>
        <g opacity={two}>
          <rect x={26} y={18} width={18} height={18} rx={1} stroke={trans > 0.5 ? AMP : FG} />
          <rect x={58} y={16} width={22} height={22} rx={1} stroke={run > 0.5 ? GOOD : FG} />
        </g>
        <Draw d="M10 27 H26" p={trans} stroke={AMP} />
        <Draw d="M44 24.5 H58" p={enter(t, b.trans + 0.4, 0.6)} stroke={AMP} />
        <Draw d="M58 29.5 H44" p={enter(t, b.trans + 0.7, 0.6)} stroke={AMP} />
      </Svg>
      <T x={35} y={25} size={2.6} weight={600} o={two} dy={rise(b.two)}>
        16U2
      </T>
      <T x={35} y={30} size={2} color={MUTED} o={two}>
        U3
      </T>
      <T x={69} y={25} size={2.6} weight={600} o={two} dy={rise(b.two)}>
        328P
      </T>
      <T x={69} y={30} size={2} color={MUTED} o={two}>
        ZU4
      </T>
      <T x={10} y={23.5} size={2.2} anchor="start" color={AMP} o={trans}>
        USB
      </T>
      <T x={51} y={21.5} size={2} color={AMP} o={trans}>
        {c.serial}
      </T>
      <T x={35} y={42} size={2.4} color={AMP} o={trans}>
        {c.usbToSer}
      </T>
      <T x={69} y={42} size={2.4} color={GOOD} o={run}>
        {c.runCode}
      </T>
    </>
  )
}

/** DTR falls; RESET dips with it and climbs back over about a millisecond. */
function Reset({ t, b }: StageProps) {
  const c = useCopy(COPY)
  const dtr = enter(t, b.reset + 0.2, 1.6)
  const res = enter(t, b.cap, 1.2)
  return (
    <>
      <T x={50} y={6.5} size={3} weight={600}>
        {c.rstTitle}
      </T>
      <Svg>
        <Draw d="M18 16 H44 V24 H88" p={dtr} stroke={SECOND} strokeWidth={0.45} />
        <Draw d="M18 33 H44 V45 C 47 38, 51 34.4, 60 33.3 H88" p={res} stroke={VOLT} strokeWidth={0.45} />
        <path d="M44 12 V48" stroke={MUTED} strokeDasharray="0.8 0.8" opacity={enter(t, b.dtr)} />
      </Svg>
      <T x={16} y={16} size={2.4} anchor="end" color={SECOND} o={enter(t, b.reset + 0.2)}>
        DTR
      </T>
      <T x={16} y={33} size={2.4} anchor="end" color={VOLT} o={enter(t, b.cap)}>
        RESET
      </T>
      <T x={30} y={40} size={2.2} color={MUTED} o={enter(t, b.cap)}>
        {c.viaCap}
      </T>
      <T x={58} y={41} size={2.2} color={VOLT} o={enter(t, b.rst)}>
        {c.reset}
      </T>
      <T x={72} y={28.5} size={2.2} color={MUTED} o={enter(t, b.ms)}>
        10 kΩ × 100 nF ≈ 1 ms
      </T>
      <T x={50} y={52} size={2.4} o={enter(t, b.again)}>
        {c.again}
      </T>
    </>
  )
}

/** D13 → op-amp follower → 1 kΩ → the L LED; the pin itself is also the SPI clock. */
function LedScene({ t, b }: StageProps) {
  const c = useCopy(COPY)
  const amp = enter(t, b.led + 0.6)
  const clk = enter(t, b.clk)
  return (
    <>
      <T x={50} y={6.5} size={3} weight={600}>
        {c.ledTitle}
      </T>
      <Svg>
        <Draw d="M14 27 H38" p={enter(t, b.led - 0.1, 0.8)} stroke={clk > 0.5 ? SECOND : FG} />
        <Draw d="M14 27 V44 H30" p={clk} stroke={SECOND} />
        <g opacity={amp}>
          <Sym x={46} y={29} scale={0.18}>
            <OpAmp x={0} y={0} plusOnTop />
          </Sym>
          <Draw d="M53.9 29 H60.4" p={amp} />
          <Sym x={64} y={29} scale={0.12}>
            <Resistor x={0} y={0} />
          </Sym>
          <Draw d="M67.6 29 H76 V33" p={amp} />
          <Sym x={76} y={36} scale={0.1}>
            <Led x={0} y={0} rot={90} color="amber" brightness={amp} />
          </Sym>
        </g>
      </Svg>
      <T x={12} y={27} size={2.4} anchor="end" o={enter(t, b.led)}>
        D13
      </T>
      <T x={46} y={38} size={2.2} color={MUTED} o={amp}>
        {c.follower}
      </T>
      <T x={32} y={44} size={2.2} anchor="start" color={SECOND} o={clk}>
        {c.alsoSck}
      </T>
      <T x={50} y={51} size={2.4} color={MUTED} o={clk}>
        {c.ledNote}
      </T>
    </>
  )
}

export const film: FilmDef = {
  title: "拆一块 Arduino Uno",
  audio,
  timing,
  poster: 4,
  Stage,
}

export default function ArduinoUnoFilm() {
  const locale = useLocale()
  return <FilmPlayer film={localizeFilm(film, locale, COPY.ja.title, CAPTIONS_JA, LINES_JA)} />
}
