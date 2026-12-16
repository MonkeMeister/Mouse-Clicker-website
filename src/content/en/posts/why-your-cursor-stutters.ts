import type { BlogPost } from "../../types";

export const whyYourCursorStutters: BlogPost = {
  slug: "why-your-cursor-stutters",
  title: "Why your cursor stutters: three causes, and how to tell them apart",
  metaTitle: "Why your cursor stutters: three causes and how to tell them apart",
  metaDescription:
    "A stuttering cursor comes from three different layers: a sensor that loses the surface, reports that arrive unevenly, or operating-system smoothing. Here is how to tell them apart.",
  excerpt:
    "A stuttering cursor can be created by a sensor that loses its surface, a link that delivers reports unevenly, or by acceleration and smoothing. Here is how to separate the three.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "A stuttering cursor is usually reported as a single fault, but it is created in three different places: under the mouse, in the link between the mouse and the computer, and in the filtering the operating system and browser apply afterwards. The three feel similar and behave differently, and the remedy for one has no effect on the others. Working out which layer is misbehaving is most of the work.",
  sections: [
    {
      heading: "What stuttering looks like",
      paragraphs: [
        "The word covers several different sensations, and the distinctions matter more than they first appear. Sometimes the pointer stops dead and then jumps forward, having lost the distance it should have covered. Sometimes it advances in small steps that come and go, so the movement feels sticky. Sometimes it moves smoothly but overshoots, arriving past the target before settling back.",
        "A fourth variant is the burst on contact. Lift the mouse and put it down again and the pointer jumps wildly before it calms, which looks like a tracking failure but is a change in sensor height instead.",
        "The chain runs from the sensor reading the surface, through the device reporting on a schedule, through the cable or radio carrying the report, into the operating system's acceleration and smoothing, and finally into the browser's delivery decision. Stutter can be introduced at the first step, the middle two, or the last two.",
      ],
      bullets: [
        "A freeze or a jump means a movement was missed or badly measured.",
        "Stickiness in small steps means the reports are arriving late or irregularly.",
        "Overshoot on fast movements means a speed-dependent filter is in the path.",
        "A burst of movement on lifting and replacing the mouse is a change in sensor height, not a lost report.",
      ],
    },
    {
      heading: "When the sensor loses the surface",
      paragraphs: [
        "Optical and laser sensors do not track the mouse's movement directly. They image a patterned surface, the fine texture of a desk or the printed detail of a mat, and compare successive images to work out which way the sensor has moved. Without a usable pattern, the sensor has nothing to track against.",
        "A sheet of glass, a polished or lacquered desk, a very dark surface and fabric with a loose weave all fail in this way. The pointer freezes in place, creeps in one direction, or jumps in short bursts, and no driver setting changes it.",
        "Height matters as much as texture. Most optical sensors need a specific small gap above the surface, a millimetre or two, and they lose tracking on a pad that is too thick just as readily as on one that is too thin. A thick foam mat is a common reason a mouse works on a bare desk and misbehaves on the mat it came with.",
        "Two further causes sit alongside the surface. Dust or a scratch on the lens gives the sensor a degraded image, and a worn pad has lost the pattern it once had. Lifting the mouse brings the sensor close to the surface, which produces a burst of erratic deltas.",
      ],
      bullets: [
        "A pad that is too thick or too thin breaks tracking on its own.",
        "Dust on the lens and a worn pad both degrade the image the sensor works from.",
        "The burst of movement when the mouse is lifted and set down is a change in sensor height.",
      ],
    },
    {
      heading: "When the reports arrive unevenly",
      paragraphs: [
        "A mouse reports on a fixed schedule, and over a good wired connection those reports reach the computer at even intervals. A wireless link makes no such guarantee. It can drop a report, hold one behind another, or release two together once a delay clears, and the operating system cannot reconstruct what it missed.",
        "The USB side has its own version of the problem. A port that is not supplying enough current, or one sharing a bus with other devices, can hold reports back, as can a port the operating system suspends intermittently to save power.",
        "The result feels like judder: the pointer advances in uneven steps rather than a smooth glide, and the sensation is present on every surface. How the mouse sits on the desk does not change it.",
        "One contributor sits in the browser and is worth separating early, because it is often blamed on the wireless link. A busy main thread reduces how many events the browser delivers, and a background tab receives none at all.",
      ],
      bullets: [
        "A receiver next to a Wi-Fi antenna or a 2.4 GHz device is a common source of dropped reports.",
        "A USB port sharing a bus with other peripherals, or one that suspends intermittently, can hold reports back.",
        "A low battery makes a wireless mouse report more slowly and unevenly as it conserves power.",
        "Judder that is identical on every surface points at the link, not at the sensor.",
      ],
    },
    {
      heading: "When the operating system smooths the input",
      paragraphs: [
        "The third group is not a fault at all, and it is the one most often reported as one. Operating systems apply pointer acceleration so that a slow movement covers a small distance and a fast movement covers a large one, which means a quick flick travels further than the same hand motion performed slowly.",
        "Smoothing sits alongside it. The operating system, or the vendor's driver software, can hold recent movement back and release it gradually rather than passing each sample through as it arrives, so the pointer feels slightly behind the hand and slightly rounded at the corners.",
        "Neither produces a freeze. Both produce a mismatch between the movement you intended and the movement you got, and because the mismatch grows with speed it reads as judder when you draw a straight line quickly.",
        "A third effect belongs to the same layer of the chain. The browser coalesces events: several movements arriving between two frames are merged into a single `pointermove` event carrying the final position, and `getCoalescedEvents()` returns the positions folded into it. Acceleration and smoothing come from the operating system, before the browser sees anything, so from the page's point of view the two look alike.",
      ],
      bullets: [
        "Pointer acceleration makes the same hand movement cover more pixels when it is faster.",
        "Operating-system and vendor driver smoothing hold movement back and release it gradually.",
        "The browser coalesces several movements between frames into one event, and `getCoalescedEvents()` recovers them.",
      ],
    },
    {
      heading: "How to tell the three apart",
      paragraphs: [
        "Separating the three takes nothing more than changing one thing at a time and watching which symptom moves. First, the surface test: move slowly across the surface where the pointer stutters, then across a plain matte mousepad, then across a sheet of paper. If the pointer freezes and creeps on one surface and is clean on another, the sensor is losing the pattern and the link is fine.",
        "Second, the timing test. If the pointer is smooth on every surface but the gaps between the movement events vary when they should not, the fault is in the report schedule or the link that carries it. The polling rate test on this site measures that spread.",
        "Third, the speed test. If the pointer tracks accurately at slow speed and overshoots at high speed, with no freeze along the way, the cause is acceleration and smoothing. Switching the operating system's pointer acceleration off is the confirmation.",
        "Two further checks are worth adding. Does the symptom follow the mouse to a second computer, or the computer to a second mouse? And does it appear in a plain text editor as well as in the application that misbehaves? Either result rules out a layer.",
      ],
      bullets: [
        "Slow movement on one surface and clean movement on another means the sensor and the surface.",
        "Smooth on every surface but with variable gaps between events means the link or the report schedule.",
        "Accurate when slow and overshooting when fast, with no freeze, means acceleration and smoothing.",
        "A symptom that follows the mouse to a second computer is in the mouse.",
      ],
    },
    {
      heading: "What to change, and what not to bother with",
      paragraphs: [
        "If the diagnosis points at the sensor, the remedies are physical and cheap. Clean the lens with a dry cloth, replace a pad that has lost its texture, and put the mouse on a matte, printed surface of the thickness the sensor was designed for.",
        "If the diagnosis points at the link, the remedies are about the radio and the port. Move the receiver away from Wi-Fi antennas and 2.4 GHz devices, try another port on the controller rather than a hub, and lower the report rate: halving the radio traffic usually outweighs the small loss of timing granularity.",
        "If the diagnosis points at acceleration and smoothing, the remedy is a setting. Turn off pointer acceleration in the operating system's mouse settings, and turn off any smoothing in the vendor's driver software, which usually hides under a name like angle snapping.",
        "Then there are the things not worth doing. Chasing the polling rate when the symptom changes with the surface is wasted effort, because a faster report rate cannot give the sensor a pattern to track. Replacing a mouse whose symptom is a driver setting is the same mistake.",
      ],
      bullets: [
        "Clean the lens with a dry cloth, and replace a pad that has lost its texture.",
        "Move the receiver away from Wi-Fi antennas, 2.4 GHz devices and USB 3 ports.",
        "Lower the report rate on a wireless mouse; halving the radio traffic often steadies the link.",
        "Turn off pointer acceleration in the operating system and smoothing in the vendor software.",
      ],
    },
    {
      heading: "What the browser's event stream can confirm",
      paragraphs: [
        "A page can confirm one part of this and no more. What it can read is the stream the browser delivered: the events, their order, their timestamps and the positions they carried.",
        "`event.timeStamp` is a `DOMHighResTimeStamp`, a double-precision count of milliseconds from the document's time origin, the same clock `performance.now()` reads. The difference between two consecutive timestamps gives the gap between the events as the browser delivered them, and the variation in that gap is the fingerprint of an uneven link. On a healthy wired mouse the gaps sit tightly around the report interval; on a link that drops samples, they scatter.",
        "`getCoalescedEvents()` returns the positions folded into a single event, each with its own timestamp. It separates two things that otherwise look alike: the device sent this, and the browser merged this. `pointerrawupdate` goes further still, firing for individual movement samples of the primary pointer before coalescing, though in practice it is a Chromium feature and code that relies on it still needs the coalesced path and a plain `pointermove` fallback behind it.",
        "What no page can do is see the surface, the sensor, the radio or the device's configured report rate. A page cannot know whether the mouse is on glass or a mat, cannot know that the sensor lost tracking, and cannot tell a wired mouse from a wireless one.",
      ],
      bullets: [
        "`event.timeStamp` is a `DOMHighResTimeStamp` in milliseconds from the document's time origin, so gaps between consecutive events can be compared directly.",
        "`getCoalescedEvents()` separates the samples the device sent from the ones the browser merged away.",
        "The browser cannot see the surface, the sensor, the radio, or the device's configured report rate.",
      ],
    },
  ],
  faqs: [
    {
      question: "Why does my cursor stutter?",
      answer:
        "Three different faults produce the same sensation, and they need separating. A sensor that loses the pattern on the surface makes the pointer freeze or creep. Reports that arrive unevenly, because of a wireless link or a USB port, show up as variable gaps between movement events. Acceleration and smoothing make fast movements overshoot without ever freezing. Testing on a different surface, then watching the timing, identifies which one it is.",
    },
    {
      question: "Does a glass or wooden desk cause cursor stuttering?",
      answer:
        "A glass surface often does, because there is no texture for an optical sensor to track against. A wooden desk usually does not, unless it has been polished or lacquered until it reflects. A fabric mat with a loose weave can fail in the same way as glass, and a very dark surface can fail for the opposite reason, too little light. The quick test is to move the mouse slowly and see whether the pointer freezes.",
    },
    {
      question: "Is a wireless mouse more likely to stutter than a wired one?",
      answer:
        "Yes, because a radio link can drop, delay or reorder reports that a wired connection delivers on schedule. Interference is the usual cause, and a receiver plugged into a port next to a Wi-Fi antenna or a 2.4 GHz device is the classic case. Distance, a low battery and USB power management all contribute. The symptom appears on every surface, which is what separates it from a sensor fault, and lowering the report rate often steadies the link.",
    },
    {
      question: "Can mouse software or vendor drivers cause stuttering?",
      answer:
        "They can, in two ways. Smoothing in the vendor's driver software holds movement back and rounds it, which reads as lag or overshoot rather than a freeze. Driver settings also choose the report rate, and a rate the wireless link cannot sustain produces genuine unevenness on top of that. Turning off driver smoothing and the operating system's pointer acceleration is the quickest way to confirm whether either is responsible.",
    },
    {
      question: "Does stuttering mean my mouse sensor is worn out?",
      answer:
        "Not on its own. A worn sensor and a bad surface produce similar symptoms, and one simple test separates them: move the mouse slowly across a plain matte mat. If the pointer is clean there and rough on the desk, the sensor is fine and the surface is the problem. If the pointer is rough on every surface, including a fresh one, then a dirty or damaged lens, or a sensor that has genuinely degraded, is worth investigating.",
    },
    {
      question: "Why does the stuttering only happen in one particular application?",
      answer:
        "Usually because that application interprets the input in a way that exposes the fault, rather than because the fault is in the application. An editor that redraws its canvas on every pointer event shows judder that a plain text field hides, and a game reading raw input behaves differently from one using the operating system's cursor. If the symptom is absent in a plain text editor, the mouse is probably fine.",
    },
  ],
  toolSlug: "polling-rate-test",
};
