import { BlockWalk, Concept, Layer } from "../kit"
import { Capacitor, Chip, Ground, Junction, Label, Port, Rail, Resistor, Switch, Wire, chipPins, type ChipSpec } from "@/lab"
import { useCopy } from "@/i18n/react"

/*
 * ESP32-DevKitC V4 EN (reset) network. Canvas 560 × 200.
 *   EN net along y 110: Q1 port (40, 110, label above) → module EN pin (441, 110); "EN" name at (255, 102)
 *   R11 at (120, 80) rot 90: 3V3 rail (120, 50) … node (120, 110); labels right (x 136)
 *   C9 at (190, 140) rot 90: node … ground (190, 170); labels right (x 210)
 *   C14 at (335, 140) and SW2 at (380, 140), both rot 90, in parallel: tops on the EN net, bottoms joined
 *     along y 170, ground hanging from (355, 170); C14 labels left (end x 315), SW2 labels right (x 403)
 *   D2 module box 455…535 × 85…165, EN on its upper left pin so the name sits clear of it
 */
const D2: ChipSpec = { x: 495, y: 125, w: 80, h: 80, left: ["EN", ""], pitch: 30 }

const COPY = {
  zh: {
    title: "EN 复位：一只电阻，两只电容",
    hint: "EN 一放开，芯片要过一会儿才真正起步。按「下一步」看这几毫秒是怎么来的。",
    label:
      "ESP32-DevKitC 的 EN 电路：10 kΩ 电阻 R11 把 EN 上拉到 3.3 V，0.1 μF 的 C9 接在 EN 和地之间，EN 键 SW2 和并在它两端的 0.1 μF 电容 C14 也接在 EN 和地之间，自动下载电路的 Q1 集电极接到 EN",
    q1: "来自 Q1",
    module: "模组",
    btn: "EN 键",
    steps: [
      {
        name: "全块",
        note: (
          <>
            EN 是 ESP32 的使能脚，也就是复位脚：高电平芯片工作，拉低就复位，放开后从头启动。这一块和<Concept to="schematics/common-blocks">常见的复位电路</Concept>一样，决定 EN 什么时候、多快回到高电平。
          </>
        ),
      },
      {
        name: "上拉加电容",
        note: (
          <>
            R11 10 kΩ 把 EN 拉向 3.3 V，C9 和 C14 两只 0.1 μF 都接在 EN 和地之间，一共 0.2 μF。EN 放开后沿 RC 曲线往上爬，<Concept to="components/capacitors">时间常数</Concept> 10 kΩ × 0.2 μF = 2 ms。EN 升过 3.3 V 的 75% 芯片才离开复位，算下来约 2.8 ms。
          </>
        ),
      },
      {
        name: "为什么要慢",
        note: (
          <>
            两个原因。上电时 3.3 V 得先稳住：手册要求电源稳定以后，EN 至少再等 50 μs 才升高。下载程序时，IO0 要赶在 EN 升过门槛之前落下，这几毫秒就是留给它的。乐鑫推荐 10 kΩ 配 1 μF，这块板子的 0.2 μF 偏小，有的电脑上自动下载会失败。
          </>
        ),
      },
      {
        name: "EN 键",
        note: <>SW2 就是板上标着 EN 的键：按下把 EN 直接接地，电容一下放完电，芯片复位；松开后 EN 照样沿 RC 曲线回来。C14 并在按键两端，其实也是一只从 EN 到地的电容，和 C9 加在一起。</>,
      },
      {
        name: "Q1 也接在这",
        note: <>上一节的 Q1 集电极也接在 EN 上，和按键并联：Q1 导通，就像有人按住了 EN 键。它松开以后，EN 怎么回来，还是 R11 和这两只电容说了算。</>,
      },
    ],
  },
  en: {
    title: "EN reset: one resistor, two capacitors",
    hint: "Once EN is let go, the chip takes a moment to really get going. Click “Next” to see where those few milliseconds come from.",
    label:
      "The ESP32-DevKitC's EN circuit: 10 kΩ resistor R11 pulls EN up to 3.3 V, the 0.1 μF C9 sits between EN and ground, and the EN button SW2, with the 0.1 μF capacitor C14 across it, also sits between EN and ground; the collector of the auto-program circuit's Q1 connects to EN",
    q1: "from Q1",
    module: "Module",
    btn: "EN",
    steps: [
      {
        name: "Whole block",
        note: (
          <>
            EN is the ESP32's enable pin, which is also its reset pin: high and the chip runs, pulled low and it resets, and once let go it starts over from the beginning. Like the <Concept to="schematics/common-blocks">usual reset circuit</Concept>, this block decides when, and how fast, EN goes back high.
          </>
        ),
      },
      {
        name: "Pull-up plus capacitors",
        note: (
          <>
            R11, 10 kΩ, pulls EN toward 3.3 V, and C9 and C14, both 0.1 μF, sit between EN and ground, 0.2 μF in total. Once let go, EN climbs along the RC curve with a <Concept to="components/capacitors">time constant</Concept> of 10 kΩ × 0.2 μF = 2 ms. The chip leaves reset only when EN passes 75% of 3.3 V, which works out to about 2.8 ms.
          </>
        ),
      },
      {
        name: "Why slow",
        note: (
          <>
            Two reasons. At power-up, the 3.3 V has to settle first: the datasheet requires EN to wait at least 50 μs after the supply is stable before it goes high. During an upload, IO0 has to fall before EN passes the threshold, and these few milliseconds are the time it gets. Espressif recommends 10 kΩ with 1 μF; this board's 0.2 μF is on the small side, and on some computers automatic upload fails.
          </>
        ),
      },
      {
        name: "The EN button",
        note: <>SW2 is the button marked EN on the board: pressing it connects EN straight to ground, the capacitors discharge at once, and the chip resets; when you let go, EN comes back along the RC curve as before. C14 sits across the button, which makes it just another capacitor from EN to ground, adding to C9.</>,
      },
      {
        name: "Q1 connects here too",
        note: <>The collector of Q1 from the previous section also connects to EN, in parallel with the button: when Q1 conducts, it's as if someone were holding down the EN button. Once it lets go, how EN comes back is still up to R11 and these two capacitors.</>,
      },
    ],
  },
  ja: {
    title: "EN リセット：1 個の抵抗と 2 個のコンデンサ",
    hint: "EN を離しても、チップが本当に動き出すまで少し間があります。「次へ」を押してその数ミリ秒がどこから来るか見てみましょう。",
    label:
      "ESP32-DevKitC の EN 回路：10 kΩ 抵抗 R11 が EN を 3.3 V にプルアップし、0.1 μF の C9 が EN と GND の間に入り、EN ボタン SW2 と並列の 0.1 μF コンデンサ C14 も EN と GND の間に入り、自動書き込み回路の Q1 コレクタが EN につながる",
    q1: "Q1 から",
    module: "モジュール",
    btn: "EN ボタン",
    steps: [
      {
        name: "ブロック全体",
        note: (
          <>
            EN は ESP32 のイネーブルピンでありリセットピンでもあります。High で動作し、Low に引くとリセットされ、離すと最初から起動します。<Concept to="schematics/common-blocks">定番のリセット回路</Concept>と同じく、EN がいつ・どれくらいの速さで High に戻るかをこのブロックが決めます。
          </>
        ),
      },
      {
        name: "プルアップ＋コンデンサ",
        note: (
          <>
            R11（10 kΩ）が EN を 3.3 V へ引き、C9 と C14 の 2 個の 0.1 μF が EN と GND の間に入っているため合計 0.2 μF です。EN を離すと RC カーブに沿って上昇し、<Concept to="components/capacitors">時定数</Concept>は 10 kΩ × 0.2 μF = 2 ms です。EN が 3.3 V の 75% を超えるとリセットが解除され、計算上は約 2.8 ms かかります。
          </>
        ),
      },
      {
        name: "なぜ遅くするのか",
        note: (
          <>
            理由は 2 つあります。電源投入時は先に 3.3 V が安定する必要があり、データシートでは電源安定後少なくとも 50 µs 待ってから EN を上げるよう求めています。書き込み時は EN がしきい値を超える前に IO0 が落ちる必要があり、この数ミリ秒がその猶予になります。Espressif の推奨は 10 kΩ に 1 μF であり、この基板の 0.2 μF はやや小さいためパソコンによっては自動書き込みに失敗します。
          </>
        ),
      },
      {
        name: "EN ボタン",
        note: <>SW2 が基板上の EN と書かれたボタンです。押すと EN を直接 GND につなぎ、コンデンサが一気に放電してチップがリセットされます。離すと先ほどと同じく RC カーブで戻ります。C14 はボタンに並列に入っており、EN から GND へのコンデンサが C9 に足されているだけです。</>,
      },
      {
        name: "Q1 もここにつながる",
        note: <>前節の Q1 のコレクタも EN に並列でつながっています。Q1 がオンになると誰かが EN ボタンを押しているのと同じになり、離したあとに EN がどう戻るかはやはり R11 とこれら 2 個のコンデンサが決めます。</>,
      },
    ],
  },
}

