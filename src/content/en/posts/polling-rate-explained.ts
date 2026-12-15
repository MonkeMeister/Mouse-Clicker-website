import type { BlogPost } from "../../types";

export const pollingRateExplained: BlogPost = {
  slug: "polling-rate-explained",
  title: "Polling rate explained: what the number means",
  metaTitle: "Polling rate explained: what the number means",
  metaDescription:
    "What a mouse polling rate actually is, how a browser measures it with coalesced pointer events, why the reading is usually lower than the mouse's rating, and what the figure cannot tell you.",
  excerpt:
    "A polling rate is a property of the mouse, and a web page measures something narrower. Here is what the number means, how the reading is produced, and why it rarely matches the box.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "A polling rate figure says how often a mouse sends its position to the computer. It does not say how fast the pointer feels, because the hand, the operating system, the browser and the display each have a say in that. A web page sits at the end of that chain, so what it can measure is narrower than the number on the box, and understanding the narrowing is the whole of the subject.",
  sections: [
    {
      heading: "What the number actually means",
      paragraphs: [
        "A mouse does not wait for you to move it. Its sensor samples on a fixed schedule, and on every tick the device sends a report to the computer whether or not anything changed. That schedule is the polling rate: 1000 Hz means 1000 reports every second, with one millisecond between them.",
        "Each report carries the change since the previous report rather than an absolute position, which keeps the message small. A 125 Hz office mouse sends 125 of those per second, eight milliseconds apart, and the cursor moves in visible steps because of it.",
        "The set of rates in use is small, and a device is normally set to one of them in firmware or through the manufacturer's software. 125, 250, 500, 1000, 2000, 4000 and 8000 Hz cover almost everything on sale, so a measured figure close to one is nearly always that one.",
      ],
      bullets: [
        "The report carries the change since the last report, not an absolute screen position.",
        "The device reports on schedule, whether or not the hand moved.",
        "125, 250, 500, 1000, 2000, 4000 and 8000 Hz are the rates most devices are set to.",
      ],
    },
    {
      heading: "Why the report rate is not what you feel",
      paragraphs: [
        "Between the mouse and the screen sit two filters a page never sees. The operating system reads the reports through its input stack and applies pointer acceleration, which maps physical movement to screen pixels differently depending on speed, and often applies smoothing. The browser then merges the events arriving between frames.",
        "So a higher rate does not make the cursor visibly smoother. On a 60 Hz display the browser can present 60 distinct positions per second whatever the mouse reports, and the extra samples from a 1000 Hz mouse are delivered but never shown. What the extra samples buy is a shorter delay between your hand moving and the position being known, which is latency rather than smoothness.",
        "The display's refresh rate therefore dominates what you perceive, and the operating system's acceleration and smoothing dominate it as much as the mouse's rate. That is why the gap between 500 Hz and 4000 Hz is hard to feel: the difference is well under a millisecond, delivered through a chain that adds several of its own.",
      ],
      bullets: [
        "A 60 Hz display can show 60 distinct pointer positions per second, whatever the mouse reports.",
        "Pointer acceleration makes the same hand movement produce different pixel counts at different speeds.",
        "The gain from a higher rate is lower input latency, not a smoother-looking cursor.",
        "Above a few hundred hertz the difference is small for most people.",
      ],
    },
    {
      heading: "How a browser measures it",
      paragraphs: [
        "A page cannot read the USB polling interval. There is no API for it: the setting lives in the device's software, a vendor utility or the operating system's device settings. What a page can measure is the spacing of the movement events it receives, which are the device's reports after the operating system and the browser have filtered them.",
        "The browser's basic signal is `pointermove`. It carries a `timeStamp`, which is a `DOMHighResTimeStamp`: a double-precision count of milliseconds measured from the document's time origin, the same clock `performance.now()` reads. The resolution is sub-millisecond, so one-millisecond intervals are distinguishable from two-millisecond ones.",
        "A browser may also deliver several movement samples as one event. Chromium merges the `pointermove` events arriving between frames into a single event carrying the final position, so a 1000 Hz mouse on a 60 Hz display produces about sixteen samples inside one event. `getCoalescedEvents()` on that event returns the positions folded into it, each with its own `timeStamp`, and recovering them restores the device's true rate. Chromium and Firefox implement it; Safari does not.",
        "`pointerrawupdate` goes further, firing for individual movement samples before coalescing, so it is the closest signal to the raw stream a page can obtain. It is delivered for the primary pointer only and is in practice a Chromium feature, so a tool relying on it still needs the coalesced path and a plain `pointermove` fallback behind that. One caveat applies: `event.timeStamp` records when the event was dispatched, not when the hardware sampled it.",
      ],
      bullets: [
        "`getCoalescedEvents()` recovers the samples merged into one `pointermove`; Safari does not implement it.",
        "`pointerrawupdate` exposes pre-coalescing samples for the primary pointer, and in practice is Chromium-only.",
        "`requestAnimationFrame()` runs after a frame is finished, the right place to count samples in a window.",
        "A drag that takes pointer capture with `setPointerCapture()` retargets later events, and `event.buttons` then reports which buttons stay held.",
      ],
    },
    {
      heading: "Reading the numbers on the page",
      paragraphs: [
        "The panel shows a current figure, a peak, an average and the closest standard rate. The current figure counts the samples that arrived in the trailing second, the peak is the highest such count during the session, and the average is the mean of the readings since the run began. The closest standard rate is the nearest value from the usual set.",
        "The sampling method line matters more than any of them. A raw coalesced reading means the browser exposed the individual samples behind each event, so the number describes the device. A frame-level reading means the tool fell back to counting whole `pointermove` events, and those arrive roughly once per frame, so the number describes your display instead of your mouse.",
        "That distinction explains the commonest surprise in browser polling tests. A 1000 Hz mouse read through the fallback path on a 144 Hz display shows about 144 Hz, and the figure looks like an error when it is a measurement of something else. A raw reading near 60 or 120 Hz on the same setup points elsewhere: the reports arrive, but not on schedule.",
      ],
      bullets: [
        "Current counts the samples in the trailing second, peak is the best that second reached, average is the mean over the run.",
        "A frame-level sampling method means the figure is bounded by the display's refresh rate.",
        "A reading more than about a fifth from the nearest standard rate is treated as unstable.",
        "The method label switches to raw only once a merged event with more than one sample appears.",
        "`event.pointerType` marks each event as mouse, pen or touch, so a reading taken on a tablet mixes input sources.",
      ],
    },
    {
      heading: "The two ways the measurement comes out wrong",
      paragraphs: [
        "The first way is that the browser never showed the page the samples in the first place. Coalescing, and the fallback to frame-level events where `getCoalescedEvents()` is missing, both lower the measured rate without the device sending fewer reports. The reading is then accurate about the event stream and misleading about the mouse.",
        "The second way is that reports are genuinely lost between the device and the page. A wireless link at range or near an interfering transmitter misses reports, a low battery makes some mice report more slowly to conserve power, and a suspended USB port drops traffic. A busy main thread also reduces how many events the browser delivers, and a background tab receives none.",
        "The two look similar in the numbers and mean opposite things, which is why the sampling method line separates them. A frame-level reading at the display's refresh rate is the first case. A raw reading below the nearest standard rate, with a gap between the current and peak figures, is the second: a connection problem rather than a different mouse.",
      ],
      bullets: [
        "Coalescing lowers the measured rate without the device sending fewer reports.",
        "Wireless interference, a low battery or USB power management can drop reports outright.",
        "A busy main thread reduces event delivery, and a background tab receives none.",
      ],
    },
    {
      heading: "Practical guidance",
      paragraphs: [
        "A higher polling rate cannot be felt directly by the hand. Nothing about the mouse changes: the same switch, sensor and weight are there at 8000 Hz as at 125 Hz. What changes is the delay between your hand moving and the position being known, a smaller effect than the reputation around it.",
        "For most people the useful step is from 125 Hz to 500 or 1000 Hz. The saving is a few milliseconds of input latency and better tracking during fast movement, where the timing of a sample can decide a shot. Beyond that the returns are small, and the operating system's smoothing and the display's refresh rate dominate what is felt.",
        "If the mouse is wireless, the rate is the least interesting thing about it. A link that drops reports adds jitter and latency that no amount of polling rate can recover, and the stability of the reading is the more informative figure. Wired on a short cable, into the controller rather than through a hub, is the baseline to compare against.",
        "The rate itself is not something a web page can influence. It is set in the device's firmware, in the manufacturer's software, or in the operating system's device settings, where both the vendor tool and the USB controller's polling interval apply.",
      ],
      bullets: [
        "The gain from 125 Hz to 1000 Hz is a few milliseconds of latency; above that it is small.",
        "Compare against a wired mouse on a direct controller port before suspecting the mouse.",
        "Changing the rate is a device or driver setting that no web page can influence.",
      ],
    },
    {
      heading: "What the test cannot tell you",
      paragraphs: [
        "It cannot tell you the device's specified polling rate. The figure reported is what arrived at the page, and a mouse configured for 1000 Hz that is delivering 700 Hz of usable reports looks like a 700 Hz mouse. Confirming the specification means opening the manufacturer's tool or the operating system's device settings.",
        "It cannot tell you how far your hand moved, because the operating system's acceleration curve is already baked into the coordinates and deltas the page reads. `movementX` and `movementY` report what the system delivered, not what the sensor measured. The Pointer Lock API is the one way to ask for unaccelerated movement, and it takes over the screen and requires a user gesture, which rules it out for an ordinary page.",
        "It also says nothing about the sensor's native resolution, about smoothing the device applied before the operating system saw it, or about the wheel. The wheel is a separate device with its own report cadence and units: a `WheelEvent` carries `deltaY` in a unit that `deltaMode` identifies as pixels, lines or pages, with the values 0, 1 and 2.",
        "The coordinates have one further limitation. They are given in CSS pixels, and `devicePixelRatio` says how many device pixels each covers, which matters only when a reading is compared against a screen capture. The browser cannot tell a wired mouse from a wireless one either.",
      ],
      bullets: [
        "The reported rate is what reached the page, not the device's configured specification.",
        "`movementX` and `movementY` already include the operating system's acceleration curve.",
        "The wheel is a separate device, and its readings are not comparable with pointer samples.",
      ],
    },
  ],
  faqs: [
    {
      question: "Why does the browser show a lower polling rate than my mouse is rated for?",
      answer:
        "Usually because the browser exposed only frame-level pointer events, which caps the reading at the display's refresh rate. The panel states which sampling method was used. A frame-level reading of 144 Hz on a 1000 Hz mouse means the number describes the screen, not the mouse.",
    },
    {
      question: "Does a low reading mean my mouse is faulty?",
      answer:
        "Not necessarily. A low figure is often the browser measuring the display rather than the device, or the link dropping reports. Check the sampling method first, then test wired on a direct controller port. If the raw reading stays well below the nearest standard rate in that setup, the mouse or its connection is worth investigating.",
    },
    {
      question: "Does the figure change if I use a different browser?",
      answer:
        "It can, because the browsers expose different amounts of the raw stream. Chromium and Firefox implement `getCoalescedEvents()`, Safari does not, so a Safari reading falls back to frame-level events and is bounded by the refresh rate. Chromium-only `pointerrawupdate` is the highest-fidelity signal available anywhere.",
    },
    {
      question: "Is my display's refresh rate affecting the reading?",
      answer:
        "It depends on the sampling method. When the browser delivers one merged event per frame, the reading follows the display's refresh rate, so a 1000 Hz mouse reads as 144 Hz on a 144 Hz screen. When raw coalesced samples are available, the display has no effect at all, because the samples are counted as they arrive.",
    },
    {
      question: "Is a gaming mouse with 8000 Hz worth the money?",
      answer:
        "Only if you are chasing a specific game that benefits. Above 1000 Hz the latency saving is a fraction of a millisecond, while the browser and operating system handle eight times as many pointer events, which can disturb frame pacing on a busy page. The gain from 125 Hz to 1000 Hz is the one most players can actually feel.",
    },
    {
      question: "Does the reading depend on the USB port, hub or wireless connection?",
      answer:
        "It can. A USB controller configured for a slow interval caps the rate regardless of the mouse, and ports that the operating system suspends intermittently drop reports. A wireless link at range, or with a weak battery, loses samples in the same way. A wired mouse on a short cable, straight into the controller, is the clean baseline.",
    },
  ],
  toolSlug: "polling-rate-test",
};
