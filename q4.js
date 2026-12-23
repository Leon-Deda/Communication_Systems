/* Lecture 8 (+PS8) and Lecture 9 (+PS9): oral-exam style */
const phasePlot = (kind) => {
  // illustrative sketches of the phase-estimate traces of the lecture plots
  if (kind === "conv") {
    return curve({ xmin: 0, xmax: 1, ymin: -1.3, ymax: 0.2,
      fns: [{ f: (t) => -(1 - Math.exp(-4 * t)), col: "#2b6cb0", label: "A" }, { f: (t) => -(1 - Math.exp(-12 * t)), col: "#c05621", label: "B" }],
      xticks: [[0, "0"], [0.5, "0.5"], [1, "1 s"]], yticks: [[0, "0"], [-1, "−1"]], note: "phase estimate θ over time (sketch of the lecture plots, true φ = −1 rad)" });
  }
  return curve({ xmin: 0, xmax: 1, ymin: -8, ymax: 1,
    fns: [{ f: (t) => -7 * t, col: "#c05621", label: "θ[n]" }],
    xticks: [[0, "0"], [0.5, "0.5"], [1, "1 s"]], yticks: [[0, "0"], [-4, "−4"], [-8, "−8"]], note: "PLL output θ with frequency offset γ ≠ 0 (sketch)" });
};

const eyePlot = (w, title) => {
  // overlay of 4-PAM traces, 2 symbols wide, Hamming pulse of width w·T
  const W = 250, H = 150, X0 = 15, Y0 = 75, SX = 220, S = 30;
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return [-3, -1, 1, 3][seed % 4]; };
  const N = 40, sym = Array.from({ length: N }, rnd), K = 12;
  const p = (t) => (t < 0 || t > w ? 0 : 0.54 - 0.46 * Math.cos((2 * Math.PI * t) / w));
  const val = (t) => sym.reduce((a, s, k) => a + s * p(t - k), 0);
  let mx = 0;
  for (let m = 6; m < N - 6; m++) for (let i = 0; i <= 40; i++) mx = Math.max(mx, Math.abs(val(m + w / 2 - 1 + (2 * i) / 40)));
  let s = `<line x1="${X0 + SX / 2}" y1="10" x2="${X0 + SX / 2}" y2="130" stroke="#ccc" stroke-dasharray="3"/>`;
  for (let m = 6; m < 6 + K * 2; m++) {
    let d = "";
    for (let i = 0; i <= 40; i++) d += (i ? "L" : "M") + (X0 + (SX * i) / 40).toFixed(1) + "," + (Y0 - (val(m + w / 2 - 1 + (2 * i) / 40) / mx) * S * 1.9).toFixed(1);
    s += `<path d="${d}" fill="none" stroke="#2b6cb0" stroke-opacity=".5"/>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="48%" xmlns="http://www.w3.org/2000/svg">${s}<text x="${W / 2}" y="${H - 6}" font-size="11" text-anchor="middle">${title}</text></svg>`;
};

const rcSpec = (beta) => (f) => {
  const a = Math.abs(f), f1 = 1 - beta, B = 1 + beta;
  if (a < f1) return 1;
  if (a > B) return 0;
  return 0.5 * (1 + Math.cos((Math.PI * (a - f1)) / (2 * beta)));
};

