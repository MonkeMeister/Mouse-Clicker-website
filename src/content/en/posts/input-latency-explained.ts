import type { BlogPost } from "../../types";

export const inputLatencyExplained: BlogPost = {
  slug: "input-latency-explained",
  title: "Input latency explained: where the milliseconds go",
  metaTitle: "Input latency explained: where the milliseconds go",
  metaDescription:
    "What input latency is made of, how much of it a browser can measure with event.timeStamp and performance.now(), and why a page-side figure of a few milliseconds says little about a system that feels sluggish.",
  excerpt:
    "Latency is a chain of small delays rather than a single number. Here is where each one comes from, which parts a web page can measure, and how to read a figure without being misled by it.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "Input latency is the gap between a physical action and the effect of that action on screen. It is not one number but a chain of delays, each added by a different part of the system. A web page sits at the far end of that chain, so it can measure only its own contribution, which is a fraction of the whole.",
  sections: [
    {
      heading: "What latency means, and where it comes from",
      paragraphs: [
        "Input latency is the delay between an action and its visible result, and it says nothing about how fast the machine is in general. A processor can be quick and the chain still long, because the delay comes from the devices and software in the path, not from the work done once the input arrives.",
        "The chain runs from the switch under your finger to the pixels that change in response, passing through the device's sampling, the connection, the operating system's input stack, the browser's event delivery and compositor, and the display's scan-out. Each stage adds a delay of its own, so the total is their sum rather than the largest of them.",
        "Two properties are worth separating. Latency is the delay itself, usually consistent once the system is under load, while jitter is the variation in it, which is what makes an input feel unpredictable rather than merely slow. A quoted figure is normally an average, so it says little about the worst case.",
      ],
      bullets: [
        "Input latency is the delay from an action to its visible effect, not of machine speed.",
        "Every stage adds its own delay, and the stages a page cannot see are the largest.",
        "Latency is the delay itself; jitter is the variation in it from one action to the next.",
      ],
    },
    {
      heading: "The chain from the switch to the pixel",
      paragraphs: [
        "The first stage sits inside the mouse. A mechanical switch bounces as it closes, and the firmware waits out a debounce period of a few milliseconds before treating the press as real, while the optical sensor has a sampling interval of its own that sets how quickly a movement can be noticed.",
        "The second stage is the report rate. The device sends a report on a fixed schedule whether or not you moved, and at 1000 Hz that is every 1 millisecond, while at 125 Hz it is every 8. A faster mouse shortens the wait before your movement is known at all, which is a different thing from making the cursor look smoother.",
        "The third stage is the connection. A wired mouse is a USB device whose reports follow the polling interval the controller was configured with, and a wireless mouse adds a radio link that schedules its own transmissions, contributing delay and jitter, more so when the signal is weak. The operating system then applies pointer acceleration and, often, smoothing.",
        "The last stage is the display. A 60 Hz panel produces a frame every 16.7 milliseconds, so the average wait for the frame that shows your movement is about 8 milliseconds and the worst case is a full frame; at 144 Hz the frame is 6.9 milliseconds and the average wait falls to about 3.5. The browser's event delivery and compositor sit in between.",
      ],
      bullets: [
        "A switch debounce of a few milliseconds sits in front of every click.",
        "A 1000 Hz mouse reports every 1 millisecond; a 125 Hz mouse reports every 8 milliseconds.",
        "Pointer acceleration and smoothing are applied by the operating system before the browser sees them.",
      ],
    },
    {
      heading: "How much of it a browser can measure",
      paragraphs: [
        "A page can measure one segment of the chain: the part inside the page. The browser stamps each input event with `event.timeStamp`, which a page can compare with `performance.now()` when it handles the event, giving the browser's delivery time plus the page's own script and layout time. It excludes everything in front of the page: the device, the driver, the radio and the display.",
        "The clock suits the job. `event.timeStamp` is a `DOMHighResTimeStamp`, a double-precision count of milliseconds measured from the document's time origin, the same origin `performance.now()` uses, so the subtraction is meaningful and has sub-millisecond resolution. One caveat limits it: the timestamp records when the browser dispatched the event, not when the hardware sampled it.",
        "The page can also see what it waited for. `requestAnimationFrame()` runs after the browser has finished a frame, so it is the right place to time how long a frame took and the wrong place to expect one event per movement. Comparing an input's timestamp with the frame that handled it shows how much of the delay went to waiting for the compositor.",
        "For the closest thing to the device's own sampling, the Pointer Lock API reports raw, unaccelerated deltas through `movementX` and `movementY`, though locking needs a user gesture and takes over the screen. Where it is not used, `getCoalescedEvents()` recovers the samples merged into one `pointermove`, and Chromium's `pointerrawupdate` fires for individual samples.",
        "A page-side figure of a few milliseconds therefore does not contradict a sluggish system, because the two describe different segments. One is what the browser did after the event reached it; the other is the whole chain from sensor to photons, which on a typical desktop with a 60 Hz display commonly lands in the tens of milliseconds.",
      ],
      bullets: [
        "`event.timeStamp` and `performance.now()` share a time origin, so their difference is meaningful.",
        "The page-side figure covers delivery, script and layout, and nothing before the event arrives.",
        "Pointer Lock exposes unaccelerated deltas, the closest a page gets to the device's own sampling.",
      ],
    },
    {
      heading: "Reading the latency figures in a test",
      paragraphs: [
        "A latency number means nothing until you know how it was produced. A page-side measurement times the browser's delivery and the script that reacts to it, while a system-level measurement, such as filming a pointer against a display with a high-speed camera, includes the device, the operating system and the panel. The same machine can give 2 and 30 millisecond readings by the two methods.",
        "The units differ as well. A page-side figure is a duration against a clock, whereas a camera measurement compares where the pointer was with where the pixels changed, and CSS pixels relate to captured device pixels through `devicePixelRatio`.",
        "Read the statistic, not just the number. The minimum reports the best case, the average hides the tail, and a high percentile shows what happens when something else interrupts the frame. The page's own work appears in that tail, since a long task on the main thread delays both the event and the frame.",
      ],
      bullets: [
        "Check what a figure excludes before comparing it with a number from another tool.",
        "The minimum is the cleanest statistic, and the average conceals the worst case.",
        "A busy page inflates the tail of the distribution, because the main thread must finish.",
      ],
    },
    {
      heading: "What dominates on a fast machine",
      paragraphs: [
        "Strip out the stages you cannot influence and a well-equipped machine is left with two large contributors: the display's frame wait and the device's report interval. A 1000 Hz mouse on a 144 Hz display adds at most a millisecond of report wait and the display about 3.5 milliseconds on average, with the connection, the operating system and the browser adding a few more.",
        "This is why the gap between a 500 Hz and a 4000 Hz mouse is hard to feel. It is a fraction of a millisecond at the stage where it occurs, and the display still decides when the result appears, whereas the gap between a 125 Hz and a 1000 Hz mouse is roughly 7 milliseconds of report wait and is occasionally visible.",
        "On a loaded machine the balance changes rather than improving. Long tasks, background applications and the operating system's own pointer smoothing add delay that no amount of hardware replaces, and the page's own script and layout work can become the largest single term. Smoothing is deliberate rather than a fault, and the operating system's pointer settings often enable it, with Windows calling it Enhance pointer precision.",
      ],
      bullets: [
        "On a fast machine the display's frame wait and the device's report interval are what remain.",
        "At 144 Hz the average wait for the frame showing your movement is about 3.5 milliseconds.",
        "On a loaded machine the page's own script and layout work can become the largest term.",
      ],
    },
    {
      heading: "What you can actually change",
      paragraphs: [
        "The report rate is the first thing worth setting, and it is not a browser setting. It lives in the device's firmware, in the manufacturer's software or in the operating system's device settings, and moving from 125 Hz to 1000 Hz removes roughly 7 milliseconds of average wait before the movement is known. The polling rate test on this site shows what the device is set to.",
        "The operating system's smoothing is the second, and turning it off is a settings change rather than a purchase. Test with smoothing disabled and the report rate raised, in that order, because smoothing can disguise a low report rate by making fast movements look continuous.",
        "Background work matters as well, since a busy main thread delays every input equally. Closing a video call, a game launcher or a spinning disk can remove more latency than a mouse upgrade.",
        "The display is the other lever, and it is a purchase rather than a setting. A higher refresh rate shortens the frame wait, from about 8 milliseconds on a 60 Hz panel to about 3.5 on a 144 Hz one, but it does not change the panel's own pixel response time. The sensor's sampling interval and the radio link's delay are just as unreachable.",
      ],
      bullets: [
        "The report rate is set in the device's software or firmware, and no web page can change it.",
        "Disabling operating system pointer smoothing removes a delay measured in milliseconds.",
        "Closing competing background work often removes more latency than upgrading the mouse.",
        "The display's pixel response time, the sensor's sampling interval and the radio's delay are out of reach.",
      ],
    },
    {
      heading: "What a latency figure does not mean",
      paragraphs: [
        "It does not mean the mouse is slow, and it does not mean the browser is slow. The number describes one segment of a chain, and every segment is somebody else's number until the whole is measured together. A figure produced inside a page says nothing about the switch, the sensor or the radio link, because none of those have reported to the page yet.",
        "It is not the same as frame rate, and the two are easily confused. Frame rate is how often the display is redrawn; input latency is how long a particular action took to reach the screen. A page can hold a steady frame rate and still feel sluggish if every frame arrives late, and it can drop frames while a click is handled promptly.",
        "It is not a fixed property of a machine either. The same page, mouse and display give different figures on a busy afternoon and a quiet one, and a figure taken in a background tab is meaningless because browsers throttle timers and stop delivering input events to hidden tabs. Its value is comparative: measure before and after a change, with everything else in the same state.",
      ],
      bullets: [
        "A latency figure covers one segment of the chain, not the whole of it.",
        "It says nothing about the switch, the sensor or the radio link before the page.",
        "Its value is comparative: measure before and after a change under the same conditions.",
      ],
    },
  ],
  faqs: [
    {
      question: "What is input lag?",
      answer:
        "Input lag is the delay between doing something and seeing the result on screen. For a mouse it is the time from the sensor noticing your movement to the pixels changing, and it is made of several separate delays added together: the device's sampling and report rate, the connection, the operating system, the browser and the display. No single part of that chain is the whole of the number.",
    },
    {
      question: "Is a 1000 Hz mouse the same as low latency?",
      answer:
        "No. The report rate sets one floor on the chain, and only one. A 1000 Hz mouse reports every millisecond rather than every 8 milliseconds, which saves a few milliseconds before the movement is even known. Everything after that adds its own delay, and on a 60 Hz display that is larger than the difference between a 125 Hz and a 1000 Hz device.",
    },
    {
      question: "Does a higher display refresh rate reduce input lag?",
      answer:
        "Yes, but only the part the refresh rate controls. A 60 Hz panel produces a frame every 16.7 milliseconds, so the wait for the frame that shows your movement averages about 8 milliseconds; a 144 Hz panel produces one every 6.9 milliseconds, and the average wait drops to about 3.5. The panel's own pixel response time is a separate figure and is not affected by the refresh rate setting.",
    },
    {
      question: "Does the browser add latency of its own?",
      answer:
        "Yes, usually a small and variable amount. The browser decides when to deliver an event to a page, and a page that then does layout and script work before reacting adds more, which the page can measure as the gap between `event.timeStamp` and `performance.now()`. That gap is the browser's and the page's own contribution, and it excludes the device, the driver, the radio and the display.",
    },
    {
      question: "How do I measure input latency?",
      answer:
        "In a browser you can measure the part that happens inside the page: subtract `event.timeStamp` from `performance.now()` when your handler runs, and compare that with the frame time measured in `requestAnimationFrame()`. That gives the page's own contribution and how much of the delay was spent waiting for the compositor. For the whole chain, including the display, you need a system-level method such as filming the pointer and the screen with a high-speed camera.",
    },
    {
      question: "Why does a game feel laggy while a browser mouse test feels perfectly responsive?",
      answer:
        "They are measuring different segments of the same chain. A browser test looks at the events the page received and how quickly it handled them, which excludes the display's frame wait and usually the device's report interval. A game that feels sluggish is often paying a long frame wait on a slow display, or running on a busy system, and neither of those appears in the browser's figure.",
    },
  ],
  toolSlug: "polling-rate-test",
};