const TAGS: string[][] = [[], ["pull", "cap", "btn", "net"], ["pull", "cap", "btn", "chip"], ["btn", "chip"], ["q1", "net", "chip"]]

export function Esp32EnWalk() {
  const t = useCopy(COPY)
  const d2 = chipPins(D2)
  const steps = t.steps.map((s, i) => ({ ...s, tags: TAGS[i] }))
  return (
    <BlockWalk board="esp32-devkitc" id="en" title={t.title} hint={t.hint} width={560} height={200} label={t.label} steps={steps}>
      <Layer tags={["q1"]}>
        <Port x={40} y={110} label={t.q1} side="top" />
        <Wire points={[[40, 110], [120, 110]]} />
      </Layer>
      <Layer tags={["net", "q1", "pull", "cap", "btn"]}>
        <Wire points={[[120, 110], d2.EN]} />
        <Junction x={120} y={110} />
        <Junction x={190} y={110} />
        <Junction x={335} y={110} />
        <Junction x={380} y={110} />
        <Label x={255} y={102} size={12} muted>
          EN
        </Label>
      </Layer>
      <Layer tags={["pull"]}>
        <Rail x={120} y={50} label="3V3" />
        <Resistor x={120} y={80} rot={90} label="R11" value="10 kΩ" />
      </Layer>
      <Layer tags={["cap"]}>
        <Capacitor x={190} y={140} rot={90} label="C9" value="0.1 μF" />
        <Ground x={190} y={170} />
      </Layer>
      <Layer tags={["btn"]}>
        <Capacitor x={335} y={140} rot={90} label="C14" value="0.1 μF" labelSide="left" />
        <Switch x={380} y={140} rot={90} label="SW2" value={t.btn} />
        <Wire points={[[335, 170], [380, 170]]} />
        <Junction x={355} y={170} />
        <Ground x={355} y={170} />
      </Layer>
      <Layer tags={["chip"]}>
        <Chip {...D2} label="D2" sub={t.module} />
      </Layer>
    </BlockWalk>
  )
}
