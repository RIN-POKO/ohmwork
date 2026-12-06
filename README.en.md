<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/cover-en-dark.png">
  <img alt="Ohmwork: nudge it, and the circuit makes sense. On the right, the 3D Arduino Uno from the course, which you can turn with a drag" src="docs/images/cover-en-light.png">
</picture>

An interactive electronics course: every idea comes with a small lab you can drag and tune. 57 lessons, from Ohm's law to radio and PCB design, ending with three real open-source boards taken apart. No sign-up, and it works on a phone.

**[Start learning →](https://rin-poko.github.io/ohmwork/en)** · [日本語](README.md) · [中文](README.zh.md)

- **Labs you can drag**: change one value and the formula, the curve and the waveform move together
- **Short quizzes** in every lesson, each answer explained
- **3D views**: antenna patterns, radio waves, whole development boards, turned with a drag
- **Reference**: 12 calculators, a symbol guide and a glossary

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-en-dark.gif">
    <img alt="Building a square wave from sine waves: the harmonics slider dragged from 1 to 25, the sum closing in on the square wave and the bars lighting up one by one" src="docs/images/demo-en-light.gif" width="600">
  </picture>
</p>

## Course outline

Five stages, 13 chapters, 57 lessons. Each chapter name opens it:

| Stage | What it covers | Chapters |
| --- | --- | --- |
| **Circuit basics** | What electricity is, how to work out a circuit, the parts you meet everywhere | [Electricity basics](https://rin-poko.github.io/ohmwork/en/learn/basics) · [Basic components](https://rin-poko.github.io/ohmwork/en/learn/components) · [AC and signals](https://rin-poko.github.io/ohmwork/en/learn/ac-signals) |
| **Semiconductors and analog** | Switching, amplifying, regulating | [Semiconductor devices](https://rin-poko.github.io/ohmwork/en/learn/semiconductors) · [Analog circuits](https://rin-poko.github.io/ohmwork/en/learn/analog) · [Power supplies](https://rin-poko.github.io/ohmwork/en/learn/power) |
| **Digital, microcontrollers and sensors** | From 0 and 1 to a system that senses the world | [Digital circuits](https://rin-poko.github.io/ohmwork/en/learn/digital) · [Microcontrollers and buses](https://rin-poko.github.io/ohmwork/en/learn/mcu) · [Sensors](https://rin-poko.github.io/ohmwork/en/learn/sensors) |
| **Wireless and real design** | A first look at RF, then a schematic and a board of your own | [RF and wireless](https://rin-poko.github.io/ohmwork/en/learn/rf) · [Reading schematics](https://rin-poko.github.io/ohmwork/en/learn/schematics) · [Circuit and PCB design](https://rin-poko.github.io/ohmwork/en/learn/design) |
| **Teardowns** | Real open-source boards, read block by block | [Arduino Uno](https://rin-poko.github.io/ohmwork/en/learn/boards/arduino-uno) · [Raspberry Pi Pico](https://rin-poko.github.io/ohmwork/en/learn/boards/raspberry-pi-pico) · [ESP32-DevKitC](https://rin-poko.github.io/ohmwork/en/learn/boards/esp32-devkitc) |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-en-dark.png">
  <img alt="The Ohmwork home page: the sidebar lists every chapter by stage with your progress; on the right, the headline and the Ohm's law bench" src="docs/images/home-en-light.png">
</picture>

## Run it

```bash
npm install
npm run dev    # http://localhost:5273, English under /en
```

[Developer docs](docs/DEVELOPMENT.md) · [Authoring guide](docs/AUTHORING.md) · [Design](docs/DESIGN.md) (in Chinese)

## License

[MIT](LICENSE). Teardown material adapted from a manufacturer's design keeps its original terms, stated at the end of each lesson.