add("L8", [
  {
    t: "theory", src: "Lec 8 · Carrier synchronization / PS8",
    q: `<p>Explain in your own words why the receiver needs <b>carrier recovery</b>. What does a phase offset do, and what does a frequency offset do, to the downconverted signal?</p>`,
    a: `<p>The Rx oscillator is a separate device from the Tx oscillator, so relative to the Tx carrier it has a <b>phase offset φ</b> and a <b>frequency offset γ = f₀ − f<sub>c</sub></b>. We want to undo both.</p>
        ${ul("Phase offset φ attenuates the downconverted signal by <b>cos φ</b>.", "Frequency offset γ attenuates it by the <b>time-varying</b> factor <b>cos(2πγt)</b>.", "Goal: adaptive algorithms that track the (slow) variations and adjust the mixer sinusoid in the digital downconverter.")}`,
    kp: ["Separate Tx/Rx oscillators", "Phase offset: factor cos φ", "Freq offset: cos(2πγt)", "Adapt the mixer"]
  },
  {
    t: "theory", src: "Lec 8 · Carrier extraction / PS8 P1",
    q: `<p>A PAM signal with suppressed carrier has no spectral line at f<sub>c</sub>. <b>Why does a squarer followed by a narrow BPF</b> let us extract the carrier anyway? What comes out, and why is the BPF narrow?</p>`,
    a: `<p>Received: y(t) = x(t)cos(2πf<sub>c</sub>t + φ). <b>Squaring</b> gives y² = ½x²(1 + cos(4πf<sub>c</sub>t + 2φ)).</p>
        <p>Split x² = x²<sub>avg</sub> + x<sub>var</sub>(t): the constant x²<sub>avg</sub> now sits as a <b>sinusoid at 2f<sub>c</sub></b>. A <b>narrow BPF at 2f<sub>c</sub></b> (phase shift ψ) keeps it and rejects most of the x<sub>var</sub> part:</p>
        <p style="text-align:center">y<sub>p</sub>(t) ≈ ½ x²<sub>avg</sub> cos(4πf<sub>c</sub>t + 2φ + ψ)</p>
        <p>Why narrow: the BPF also passes some power of x<sub>var</sub> modulated to 2f<sub>c</sub>, which we neglect only if the BPF is narrow. Result: a sinusoid with <b>twice the frequency and twice the phase</b> of the carrier. (With a large carrier, as in PS8 (a),(b), the carrier is simply visible in the DFT; with suppressed carrier we need this preprocessing, PS8 (c).)</p>`,
    kp: ["Squarer creates line at 2f_c", "Narrow BPF at 2f_c", "y_p ≈ ½x²_avg cos(4πf_c t+2φ+ψ)", "Twice frequency & phase"]
  },
  {
    t: "exercise", src: "Lec 8 · Carrier extraction example",
    q: `<p>Received 4-PAM signal with f<sub>c</sub> = 1 kHz and φ = −1 rad (the lecture example). At which frequency do you put the BPF, and what phase does y<sub>p</sub> have (ignore ψ)? What if the BPF is made very wide?</p>`,
    a: `<ul><li>BPF centred at <b>2f<sub>c</sub> = 2 kHz</b> (lecture: 100 Hz passband).</li>
        <li>Phase of y<sub>p</sub> is <b>2φ + ψ = −2 rad + ψ</b>; the frequency is 2 kHz. The BPF's linear phase gives a constant phase shift ψ in time.</li>
        <li>Wide BPF: it also passes a larger fraction of the power of x<sub>var</sub>(t) modulated to 2f<sub>c</sub>. We neglected that only because the BPF is sufficiently narrow.</li></ul>`,
    kp: ["BPF at 2 kHz", "Phase 2φ + ψ = −2 rad + ψ", "ψ = constant shift from linear phase", "Narrow BPF to reject x_var"]
  },
  {
    t: "theory", src: "Lec 8 · Squared difference",
    q: `<p>Explain the idea of the <b>squared-difference</b> phase tracker in words: what is compared with what, why does minimising this make the receiver work, and why does it end up at φ + kπ rather than exactly φ? What if the step size µ is too large?</p>`,
    a: `<p>We compare y<sub>p</sub> (scaled by 2/x²<sub>avg</sub>) with a sinusoid built from the estimate θ:</p>
        <p style="text-align:center">J<sub>SD</sub>(θ) = ¼ avg{ ( (2/x²<sub>avg</sub>)·y<sub>p</sub>(nT<sub>s</sub>) − cos(4πf<sub>c</sub>nT<sub>s</sub> + 2θ + ψ) )² }</p>
        <p>It is minimal (≈ 0) at θ = φ. Algorithm: <b>steepest descent</b>, θ[k+1] = θ[k] − µ dJ<sub>SD</sub>/dθ.</p>
        <p>Because the cosine is periodic in 2θ, the minima are at <b>θ = φ + kπ</b>; so θ mod π is the phase offset. Which minimum we reach depends on θ[0]. Step size µ is a tuning ("voodoo") parameter: it sets how fast we descend; too large a step can overshoot the minimum and fail to converge (my inference, the lecture only says µ needs careful tuning).</p>`,
    kp: ["Squared error to estimated sinusoid", "Minimum at θ = φ", "Steepest descent with step µ", "Minima at φ + kπ"]
  },
  {
    t: "theory", src: "Lec 8 · PLL",
    q: `<p>Explain the <b>phase-locked loop</b> in your own words (board sketch): what does the mixer + LPF measure, why is the loop adjusted until that is maximal, and what does the LPF do?</p>`,
    a: `<p>Mix y<sub>p</sub> = g cos(4πf<sub>c</sub>nT<sub>s</sub> + 2φ + ψ) with the local sinusoid of phase 2θ + ψ. With cos x cos y = ½(cos(x−y) + cos(x+y)) and a <b>LPF</b> we keep <b>(g/2) cos(2φ − 2θ)</b>, which is maximal at φ − θ = kπ.</p>
        <p>So J<sub>PLL</sub> = ½ avg{y<sub>p</sub> cos(4πf<sub>c</sub>nT<sub>s</sub> + 2θ + ψ)} is maximised by <b>steepest ascent</b>:</p>
        <p style="text-align:center">θ[n+1] = θ[n] − µ·LPF{ y<sub>p</sub>(nT<sub>s</sub>) sin(4πf<sub>c</sub>nT<sub>s</sub> + 2θ[n]) }</p>
        <p>Idea: mixer + LPF is a phase detector, large when θ is aligned; the LPF removes the 8πf<sub>c</sub> mixing term. Diagram: y<sub>p</sub> × sin(oscillator) → LPF → gain −µ → accumulator Σ → θ[n] → oscillator (feedback). Most widely used carrier recovery scheme.</p>`,
    kp: ["Mix with local 2f_c sinusoid + LPF", "Maximise cos(2φ−2θ)", "θ[n+1] = θ[n] − µ LPF{y_p sin(…)}", "Feedback through oscillator"]
  },
  {
    t: "graph", src: "Lec 8 · SD vs PLL convergence",
    q: `<p>The plot shows two phase trackers converging to the true phase offset (φ = −1 rad), both started with θ[0] = 0. One is the squared difference, the other the PLL. <b>Which is which?</b> What happens with another θ[0]?</p>
        ${phasePlot("conv")}`,
    a: `<ul><li><b>A (slower) = squared difference, B (faster) = PLL</b>: lecture note: the PLL identifies φ = −1 faster than the squared-difference adaptor.</li>
        <li>Both converge to φ = −1 here because θ[0] = 0 is closest to this minimum.</li>
        <li>With another initial value they converge to <b>φ + kπ</b>, k ∈ ℤ (e.g. −1 + π), which is equally fine, since only the phase mod π matters.</li>
        <li>The result depends on the objective function, the step size µ and θ[0], which is why the lecture calls them "voodoo parameters".</li></ul>`,
    kp: ["PLL faster than SD", "Converge to φ = −1", "Other θ[0] → φ + kπ", "µ, θ[0] need tuning"]
  },
  {
    t: "theory", src: "Lec 8 · Costas loop",
    q: `<p>How does the <b>Costas loop</b> differ from the PLL, and why can it work without the squarer + BPF preprocessing in front?</p>`,
    a: `<p>The Costas loop does phase tracking <b>directly on the received signal</b> y = x cos(2πf<sub>c</sub>nT<sub>s</sub> + φ): the squarer is in the feedback path, so no separate preprocessing at 2f<sub>c</sub> is needed. Squaring makes the objective insensitive to the sign of x (the data).</p>
        <ul><li>Mix with cos(2πf<sub>c</sub>nT<sub>s</sub> + θ) and lowpass: LPF{y·cos(…)} ≈ LPF{x}·<b>cos(φ − θ)</b>.</li>
        <li>Objective J<sub>C</sub>(θ) = avg{(LPF{x}·cos(φ − θ))²}, maximised by steepest ascent, designed like the PLL.</li>
        <li>In the lecture example it converges to the phase offset as well.</li></ul>`,
    kp: ["Works directly on received y", "Squarer in feedback path", "LPF{y cos} ≈ LPF{x} cos(φ−θ)", "Steepest ascent like PLL"]
  },
  {
    t: "graph", src: "Lec 8 · Frequency offset and the PLL",
    q: `<p>With f<sub>c</sub> = 1000 Hz and Rx oscillator f₀ = 1001 Hz, the single PLL gives this phase estimate θ. <b>What is wrong?</b> What does it tell us about the offsets?</p>
        ${phasePlot("ramp")}`,
    a: `<ul><li>θ does <b>not settle</b>: it is a <b>straight line</b> (ramp) θ[n] = 2π(f<sub>c</sub> − f₀)nT<sub>s</sub> + β, with <b>slope ∝ γ</b> and intercept β depending on θ[0].</li>
        <li>Insight from the lecture: the PLL <b>tracks the carrier frequency offset but not the phase offset</b>. The ramp is the frequency offset; the intercept is not φ.</li>
        <li>Fix: a second PLL (dual PLL), see the next question.</li></ul>`,
    kp: ["θ is a ramp, not constant", "Slope ∝ γ = f₀ − f_c", "Tracks frequency, not phase", "Intercept β depends on θ[0]"]
  },
  {
    t: "theory", src: "Lec 8 · Dual PLL",
    q: `<p>Explain the <b>dual PLL</b> in your own words: why does one PLL fail with a frequency offset, and why does a second PLL fix the problem?</p>`,
    a: `<ul><li>One PLL alone only gives a ramp (frequency offset), never the phase. <b>First PLL</b> (step µ₁) outputs the ramp θ₁[n] = 2π(f<sub>c</sub> − f₀)nT<sub>s</sub> + β, i.e. frequency offset plus an arbitrary phase β.</li>
        <li>Its estimate θ₁ is <b>added to the feedback of the second PLL</b> (step µ₂), whose oscillator is sin(4πf₀nT<sub>s</sub> + 2θ₁ + 2θ₂) = sin(4πf<sub>c</sub>nT<sub>s</sub> + 2β + 2θ₂).</li>
        <li>The frequency is already right, so the second PLL only tracks the leftover phase: <b>θ₂ = φ − β</b>.</li>
        <li>Result: its oscillator is <b>frequency and phase aligned</b> with the preprocessed carrier, and can be used for downconversion.</li></ul>
        <p>Lecture example: f<sub>c</sub> = 1000 Hz, f₀ = 1001 Hz, φ = −1 rad: θ₁ ramps down, θ₂ settles to a constant, the error goes to ~0.</p>`,
    kp: ["PLL 1: frequency ramp", "θ₁ fed into PLL 2", "PLL 2: θ₂ = φ − β", "Oscillator aligned in f and φ"]
  },
  {
    t: "exercise", src: "Lec 8 · Frequency offset numbers",
    q: `<p>f<sub>c</sub> = 1000 Hz, f₀ = 1001 Hz. (a) What is γ? (b) When does the demodulated signal first vanish (factor cos(2πγt))? (c) How far does θ₁ ramp in 5 s? (d) The lecture calls µ and θ[0] "voodoo parameters": what does that mean?</p>`,
    a: `<ul><li>(a) γ = f₀ − f<sub>c</sub> = <b>1 Hz</b>.</li>
        <li>(b) cos(2π·1·t) = 0 at t = <b>0.25 s</b>, and again every 0.5 s: the signal fades periodically.</li>
        <li>(c) Slope 2π(f<sub>c</sub> − f₀) = −2π rad/s ⇒ over 5 s about <b>−31 rad</b> (the lecture plot of θ₁ falls to about −30).</li>
        <li>(d) The behaviour depends on the objective function, the step size µ and the initial value; nonlinear objectives resist analysis, so they need careful tuning, in practice by simulation.</li></ul>`,
    kp: ["γ = 1 Hz", "Zero at t = 0.25 s", "θ₁ slope −2π rad/s → ≈ −31 rad in 5 s", "µ, θ[0] tuned by simulation"]
  }
]);

