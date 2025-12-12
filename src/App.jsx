import React, { useEffect, useMemo, useRef, useState } from "react";

// COMP 3270 Mock Quiz – Live Web App (40 MCQ)
// - Real-time timer
// - One question at a time (like Moodle)
// - Flag questions
// - Progress + score after submit
// - Review mode with correct/incorrect + explanations

const QUESTIONS = [
  {
    id: 1,
    points: 0.5,
    text: "What layer of the OSI model does a router primarily operate at?",
    choices: ["Physical", "Data Link", "Network", "Transport"],
    answerIndex: 2,
    explain:
      "Routers make forwarding decisions using IP addresses, which is OSI Layer 3 (Network layer).",
  },
  {
    id: 2,
    points: 0.5,
    text: "Which IPv4 address is a private address?",
    choices: ["8.8.8.8", "172.20.5.10", "54.32.10.1", "1.1.1.1"],
    answerIndex: 1,
    explain:
      "172.16.0.0–172.31.255.255 is a private IPv4 range (RFC 1918). 172.20.5.10 falls inside it.",
  },
  {
    id: 3,
    points: 0.5,
    text: "How many bits are in an IPv6 address?",
    choices: ["32", "64", "128", "256"],
    answerIndex: 2,
    explain: "IPv6 addresses are 128 bits long (IPv4 is 32 bits).",
  },
  {
    id: 4,
    points: 0.5,
    text: "Which IPv6 address range is reserved for documentation purposes?",
    choices: ["FE80::/10", "FF00::/8", "2000::/3", "2001:DB8::/32"],
    answerIndex: 3,
    explain:
      "2001:DB8::/32 is reserved for examples/documentation so it won’t conflict with real networks.",
  },
  {
    id: 5,
    points: 0.5,
    text: "What is the primary purpose of NAT?",
    choices: ["Encrypt packets", "Translate IP addresses", "Assign MAC addresses", "Control routing metrics"],
    answerIndex: 1,
    explain:
      "NAT translates private (internal) addresses to a public address (and vice versa), enabling internet access.",
  },
  {
    id: 6,
    points: 0.5,
    text: "Which routing protocol uses hop count as its routing metric?",
    choices: ["OSPF", "EIGRP", "RIP", "IS-IS"],
    answerIndex: 2,
    explain:
      "RIP is a distance-vector protocol that uses hop count as its metric (max 15 hops).",
  },
  {
    id: 7,
    points: 0.5,
    text: "Which IP address type is not routable on the public internet?",
    choices: ["Public IP addresses", "IPv6 global addresses", "Dynamic IP addresses", "Private IP addresses"],
    answerIndex: 3,
    explain:
      "Private IPv4 ranges (RFC 1918) are not routable on the public internet; they’re meant for internal networks.",
  },
  {
    id: 8,
    points: 0.5,
    text: "What does Administrative Distance (AD) represent?",
    choices: ["Bandwidth cost", "Hop count", "Trustworthiness of routing information", "Packet delay"],
    answerIndex: 2,
    explain:
      "AD ranks the trust of route sources (protocols). Lower AD = more trusted (e.g., OSPF beats RIP).",
  },
  {
    id: 9,
    points: 0.5,
    text: "What is the IPv4 default route written as?",
    choices: ["255.255.255.0", "127.0.0.1", "0.0.0.0/0", "224.0.0.0"],
    answerIndex: 2,
    explain:
      "0.0.0.0/0 matches any destination and is used as the ‘last resort’ route.",
  },
  {
    id: 10,
    points: 0.5,
    text: "Which IPv6 address type is automatically assigned for local communication?",
    choices: ["Global unicast", "Multicast", "Link-local", "Anycast"],
    answerIndex: 2,
    explain:
      "IPv6 link-local addresses (FE80::/10) are auto-assigned for communication on the local link only.",
  },
  {
    id: 11,
    points: 0.5,
    text: "Which routing protocol is proprietary to Cisco?",
    choices: ["OSPF", "RIP", "EIGRP", "IS-IS"],
    answerIndex: 2,
    explain:
      "EIGRP was historically Cisco-proprietary and is commonly taught as Cisco’s hybrid routing protocol.",
  },
  {
    id: 12,
    points: 0.5,
    text: "Which routing protocol uses Dijkstra’s algorithm?",
    choices: ["RIP", "OSPF", "BGP", "IGRP"],
    answerIndex: 1,
    explain:
      "OSPF is link-state and uses SPF (Dijkstra) to compute shortest paths based on cost.",
  },
  {
    id: 13,
    points: 0.5,
    text: "What is the primary advantage of dynamic routing over static routing?",
    choices: ["Lower CPU usage", "Reduced bandwidth consumption", "Simplified configuration and maintenance", "Manual control over routes"],
    answerIndex: 2,
    explain:
      "Dynamic routing adapts automatically to topology changes, reducing manual route updates.",
  },
  {
    id: 14,
    points: 0.5,
    text: "Which routing protocol is commonly used in large service provider networks?",
    choices: ["RIP", "IS-IS", "EIGRP", "ARP"],
    answerIndex: 1,
    explain:
      "IS-IS is widely used by providers because it scales well and is efficient in large topologies.",
  },
  {
    id: 15,
    points: 0.5,
    text: "Which information is included in a routing table entry?",
    choices: ["Source MAC address", "Destination hostname", "Next-hop router IP address", "Application port number"],
    answerIndex: 2,
    explain:
      "A routing table typically stores destination network/prefix and the next-hop (or exit interface) to reach it.",
  },
  {
    id: 16,
    points: 0.5,
    text: "Which part of an IPv6 address identifies the network?",
    choices: ["Interface ID", "Subnet ID", "Global prefix", "Link-local prefix"],
    answerIndex: 2,
    explain:
      "The global prefix identifies the network portion (similar to the network part in IPv4).",
  },
  {
    id: 17,
    points: 0.5,
    text: "Which IPv6 address range is reserved for link-local unicast addresses?",
    choices: ["FF00::/8", "FE80::/10", "2001:DB8::/32", "2000::/3"],
    answerIndex: 1,
    explain:
      "FE80::/10 is link-local; it stays on the local link and is not routed.",
  },
  {
    id: 18,
    points: 0.5,
    text: "Which device forwards packets between different networks?",
    choices: ["Switch", "Router", "Hub", "Access Point"],
    answerIndex: 1,
    explain:
      "Routers forward packets between different IP networks; switches forward frames within a LAN.",
  },
  {
    id: 19,
    points: 0.5,
    text: "What type of routing protocol is OSPF?",
    choices: ["Distance vector", "Hybrid", "Path vector", "Link state"],
    answerIndex: 3,
    explain:
      "OSPF is link-state: routers share LSAs and compute shortest paths using SPF.",
  },
  {
    id: 20,
    points: 0.5,
    text: "Which routing protocol is used for inter-domain routing on the internet?",
    choices: ["RIP", "OSPF", "EIGRP", "BGP"],
    answerIndex: 3,
    explain:
      "BGP is the internet’s inter-domain (between autonomous systems) routing protocol.",
  },
  {
    id: 21,
    points: 0.5,
    text: "What is the purpose of Area 0 in OSPF?",
    choices: ["External routing", "Backbone connectivity", "Security enforcement", "Routing table storage"],
    answerIndex: 1,
    explain:
      "Area 0 is the OSPF backbone; other areas connect through it for inter-area routing.",
  },
  {
    id: 22,
    points: 0.5,
    text: "Which IPv4 class provides the largest private address range?",
    choices: ["Class A", "Class B", "Class C", "Class D"],
    answerIndex: 0,
    explain:
      "The 10.0.0.0/8 private range is Class A and is the largest of the RFC 1918 private blocks.",
  },
  {
    id: 23,
    points: 0.5,
    text: "What does NAT allow multiple internal devices to share?",
    choices: ["MAC address", "Default gateway", "Public IP address", "Subnet mask"],
    answerIndex: 2,
    explain:
      "With PAT (NAT overload), many internal devices share a single public IP using different ports.",
  },
  {
    id: 24,
    points: 0.5,
    text: "Which routing protocol periodically sends full routing tables?",
    choices: ["OSPF", "IS-IS", "RIP", "BGP"],
    answerIndex: 2,
    explain:
      "RIP sends periodic updates (classic distance-vector behavior).",
  },
  {
    id: 25,
    points: 0.5,
    text: "Which OSI layer is responsible for logical addressing?",
    choices: ["Data Link", "Network", "Transport", "Session"],
    answerIndex: 1,
    explain:
      "Logical addressing (IP) is handled at the Network layer (Layer 3).",
  },
  {
    id: 26,
    points: 0.5,
    text: "What is the maximum hop count allowed by RIP?",
    choices: ["10", "15", "16", "255"],
    answerIndex: 1,
    explain:
      "RIP allows up to 15 hops; 16 is considered unreachable.",
  },
  {
    id: 27,
    points: 0.5,
    text: "Which IPv6 address type sends packets to a group of nodes?",
    choices: ["Unicast", "Anycast", "Multicast", "Broadcast"],
    answerIndex: 2,
    explain:
      "IPv6 uses multicast for one-to-many; IPv6 does not use broadcast.",
  },
  {
    id: 28,
    points: 0.5,
    text: "What is a major disadvantage of static routing?",
    choices: ["Complex algorithms", "High bandwidth usage", "Manual updates required", "Slow convergence"],
    answerIndex: 2,
    explain:
      "Static routes must be added/changed manually and do not adapt automatically to topology changes.",
  },
  {
    id: 29,
    points: 0.5,
    text: "Which routing protocol is considered a hybrid protocol?",
    choices: ["RIP", "OSPF", "EIGRP", "IS-IS"],
    answerIndex: 2,
    explain:
      "EIGRP is commonly taught as hybrid (features of both distance-vector and link-state approaches).",
  },
  {
    id: 30,
    points: 0.5,
    text: "What does a router do when no specific route matches a destination?",
    choices: ["Drops the packet", "Uses ARP", "Uses the default route", "Broadcasts the packet"],
    answerIndex: 2,
    explain:
      "If a default route exists, it’s used as the exit path when no more specific route matches.",
  },
  {
    id: 31,
    points: 0.5,
    text: "Which routing metric measures link cost rather than hop count?",
    choices: ["Hop count", "Bandwidth", "Administrative Distance", "Port number"],
    answerIndex: 1,
    explain:
      "Link-state protocols compute path cost using metrics like bandwidth (and sometimes delay-derived cost).",
  },
  {
    id: 32,
    points: 0.5,
    text: "Which IPv6 address range is reserved for multicast traffic?",
    choices: ["FE80::/10", "FF00::/8", "2001:DB8::/32", "2000::/3"],
    answerIndex: 1,
    explain:
      "FF00::/8 is the IPv6 multicast range.",
  },
  {
    id: 33,
    points: 0.5,
    text: "Which routing protocol uses split horizon to prevent routing loops?",
    choices: ["OSPF", "IS-IS", "RIP", "BGP"],
    answerIndex: 2,
    explain:
      "Split horizon is a distance-vector loop-prevention technique (commonly associated with RIP).",
  },
  {
    id: 34,
    points: 0.5,
    text: "Which routing protocol exchanges link-state advertisements (LSAs)?",
    choices: ["RIP", "EIGRP", "OSPF", "BGP"],
    answerIndex: 2,
    explain:
      "OSPF routers flood LSAs to describe links; that’s the core of link-state routing.",
  },
  {
    id: 35,
    points: 0.5,
    text: "Which address uniquely identifies a device on a local network?",
    choices: ["IP address", "MAC address", "Port number", "Hostname"],
    answerIndex: 1,
    explain:
      "A MAC address identifies a network interface on the local link (Layer 2).",
  },
  {
    id: 36,
    points: 0.5,
    text: "Which routing protocol scales best in very large enterprise or ISP networks?",
    choices: ["RIP", "OSPF", "IS-IS", "IGRP"],
    answerIndex: 2,
    explain:
      "IS-IS is widely used at scale and is common in large provider environments.",
  },
  {
    id: 37,
    points: 0.5,
    text: "Which IPv4 address is reserved for loopback testing?",
    choices: ["0.0.0.0", "127.0.0.1", "255.255.255.255", "224.0.0.1"],
    answerIndex: 1,
    explain:
      "127.0.0.1 is the loopback address used to test the local TCP/IP stack.",
  },
  {
    id: 38,
    points: 0.5,
    text: "What is the primary role of ARP?",
    choices: ["Resolve IP address to MAC address", "Resolve MAC address to IP address", "Route packets between networks", "Encrypt network traffic"],
    answerIndex: 0,
    explain:
      "ARP maps an IPv4 address to a MAC address on the local network.",
  },
  {
    id: 39,
    points: 0.5,
    text: "Which routing protocol uses path attributes to select routes?",
    choices: ["OSPF", "RIP", "EIGRP", "BGP"],
    answerIndex: 3,
    explain:
      "BGP uses path attributes (like AS-PATH, LOCAL_PREF) to choose routes between autonomous systems.",
  },
  {
    id: 40,
    points: 0.5,
    text: "What happens when a route has a lower Administrative Distance?",
    choices: ["The route is ignored", "The route is preferred", "The metric is ignored", "The packet is dropped"],
    answerIndex: 1,
    explain:
      "Lower AD means the route source is more trusted, so that route is preferred when options exist.",
  },
];

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function computeResults(answers) {
  let score = 0;
  const details = QUESTIONS.map((q) => {
    const chosen = answers[q.id];
    const correct = chosen === q.answerIndex;
    if (correct) score += q.points;
    return { id: q.id, chosen, correct, correctIndex: q.answerIndex, points: q.points };
  });
  return { score, details, total: QUESTIONS.reduce((sum, q) => sum + q.points, 0) };
}

