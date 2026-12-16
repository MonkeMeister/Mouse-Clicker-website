import type { BlogPost } from "../../types";

export const multipleMonitorsAndScaling: BlogPost = {
  slug: "multiple-monitors-and-scaling",
  title: "Multiple monitors and scaling: what a page can actually see",
  metaTitle: "Multiple monitors and display scaling, explained",
  metaDescription:
    "How more than one display and per-monitor scaling change the coordinates a browser reports, why the cursor stalls at a seam, and what a web page can and cannot detect.",
  excerpt:
    "The operating system flattens every display into one virtual desktop. A page reads the numbers that desktop produces, and almost nothing about the panels behind them.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "A second monitor changes a great deal about the pointer and almost nothing about the page. The operating system flattens every display into a single virtual canvas, clips the cursor at the outer edges, and re-anchors it at each seam, so the coordinates a page reads have already been reshaped before the browser delivers them. The unit those coordinates are expressed in, the CSS pixel, has a different physical size on each display. What follows sets out which of these facts a page can observe directly, which it can only infer, and which it will never see at all.",
  sections: [
    {
      heading: "What changes when there is more than one screen",
      paragraphs: [
        "Add a second display and the operating system stops treating the screen as a screen. The panels become one large virtual desktop in a single coordinate space, arranged by the user in the display settings: where each panel sits, which one is primary, and what scale factor each uses. The pointer lives inside that desktop rather than inside any panel.",
        "The mouse crosses between the panels freely, and at the boundary between two of them the cursor is clipped and re-anchored against the shared edge. That is where the stalling and the small jump at the edge of a screen come from: not a property of the mouse, but of the arrangement.",
        "For a web page the change is almost entirely indirect. The same events arrive with the same properties, but the numbers depend on the desktop the window is sitting in. The page's own geometry does not change when a second display is connected; the unit the numbers are expressed in does.",
      ],
      bullets: [
        "The operating system presents every display as one virtual desktop, with the origin at the top-left of the primary display.",
        "Displays to the left of or above the primary have negative coordinates, so a window there reports a negative `screenX`.",
        "The cursor is clipped and re-anchored at the boundary between displays, which is the origin of the stalling at a seam.",
      ],
    },
    {
      heading: "The coordinate systems a page sees",
      paragraphs: [
        "A movement event carries the same physical movement in several coordinate systems, and they disagree by design. `clientX` and `clientY` are measured from the top-left of the viewport, while `pageX` and `pageY` are measured from the document and shift as the page scrolls.",
        "`screenX` and `screenY` describe the window's position on the virtual desktop, measured from its origin at the top-left of the primary display. They are the coordinates that can be negative: a window on a display left of the primary reports a negative `screenX`, and one above it a negative `screenY`. Code assuming a screen coordinate is never below zero fails on exactly the setups hardest to reproduce on a single panel.",
        "All of these are CSS pixels, as the CSSOM View specification requires, and so is the unit returned by `getBoundingClientRect()`. Converting them to the device pixels lit on the panel means multiplying by the ratio for the display the window is on, and that ratio changes as the window moves.",
      ],
      bullets: [
        "`clientX` and `clientY` are relative to the viewport and never negative.",
        "`pageX` and `pageY` are relative to the document and change as the page scrolls.",
        "`screenX` and `screenY` are relative to the origin of the virtual desktop, and they are the pair that can be negative.",
        "`window.screen.width` and `window.screen.height` describe the virtual desktop: 5760 pixels could be one ultrawide or three panels of 1920.",
        "`window.screen.availWidth` and `availHeight` exclude the area the taskbar or dock occupies on systems that reserve one.",
      ],
    },
    {
      heading: "Scaling, and the gap between CSS and device pixels",
      paragraphs: [
        "A CSS pixel is an abstract unit, and `devicePixelRatio` is the ratio between it and the device pixels lit on the panel. The value is unremarkable: 1 on a standard panel, 1.25 or 1.5 on a Windows laptop, 2 on most Retina displays. What matters is that a CSS pixel is not a physical size until the panel and the scale factor are known, and a page can know neither.",
        "The ratio is a property of where the window is, not of the page. Drag a window from a 100% display to a 150% one on Windows and the browser re-evaluates the page: `devicePixelRatio` changes and the content is re-laid-out against a different pixel grid. The document is unchanged, but every coordinate in the event stream is now in a different unit.",
        "Scaling does not change how fast the pointer travels. The operating system's acceleration curve and sensitivity still decide how far the cursor goes for a given movement of your hand. What changes is the number the page reads: a CSS pixel covers more of the glass at a higher scale factor, so the same gesture produces fewer CSS pixels on the scaled display.",
      ],
      bullets: [
        "`devicePixelRatio` is the ratio of device pixels to CSS pixels on the display the window is currently on.",
        "It changes as a window is dragged between displays with different scale factors, and the browser re-renders at the new ratio.",
        "A measurement in pixels per centimetre has to be divided by the ratio to line up with the glass.",
        "The ratio is not constant across a multi-display desktop, so a figure collected across a drag describes nothing.",
      ],
    },
    {
      heading: "Why the pointer behaves differently at the edges",
      paragraphs: [
        "The cursor is confined to the bounds of the virtual desktop. Push it against the outer edge of the outermost display and the operating system stops it there; it cannot be parked off-screen and brought back the way a window can. That is why a pointer test has to name which edge it means.",
        "The seam between two panels is the more interesting boundary. The cursor is clipped against it and re-anchored on the far side, and where the panels have different scale factors the mapping no longer lines up, so the pointer appears to jump, to stall for a frame, or to lose fine adjustment exactly where you expected to carry on.",
        "Windows and macOS handle this differently. Windows carries the pointer across the seam and will cross a gap between panels that are vertically offset. macOS requires a contiguous path: if the edges do not line up in the arrangement, the pointer stops at the boundary and reaches the neighbouring panel diagonally rather than crossing at the same height.",
      ],
      bullets: [
        "The cursor cannot be pushed outside the outer boundary of the virtual desktop.",
        "At a seam it is clipped and re-anchored, so the movement events on the two sides are not continuous.",
        "Windows crosses a seam even across a gap; macOS requires contiguous edges and otherwise moves the pointer diagonally.",
        "A page summing movement deltas across a seam records a discontinuity the hand never made, and `event.timeStamp` shows whether it was a delay or a jump.",
      ],
    },
    {
      heading: "How to tell which screen a page is on",
      paragraphs: [
        "Mostly it cannot, and the API surface reflects that honestly. `window.screen` is available in every browser, but it describes the whole virtual desktop rather than the individual panels, and no widely supported API enumerates the displays or reports their size, their density or their arrangement.",
        "There is one thing a page can genuinely observe: the scale factor of the display its window is on. `window.devicePixelRatio` changes when the window is dragged onto a panel with a different scale factor, and the change can be caught with `window.matchMedia`. The `resolution` media feature takes a value in `dppx`, the dots per CSS pixel, and `devicePixelRatio` is exactly that figure.",
        "`window.matchMedia` with the feature `(resolution: ${window.devicePixelRatio}dppx)` matches for as long as the ratio is unchanged, and stops matching the moment the window crosses onto a panel with a different scale factor. The page then re-reads `window.devicePixelRatio` and re-renders, which is how a page adapts to a display it has been dragged onto without asking for any permission.",
      ],
      bullets: [
        "`window.devicePixelRatio` changes when a window is dragged onto a display with a different scale factor.",
        "A `resolution` media query built at the current ratio fires a change event when that ratio moves.",
        "`getScreenDetails()` would report per-screen detail, but it is experimental, Chromium-only and permission-gated.",
      ],
    },
    {
      heading: "Common arrangements and what they break",
      paragraphs: [
        "A laptop with an external display at a different scale factor is the most common configuration and generates most of the reports. The panels are set to different ratios, so the logical resolution of the desktop changes across the seam, `devicePixelRatio` changes as the window moves, and a page that captured its figures at one ratio is wrong at the other.",
        "Two displays of different physical sizes used as one large desktop break the idea that a figure measured on one half applies to the other. The same hand movement produces the same number of device pixels on both panels, but each panel has its own pixel density, so the pointer crosses a very different distance per centimetre on each half.",
        "A display turned to portrait changes the geometry of the virtual desktop without changing anything about the input hardware: the top edge becomes a side edge, so the pointer is clipped against a different border. A docking station that re-enumerates the displays can undo a careful arrangement as well, changing the primary display and the scale settings, and with them the origin of the virtual desktop.",
      ],
      bullets: [
        "Laptop plus external display at different scale factors: the ratio changes as the window moves, and older applications are bitmap-scaled.",
        "Two displays of different sizes: the same gesture covers a different fraction of each panel.",
        "A portrait panel changes which edge the pointer is clipped at and how far a horizontal flick travels.",
      ],
    },
    {
      heading: "What to check when something looks wrong",
      paragraphs: [
        "Start with the scale factors, because they explain more complaints than anything else. If the two panels are set differently, the pointer covers a different number of CSS pixels on each side of the seam, and that alone accounts for a report that the mouse behaves differently over there.",
        "Then check the arrangement and the primary display. The origin of the virtual desktop is the top-left of the primary panel, so changing which panel is primary moves every `screenX` and `screenY` value in the system. An arrangement that no longer matches the physical position of the monitors is the usual reason the pointer refuses to go where you expect.",
        "After that, test the acceleration rather than assuming it. If the pointer is wrong on one panel and right on the other, and both are at the same scale factor, scaling cannot be the cause and the operating system's pointer settings are the next thing to compare. Our pointer acceleration article covers that in more detail.",
        "Finally, establish whether the fault is in the display configuration at all. If every other application behaves correctly on both panels, the problem is in the one application. The button test on this site counts the events that reached the page, and a count that stays regular across a seam tells you the event stream is intact.",
      ],
      bullets: [
        "Compare the scale factors on the two panels first; a mismatch accounts for a change in the pointer's speed.",
        "Check the arrangement and which panel is primary, because the origin of the virtual desktop moves when the primary changes.",
        "Repeat the same gesture on both panels at the same scale factor before blaming the mouse.",
      ],
    },
  ],
  faqs: [
    {
      question: "Why does my cursor not reach the edge of my second monitor?",
      answer:
        "Because macOS only lets the pointer cross into a neighbouring display along a contiguous edge, so if the two panels are not aligned in the arrangement the cursor stops at the boundary and reaches the other panel diagonally instead. Windows crosses the gap freely. Either way, making the arrangement in the display settings match the physical position of the monitors fixes it.",
    },
    {
      question: "Does a scaled display change the speed of my mouse?",
      answer:
        "Not physically. The operating system's acceleration curve and sensitivity still move the cursor the same distance across the glass. What changes is the unit the page reads: a CSS pixel covers more of the panel at a higher scale factor, so the same gesture produces fewer CSS pixels, and a diagnostic reading pixels will look like the mouse has slowed down.",
    },
    {
      question: "Why does a web page look zoomed in on one monitor and normal on the other?",
      answer:
        "Because each display has its own scale factor and the browser renders the page against whichever one the window is on. `devicePixelRatio` changes as the window crosses between them, and the page re-lays-out at the new ratio. Older applications that are not per-monitor aware are bitmap-scaled by the system instead, which is the blurrier version of the same effect.",
    },
    {
      question: "Can a web page tell which monitor it is on?",
      answer:
        "Only very roughly. `window.screen` describes the whole virtual desktop rather than the individual panels, and no widely supported API enumerates them. The one usable signal is `devicePixelRatio`, which identifies the scale factor the window is on, and a `resolution` media query detects when that changes. Two displays at the same scale remain indistinguishable.",
    },
    {
      question: "Do two monitors cause lag or a lower polling rate?",
      answer:
        "No. The number and timing of the movement events the browser delivers are unaffected by how many displays are attached. What changes is the mapping of those events onto the screen: the cursor is clipped and re-anchored at a seam, so a page summing movement deltas across that boundary records a discontinuity that the hand never made.",
    },
    {
      question: "Why does the cursor skip or stall at the seam between two displays?",
      answer:
        "The cursor is clipped against the boundary and re-anchored on the far side, and where the two panels have different scale factors the mapping no longer lines up, so the pointer appears to jump or pause. Windows and macOS handle the boundary differently, with macOS requiring the edges to line up before the pointer can cross at all.",
    },
  ],
  toolSlug: "mouse-test",
};
