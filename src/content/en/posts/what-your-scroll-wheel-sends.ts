import type { BlogPost } from "../../types";

export const whatYourScrollWheelSends: BlogPost = {
  slug: "what-your-scroll-wheel-sends",
  title: "What your scroll wheel is actually sending",
  metaTitle: "What your scroll wheel is actually sending",
  metaDescription:
    "What a browser receives when you turn the scroll wheel: deltaMode, deltaX, deltaY, deltaZ and ctrlKey, and how to read the scroll test when the page jumps or reverses.",
  excerpt:
    "A scroll wheel sends a number, and the unit it is counted in changes what that number means. Here is what reaches the page, and how to read the test on this site.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead:
    "A scroll wheel does not send a position, a direction or a distance in millimetres. It sends a number, and that number only means something once you know the unit it is counted in. The browser exposes that unit as one property on the wheel event, and it is why one flick of the wheel can arrive as 120 pixels, three lines or a whole page. Here is what the event carries, and how to read the scroll test.",
  sections: [
    {
      heading: "One gesture, three different units",
      paragraphs: [
        "Every wheel event carries a deltaMode property, and that property tells you how to read the numbers in the same event. It is a small integer with three defined values: DOM_DELTA_PIXEL is 0, DOM_DELTA_LINE is 1, and DOM_DELTA_PAGE is 2. A value outside that set should be treated as pixel mode.",
        "In pixel mode the deltas are CSS pixels, the unit the page uses for layout. In line mode they count lines of text and the browser decides how many pixels a line is, so the same delta moves a different distance at a different font size or zoom level. In page mode the delta counts pages of the document, and a value of one asks for a whole screenful to move.",
        "This is why one physical flick can reach the page as 120 pixels, three lines or one page. The gesture never changes; the driver, the operating system, the application and the browser each describe the movement in whichever unit they prefer, and a delta cannot be turned into a distance until deltaMode has been read.",
      ],
      bullets: [
        "deltaMode 0 (DOM_DELTA_PIXEL) counts pixels, 1 (DOM_DELTA_LINE) counts lines, and 2 (DOM_DELTA_PAGE) counts pages.",
        "Pixel mode is the modern default; line and page mode still arrive from legacy drivers and remote desktop software.",
      ],
    },
    {
      heading: "Why the wheel is not a device",
      paragraphs: [
        "The wheel event has no device behind it. No property says whether the movement came from a physical mouse wheel, a trackpad, a scroll bar being dragged, an inertial fling still settling, or an assistive device moving the viewport. Browsers synthesise the event from all of those sources.",
        "The properties on the event are deltaX, deltaY, deltaZ, deltaMode and the usual modifier flags. deltaX and deltaY are the horizontal and vertical amounts; deltaZ is the third axis, effectively always zero for an ordinary wheel. The event bubbles and it is cancelable, so a listener on any ancestor receives it, and a listener that calls preventDefault stops the default scrolling outright.",
        "One flag deserves attention of its own. On macOS, and on precision touchpads in recent versions of the major browsers, a pinch-to-zoom arrives as a wheel event with ctrlKey set to true, and the browser uses that flag to turn the gesture into a zoom rather than a scroll. Holding Ctrl while scrolling sets the same flag.",
      ],
      bullets: [
        "wheelDelta is a legacy, non-standard property the major browsers still implement, using the opposite sign convention to deltaY and a scale of roughly 120 per notch.",
      ],
    },
    {
      heading: "Notched wheels and smooth wheels",
      paragraphs: [
        "A notched, or detented, wheel has a mechanical step, and each notch produces one discrete burst of events. The Windows API defines a notch as 120 units, and the browser converts that into its own unit, so a single event carrying a delta in the region of a hundred pixels is typical in pixel mode.",
        "A smooth wheel has no detents, and neither does a trackpad. Turning one produces a continuous stream of events with fractional values, so a slow turn might report deltas of three or four pixels and a fast one sixty. The event count says more about how fast you turned the wheel than how far you turned it.",
        "They feel different because of exactly that. A notched wheel gives a repeating, countable impulse a hand can predict, so it is easy to land on a precise target; a smooth wheel gives continuous, proportional movement that can be stopped mid-way, so it suits fine adjustment. An application that expects notches misbehaves with a smooth wheel: anything written as if one scroll event means three lines turns a single flick into one enormous jump.",
      ],
    },
    {
      heading: "Direction, and the reverse-wheel check",
      paragraphs: [
        "Direction travels as a sign. A positive deltaY means the content should move up, which is what scrolling down does, and a negative deltaY means scrolling up. There is no separate direction field, and no forward or back state for a wheel.",
        "A reversed-wheel setting in the operating system inverts that sign for every event it produces. macOS calls it natural scrolling, and Windows and most Linux desktops expose an equivalent under the mouse settings. The test takes the direction of the first event as the direction of the run, so a reversed wheel fills the counter for the direction you did not ask for and leaves the other empty. Every event stays consistent, and that is the point: an inverted wheel is a setting, not a fault.",
        "A bouncing wheel produces something different. The wheel still reports the direction you asked for, but the encoder contact breaks and re-makes and the device reports the opposite for a fraction of a millisecond. The signature is an isolated reversal inside an otherwise consistent run. Inertia overscroll looks different again: after a fast flick the system may send one trailing event past the point you stopped at, and its sign can oppose the main gesture.",
      ],
    },
    {
      heading: "Reading the chart",
      paragraphs: [
        "The panel records one sample per wheel event: the signed vertical delta and a timestamp from performance.now. The strip above it draws the last 60 events as bars, scaled against the largest magnitude in the run, with up events above the centre line and down events below. It calls preventDefault on every event, so the page underneath stays put.",
        "A healthy notched wheel gives evenly spaced bars of near-identical height: the events arrive at a regular rate, and each notch asks for the same amount. Small differences are normal. Irregular spacing means the gaps between events are uneven, and irregular height means each step varies in size, which points at a rough detent, a dirty encoder or an unstable sensor.",
        "A bar that flips to the other side of the centre line in the middle of a gesture is a reversal. One at the end of a fast flick is inertia settling; a run of them through a slow, deliberate scroll is a contact breaking and re-making.",
        "The average step readout is the mean of the absolute value of every recorded event, to one decimal place. The test uses it to tell a notched device from a smooth one: a device counts as notched when the average is at least 40 units and every step lands within about 12 per cent of it. An average smooths away the variation you are looking for, so a rough wheel can look tidy here. If the chart looks wrong, trust the chart.",
      ],
    },
    {
      heading: "Why applications scroll a different amount",
      paragraphs: [
        "The wheel event delivers an amount; what the screen does with it is decided by the browser and the application, not the device. The same event that moves the page 100 pixels in one program can move it 300 in another, and both behave correctly. scrollTop tells you where the viewport ended up.",
        "Line height and zoom come first. When a browser scrolls by lines, the height of a line depends on the font and the zoom level, so the same line delta moves a different distance in a different document, and a different one again after you zoom.",
        "The scroll amount setting comes next. Windows lets you choose how many lines the system scrolls per notch of the wheel, and three lines is the usual default, while some applications apply a multiplier of their own or scroll a page at a time. The event is identical either way; only the conversion differs.",
        "Smooth scrolling is the third factor: browsers animate the movement between start and destination, so the page arrives over a few frames rather than in one jump. That changes the display, not the event.",
        "An application can also replace the default behaviour entirely. A page that calls preventDefault and then moves the viewport itself, with scrollBy or scrollIntoView, can scroll by any amount in any direction, which is why a wheel can appear to do nothing inside a carousel or a map. preventDefault only works from a non-passive listener.",
      ],
    },
    {
      heading: "What to do with each result",
      paragraphs: [
        "Start on a plain white page, then compare with a second application. Every other application adds its own scroll handling, and a page with smooth scrolling, a zoom control or a custom wheel handler can look like a hardware fault. If the same wheel is clean in one program and erratic in another, the wheel is sound and the application is transforming the events on their way through.",
        "Check the operating system's reverse-scroll setting, then the scroll amount setting. macOS calls the first one natural scrolling, and Windows and most Linux desktops have an equivalent under the mouse settings. Turn it off and run the test again; if the direction counters swap places, the wheel was never faulty. Then look at the lines-per-notch preference, which is what a page that scrolls three times too far will match.",
        "Finally, test the wheel lifted and then resting. Lifted, the encoder still turns but the chassis is not coupled to the desk, so vibration cannot reach the wheel. Irregular readings in the air point at the wheel or its encoder; even readings in the air and irregular ones on the desk point at the desk or a loose mouse body.",
        "Be clear about what the page can check for you. The test reports direction, unit mode, step size, step consistency, event rate and whether the device behaves as notched or smooth. It cannot read your reverse-scroll setting, your lines-per-notch preference, the line height of the document or the model of the mouse.",
      ],
    },
  ],
  faqs: [
    {
      question: "What does the average step actually mean?",
      answer:
        "It is the mean of the absolute vertical delta across every recorded event, to one decimal place. On a notched wheel in pixel mode it is roughly the size of one notch: how much the wheel asked for per event, not how far the page moved.",
    },
    {
      question: "Does the scroll test work with a trackpad?",
      answer:
        "Yes. A trackpad produces a continuous stream of wheel events with fractional deltas, and the test labels it as a smooth device rather than judging it against the notched-wheel rules. A pinch-to-zoom arrives with ctrlKey set, so keep pinching out of the run.",
    },
    {
      question: "Why does my browser scroll three lines at a time?",
      answer:
        "Because the system is configured to scroll three lines for each notch of the wheel, the usual Windows default, and the browser applies that setting rather than inventing its own. The number lives under the mouse settings, in the scroll amount option, and changing it does not change the wheel event.",
    },
    {
      question: "What causes a reversed wheel?",
      answer:
        "Almost always the operating system's reverse or natural scrolling setting, which inverts the sign of every event it sends. A wheel that reverses only occasionally, mid-run, is a different problem and usually means the encoder contact is breaking and re-making, which cleaning the wheel fixes.",
    },
    {
      question: "Can the test tell a worn wheel from a bumpy mousepad?",
      answer:
        "Not on its own. It can show that the steps are irregular, but not why. Running the same wheel with the mouse lifted from the surface separates the two: irregular readings in the air point at the wheel, while irregular readings only on the desk point at the surface or the mouse body.",
    },
    {
      question: "What does ctrlKey mean on a wheel event?",
      answer:
        "It marks a gesture that is not an ordinary scroll. On macOS, and on precision touchpads in recent versions of the major browsers, a pinch-to-zoom arrives as a wheel event with ctrlKey set, so the browser can turn it into a zoom. Holding Ctrl while scrolling sets the same flag.",
    },
  ],
  toolSlug: "scroll-test",
};