function Pill({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-rose-50 text-rose-700 border-rose-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone] || tones.slate}`}
    >
      {children}
    </span>
  );
}

function Choice({ letter, text, checked, onChange, disabled }) {
  return (
    <label
      className={`group flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition hover:bg-slate-50 ${
        checked ? "border-slate-900 bg-slate-50" : "border-slate-200"
      } ${disabled ? "cursor-not-allowed opacity-70" : ""}`}
    >
      <input
        type="radio"
        className="mt-1 h-4 w-4"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        name="choice"
      />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700">
            {letter}
          </span>
          <div className="text-sm font-medium text-slate-900">{text}</div>
        </div>
      </div>
    </label>
  );
}

export default function App() {
  const total = QUESTIONS.length;
  const [mode, setMode] = useState("intro"); // intro | quiz | review
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [id]: choiceIndex }
  const [flagged, setFlagged] = useState({}); // { [id]: true }
  const [submitted, setSubmitted] = useState(false);

  // timing
  const QUIZ_SECONDS = 20 * 60; // 20 minutes default
  const [secondsLeft, setSecondsLeft] = useState(QUIZ_SECONDS);
  const timerRef = useRef(null);

  const q = QUESTIONS[index];

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const flaggedCount = useMemo(() => Object.keys(flagged).length, [flagged]);

  const progressPct = useMemo(() => {
    return Math.round((answeredCount / total) * 100);
  }, [answeredCount, total]);

  const results = useMemo(() => computeResults(answers), [answers]);

  useEffect(() => {
    if (mode !== "quiz" || submitted) return;
    // start timer
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [mode, submitted]);

  useEffect(() => {
    if (mode !== "quiz" || submitted) return;
    if (secondsLeft <= 0) {
      // auto submit
      setSubmitted(true);
      setMode("review");
    }
  }, [secondsLeft, mode, submitted]);

  function startQuiz() {
    setMode("quiz");
    setIndex(0);
    setAnswers({});
    setFlagged({});
    setSubmitted(false);
    setSecondsLeft(QUIZ_SECONDS);
  }

  function toggleFlag(id) {
    setFlagged((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  }

  function setChoice(questionId, choiceIndex) {
    setAnswers((prev) => ({ ...prev, [questionId]: choiceIndex }));
  }

  function goTo(i) {
    setIndex(clamp(i, 0, total - 1));
  }

  function submitQuiz() {
    setSubmitted(true);
    setMode("review");
  }

  const timeTone = secondsLeft <= 60 ? "red" : secondsLeft <= 5 * 60 ? "amber" : "blue";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-500">COMP 3270</div>
            <h1 className="text-2xl font-bold tracking-tight">Mock Quiz – Routing & IP (40 MCQ)</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              <Pill tone="slate">40 questions</Pill>
              <Pill tone="slate">0.5 marks each</Pill>
              <Pill tone="slate">Total 20 marks</Pill>
              {mode === "quiz" && !submitted ? (
                <Pill tone={timeTone}>Time left: {formatTime(secondsLeft)}</Pill>
              ) : null}
              {mode === "review" ? (
                <Pill tone="green">
                  Score: {results.score.toFixed(1)} / {results.total.toFixed(1)}
                </Pill>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {mode !== "quiz" ? (
              <button
                onClick={startQuiz}
                className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
              >
                Start Quiz
              </button>
            ) : null}
            {mode === "quiz" && !submitted ? (
              <button
                onClick={submitQuiz}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50"
              >
                Submit
              </button>
            ) : null}
            {mode === "review" ? (
              <button
                onClick={startQuiz}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50"
              >
                Retry
              </button>
            ) : null}
          </div>
        </header>

        {mode === "intro" ? (
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold">How this works</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
                <li>One question at a time, like Moodle/Blackboard.</li>
                <li>Use the left panel to jump to any question.</li>
                <li>Flag questions you want to revisit.</li>
                <li>When you submit (or time runs out), you’ll see full review + explanations.</li>
              </ul>
              <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                <div className="font-semibold">Timing</div>
                <div className="mt-1">Default is 20 minutes for 40 questions.</div>
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-500">Quick stats</h3>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Questions</span>
                  <span className="font-semibold">{total}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Marks per Q</span>
                  <span className="font-semibold">0.5</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Total marks</span>
                  <span className="font-semibold">20</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {mode !== "intro" ? (
          <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
            {/* Sidebar */}
            <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold">Quiz navigation</div>
                <Pill tone="blue">{progressPct}%</Pill>
              </div>

              <div className="mt-3 text-xs text-slate-600">
                Answered: <span className="font-semibold">{answeredCount}</span> / {total} · Flagged:{" "}
                <span className="font-semibold">{flaggedCount}</span>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-slate-900"
                  style={{ width: `${progressPct}%` }}
                  aria-label="Progress"
                />
              </div>

              <div className="mt-5 grid grid-cols-8 gap-2">
                {QUESTIONS.map((qq, i) => {
                  const isActive = i === index;
                  const isAnswered = answers[qq.id] !== undefined;
                  const isFlagged = !!flagged[qq.id];

                  let cls = "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
                  if (isAnswered) cls = "border-slate-900 bg-slate-900 text-white hover:bg-slate-800";
                  if (mode === "review") {
                    const chosen = answers[qq.id];
                    const correct = chosen === qq.answerIndex;
                    cls = correct
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      : "border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100";
                  }

                  return (
                    <button
                      key={qq.id}
                      onClick={() => goTo(i)}
                      className={`relative flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-semibold transition ${
                        isActive ? "ring-2 ring-slate-300" : ""
                      } ${cls}`}
                      aria-label={`Go to question ${qq.id}`}
                    >
                      {qq.id}
                      {isFlagged ? (
                        <span className="absolute -right-1 -top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[10px] font-black text-amber-950">
                          !
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => goTo(index - 1)}
                  className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => goTo(index + 1)}
                  className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
                >
                  Next
                </button>
              </div>

              {mode === "quiz" && !submitted ? (
                <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs text-slate-700">
                  Tip: Flag tough questions and come back before you submit.
                </div>
              ) : null}
            </aside>

            {/* Main */}
            <main className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-500">Question {q.id} of {total}</div>
                  <div className="mt-1 text-lg font-bold leading-snug">{q.text}</div>
                </div>

                <div className="flex items-center gap-2">
                  <Pill tone="slate">{q.points} mark</Pill>
                  <button
                    onClick={() => toggleFlag(q.id)}
                    className={`rounded-2xl border px-4 py-2 text-sm font-semibold shadow-sm transition ${
                      flagged[q.id]
                        ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                        : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    {flagged[q.id] ? "Flagged" : "Flag"}
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {q.choices.map((c, i) => (
                  <Choice
                    key={i}
                    letter={String.fromCharCode(65 + i)}
                    text={c}
                    checked={answers[q.id] === i}
                    onChange={() => setChoice(q.id, i)}
                    disabled={mode === "review"}
                  />
                ))}
              </div>

              {/* Review block */}
              {mode === "review" ? (
                <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  {answers[q.id] === undefined ? (
                    <div className="text-sm font-semibold text-rose-700">Not answered.</div>
                  ) : answers[q.id] === q.answerIndex ? (
                    <div className="text-sm font-semibold text-emerald-700">Correct.</div>
                  ) : (
                    <div className="text-sm font-semibold text-rose-700">Incorrect.</div>
                  )}

                  <div className="mt-3 grid gap-2 text-sm text-slate-800">
                    <div>
                      <span className="font-semibold">Your answer:</span>{" "}
                      {answers[q.id] === undefined
                        ? "(none)"
                        : `${String.fromCharCode(65 + answers[q.id])}. ${q.choices[answers[q.id]]}`}
                    </div>
                    <div>
                      <span className="font-semibold">Correct answer:</span>{" "}
                      {`${String.fromCharCode(65 + q.answerIndex)}. ${q.choices[q.answerIndex]}`}
                    </div>
                    <div className="mt-2 rounded-2xl bg-white p-4 text-slate-700">
                      <div className="text-xs font-semibold text-slate-500">Explanation</div>
                      <div className="mt-1">{q.explain}</div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => goTo(index - 1)}
                    className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold hover:bg-slate-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => goTo(index + 1)}
                    className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    Next
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {mode === "quiz" && !submitted ? (
                    <>
                      <button
                        onClick={() => setAnswers((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        })}
                        className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold hover:bg-slate-50"
                      >
                        Clear
                      </button>
                      <button
                        onClick={submitQuiz}
                        className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold hover:bg-slate-50"
                      >
                        Submit Quiz
                      </button>
                    </>
                  ) : null}

                  {mode === "review" ? (
                    <button
                      onClick={startQuiz}
                      className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold hover:bg-slate-50"
                    >
                      Retry Quiz
                    </button>
                  ) : null}
                </div>
              </div>

              {mode === "review" ? (
                <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold">Results</div>
                      <div className="mt-1 text-sm text-slate-600">
                        Score: <span className="font-semibold">{results.score.toFixed(1)}</span> / {results.total.toFixed(1)} ·
                        Answered: <span className="font-semibold">{answeredCount}</span> / {total}
                      </div>
                    </div>
                    <Pill tone="green">{Math.round((results.score / results.total) * 100)}%</Pill>
                  </div>

                  <div className="mt-4 grid gap-2 text-sm">
                    <div className="text-slate-700">
                      Want it to feel even more like Moodle? Next tweak: show “Not yet answered / Answered / Incorrect / Correct”
                      states on the navigation buttons.
                    </div>
                  </div>
                </div>
              ) : null}
            </main>
          </div>
        ) : null}

        <footer className="mt-10 text-xs text-slate-500">
          Built for your COMP 3270 practice. You can copy/paste this into any React + Tailwind setup.
        </footer>
      </div>
    </div>
  );
}