add("L9", [
  {
    t: "theory", src: "Lec 9 · Pulse and message spectra",
    q: `<p>What determines the <b>bandwidth of a baseband PAM signal</b>? What happens if we make the pulse three symbols wide instead of one?</p>`,
    a: `<p>Impulse train w<sub>a</sub>(t) = Σ w[k]δ(t − kT) convolved with pulse p(t) gives x(t), so <b>X(f) = W<sub>a</sub>(f)P(f)</b>. The message spectrum is <b>no wider than the pulse spectrum</b>: X(f) cannot be nonzero where P(f) = 0.</p>
        <p>Lecture example (Hamming blip, 16 samples per symbol, T = 1 s, f<sub>N</sub> = 8 Hz): first zero at ≈ 0.3 f<sub>N</sub>. A <b>3T-wide</b> blip has a passband <b>3× narrower</b> (first zero at ≈ 0.1 f<sub>N</sub>): it <b>saves bandwidth</b>, but neighbouring pulses now overlap ⇒ <b>intersymbol interference</b>.</p>`,
    kp: ["X(f) = W_a(f)·P(f)", "Bandwidth set by the pulse", "3T-wide pulse: 3× narrower", "But causes ISI"]
  },
  {
    t: "graph", src: "Lec 9 · Eye diagram",
    q: `<p>What is an <b>eye diagram</b> and what do you read from it? Here are two (Hamming pulse of width T, and of width 5T). Which is which and which one would you accept?</p>
        <div>${eyePlot(1, "A")}${eyePlot(5, "B")}</div>`,
    a: `<p>Overlay of the signal in intervals <b>two symbols wide</b>. It exposes <b>broadband noise and ISI</b>. For correct quantization the <b>vertical (amplitude)</b> and <b>horizontal (timing)</b> margins must be large enough, i.e. the eyes open.</p>
        <ul><li><b>A = T-wide</b> pulse: no overlap, open eye, accepted.</li>
        <li><b>B = 5T-wide</b> pulse: strong ISI, eye fully closed, symbols can't be decided.</li></ul>
        <p>Lecture: T and 2T open, 3T partially closed, 5T fully closed. (Plots here are my own sketches of the same idea.)</p>`,
    kp: ["Overlay 2-symbol intervals", "Shows noise and ISI", "Need vertical and timing margin", "T, 2T open; 3T partial; 5T closed"]
  },
  {
    t: "theory", src: "Lec 9 · Nyquist pulse",
    q: `<p>What is a <b>Nyquist pulse</b>? Give two examples. Why is it interesting that it can be wider than the symbol width?</p>`,
    a: `<p>A pulse that is <b>zero at all sampling times kT + τ except one</b> (k = 0): p(kT + τ) = c for k = 0 and 0 for k ≠ 0. It creates <b>no ISI</b>, independent of its shape between the sampling times.</p>
        ${ul("<b>Rectangular pulse</b> on [0, T): with τ = T/2, p(T/2) = 1, p(kT + T/2) = 0 for k ≠ 0.", "<b>Sinc</b> pulse sinc(t/T): value 1 at t = 0 and sin(πk)/(πk) = 0 at the other kT.", "Raised cosine (next question).")}
        <p>A Nyquist pulse can be wider than T and then needs less bandwidth than a narrow pulse, yet stays ISI-free (the truncated 20T sinc has open eyes; a plain 3T Hamming blip does not).</p>`,
    kp: ["Zero at kT + τ except k = 0", "No ISI whatever the shape between", "Examples: rect, sinc, RC", "Wider but ISI-free = less bandwidth"]
  },
  {
    t: "graph", src: "Lec 9 · Raised cosine",
    q: `<p>Sketch the <b>raised-cosine spectrum</b> for roll-off β = 0, 0.5, 1. What is the bandwidth, and what is β = 0?</p>`,
    a: `<p>Scaled sinc with f₀ = 1/(2T). Flat for |f| < f₁ = f₀ − f<sub>Δ</sub>, cosine roll-off down to 0 at <b>B = (1 + β)f₀</b>, with f<sub>Δ</sub> = B − f₀.</p>
        ${curve({ xmin: -2.2, xmax: 2.2, ymin: 0, ymax: 1.1, fns: [{ f: rcSpec(0.0001), col: "#2b6cb0", label: "β = 0" }, { f: rcSpec(0.5), col: "#38a169", label: "β = 0.5" }, { f: rcSpec(1), col: "#c05621", label: "β = 1" }], xticks: [[-2, "−2f₀"], [-1, "−f₀"], [0, "0"], [1, "f₀"], [2, "2f₀"]], note: "P_RC(f), frequency in units of f₀" })}
        <p>β = 0: <b>sinc</b>, rectangular spectrum, B = f₀ (minimum bandwidth); β = 1: B = 2f₀. The raised cosine is a Nyquist pulse.</p>`,
    kp: ["Sinc scaled, f₀ = 1/(2T)", "B = (1+β)f₀, 0 ≤ β ≤ 1", "β = 0 → sinc, rect spectrum", "Larger β: wider band, smoother"]
  },
  {
    t: "exercise", src: "Lec 9 · Raised-cosine bandwidth",
    q: `<p>A system sends symbols with T = 1 ms. Using f₀ = 1/(2T): what bandwidth B does a raised cosine with β = 0, 0.5, 1 need?</p>`,
    a: `<p>f₀ = 1/(2·1 ms) = <b>500 Hz</b>, B = (1 + β)f₀:</p>
        ${ul("β = 0 (sinc): B = <b>500 Hz</b>", "β = 0.5: B = <b>750 Hz</b>", "β = 1: B = <b>1000 Hz</b>")}
        <p>Trade-off: bigger β means more bandwidth, but a smoother pulse; β = 0 is the narrowest.</p>`,
    kp: ["f₀ = 1/(2T) = 500 Hz", "B = (1+β)f₀", "500 / 750 / 1000 Hz", "β trades bandwidth for smoothness"]
  },
  {
    t: "theory", src: "Lec 9 · Nyquist criterion",
    q: `<p>State the <b>Nyquist criterion</b> <b>in words</b>: what must the spectrum of the pulse look like for no ISI, and why does that work? (Sketch a raised-cosine example.)</p>`,
    a: `<p>A pulse p(t) for symbol width T and f₀ = 1/T is ISI-free if its spectrum satisfies</p>
        <p style="text-align:center">Σ<sub>n</sub> P(f − nf₀) = T·p(0)</p>
        <p>i.e. the <b>shifted copies of P(f) add up to a constant</b> (in words: no ISI ⇔ the aliased copies of the spectrum overlap flat; the raised-cosine roll-off is symmetric so overlaps sum to a constant).</p>
        <p>Idea (proof): a sum of shifted spectra is P(f) convolved with an impulse train in frequency, whose inverse transform is an impulse train in time. So the sum equals the transform of p sampled at nT: T·Σ p(nT)e<sup>−j2πfnT</sup>. For a Nyquist pulse only n = 0 survives ⇒ T·p(0).</p>`,
    kp: ["Σ P(f − n f₀) = T·p(0)", "Shifted copies sum to a constant", "Frequency shifts ↔ sampling in time", "Only p(0) survives"]
  },
  {
    t: "theory", src: "Lec 9 · Matched filtering",
    q: `<p>Why is the receive filter chosen as a <b>matched filter</b>? What does it optimise, under which noise assumption, and why does "time-reversed pulse" make sense intuitively?</p>`,
    a: `<p>Setup: the only channel impairment is added broadband noise n(t). The receive filter h<sub>R</sub> gives y = h<sub>R</sub>∗g + h<sub>R</sub>∗n = v + w (signal + noise part).</p>
        <p>Objective: choose H<sub>R</sub>(f) to <b>maximise the SNR at the sampling time t = τ</b>, i.e. v²(τ)/P<sub>w</sub>.</p>
        <p>Result (white noise, flat PSD η, via Schwarz's inequality): H<sub>R</sub>(f) = k(G(f)e<sup>j2πfτ</sup>)<sup>*</sup>, i.e. <b>h<sub>R</sub>(t) = p(τ − t)</b>: the <b>time-reversed pulse</b>, scaled and shifted for causality (τ > T). Magnitude spectra of pulse and matched filter are equal.</p>`,
    kp: ["Maximise SNR at sampling time", "White noise only", "h_R(t) = p(τ − t), time reversal", "Equal magnitude spectra"]
  },
  {
    t: "theory", src: "Lec 9 · SRRC",
    q: `<p>Why do we use the <b>square-root raised cosine (SRRC)</b> at both transmitter and receiver? Is the SRRC a Nyquist pulse?</p>`,
    a: `<p>We want the pulse shaper <b>and</b> matched receive filter together to give a Nyquist pulse: p = g∗g, i.e. P(f) = G²(f), so <b>G(f) = √P(f)</b> with P the spectrum of a Nyquist pulse (raised cosine).</p>
        <ul><li>The <b>SRRC itself is not a Nyquist pulse</b> for β > 0 (sinc is the β = 0 case), and neither is the RC convolved with itself.</li>
        <li>But <b>SRRC convolved with itself is a Nyquist pulse</b> ⇒ output of the matched filter is <b>free of ISI</b> and <b>maximises SNR</b> for white noise.</li>
        <li>Smaller absolute bandwidth than other qualifying pulses such as square and sinc, so widely used.</li></ul>`,
    kp: ["G(f) = √P(f)", "SRRC alone not Nyquist (β > 0)", "SRRC∗SRRC is Nyquist", "ISI-free + max SNR, narrow band"]
  },
  {
    t: "mixed", src: "Lec 9 / PS9 P2 · What's wrong",
    q: `<p>A student uses a <b>raised-cosine</b> pulse in the transmitter and the <b>same raised cosine</b> as matched filter in the receiver. What's wrong? How do you fix it? (Hint: PS9 asks you to check this with the SRRC pulse.)</p>`,
    a: `<ul><li>The <b>overall pulse</b> is RC∗RC with spectrum P²(f), not P(f). The lecture notes that the raised cosine convolved with itself is <b>not</b> a Nyquist pulse ⇒ residual <b>ISI</b>, a partially closed eye.</li>
        <li><b>Fix:</b> use the <b>SRRC</b> at both ends (G = √P). Then g∗g has the raised-cosine spectrum and is a Nyquist pulse, ISI-free at the sampling times.</li>
        <li>The receive filter remains matched, which also keeps the noise SNR maximal.</li></ul>
        <p>PS9 check: plot several SRRC∗SRRC shifted by multiples of T and verify there is no ISI at the sampling times.</p>`,
    kp: ["RC∗RC not Nyquist ⇒ ISI", "Use SRRC at Tx and Rx", "SRRC∗SRRC = Nyquist", "Matched ⇒ max SNR"]
  },
  {
    t: "theory", src: "Lec 9 / PS9 P3 · Noise and eye",
    q: `<p>What happens to the eye diagram of a pulse-shaped signal when we <b>add broadband noise</b>? How does it differ from ISI? Which pulse gave open eyes in the lecture?</p>`,
    a: `<p>Both noise and ISI <b>close the eye</b>; the eye diagram exposes both (PS9 3c: add noise of variance v to the sinc-shaped signal and increase v).</p>
        <ul><li><b>Noise:</b> traces get fuzzy; the vertical (amplitude) margin shrinks; larger variance, smaller opening.</li>
        <li><b>ISI</b> (pulse wider than T and not Nyquist): the traces spread into several levels around the ideal symbol values; reduce it by choosing a Nyquist pulse.</li>
        <li>The <b>truncated sinc of width 20T</b> has zero crossings at kT and showed open eyes; T and 2T Hamming blips also open, 5T fully closed.</li></ul>`,
    kp: ["Noise and ISI both close the eye", "Noise: fuzzy, less amplitude margin", "ISI: traces spread by overlap", "Sinc 20T open eyes"]
  }
]);
