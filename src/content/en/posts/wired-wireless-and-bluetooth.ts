import type { BlogPost } from "../../types";

export const wiredWirelessAndBluetooth: BlogPost = {
  slug: "wired-wireless-and-bluetooth",
  title: "Wired, wireless and Bluetooth: how a mouse connects",
  metaTitle: "Wired, wireless and Bluetooth mice: how the connection works",
  metaDescription:
    "How a wired, 2.4 GHz and Bluetooth mouse differ under the hood, why a radio adds variable delay and lost reports, and why a web page cannot tell the three apart.",
  excerpt:
    "A cable, a 2.4 GHz dongle and a Bluetooth radio all deliver the same HID reports. Here is what changes underneath, what it costs you, and what a page can actually observe.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "There are three ways to connect a mouse to a computer, and a browser that cannot tell them apart. A cable, a 2.4 GHz dongle and a Bluetooth radio all deliver the same reports to the same logical device, so everything above the operating system behaves identically. What differs is the link underneath.",
  sections: [
    {
      heading: "Three ways a mouse reaches the computer",
      paragraphs: [
        "A mouse is a Human Interface Device, or HID, and it presents itself to the operating system as one logical device however the bytes arrive. A movement report has the same shape in all three cases: a change in the X and Y axes, a list of the buttons held, and the wheel's delta.",
        "USB is a scheduled bus: the host controller polls each device at a fixed interval, and a mouse answers with an interrupt transfer carrying one report. The report rate is therefore a division of the USB frame time: a full-speed device is polled once per millisecond, so a 125 Hz mouse answers every eighth frame and a 1000 Hz mouse every frame.",
        "Nothing in that arrangement involves a radio, so there is no interference, no pairing and no battery, and a report cannot simply be lost to the air. The price is the cable: its length, the drag it adds and the port it occupies.",
      ],
      bullets: [
        "The three transports deliver the same HID reports to one device.",
        "A report rate is a division of the USB frame, set by the device.",
        "A wired connection has no radio, so no interference and no pairing.",
        "The cable costs length, drag and an occupied USB port.",
      ],
    },
    {
      heading: "What the radio changes",
      paragraphs: [
        "A wireless mouse adds a hop between the device and the computer. The sensor samples, the device modulates the report onto a carrier and transmits it, and a receiver on the far side demodulates it and passes it to the host over USB. That hop is where delay becomes variable and reports can be lost.",
        "A 2.4 GHz proprietary receiver is the cheapest radio to build, and the dongle is itself a USB device on a scheduled bus. The host polls the receiver and it answers with a report, much as it would poll a wired mouse, which makes it the quicker of the two radio options. The radio only affects how reliably that report arrived.",
        "Two consequences follow. The dongle occupies a USB port permanently and travels with the mouse, and the two are a matched pair, because the vendor's pairing binds them to each other rather than to the computer's Bluetooth stack.",
        "So the radio adds uncertainty more than time. The nominal path from a switch press to a report is not longer, but it can stretch when the band is busy, and a report can be lost outright.",
      ],
      bullets: [
        "The radio hop has no scheduled slot, so delay varies and reports are lost.",
        "A 2.4 GHz dongle is a USB device on a scheduled bus, like a wired mouse.",
        "The mouse and its dongle are a matched pair, bound to each other.",
        "The radio contributes uncertainty: a stretched delay, or a missing report.",
      ],
    },
    {
      heading: "Latency, and what a page can see",
      paragraphs: [
        "Report rate and radio latency are different quantities, and running them together produces most of the confusion here. A mouse can report at 1000 Hz over a link that adds a variable delay, and it will still be called a 1000 Hz mouse. The rate says how often reports are generated, not how regularly they arrive.",
        "What a page receives is the stream the browser delivered, and the first thing it can measure is the spacing between events. `event.timeStamp` is a `DOMHighResTimeStamp`: a double-precision count of milliseconds from the document's time origin, the same clock `performance.now()` reads, so the interval between consecutive movement events is directly comparable.",
        "Where a radio drops reports the regularity breaks, leaving an occasional long gap as an outlier rather than a uniform slowdown. `getCoalescedEvents()` on a `pointermove` returns the intermediate positions the browser merged into one event, separating a mouse that genuinely reported slowly from a browser that merged samples which arrived on time. Chromium and Firefox implement it; Safari does not.",
        "The Chromium-only `pointerrawupdate` goes further, firing for individual movement samples of the primary pointer before coalescing happens. A busy main thread and a background tab produce gaps of their own, so an outlier is not evidence of a radio.",
      ],
      bullets: [
        "`event.timeStamp` is a `DOMHighResTimeStamp` in milliseconds from the time origin.",
        "Even intervals with an occasional long gap are the signature of an unreliable link.",
        "`getCoalescedEvents()` separates a slow device from a browser that merged events.",
        "`pointerrawupdate` exposes pre-coalescing samples, and is Chromium-only in practice.",
      ],
    },
    {
      heading: "Interference and the crowded 2.4 GHz band",
      paragraphs: [
        "The 2.4 GHz band is unlicensed and crowded, and the things sharing it are everywhere: Wi-Fi routers on 2.4 GHz, wireless keyboards, Bluetooth headsets, cordless telephones and wireless controllers. Microwave ovens leak into the same part of the spectrum as well.",
        "A proprietary receiver and a Bluetooth device hopping through the same region will meet, and the failure mode is not a clean slowdown. A radio meeting interference loses packets or retransmits them with a delay, so the page sees a report that arrives late or not at all. Interference punctures an otherwise regular stream rather than reducing the report rate.",
        "The time the link spends on the air is the variable that matters, and it rises with the report rate. A 1000 Hz mouse puts a thousand packets into each second instead of a hundred and twenty-five, so each has less slack for a retry. That is the argument for lowering the report rate on a crowded band.",
        "The remedies are mostly physical. Moving the dongle away from Wi-Fi antennas and from USB 3 ports, which radiate noise in the same region, costs nothing, and a cordless phone or a streaming Bluetooth headset in the room is worth finding first.",
      ],
      bullets: [
        "Wi-Fi routers, Bluetooth, cordless phones and microwave ovens share the band.",
        "Interference punctures the stream with late or missing reports.",
        "A higher report rate means more time on the air and less room for a retry.",
        "Moving the dongle away from Wi-Fi antennas and USB 3 ports is the cheapest fix.",
      ],
    },
    {
      heading: "Bluetooth and its different trade-offs",
      paragraphs: [
        "Bluetooth shares the same 2.4 GHz radio as the proprietary receiver, but it is a different protocol with different rules. It shares the band with every other Bluetooth device in range, uses frequency hopping to spread its transmissions widely, and is built to spend little time on the air.",
        "That last goal has a visible consequence. A Bluetooth mouse puts its radio to sleep between transmissions and wakes it again when there is something to send, and a mouse that has been sitting still has usually gone fully to sleep. The first report after that wake carries the cost of the wake-up, so an idle Bluetooth mouse shows a noticeably longer delay before the pointer responds.",
        "Bluetooth Low Energy is the profile almost every modern mouse uses, because it is what lets the same device run for months on a charge. Its power-saving behaviour is a deliberate trade: the radio is idle most of the time, and a report is worth sending only when the mouse has something to send.",
        "What Bluetooth buys is portability. It connects to a laptop, a tablet or a desktop with no dongle and no pairing button, and the mouse and the computer negotiate the connection themselves. What it costs is that the link shares the band, sleeps between transmissions and offers no way to tune the radio.",
      ],
      bullets: [
        "Bluetooth shares the band with other Bluetooth devices and uses frequency hopping.",
        "The radio sleeps between transmissions, so an idle mouse wakes slowly.",
        "Bluetooth Low Energy is what lets a mouse run for months on a charge.",
        "A Bluetooth mouse needs no dongle and no pairing button.",
      ],
    },
    {
      heading: "What actually improves the feel",
      paragraphs: [
        "The transport matters far less than most people expect. The device's report rate and the display's refresh rate decide what is felt, and the choice between cable, dongle and Bluetooth comes a long way down the list. A cheap wired mouse at 1000 Hz usually feels better than an expensive Bluetooth mouse whose radio drops reports: a lost report is felt every time.",
        "The radio becomes the deciding factor in one situation: when it is genuinely unreliable. Then the symptom is not general lag but irregular judder, present on every surface, and the remedy is to stabilise the link rather than replace the mouse. Lowering the report rate, moving the dongle or changing the port address that. A higher polling rate does not.",
        "Power management is the other real cause of wireless-only problems, and it is easy to mistake for a faulty mouse. A mouse that sleeps aggressively shows a long delay before it responds to the first movement, and a laptop that suspends its USB ports does the same to a receiver it has decided is idle. The symptom is distinctive: fine while moving, slow to wake.",
        "The practical comparison is simple. Compare a suspect mouse against a known-good one on the same machine, at the same port, with the same display, and change one variable at a time: the mouse, then the port, then the transport. The polling rate test here measures the regularity of the stream you receive.",
      ],
      bullets: [
        "Report rate and refresh rate dominate what is felt.",
        "A cheap wired mouse at 1000 Hz beats a Bluetooth mouse with a poor radio link.",
        "Irregular judder on every surface means the link rather than the mouse.",
        "A mouse that sleeps aggressively shows a distinct slow-to-wake symptom.",
      ],
    },
    {
      heading: "What the browser cannot tell you",
      paragraphs: [
        "A page cannot tell a wired mouse from a 2.4 GHz mouse from a Bluetooth one. No API on `navigator` reports which transport a pointer uses, the pointer events carry no transport information, and no Bluetooth API reports the connection state of a pointer device. At the level the DOM exposes, the three are indistinguishable.",
        "The property readers most often hope is the answer is `pointerType`, and it does not go that far. It is `\"mouse\"`, `\"pen\"` or `\"touch\"`, so it tells a page that a finger was involved rather than a pointing device. It separates a finger from a mouse and nothing further: a wired mouse and a Bluetooth mouse are both `\"mouse\"`.",
        "`navigator.bluetooth` exists in Chromium-based browsers, and it is worth being clear about what it is for. The Web Bluetooth API lets a page talk to devices such as heart-rate monitors, keyboards or beacons, negotiating a GATT service and reading its characteristics. It does not report the pointer's transport, even when the page holds a live connection to another peripheral.",
        "WebHID is one exception worth naming. `navigator.hid.requestDevice()` opens a chooser in which the user must pick a device, and a granted device reports its vendor and product identifiers. That identifies the model, not the connection, and no such identifier separates a wired mouse from its wireless version. A page can still only measure the regularity of the stream and notice outliers, not confirm the transport.",
      ],
      bullets: [
        "No API reports whether a pointer is wired, 2.4 GHz or Bluetooth.",
        "`pointerType` separates a finger from a mouse, and nothing more.",
        "`navigator.bluetooth` is for talking to Bluetooth devices, not for reporting a pointer's connection.",
        "`navigator.hid.requestDevice()` needs a user choice in a chooser and identifies the model.",
      ],
    },
  ],
  faqs: [
    {
      question: "Does a wired mouse always have lower latency?",
      answer:
        "Not always, and the difference is usually smaller than the reputation suggests. A wired mouse on a short cable into a controller is the most predictable arrangement, because the host polls it on a schedule and no report can be lost to interference. But the device's report rate and the display's refresh rate dominate what is felt, and sit either side of the transport. A 1000 Hz wired mouse and a clean 1000 Hz Bluetooth mouse are close in practice.",
    },
    {
      question: "Is Bluetooth worse than a 2.4 GHz dongle?",
      answer:
        "Bluetooth is usually a little worse for latency and often better for convenience. A proprietary dongle is a dedicated USB device on a scheduled bus, and its link is vendor-controlled, which makes it the steadier of the two radios and usually the faster. Bluetooth shares the band with other Bluetooth devices and puts its radio to sleep between transmissions, so an idle mouse can show a longer delay before it wakes. It also needs no port and no pairing button.",
    },
    {
      question: "Do wireless mice stutter?",
      answer:
        "Sometimes, and the pattern is distinctive. A radio meeting interference loses packets or holds them back, so the report stream is punctured rather than uniformly slowed: the pointer advances in uneven steps, and the symptom appears on every surface rather than only on a difficult one. The usual culprits are a receiver next to Wi-Fi antennas or USB 3 ports, a weak battery, and a mouse that sleeps too eagerly. Lowering the report rate often steadies the link.",
    },
    {
      question: "Can a web page tell whether my mouse is wireless?",
      answer:
        "No. The browser exposes no property that reports a pointer's transport, and pointer events carry no such information. `pointerType` only separates a finger or pen from a mouse. `navigator.bluetooth` is for talking to Bluetooth devices such as sensors, not for reporting how the mouse is connected. A page can only measure the regularity of the event stream and notice outliers, which suggests a poor link without identifying it.",
    },
    {
      question: "Does polling rate work the same over Bluetooth?",
      answer:
        "Yes and no. A Bluetooth mouse can be configured to report at 1000 Hz, and the browser will show intervals consistent with that rate while the link is clean. What differs is that the radio adds variable delay and sleeps between transmissions, so the intervals are less regular and an idle mouse shows a longer delay before its first report. The rate itself is real; the timing around it is not guaranteed.",
    },
    {
      question: "Why does my wireless mouse lag on one computer but not another?",
      answer:
        "Usually because of the receiver's environment rather than the mouse. A dongle in a port next to Wi-Fi antennas, a USB 3 port or a Bluetooth device meets interference that the same dongle would avoid on another machine. USB power management can also suspend the port, and the operating system's energy settings differ between them. Test the same mouse with the same dongle on both computers, then move the dongle to another port, which separates the environment from the device.",
    },
  ],
  toolSlug: "polling-rate-test",
};
