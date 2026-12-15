import type { BlogPost } from "../../types";

export const rolloverGhostingAndKeyRepeat: BlogPost = {
  slug: "rollover-ghosting-and-key-repeat",
  title: "Rollover, ghosting and key repeat: how to read a keyboard test",
  metaTitle: "Rollover, Ghosting and Key Repeat: How to Read a Keyboard Test",
  metaDescription:
    "What a browser keyboard test can and cannot tell you about rollover, ghosting, stuck modifiers and key repeat, and how to trace a dropped key combination.",
  excerpt:
    "Two keys that work together on one keyboard fail on another, and nothing on screen says why. The answer is usually in the matrix, and a browser can show you part of it.",
  readTime: "10 min read",
  dateLabel: "15 December 2026",
  publishedAt: "2026-12-15",
  lead: "A keyboard can be perfect on every key and still fail the one combination you rely on. The reason sits in a grid of wires and a controller with a fixed number of slots, and almost none of it is visible to the person typing. This guide covers what the keyboard test on this site measures, what it can only infer, and how to tell a hardware limit from a software feature or an unfocused page.",
  sections: [
    {
      heading: "What the keyboard tester listens for",
      paragraphs: [
        "The tester listens for two events on the window: keydown, when a key goes down, and keyup, when it comes back up. The older keypress event is deprecated and does not fire for keys that produce no character, so most pages use the other two.",
        "Each event carries two identifiers that answer different questions. event.code names the physical key: the position on the board, independent of layout, so the letter A is always KeyA, the left shift always ShiftLeft and the up arrow always ArrowUp. event.key names what the key produced: the character your layout and modifier state make of it.",
        "For identifying a physical key, event.code is the right one to use: a key that fails on every layout is the same physical key, and event.key changes with the layout and modifier state. The tester reports the two separately, because a wrong character from the right key points at a modifier state, not a broken switch.",
        "A page usually batches its redraw into a requestAnimationFrame callback rather than repainting on every event.",
      ],
      bullets: [
        "event.code is the physical position: KeyA, ShiftLeft, ArrowUp.",
        "event.key is the produced value: a, A, 1, Shift, ArrowUp.",
        "event.location: 1 for the left key, 2 for the right one, 3 for the keypad.",
        "event.isComposing is true while an input method assembles a character.",
      ],
    },
    {
      heading: "Rollover: how many keys at once",
      paragraphs: [
        "Rollover is the number of keys a keyboard can register at the same time. The term comes from the days when pressing a key while another was already down was called rollover, and whether you got the second character depended on the hardware.",
        "The levels are 1KRO, where one key at a time is all the board will report; 6KRO, the classic PC matrix limit, where six keys register and the seventh is lost; and NKRO, where every key down is reported. The limit has an electrical cause: the boot report format used by PC keyboards has six keycode slots, while NKRO uses a different format carrying a bitmap of every key.",
        "The symptom when you exceed the limit is unhelpful. The extra key is simply not reported, or a held modifier is dropped, and the keys already down keep working. Nothing on screen tells you why. The rollover tab asks you to hold a set of highlighted keys at once and reports how many registered, so a missing target marks the limit for that combination. The page infers this only from the events it receives; a key could equally have been swallowed by an application.",
      ],
      bullets: [
        "1KRO: while one key is held, a second key produces nothing at all.",
        "6KRO: six keys register, the seventh is discarded without any report.",
        "NKRO: every key down is reported, with modifiers held in a separate byte.",
      ],
    },
    {
      heading: "Ghosting, and the difference between ghosting and rollover",
      paragraphs: [
        "Ghosting is the keyboard reporting a key you did not press. Hold Ctrl plus a row of letter keys and a key you never touched lights up. The extra key appears only while several keys are held, and it disappears the moment you release one.",
        "The mechanism is crosstalk in the matrix. Several switches closed at once create current paths through the grid, and the controller can read an intersection as closed when the path to it runs through a different switch. That phantom intersection is the ghost, and no setting changes it.",
        "Ghosting and rollover are related but they are not the same failure. Rollover is a capacity question, how many keys can be reported at once. Ghosting is a correctness question, whether the set of reported keys matches the set you pressed.",
        "The browser sees only what the keyboard reports. A ghost arrives as a keydown for a key you did not press, with no marker saying it is a phantom, so it is indistinguishable from a genuine extra press. A rollover limit produces nothing at all, and the page cannot know a press was dropped.",
      ],
      bullets: [
        "Ghost: a keydown arrives for a key you did not press.",
        "Rollover limit: a keydown never arrives for a key you did press.",
        "Neither event carries a flag that distinguishes it from a deliberate press.",
      ],
    },
    {
      heading: "How modifiers change what you see",
      paragraphs: [
        "A modifier produces no character of its own, but it changes what the next key produces. Shift held with A gives event.key of A and event.code of KeyA, so the character moves while the physical key stays where it was.",
        "The two halves of a modifier pair are told apart by event.code, which reports ShiftLeft and ShiftRight, ControlLeft and ControlRight, and the same for Alt and Meta. event.key is simply Shift for both, which matters when only one side of a modifier fails.",
        "A stuck modifier is the other case to recognise. If Shift is held down, mechanically or because the operating system believes it is, every subsequent letter arrives capitalised. The KeyboardEvent.getModifierState method reads the current state of Shift, Control, Alt, Meta and CapsLock. This is why the tester reports the physical key and the character separately: the key tells you what to replace, the character what went wrong.",
      ],
      bullets: [
        "ShiftLeft and ShiftRight are different physical keys with the same event.key value.",
        "event.location gives the same distinction: 1 for the left-hand modifier, 2 for the right-hand one.",
        "getModifierState reports what the browser believes is held, independently of the tester.",
      ],
    },
    {
      heading: "Key repeat, and telling it apart from a stuck key",
      paragraphs: [
        "Key repeat is the operating system's job rather than the keyboard's. Hold a key down and the system waits a few hundred milliseconds, then generates keydown events at a chosen rate until release. Both settings live in the system keyboard preferences: Repeat delay and Repeat rate on Windows, Delay until repeat and Key repeat rate on macOS. The event.repeat property marks them: the first keydown has it false, each later one has it true, and one keyup arrives on release.",
        "A faulty switch is different. A bouncing contact sends whole keydown and keyup pairs in quick succession, and because a keyup arrived in between, each keydown has event.repeat of false, so the page sees a burst of unintended presses.",
        "A key physically held down is a third case: the keyboard sends one keydown and no keyup at all, and the auto-repeat timer keeps producing event.repeat of true keydowns until the key is freed. The key never leaves the held list, the clearest sign that it is stuck rather than held.",
        "A page cannot change any of this timing. The delay and the rate belong to the operating system and no web API alters them, so a page can only measure them, and event.timeStamp on the repeat keydowns gives you the rate in use.",
      ],
      bullets: [
        "First press: keydown with repeat false. Auto-repeat: keydown with repeat true. Release: one keyup.",
        "The tester counts a repeat when a keydown arrives for a key it already believes is held.",
      ],
    },
    {
      heading: "Focus, and why a key sometimes \"does nothing\"",
      paragraphs: [
        "Key events do not go to the window. They are dispatched to the element that has focus and then bubble up through the document, and document.activeElement names it. The tester listens on the window, so it catches events wherever focus sits in the page, but it still needs the browser to have focus: click another application and key events stop arriving, so the held list goes stale.",
        "Tab belongs to the browser. Its default action is to move focus to the next control, and the browser performs it after the keydown is dispatched, so the page sees the event but focus moves anyway unless it calls preventDefault. That is why the test asks you to click the panel first.",
        "Calling preventDefault on a keydown suppresses the default action for that key: inserting the character, moving focus with Tab, scrolling with the arrow keys, or opening a browser's find bar. An application can intercept the keys the browser leaves alone, but not what it claims for itself: Ctrl+T never reaches the page, and Alt+Tab never reaches the browser.",
        "tabIndex decides what the Tab key visits next. An element with a negative tabIndex can be focused programmatically but is skipped by the Tab sequence, while a tabIndex of zero puts it in the normal order.",
      ],
      bullets: [
        "document.activeElement is the element that received the key event.",
        "preventDefault suppresses the default action, including Tab's focus move.",
        "tabIndex controls what Tab reaches next; a negative value skips an element.",
      ],
    },
    {
      heading: "A procedure you can follow",
      paragraphs: [
        "Work through these steps in order, because each rules out a different layer. A stuck modifier makes a healthy keyboard look broken, and a page that was never focused makes a healthy keyboard look dead.",
        "When a combination fails, establish first that the page received the key, then that the modifier state was what you expected, and only then treat it as a hardware limit.",
      ],
      bullets: [
        "Press each key on its own, working across the board physically, not alphabetically.",
        "Test only the combinations you use, such as Ctrl+C or a movement combination in a game.",
        "Raise the rollover level until a target stops registering; the limit differs between combinations.",
        "Check the held list for a stuck modifier, and remember that sticky keys on Windows can be switched on by pressing Shift five times.",
        "Repeat the failing combination in a second application, then in the operating system's on-screen keyboard.",
        "Swap in a second keyboard on the same machine: a fault that follows the keyboard is the keyboard.",
      ],
    },
  ],
  faqs: [
    {
      question: "Is ghosting the same thing as rollover?",
      answer:
        "No. Rollover is a capacity: how many keys the keyboard can report at once. Ghosting is an accuracy problem: a key is reported that you never pressed. They share a cause in the matrix, so a rollover limit shows a key that never arrives, ghosting a key that arrives unbidden.",
    },
    {
      question: "Do wireless keyboards behave differently?",
      answer:
        "Once paired, a wireless keyboard reports through the same HID path as a wired one, so its rollover limit is a property of the keyboard, not of the connection. What changes is the failure mode: the link can drop or the receiver sleep, and keys pressed in that window are lost.",
    },
    {
      question: "Why does the Tab key not register in the tester?",
      answer:
        "The tester does record the press in its readout. What it cannot do is make Tab behave like an ordinary key, because browsers assign Tab to focus traversal: the default action moves focus to the next control, and it happens after the keydown is dispatched.",
    },
    {
      question: "Can a keyboard be repaired?",
      answer:
        "Sometimes, and it depends on the fault. A failed switch or a mechanism blocked by debris can often be fixed on a mechanical board by replacing the switch or cleaning under the cap. A limit on how many keys register at once is not repairable, since it comes from the controller.",
    },
    {
      question: "How do I tell a stuck key from ordinary key repeat?",
      answer:
        "Look at the repeat flag and at whether a keyup ever arrives. Ordinary repeat is one keydown with the flag false, then keydowns with the flag true, then a single keyup on release. A bouncing switch sends whole keydown and keyup pairs, each keydown with the flag false. A held-down key sends one keydown and no keyup.",
    },
    {
      question: "Can the test prove my keyboard is faulty?",
      answer:
        "No, and it is worth being precise about what it establishes. The test shows which key events reached the page: which physical keys were reported, how many were held at once, and whether repeats appeared. It cannot see the matrix or the firmware, and cannot tell a dropped key from a swallowed one.",
    },
  ],
  toolSlug: "keyboard-test",
};
