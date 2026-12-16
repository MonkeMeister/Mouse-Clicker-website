import type { BlogPost } from "../../types";

export const readingAMouseSpecification: BlogPost = {
  slug: "reading-a-mouse-specification",
  title: "Reading a mouse specification: what each number means",
  metaTitle: "Reading a mouse specification: what each number means",
  metaDescription:
    "How to read a mouse specification sheet: what sensor resolution, polling rate, switch lifetime and weight actually measure, which figures are marketing, and what you can check on your own desk.",
  excerpt:
    "A mouse box is a list of numbers, and several of them describe a laboratory condition rather than the device you will hold. Here is how to read DPI, polling rate, switch life and weight, and which of them you can check yourself.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "A specification sheet is a list of numbers produced by the manufacturer's engineers, and each one describes a single component under laboratory conditions. Nothing on it describes the mouse you will hold, the machine it plugs into, or the surface it sits on. Reading it means sorting the figures into those that compare between products and those that do not.",
  sections: [
    {
      heading: "The numbers on the box",
      paragraphs: [
        "A mouse specification sheet is a set of measurements, each isolating one component: the sensor, the radio link, the switches, the shell. The sensor gets a resolution figure, the radio a rate, the switches a lifetime, the shell a weight. The combination, which decides whether the mouse suits you, appears nowhere.",
        "Read the sheet as laboratory results rather than a description of behaviour, since a figure quoted without its conditions is an incomplete claim. The phrase that does the most work is 'up to': a mouse advertised as 30,000 DPI is usually set to 30,000 DPI only in the vendor's software, at a setting the default profile does not use.",
        "The same applies to polling rate, where 'up to 8000 Hz' describes a mode the device can be switched into rather than the mode it runs in. One claim sits on the sheet without being a specification: latency. Almost every competitive mouse carries a latency figure, and almost none state how it was measured.",
      ],
      bullets: [
        "Sensor resolution, polling rate, switch lifetime and weight appear on most sheets.",
        "'Up to' describes a reachable setting rather than the setting the mouse ships in.",
        "Latency figures are published without the conditions that produced them.",
      ],
    },
    {
      heading: "Sensor resolution, and what it is measured over",
      paragraphs: [
        "Resolution is quoted in dots per inch, more accurately counts per inch, and says how many distinct positions the sensor reports across one inch of movement. A 1000 DPI sensor produces a position every 0.025 millimetres of travel; a 20,000 DPI sensor produces one every 0.0013 millimetres, finer than the texture of most desk surfaces.",
        "The figure describes the sensor measured over the surface it can resolve, not the surface you happen to use, so a textured cloth mat or uneven wooden veneer lowers the effective resolution below the headline number. A high resolution also cuts both ways: it makes small adjustments possible, but it makes the sensor more sensitive to the micro-texture underneath, so a 20,000 DPI mouse can jitter where a 1000 DPI mouse sits still.",
        "Resolution is not the same thing as cursor speed. The operating system multiplies the sensor's output by its sensitivity setting and games multiply it again, so a 20,000 DPI mouse at low sensitivity can move the pointer more slowly than a 1000 DPI mouse at a high one. The browser sees only the result, and `devicePixelRatio` describes the display's pixel density, not the mouse.",
      ],
      bullets: [
        "A 1000 DPI sensor reports a position every 0.025 millimetres; a 20,000 DPI sensor every 0.0013.",
        "Effective resolution is lower on a textured or uneven surface than the sheet states.",
        "Sensitivity multipliers, not resolution, decide how far the pointer travels.",
      ],
    },
    {
      heading: "Polling rate, and why the two get confused",
      paragraphs: [
        "The polling rate, or report rate, says how many times a second the mouse sends its position to the computer. The device reports on a schedule whether or not the hand moved, and the standard set is small: 125, 250, 500, 1000, 2000, 4000 and 8000 Hz.",
        "It is a property of the device and its firmware, adjustable only where the manufacturer provides the software to do it. A competitive mouse often offers 125, 500 and 1000 Hz in a vendor utility; an office mouse with no downloadable software has the one rate its firmware was built with.",
        "The rate sets the floor on how quickly a movement can be known, but it does not set how smooth the cursor looks, and this is where the two numbers get confused with each other. A 4000 Hz mouse reports nearly thirty times more often than a 144 Hz display can present a new position, so the extra reports buy a shorter delay, not a smoother image.",
        "The display decides how many distinct positions you actually see. A 144 Hz monitor presents 144 pointer positions per second, and the browser discards the rest before they reach the screen. This is the most misunderstood pair of numbers on a mouse box.",
      ],
      bullets: [
        "The report rate is set in the device's firmware, changed in the vendor's software where one exists.",
        "Polling rate sets the floor on input delay; the display's refresh rate sets how many positions you see.",
        "A USB controller set to a slower interval caps the rate, so an 8000 Hz mouse can behave like a 1000 Hz one.",
      ],
    },
    {
      heading: "Switches, and what the names mean",
      paragraphs: [
        "The switch specification on a mouse sheet is usually a lifetime figure, such as '70 million clicks', and sometimes an actuation force. Neither compares directly between manufacturers, and the reasons are worth understanding before either is used to choose a mouse.",
        "A mechanical switch works by closing a metal contact, and it fails when that contact wears or corrodes. Lifetime figures are laboratory estimates produced by actuating a switch repeatedly at a stated force, and the manufacturer chooses the force, the sample size and the duty cycle.",
        "Optical switches remove the contact entirely: an infrared beam is broken when the switch actuates and the controller reads the broken beam as a press. A sheet listing double-click prevention on an optical switch therefore describes firmware rather than a physical mechanism.",
        "That distinction matters when diagnosing a fault. A mechanical contact that chatters produces two presses a few milliseconds apart, with a real gap between them, while a firmware filter produces one press and one discarded event inside the device, so the page sees a single event and no gap at all.",
      ],
      bullets: [
        "Lifetime figures are laboratory estimates at a stated actuation force, and are not comparable between manufacturers.",
        "Optical switches have no metal contact, so double-click prevention on them is firmware, not a mechanism.",
        "Actuation force is quoted in centinewtons; a light mechanical mouse switch commonly sits between 45 and 60.",
        "Magnetic switches, seen mostly in keyboards so far, carry lifetime figures with no standard method behind them.",
      ],
    },
    {
      heading: "Weight, build and the specifications that are not comparable",
      paragraphs: [
        "Weight is quoted in grammes, and on a mouse it comes close to being the only specification that is both genuinely comparable and worth comparing. Two mice described as 58 g weigh 58 g, whatever their sensor or switches, and the handling difference between a 55 g competitive mouse and a 120 g ergonomic one is larger than any difference in quoted resolution.",
        "The catch is what the figure leaves out. A wireless mouse is often quoted without its receiver and a wired mouse without its cable, and a small receiver can weigh as much as the difference between the two mice you are comparing.",
        "The figures that cannot be compared at all are easy to collect. A maximum resolution paired with a tracking speed claim describes two different things, and the tracking speed depends on the surface as much as the sensor. Lifetime click counts come from different laboratories, and no latency claim can be compared with another because its conditions were never published.",
        "The practical way to use a sheet is to sort the numbers into two piles. Weight and the physical dimensions of the mouse compare directly between products. Resolution, polling rate, switch lifetime and latency do not, because each describes a laboratory condition the other product's figure did not use.",
      ],
      bullets: [
        "Weight compares directly between mice, provided both figures include the same accessories.",
        "A wireless mouse quoted at 58 g may exclude a receiver that weighs as much as the difference you are trying to measure.",
        "Maximum resolution, lifetime clicks and latency claims are not comparable between products.",
      ],
    },
    {
      heading: "What the sheet leaves out",
      paragraphs: [
        "The omissions matter more than the figures, because the differences between two mice live there. The first is the operating system's pointer acceleration curve, which sits between the sensor and the screen and varies the pixels produced per inch of movement with speed, so the same mouse and the same settings produce different pointer speeds on different machines.",
        "The second is smoothing: some mice interpolate between sensor reports to make movement look continuous and the operating system may smooth the stream as well, so one mouse feels fluid and another feels precise. Third is on-board profile handling: a mouse with stored profiles and per-application settings contains logic that decides what to do with your input, and that logic is invisible from outside.",
        "Battery life is quoted in hours against a duty cycle the manufacturer chose: a brightness level, a sleep timeout, a movement pattern. Real use is mostly a mixture of movement and stillness, and the radio link, the lighting and the polling rate all draw from the same budget.",
        "Two further absences are worth naming. Whether the polling rate can be changed at all is rarely stated, so a fixed 1000 Hz mouse and a switchable 125 to 8000 Hz one can sit behind identical-looking numbers. And nothing describes how the mouse behaves on a bare desk rather than the mat it was tested on.",
      ],
      bullets: [
        "The operating system's acceleration curve changes pointer speed between machines with identical settings.",
        "Firmware smoothing and on-board profile logic are behaviour rather than specifications.",
        "Sheets rarely say whether the polling rate can be changed at all.",
        "Nothing on a sheet describes a mouse's behaviour on a bare desk.",
      ],
    },
    {
      heading: "How to check the claims yourself",
      paragraphs: [
        "Two of the claims can be checked on your own machine, and one can be estimated with a ruler. The polling rate test on this site measures the report rate the browser actually receives, the only part of the polling rate claim a user can verify without the manufacturer's software. Read the sampling method line, because a frame-level figure describes your display rather than your mouse.",
        "The mouse button test covers the part of the switch claim a browser can reach. It checks that every button produces a press that arrives at the page exactly once, which separates a contact sending two events from one press, a remapped button, and a button that never arrives at all.",
        "Resolution is harder, because no API returns it. You can estimate the effective figure: put a ruler beside the mouse, note the pixel position, move exactly one inch, and read the position again with `getBoundingClientRect()`. The ratio of pixels to inches is the effective resolution at that speed, but the estimate is noisy, because the acceleration curve changes the ratio with speed.",
        "It is worth being clear about what these checks establish. They verify the device in front of you, on your machine, on your surface, with your settings. They do not confirm the numbers printed on the box, because those were produced under laboratory conditions on a surface you do not have.",
      ],
      bullets: [
        "The polling rate test measures what the browser received, not what the device was configured to send.",
        "The mouse button test confirms that each press arrives exactly once, which tests the switch but not its lifetime.",
        "An estimated resolution needs a ruler, a slow hand and several repetitions.",
      ],
    },
  ],
  faqs: [
    {
      question: "What does 8000 DPI actually mean in practice?",
      answer:
        "It means the sensor can report 8000 distinct positions per inch of movement, so the smallest step it can register is about 0.003 millimetres. It does not mean the pointer moves eight thousand times as fast: the operating system's sensitivity multiplier scales that output, and games scale it again. In practice a high figure makes small corrections finer and makes the sensor fussier over textured surfaces.",
    },
    {
      question: "Is a higher polling rate always better?",
      answer:
        "No. A higher rate shortens the delay between your hand moving and the movement being known, and that is the whole of the gain. It does not make the cursor smoother, because the display decides how many distinct positions you see, and a 4000 Hz mouse reports far more often than any monitor can show. The gain from 125 Hz to 1000 Hz is the one most people can feel at all.",
    },
    {
      question: "What is a 30,000 DPI mouse really?",
      answer:
        "It is a sensor with a high maximum resolution, which in practice means it is switchable through the vendor's software and that 30,000 is one setting among several. It says nothing about how precisely the mouse tracks on your desk, because resolution is measured over the surface the sensor can resolve, and textured or uneven surfaces lower the effective figure well below the headline number.",
    },
    {
      question: "Do optical and laser mouse sensors differ?",
      answer:
        "The word 'optical' appears twice on a mouse sheet and the two uses are unrelated: an optical sensor tracks by reflected infrared light, while an optical switch detects a press by breaking a beam. Laser sensors were discontinued years ago, so a modern sheet that mentions laser is describing an old design. Neither term says anything about the sensor's resolution.",
    },
    {
      question: "Which specifications actually matter for gaming?",
      answer:
        "Weight, polling rate and the feel of the switches in your hand, in that order. Resolution matters mainly because it interacts with in-game sensitivity, and switch lifetime and latency figures tell you little, because they are laboratory estimates you cannot compare with another product. The shape of the mouse, which no sheet describes, decides whether you can use it for a whole session.",
    },
    {
      question: "How can I check my mouse's real polling rate?",
      answer:
        "Use the polling rate test on this site, which measures the report rate the browser actually receives, and check the sampling method line: a raw reading describes the mouse, while a frame-level reading is capped by your display's refresh rate. To confirm the configured rate rather than the delivered one, open the manufacturer's software or the operating system's device settings, because no web page can read the setting.",
    },
  ],
  toolSlug: "mouse-test",
};
