import type { BlogPost } from "../../types";

export const mouseDpiAndSensitivity: BlogPost = {
  slug: "mouse-dpi-and-sensitivity",
  title: "Mouse DPI and sensitivity: what the numbers actually mean",
  metaTitle: "Mouse DPI and sensitivity: what the numbers mean",
  metaDescription:
    "What DPI actually measures, how sensitivity and the operating system change the result, how a browser estimates effective DPI, and what no web page can tell you.",
  excerpt:
    "DPI describes how finely a mouse sensor resolves movement and nothing more. Here is what the number means, how to estimate it in a browser, and where the browser's view stops.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "Among the most quoted numbers in hardware, DPI is among the least understood. It describes how finely a mouse's sensor resolves movement, and says almost nothing about how fast the pointer travels. Sensitivity is the setting that does that, and the two only make sense together. A web page can measure neither directly, so what follows is what the numbers mean and what a browser can honestly infer.",
  sections: [
    {
      heading: "What DPI counts",
      paragraphs: [
        "DPI stands for dots per inch, and it describes the resolution of the sensor: how many distinct positions it can report across one inch of movement. A 400 DPI sensor produces a new position every one four-hundredth of an inch, about 0.06 millimetres. A 1600 DPI sensor produces four times as many over the same distance.",
        "Strictly the unit is counts per inch, and dots suggests a printer. The industry says DPI regardless, both for the sensor's behaviour and for the setting in the manufacturer's software.",
        "The sensor does not know where it is on the desk. It reports the change in position since the previous report, and the operating system turns a run of those increments into screen pixels. There the setting on the mouse stops being the only thing that matters.",
        "DPI is a property of the sensor alone. It says nothing about the shape of the mouse, the switches, the weight or the price: a cheap mouse with a 1600 DPI sensor reports as often as an expensive one with the same figure.",
      ],
      bullets: [
        "DPI measures the sensor's resolution: how many distinct positions it reports per inch.",
        "A 400 DPI sensor reports a new position every 0.06 millimetres of travel.",
        "The mouse reports the change since the last report, not an absolute position.",
      ],
    },
    {
      heading: "Why a higher DPI is not a better mouse",
      paragraphs: [
        "A higher DPI produces more reports for the same physical gesture, which gives finer placement precision because the smallest step the pointer can take becomes smaller. It is why a high-resolution mouse feels precise when the movement is small.",
        "It also means more data for the same gesture. One inch of travel produces 400 reports on a 400 DPI mouse and 1600 on a 1600 DPI one, and each passes through the operating system's input stack into the browser.",
        "Games apply their own sensitivity on top of the hardware, and the two multiply. A 1600 DPI mouse set to a high in-game sensitivity will send the view spinning on the first flick. The cure is to lower one of the two numbers until the combination behaves.",
        "The higher figure also says nothing about the quality of the tracking. Sensor technology, the surface underneath the mouse and any firmware smoothing are separate matters, and a very high maximum DPI often describes a mode reached at the cost of accuracy.",
      ],
      bullets: [
        "More reports per inch means finer placement precision, and more events for the same movement.",
        "In-game sensitivity multiplies the hardware figure, so the two have to be tuned together.",
        "A high maximum DPI is a mode the mouse reaches, not a promise that it tracks better there.",
      ],
    },
    {
      heading: "Sensitivity, speed and the operating system's multiplier",
      paragraphs: [
        "Sensitivity is the multiplier applied on top of the sensor's output, and every mainstream operating system exposes it as a slider. Windows calls it Speed under Pointer Options and scales it from 1 to 20, macOS calls it Tracking speed, and Linux desktops offer Pointer Speed or Sensitivity. At the same DPI, the mouse crosses a different distance on screen at every setting.",
        "Windows maps that 1 to 20 scale through its own table rather than a plain multiplier, so a slider position is not a percentage of the maximum. More speed always means more pixels for the same hand movement.",
        "An acceleration curve sits alongside the slider and changes the relationship further: it makes the pointer cover more ground the faster it moves, so a fixed physical distance produces more pixels at speed than when the hand is nearly still. Enhance pointer precision on Windows is the same idea.",
        "Raw input bypasses the multiplier entirely. A page that asks for Pointer Lock is handed the raw counts the sensor produced, the deltas between consecutive samples with no sensitivity and no acceleration applied. It needs a user gesture and takes over the cursor, so it suits a test page rather than an ordinary one.",
      ],
      bullets: [
        "Windows: Speed under Pointer Options, 1 to 20. macOS: Tracking speed. Linux desktops: Pointer Speed or Sensitivity.",
        "An acceleration curve makes one physical distance produce different pixel counts at different speeds.",
        "Pointer Lock is the only path to unfiltered movement deltas, and it needs a user gesture.",
      ],
    },
    {
      heading: "How to measure your effective DPI in a browser",
      paragraphs: [
        "No API returns a mouse's DPI, so the measurement has to be empirical: move the pointer a known physical distance and see how many pixels it covers. Put a ruler beside the mouse, note the pixel position of the start, move exactly one inch, and read the position again. The ratio of pixels to inches is the effective DPI at that speed.",
        "The position comes from `getBoundingClientRect()`, which gives an element's on-screen rectangle in CSS pixels, and the per-move deltas from `movementX` and `movementY` on the `pointermove` event. Those deltas are what the browser applied, so they already contain the operating system's multiplier and its acceleration curve.",
        "That is the source of the noise. Because the curve varies the pixels-per-inch ratio with speed, one mouse measured slowly and measured quickly gives two answers, and a measurement taken with a flick is nearly meaningless. Move slowly and repeat before believing a figure.",
        "Two refinements make the estimate more honest. Summing the deltas from `getCoalescedEvents()` recovers the samples the browser merged into one event, so a slow drag does not lose distance between frames. Under Pointer Lock the acceleration curve is gone, so the count reflects the sensor rather than the pointer settings.",
        "Even then the figure estimates the effective setting rather than reading the sensor's specification. It cannot separate a 1600 DPI mouse at low sensitivity from an 800 DPI mouse at a high one, because the page sees only the resulting movement.",
      ],
      bullets: [
        "Read the position from `getBoundingClientRect()`; read per-move deltas from `movementX` and `movementY`.",
        "Measure slowly, because the acceleration curve changes the pixels-per-inch ratio with speed.",
        "Under Pointer Lock the same count reflects the sensor alone, with no acceleration applied.",
      ],
    },
    {
      heading: "Why the number you set is not the number you get",
      paragraphs: [
        "The setting in the manufacturer's software is a target, and several things happen between it and the pointer. The device may quantise it: mice with a DPI button often step through fixed presets. The figures on the box are usually maximum values, so a mouse advertised up to 16000 DPI may offer only a handful of far lower settings.",
        "Then the operating system multiplies the result by its own sensitivity, and its acceleration curve varies that multiplier with speed. Games multiply it again with their own sensitivity and, in some cases, their own acceleration. The browser measures the result in CSS pixels, and zoom changes how much physical distance a CSS pixel covers.",
        "The number you set and the number you get are therefore different quantities, and the difference is not a defect. It is the sum of a device setting, an operating system setting and an application setting, each of which the browser sees only in combined form.",
        "There is a wrinkle inside the device itself. Some mice interpolate between reports to produce smooth movement, and some apply their own acceleration or angle snapping before the reports leave the firmware. A page cannot detect any of that, so a measurement may describe a curve the operating system never applied.",
      ],
      bullets: [
        "The device's DPI setting is a target, and many mice step between fixed presets.",
        "The operating system multiplies by its own sensitivity, and games multiply again.",
        "Browser zoom changes how much physical distance a CSS pixel covers.",
      ],
    },
    {
      heading: "Choosing a DPI that suits the work",
      paragraphs: [
        "There is no single best figure, because the useful quantity is the combination of DPI and sensitivity, and that has to suit the desk, the display and the hand. At a fixed in-game sensitivity, doubling the DPI halves the distance the mouse must travel for the same movement, so the two can be traded freely.",
        "For general desktop work, 400 to 800 DPI with a middling sensitivity covers most desk sizes comfortably. For a large display, a small desk or a first-person shooter set up for full-circle turns, 1000 to 1600 DPI allows smaller movements to produce the same effect, which beats a long sweep across a limited space.",
        "Going beyond that is mostly habit. Many players settle on a value in the low thousands and leave it alone, and the movements that result are small enough that the difference between 1600 and 3200 is hard to feel. A mouse with a DPI button is best set once and left: a change mid-movement alters the cursor speed abruptly.",
        "Two practical checks are worth more than the number itself. Watch the cursor travel at the speed you actually use, since a setting that feels right at a crawl can be unusable at pace. And check the pointer in the applications you work in rather than in a settings panel, since each may scale it again.",
      ],
      bullets: [
        "1000 to 1600 DPI suits large displays, limited desk space and full-circle aiming setups.",
        "At a fixed in-game sensitivity, doubling the DPI halves the distance the mouse must travel.",
        "Set the DPI once and leave it, because a change mid-movement alters the cursor speed abruptly.",
      ],
    },
    {
      heading: "What a browser cannot tell you about DPI",
      paragraphs: [
        "It cannot read the DPI at all. No property, event or call returns a mouse's resolution setting, and no API exposes the vendor software's current value. What a page can obtain is a movement stream that has already passed through the device, the driver, the operating system's sensitivity and its acceleration curve.",
        "`devicePixelRatio` is not DPI, and the confusion is common. It is the ratio between CSS pixels and the device pixels of the display: 2 on a typical Retina screen, 1.25 at a Windows scaling level of 125 per cent. It describes the screen, not the mouse, and changes with display scaling or browser zoom.",
        "Nor can a page distinguish a high-resolution mouse at a low sensitivity from a low-resolution mouse at a high one. Both deliver the same pixels for the same physical movement, and the difference is visible only upstream of the browser, in the sensor's native step and the operating system's slider.",
        "Sensor behaviour is equally out of reach. The page cannot tell an optical sensor from a laser one, cannot see whether the firmware is interpolating between reports, cannot read the position of a DPI button's hardware switch, and cannot measure the sensor's tracking accuracy. Pointer Lock comes closest, exposing raw counts between consecutive samples, but even that is movement rather than a specification.",
      ],
      bullets: [
        "No API returns a mouse's DPI setting; only the resulting movement stream is observable.",
        "`devicePixelRatio` describes the display's pixel density, not the mouse, and changes with scaling and zoom.",
        "Sensor type, firmware interpolation and hardware DPI switches are all invisible to a browser.",
      ],
    },
  ],
  faqs: [
    {
      question: "What does 800 or 1600 DPI actually mean?",
      answer:
        "It means the sensor reports 800 or 1600 distinct positions per inch of movement. A 1600 DPI mouse produces four times as many reports as an 800 DPI one over the same distance, so the smallest step it can register is a quarter of the size. It does not mean the pointer moves four times as fast: that is set by the sensitivity multiplier in your operating system.",
    },
    {
      question: "Is 1600 DPI better than 800 for gaming?",
      answer:
        "Neither is better in itself, because the useful number is the product of DPI and in-game sensitivity. Doubling the DPI and halving the in-game sensitivity gives roughly the same result as the reverse, so the choice between 800 and 1600 usually comes down to desk space: at 1600 you move the mouse less far for the same distance travelled on screen. Pick the pair that fits your desk and stop adjusting both.",
    },
    {
      question: "Why does the cursor feel different in different games?",
      answer:
        "Each game applies its own sensitivity, and many also apply their own acceleration curve, on top of your mouse's DPI and your operating system's settings. Two games with the same nominal sensitivity can therefore produce very different movement, and a game that adds acceleration will feel different again at high speed. This is why a fixed DPI feels wrong in one title and right in the next.",
    },
    {
      question: "Can I change my mouse's DPI in the browser?",
      answer:
        "No. DPI is a device or driver setting, changed in the manufacturer's software, in the operating system's device settings, or with a button on the mouse itself, and a web page can change none of it. The closest a page can come is asking for Pointer Lock, which suppresses the operating system's sensitivity and acceleration so the raw movement counts are exposed.",
    },
    {
      question: "How do I find out my mouse's real DPI?",
      answer:
        "The reliable answer is in the manufacturer's software, which shows the current setting and usually lets you test each preset, or in the operating system's device settings where the driver reports it. A browser-based estimate is possible but approximate: move the pointer a known physical distance and divide the pixel delta by the inches travelled, then repeat the measurement slowly, because the acceleration curve makes the ratio vary with speed.",
    },
    {
      question: "Does a higher DPI affect battery life?",
      answer:
        "Marginally. A 1600 DPI mouse produces four times as many reports per inch of movement as a 400 DPI one, so the sensor and the radio link work more often for the same gesture, which costs a little power. The effect is small beside the link's own consumption, so battery life is usually dominated by the polling rate, the lighting and how long the mouse sits idle.",
    },
  ],
  toolSlug: "mouse-test",
};
