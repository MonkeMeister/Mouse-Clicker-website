import type { BlogPost } from "../../types";

export const pointerAccelerationExplained: BlogPost = {
  slug: "pointer-acceleration-explained",
  title: "Pointer acceleration explained: what the curve actually does",
  metaTitle: "Pointer acceleration explained: what the curve does",
  metaDescription:
    "What pointer acceleration is, how Windows, macOS and Linux implement it, how to see its signature in a browser, and why a page can only ever measure the result of the curve.",
  excerpt:
    "The operating system decides how far the pointer travels for a given hand movement, and it does so with a curve rather than a multiplier. Here is what that curve does, where it lives, and what a web page can actually observe.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "Pointer acceleration is the operating system's remapping of physical mouse movement into screen pixels, and it is why a slow careful drag and a fast flick across the same stretch of desk produce different amounts of travel on the screen. It happens before the browser sees anything, which places it on the wrong side of the line this site keeps drawing: a web page can observe the result of that remapping, but never the remapping itself.",
  sections: [
    {
      heading: "What pointer acceleration is",
      paragraphs: [
        "A mouse sensor does not report positions on the screen. It reports counts: the steps its encoder has detected since the last report. The operating system converts those counts into pixels, and the rule it uses for that conversion is where acceleration lives.",
        "That rule is a curve, not a multiplier. The system measures how quickly the mouse was moving over the last few reports and chooses a gain to match, so the same physical distance produces one number of pixels when moved slowly and more when moved quickly. A slow movement is fine-grained; a fast flick covers a lot of ground.",
        "The consequence is that no single figure describes how far the pointer travels for a given hand movement. Two people moving the mouse the same distance at different speeds get different results, and any claim that one centimetre equals so many pixels is an average, not a constant.",
      ],
      bullets: [
        "Acceleration is a curve, so the pixel count for the same physical distance depends on the speed of the movement.",
        "The gain comes from the recent velocity of the device, not from anything the mouse reports about itself.",
        "A page reading `movementX` and `movementY` receives pixels that already include the curve.",
      ],
    },
    {
      heading: "Why it exists and what it is for",
      paragraphs: [
        "A mouse cannot be fast and precise at the same time, and the reason is mechanical. The sensor reports at a fixed step size, typically 800 to 1600 counts per inch, so one encoder step is a fixed distance on the desk. A fine step needs more movement to cross the screen; a coarse one skips small targets.",
        "Acceleration removes the need to choose. At low speed the system applies a small gain, so the pointer follows the hand closely and a click lands where you meant it. At high speed it applies a large gain, so a flick crosses the screen without the hand leaving the desk.",
        "This is the source of the complaint that made acceleration notorious. Slow down at the end of a flick and the system has already chosen a high gain, so the pointer keeps travelling further than the hand is moving and overshoots the target. That is the behaviour people look for a way to switch off.",
      ],
      bullets: [
        "The sensor's step size is fixed, so speed and precision cannot both be maximised without a curve.",
        "Slow movement buys fine control; fast movement buys distance without a long travel of the hand.",
        "Overshoot after a hard stop is the curve doing what it was designed to do.",
      ],
    },
    {
      heading: "How the operating system implements it",
      paragraphs: [
        "Windows exposes it in one place: the mouse properties dialog, on the Pointer Options tab, where a checkbox labelled Enhance pointer precision sits above a slider with eleven positions. The checkbox is the curve; the slider, called pointer speed, chooses where it sits, and its default of 6 out of 11 is the middle of the range, not off.",
        "macOS calls the same idea Tracking speed and puts it in the Mouse settings, and the behaviour there is not the Windows behaviour under a different label. The slider changes the shape of the curve rather than applying a simple scale, and no checkbox removes acceleration outright; the slowest setting is the closest it offers.",
        "Linux desktops vary more widely. GNOME puts a pointer speed slider in the Mouse and Touchpad panel, alongside a Natural Scrolling toggle that inverts the axis and has nothing to do with the curve. The curve itself comes from the graphics stack: on Xorg the X server applies it through libinput, and under Wayland the compositor's own configuration, because the kernel reports counts and stops there.",
      ],
      bullets: [
        "Windows: Enhance pointer precision is the switch; the pointer speed slider sets the curve's midpoint, with 6 of 11 the default, not off.",
        "macOS: Tracking speed in the Mouse settings, with no checkbox, and the slider alters the shape of the curve.",
        "Linux: the profile is compositor-dependent, implemented in the X server or the Wayland compositor rather than in the kernel.",
      ],
    },
    {
      heading: "How to see acceleration in a browser",
      paragraphs: [
        "Outside Pointer Lock, `movementX` and `movementY` report the delta the browser decided to apply. That delta is already scaled by the sensitivity setting and already warped by the acceleration curve, and the browser cannot tell a page which part of the number came from where.",
        "That leaves one honest experiment. Move the mouse a fixed physical distance, say along a ruler, slowly, and note the total pixels the page reports, timing the run with `performance.now()`. Then move the same distance quickly and note the total again, and compare the two.",
        "The page cannot work out the physical distance itself, so that figure comes from the ruler or from a gesture made to a known shape. If the fast run produces materially more pixels for the same travel of the hand, acceleration is active, and the ratio between the two measures the extra gain the curve adds at speed. The deltas are in CSS pixels, and `devicePixelRatio` says how many device pixels each covers, so hold the display scale and the zoom level constant when comparing runs.",
        "Two details make the numbers trustworthy. Browsers merge movement samples that arrive between frames, but the merged event's `movementX` reports the total of the samples behind it, so summing deltas per event still gives the distance travelled. `getCoalescedEvents()` exposes those samples with their own `event.timeStamp` values, and Chromium's `pointerrawupdate` fires before coalescing at all.",
      ],
      bullets: [
        "`movementX` and `movementY` outside Pointer Lock already contain the curve, so the page cannot read the raw movement.",
        "A fixed distance moved slowly and then quickly yields two different pixel totals, the clearest signature of acceleration.",
        "No API exposes the operating system's acceleration setting, so a page can only infer the curve by comparing runs.",
      ],
    },
    {
      heading: "Turning it off, and what you lose",
      paragraphs: [
        "On Windows, unticking Enhance pointer precision removes the curve and leaves the pixel count proportional to the sensor's counts, so the hand and the pointer move one to one. What you lose is speed: mapped one to one, a mouse moves the pointer a long way per centimetre of hand travel, and the pointer feels heavy across a wide screen.",
        "There is a second effect, less often discussed. The curve is also where the operating system applies its smoothing, so a flat mapping can feel slightly less polished, with the pointer arriving in more discrete steps. Whether that reads as worse is a matter of taste rather than a fault in either setting.",
        "On macOS there is no equivalent switch, only the Tracking speed slider, and third-party utilities such as LinearMouse exist because the system will not otherwise let the curve be removed. On Linux the equivalent lives in the compositor's settings, where some desktops add a separate acceleration control.",
        "Games are a special case, because many of them read the mouse directly rather than through the system cursor. Titles using DirectInput or the raw input API on Windows apply their own curves and ignore the operating system's setting entirely. A game that reads the cursor instead inherits whatever the desktop is doing.",
      ],
      bullets: [
        "Unticking Enhance pointer precision on Windows removes the curve and leaves a one-to-one mapping.",
        "Raw input also removes the system's smoothing, so the pointer can feel less interpolated than before.",
        "Games that read the mouse directly apply their own curve, and the system setting never reaches them.",
      ],
    },
    {
      heading: "Why acceleration and sensitivity feel like the same thing",
      paragraphs: [
        "Two separate settings are involved, and they live in different places. Sensitivity belongs to the mouse: how many counts it reports per inch of travel, set in its firmware or in the vendor software. Acceleration belongs to the operating system: the curve that turns those counts into pixels.",
        "On Windows the confusion is structural, because two controls with the word speed in them sit in different dialogs. The slider in the mouse properties, on the Pointer Options tab, is the acceleration curve. The Mouse Speed control in the mouse device's own Advanced Settings is the sensor's resolution in counts per inch.",
        "The practical consequence follows from where the two live. Because the curve belongs to the operating system and not to the mouse, the same mouse feels different on another computer. The settings also drift against each other, since lowering the sensitivity reduces the gain at every speed rather than only at high speed.",
      ],
      bullets: [
        "Sensitivity is a property of the mouse, while acceleration is a property of the operating system.",
        "On Windows, the pointer speed slider and the device's Mouse Speed setting are different controls in different dialogs.",
        "Because the curve belongs to the machine, a mouse that feels right on one computer may not on the next.",
      ],
    },
    {
      heading: "What acceleration does to what a page measures",
      paragraphs: [
        "The recurring theme of this site is that a page sees the event stream the browser delivered rather than the behaviour of the device, and acceleration is the clearest case. The curve is applied between the sensor and the browser, so by the time a `pointermove` event exists the remapping has already happened and cannot be recovered.",
        "Neither the pixel count nor the elapsed time can be turned into a physical distance, and the obstacle is the data rather than the API. Without the curve, counts per inch would let you recover the travel of the hand. With the curve, the same movement yields different pixel counts at different speeds, so the number a page holds is a function of how fast the person was moving as well as how far.",
        "That is why measurements that look like hardware facts are actually speed-dependent. A pixels-per-centimetre figure changes with the speed of the run, and a drag-and-drop distance changes with the speed of the drag. Two runs of the same mouse can disagree because one was faster.",
        "Pointer Lock is the exception, and it should be stated plainly. It is the only way a page can ask for unaccelerated input: while the pointer is locked, `movementX` and `movementY` report the raw delta between consecutive samples. It is also a full-screen takeover that hides the cursor and requires a user gesture, so a diagnostic page cannot simply switch it on.",
        "There is a narrower form of the same request, with `requestPointerLock({ unadjustedMovement: true })`, which asks for raw movement without the system's curve. Chromium implements it and Firefox supports it behind a preference, but it still requires Pointer Lock and still hides the cursor.",
      ],
      bullets: [
        "The curve is applied before the browser sees the event, so a page can never observe the remapping itself.",
        "Every figure a page reports is speed-dependent, so the same mouse gives different answers at different speeds.",
        "Pointer Lock is the only route to raw movement, and it costs the cursor, the screen and a user gesture.",
        "Compare readings within one machine, one display and one zoom level before drawing conclusions.",
      ],
    },
  ],
  faqs: [
    {
      question: "What is pointer acceleration?",
      answer:
        "Pointer acceleration is the operating system's remapping of physical mouse movement into screen pixels. It is a curve rather than a fixed multiplier, so the same distance moved slowly produces fewer pixels than the same distance moved quickly. The system applies it before the browser sees anything, which is why a web page can observe the result of the curve but never the curve itself.",
    },
    {
      question: "How do I turn pointer acceleration off on Windows?",
      answer:
        "Open the mouse properties dialog and choose the Pointer Options tab. Untick Enhance pointer precision, which is the checkbox that applies the curve; the slider labelled pointer speed greys out and keeps its value, so ticking the box again restores the previous behaviour. That slider is not the sensor's sensitivity, which lives under the mouse device's own advanced settings.",
    },
    {
      question: "Does macOS have pointer acceleration?",
      answer:
        "macOS has no checkbox that removes pointer acceleration. The Mouse settings contain a Tracking speed slider, and the system applies a curve whose shape changes with that slider rather than a simple scale, so the slowest setting is the closest it offers to a flat line. Third-party utilities such as LinearMouse exist because the system itself will not expose the curve.",
    },
    {
      question: "Does pointer acceleration affect games?",
      answer:
        "It depends on how the game reads the mouse. Titles that use DirectInput or the raw input API on Windows read the device directly, apply their own sensitivity and acceleration, and ignore the operating system's setting entirely. A game that reads the system cursor instead inherits whatever the desktop is doing, and will change when you change the pointer settings.",
    },
    {
      question: "Why does the same mouse feel different on another computer?",
      answer:
        "Because the curve and the sensitivity multiplier belong to the operating system rather than to the mouse. Two computers with different pointer settings turn the same sensor's counts into different numbers of pixels, so the hand travels a different distance for the same movement on the screen. The mouse has not changed; the machine it is plugged into has.",
    },
    {
      question: "Is pointer acceleration the cause of pointer drift?",
      answer:
        "Almost never. Pointer drift, where the pointer moves while the hand is still, comes from the sensor or the surface: dust on the lens, a worn encoder, a reflective or patterned mousepad, or a scaling step applied to the motion data by the device. Acceleration cannot produce drift, because it only changes how far the pointer goes in response to movement it has already been told about.",
    },
  ],
  toolSlug: "mouse-test",
};
