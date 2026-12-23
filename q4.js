/* Lecture 8 (+PS8) and Lecture 9 (+PS9) */
add("L8", [
  {
    t: "theory", src: "Lec 8 · Why carrier recovery",
    q: "Why do transmitter and receiver oscillators not agree, and what does each offset do to the demodulated signal?",
    a: `<p>The receiver’s oscillator is a separate, imperfect device (and the channel delay shifts the phase): relative to the Tx carrier it has a <b>frequency offset γ</b> and a <b>phase offset φ</b>.</p>
        ${ul("Phase offset φ: baseband signal scaled by <b>cos φ</b> (zero at φ = π/2).", "Frequency offset γ: scaled by the time-varying <b>cos(2πγt)</b>, vanishing periodically.")}
        <p>Carrier recovery estimates γ and φ from the received signal and adapts the mixer in the digital downconverter. Assumption in the lecture: slow time variation of the phase.</p>`,
    kp: ["Separate oscillators + channel delay", "cos φ scaling", "cos(2πγt) modulation", "Adapt the mixer"]
  },
  {
    t: "theory", src: "Lec 8 · Carrier extraction",
    q: "How can the carrier be extracted from a PAM signal with suppressed carrier? Derive the preprocessing (squarer + BPF).",
    a: `<p>Received <code>y(t) = x(t)cos(2πf<sub>c</sub>t + φ)</code>. Squaring: <code>y² = ½x²(1 + cos(4πf<sub>c</sub>t + 2φ))</code>. With x² = x²<sub>avg</sub> + x<sub>var</sub>(t) the term <code>½x²<sub>avg</sub>cos(4πf<sub>c</sub>t + 2φ)</code> is a <b>pure sinusoid at 2f<sub>c</sub> with phase 2φ</b> (the x² contains a DC part because squares are positive – that is why a carrier appears even though none was sent).</p>
        <p>A narrow BPF centred at 2f<sub>c</sub> (phase shift ψ) passes this line: <code>y<sub>p</sub>(t) ≈ ½x²<sub>avg</sub>cos(4πf<sub>c</sub>t + 2φ + ψ)</code>, rejecting most of x<sub>var</sub>. Block: <b>y(t) → (·)² → BPF(2f<sub>c</sub>) → y<sub>p</sub>(t)</b>.</p>`,
    kp: ["Squaring", "cos² = ½(1+cos 2x)", "Line at 2fc with phase 2φ", "Narrow BPF at 2fc"]
  },
  {
    t: "exercise", src: "Lec 8 / PS8 · P1 Carrier estimation",
    q: "A 4-PAM signal with f<sub>c</sub> = 1 kHz and φ = −1 rad is received. After squarer + BPF (2 kHz ± 50 Hz), the DFT of y<sub>p</sub> shows a peak. What frequency and phase do you read off, and how do you get f<sub>c</sub> and φ? What if the carrier were not suppressed (AM with large carrier, PS8 1a/b)?",
    a: `<p>Peak at <b>2 kHz = 2f<sub>c</sub></b> with phase <b>2φ + ψ = −2 + ψ</b> (ψ = known BPF phase shift in the passband, a constant for linear-phase filters).</p>
        <p>Therefore <b>f<sub>c</sub> = f<sub>peak</sub>/2 = 1 kHz</b> and <b>φ = (phase − ψ)/2 = −1 rad</b> (mod π, since the squarer loses the sign: φ and φ + π are indistinguishable).</p>
        <p><b>Large-carrier AM:</b> the carrier is already an impulse in the spectrum at f<sub>c</sub> (not 2f<sub>c</sub>) ⇒ DFT peak position = f<sub>c</sub> (changing f<sub>c</sub> moves the estimate freqL accordingly) and its phase = φ (changing phoff changes phaseL one-to-one). No squarer is needed.</p>`,
    kp: ["Peak at 2fc", "Phase = 2φ + ψ", "Divide by 2 (mod π)", "Large carrier: read fc, φ directly"]
  },
  {
    t: "theory", src: "Lec 8 · Squared-difference tracker",
    q: "Explain the phase tracker based on the squared difference: objective, update rule, and why the result is only defined modulo π.",
    a: `<p>Preprocessed signal y<sub>p</sub>(nT<sub>s</sub>) ≈ ½x²<sub>avg</sub>cos(4πf<sub>c</sub>nT<sub>s</sub> + 2φ + ψ). Receiver generates a sinusoid with phase estimate θ: <code>cos(4πf<sub>c</sub>nT<sub>s</sub> + 2θ + ψ)</code>.</p>
        <p><b>Objective:</b> <code>J<sub>SD</sub>(θ) = ¼avg{(y<sub>p</sub>·2/x²<sub>avg</sub> − cos(4πf<sub>c</sub>nT<sub>s</sub> + 2θ + ψ))²}</code> – minimal (≈ 0) at θ = φ. <b>Steepest descent:</b> <code>θ[k+1] = θ[k] − µ·avg{(2y<sub>p</sub>/x²<sub>avg</sub> − cos(…2θ[k]…))·sin(…2θ[k]…)}</code> (assume 2/x²<sub>avg</sub> ≈ 1 via AGC).</p>
        <p>Because cos(…+2θ) is periodic in θ with period π, minima occur at <b>θ = φ + kπ</b> ⇒ only θ mod π is determined. From θ[0] = 0 it converges to φ = −1; other initial values may converge to −1 + kπ.</p>`,
    kp: ["Compare yp with local sinusoid", "Minimum at θ = φ", "Steepest descent update", "Ambiguity kπ"]
  },
  {
    t: "theory", src: "Lec 8 · PLL",
    q: "Derive the phase-locked loop (PLL) objective and update rule. What does the LPF do?",
    a: `<p>Mix y<sub>p</sub> with the local sinusoid: <code>g cos(4πf<sub>c</sub>nT<sub>s</sub> + 2φ + ψ)·cos(4πf<sub>c</sub>nT<sub>s</sub> + 2θ + ψ) = (g/2)[cos(2φ − 2θ) + cos(8πf<sub>c</sub>nT<sub>s</sub> + 2φ + 2θ + 2ψ)]</code>.</p>
        <p>The <b>LPF removes the 4f<sub>c</sub> term</b>, leaving cos(2φ − 2θ), maximal at φ − θ = kπ. Objective (maximise): <code>J<sub>PLL</sub> = ½avg{y<sub>p</sub>cos(…2θ…)} ≈ ½LPF{…}</code>. Steepest ascent with derivative −LPF{y<sub>p</sub> sin(…)}:</p>
        <p><code>θ[k+1] = θ[k] − µ·LPF{ y<sub>p</sub>(nT<sub>s</sub>)·sin(4πf<sub>c</sub>nT<sub>s</sub> + 2θ[k] + ψ) }</code></p>
        <p>Block: y<sub>p</sub> × sin(oscillator with θ[n]) → LPF → gain −µ → accumulator → θ[n] (feeds back to the oscillator). Converges faster than the squared-difference method.</p>`,
    kp: ["Mix and LPF → cos(2φ−2θ)", "Ascent", "θ ← θ − µ LPF{yp sin(...)}", "Feedback loop through oscillator"]
  },
  {
    t: "theory", src: "Lec 8 · Costas loop",
    q: "How does the Costas loop differ from the PLL?",
    a: `<p>PLL works on the <b>preprocessed</b> signal (squarer + BPF at 2f<sub>c</sub>). The <b>Costas loop operates directly on the received signal</b>: the oscillator generates cos(2πf<sub>c</sub>nT<sub>s</sub> + θ); mixing y = x cos(2πf<sub>c</sub>nT<sub>s</sub> + φ) gives x·[cos(φ−θ) + cos(4πf<sub>c</sub>nT<sub>s</sub> + φ + θ)], the LPF leaves <code>LPF{x}·cos(φ−θ)</code>.</p>
        <p>Objective <code>J<sub>C</sub>(θ) = avg{(LPF{x}cos(φ−θ))²}</code>: squaring happens on the feedback path (squaring removes the sign ambiguity of x), the steepest-ascent update is analogous to the PLL. Maximum at θ = φ (+ kπ).</p>`,
    kp: ["No preprocessing BPF", "Mix with cos(2πfc n Ts + θ), LPF", "Square in feedback", "Same type of ascent"]
  },
  {
    t: "theory", src: "Lec 8 · Frequency offset tracking",
    q: "What does the PLL do if the receiver oscillator has a frequency offset γ?",
    a: `<p>With the receiver at f₀ = f<sub>c</sub> + γ the mixer output is x·cos(2π(f<sub>c</sub> − f₀)nT<sub>s</sub> + φ − θ). Perfect recovery needs <code>θ[n] = 2π(f<sub>c</sub> − f₀)nT<sub>s</sub> + φ</code> – a <b>ramp</b>.</p>
        <p>The PLL (single) converges to <code>θ[n] = 2π(f<sub>c</sub> − f₀)nT<sub>s</sub> + β</code>: it produces a <b>line with slope ∝ γ</b> (intercept β depends on θ[0]). Insight: <b>the PLL tracks the frequency offset (slope) but not the phase offset</b> – it is “locked” to the carrier in frequency.</p>`,
    kp: ["θ ramps linearly", "Slope ∝ γ", "Single PLL: frequency tracked, phase not"]
  },
  {
    t: "graph", src: "Lec 8 · Dual PLL",
    q: "Explain the dual-PLL structure for tracking both frequency and phase and the meaning of θ₁, θ₂ and θ₁ + θ₂.",
    a: `<p>PLL 1 tracks the <b>frequency offset</b>: its estimate θ₁[n] = 2π(f<sub>c</sub> − f₀)nT<sub>s</sub> + β is a ramp. Its phase is <b>added into the oscillator of PLL 2</b>: sin(4πf₀nT<sub>s</sub> + 2θ₁[n] + 2θ₂[n]) = sin(4πf<sub>c</sub>nT<sub>s</sub> + 2β + 2θ₂[n]) – the frequency error is removed, so PLL 2 only sees a constant phase error and converges to <b>θ₂ = φ − β</b> (a constant).</p>
        <p>The oscillator of PLL 2 is then <b>frequency- and phase-aligned</b> with the carrier of the preprocessed signal ⇒ used for downconversion (dualplls.m: f<sub>c</sub> = 1000, f₀ = 1001, φ = −1: θ₁ ramps, θ₂ settles, error y<sub>p</sub> − estimate → 0).</p>`,
    kp: ["PLL1 = frequency (ramp)", "Added to PLL2 oscillator", "PLL2 = residual constant phase", "θ1+θ2 aligns oscillator"]
  },
  {
    t: "exercise", src: "Lec 8 · Numbers",
    q: "Transmitter f<sub>c</sub> = 1000 Hz, receiver f₀ = 1001 Hz. At what rate does the phase estimate θ₁ ramp? Squared-difference tracker with true φ = −1 rad: to what value does it converge from θ[0] = 0, from θ[0] = 3?",
    a: `<p>θ₁[n] = 2π(f<sub>c</sub> − f₀)nT<sub>s</sub> + β = −2π·1 Hz·nT<sub>s</sub> + β: a ramp of <b>−2π rad per second</b> (−2π/f<sub>s</sub> per sample), i.e. one full phase cycle per second in the opposite direction of the offset.</p>
        <p>The tracker converges to φ + kπ: from 0 it goes to the nearest minimum <b>−1</b>; from 3 the nearest is −1 + π = <b>2.14</b> (a phase estimate that is equally valid mod π, but then the polarity of the demodulated signal is inverted).</p>`,
    kp: ["Slope −2π·Δf", "Converges to φ + kπ", "Nearest minimum"]
  },
  {
    t: "theory", src: "Lec 8 · Comparison",
    q: "Compare squared-difference tracker, PLL and Costas loop (what signal, objective, speed).",
    a: tbl(["Method", "Works on", "Objective", "Remark"], [
      ["Squared difference", "preprocessed y<sub>p</sub>", "minimise ¼avg{(y<sub>p</sub> − cos(·+2θ))²}", "slowest; needs known amplitude (AGC)"],
      ["PLL", "preprocessed y<sub>p</sub>", "maximise ½avg{y<sub>p</sub>cos(·+2θ)}", "most widely used; faster; tracks frequency offset as a ramp"],
      ["Costas", "received signal y directly", "maximise avg{(LPF{y cos(·+θ)})²}", "no squarer/BPF at 2f<sub>c</sub>; squaring in feedback"]
    ]) + "<p>All are steepest ascent/descent adaptive algorithms for slowly varying phase (assumes γ = 0, then extended by the dual PLL).</p>",
    kp: ["SD min, PLL/Costas max", "PLL on preprocessed signal", "Costas on raw signal"]
  },
  {
    t: "theory", src: "Lec 8 · Voodoo parameters",
    q: "What are the practical problems of adaptive carrier recovery algorithms?",
    a: ul("Convergence depends critically on the <b>choice of objective function</b>.", "Nonlinear objectives resist mathematical analysis – simulation is the second-best tool.", "Algorithm parameters – <b>initial value θ[0] and step size µ</b> – are “voodoo parameters” that need careful tuning (too large µ: jitter/instability; too small: slow acquisition).", "Multiple minima (θ + kπ) ⇒ phase ambiguity; resolved later by a frame marker / known header (PS10 P3c).", "Needs preprocessing (squarer, narrow BPF with known phase ψ)."),
    kp: ["Objective choice", "µ and θ[0]", "Ambiguity kπ"]
  },
  {
    t: "theory", src: "PS8 · Digital downconverter",
    q: "How is the estimated carrier used in the receiver? Why must the phase tracking be the first action of the receiver in BigIdeal.m (PS10 P2)?",
    a: `<p>The estimated carrier (from the PLL/dual PLL) replaces the synchronised cos(2πf<sub>c</sub>nT<sub>s</sub>) in the digital downconverter: y(nT<sub>s</sub>)·cos(2πf<sub>c</sub>nT<sub>s</sub> + θ[n]) → LPF → baseband.</p>
        <p>Phase/frequency errors multiply the baseband signal by cos(φ − θ) (time-varying for frequency offsets) <b>before</b> any pulse matching, timing recovery or equalization. All later stages assume a correctly scaled, demodulated signal, so carrier recovery must come first (the lecture assumes ideal conversions when treating later adaptive blocks).</p>
        <p>Note: because the loop works on y² (frequency 2f<sub>c</sub>, phase 2φ) the recovered carrier may be inverted (φ + π) – the symbol polarity must be fixed by a marker/frame sync.</p>`,
    kp: ["Replace ideal carrier by estimate", "First stage", "Polarity ambiguity"]
  }
]);

add("L9", [
  {
    t: "theory", src: "Lec 9 · Pulse and message spectra",
    q: "What can you say about the spectrum of a PAM signal relative to the spectrum of its pulse shape?",
    a: `<p>The baseband PAM signal is x(t) = (w<sub>a</sub> ∗ p)(t) with w<sub>a</sub> = Σw[k]δ(t − kT) (impulse train weighted by the symbols), so <code>X(f) = W<sub>a</sub>(f)·P(f)</code>. <b>X(f) cannot be non-zero where P(f) = 0</b>: the PAM spectrum is no wider than the pulse spectrum (with a scalloped contour due to the data).</p>
        <p>Example: Hamming blip, 16 samples/symbol, first zero at ≈ 0.3 f<sub>N</sub>; a 3T-wide blip has a 3× narrower spectrum.</p>`,
    kp: ["X = Wa·P", "No wider than P", "Wider pulse → narrower spectrum"]
  },
  {
    t: "graph", src: "Lec 9 · Eye diagrams and ISI",
    q: "Pulse width of a Hamming blip is T, 2T, 3T, 5T (symbol width T). Describe the eye diagrams and explain the bandwidth/ISI trade-off.",
    a: tbl(["Pulse width", "Eye", "Spectrum"], [["T", "open", "widest"], ["2T", "open", "narrower"], ["3T", "partially closed", "3× narrower than T"], ["5T", "fully closed", "narrowest"]]) +
      `<p>A pulse wider than T overlaps with neighbours ⇒ <b>ISI</b>: each sample is a mix of several symbols, the quantizer makes errors. Wider pulses save bandwidth but cause ISI (“triple-wide blip saves bandwidth but causes quantization errors”).</p>
       <p>An eye diagram overlays signal segments (two symbols wide): vertical opening = noise margin, horizontal = timing margin; it exposes both broadband noise and ISI.</p>`,
    kp: ["T, 2T open", "3T partial", "5T closed", "Trade-off bandwidth vs ISI"]
  },
  {
    t: "theory", src: "Lec 9 · Nyquist pulse",
    q: "Define a Nyquist pulse and give three examples. Is a wide pulse always bad?",
    a: `<p>A Nyquist pulse for T-spaced symbols satisfies <code>p(kT + τ) = c for k = 0, 0 for k ≠ 0</code> (c ≠ 0, some offset τ): it is zero at all sampling instants except its own ⇒ <b>no ISI regardless of its shape between sampling times</b>.</p>
        ${ul("Rectangular pulse (0 ≤ t &lt; T), τ = T/2.", "Sinc: p(t) = sinc(t/T): p(kT) = sin(πk)/(πk) = 0 for k ≠ 0, p(0) = 1.", "Raised cosine (RC).")}
        <p>No: Nyquist pulses can be <b>much wider than T</b> (sinc, RC are infinitely long) and still ISI-free – wider means narrower bandwidth. Eg. a 20T-wide truncated sinc gives open eyes, a 5T Hamming blip does not.</p>
        <p>Quick check: a triangle of base 2T centred at 0: p(±T) = 0 ⇒ Nyquist.</p>`,
    kp: ["Zero at kT, k≠0", "Rect, sinc, RC", "Shape in between is irrelevant", "Wide but ISI-free"]
  },
  {
    t: "graph", src: "Lec 9 · Nyquist criterion",
    q: `State the Nyquist criterion in the frequency domain and interpret this plot of a raised-cosine spectrum (β = 0.5, T = 1) and its shifted copy.<br>` +
      (() => {
        const rc = (f) => { f = Math.abs(f); if (f < 0.25) return 1; if (f < 0.75) return 0.5 * (1 + Math.cos(Math.PI * (f - 0.25) / 0.5)); return 0; };
        return curve({
          xmin: -0.2, xmax: 1.4, ymin: 0, ymax: 1.2,
          fns: [{ f: (f) => rc(f), col: "#2b6cb0", label: "P(f)" }, { f: (f) => rc(f - 1), col: "#c05621", label: "P(f − 1/T)" }, { f: (f) => rc(f) + rc(f - 1) + rc(f + 1), col: "#2f855a", label: "Σ P(f − n/T) = const" }],
          xticks: [[0, "0"], [0.5, "1/2T"], [1, "1/T"]], note: "f"
        });
      })(),
    a: `<p><b>Criterion:</b> <code>Σ<sub>n</sub> P(f − n/T) = T·p(0)</code> – the sum of the pulse spectrum shifted by multiples of the symbol rate 1/T must be <b>constant</b> (proof: the sum is the CTFT of p(t)·T·Σδ(t−nT) = T·Σp(nT)e^{−j2πfnT}, which is T·p(0) iff p(nT) = 0 for n ≠ 0).</p>
        <p>In the plot the blue and orange roll-off edges are point-symmetric about f = 1/(2T) and add up to a constant (green) in the overlap ⇒ the raised cosine satisfies the criterion. The roll-off region (width β/(2T) each side) is what buys a smooth, decaying time pulse; bandwidth <code>B = (1+β)/(2T)</code>.</p>`,
    kp: ["Σ P(f−n/T) = const", "Overlapping roll-offs add to constant", "Bandwidth (1+β)/(2T)"]
  },
  {
    t: "graph", src: "Lec 9 · Raised cosine",
    q: `Compare the raised-cosine pulses for β = 0, 0.5, 1: tails, bandwidth and sensitivity to timing errors.<br>` +
      (() => {
        const rcp = (b) => (t) => { let d = 1 - Math.pow(2 * b * t, 2); if (Math.abs(d) < 1e-6) t += 1e-5, d = 1 - Math.pow(2 * b * t, 2); return window.sinc(t) * Math.cos(Math.PI * b * t) / d; };
        return curve({ xmin: -5, xmax: 5, ymin: -0.3, ymax: 1.1, fns: [{ f: rcp(0), col: "#718096", label: "β=0 (sinc)" }, { f: rcp(0.5), col: "#2b6cb0", label: "β=0.5" }, { f: rcp(1), col: "#c05621", label: "β=1" }], xticks: [[-4, "−4T"], [-2, "−2T"], [0, "0"], [2, "2T"], [4, "4T"]], note: "t" });
      })(),
    a: `${ul("All are Nyquist pulses (zero at nT, n ≠ 0).", "<b>β = 0 (sinc):</b> smallest bandwidth 1/(2T) (brick-wall), but slow 1/t decay of the tails – a small timing error gives large ISI from many neighbours.", "<b>β = 1:</b> bandwidth 1/T (twice), tails decay quickly (~1/t³), robust against timing errors and cheap to truncate.", "β in between: trade-off, B = (1+β)/(2T). Example: symbol rate 10 kBaud → B = 5 kHz (β=0), 6.25 kHz (β=0.25), 10 kHz (β=1) baseband; double after AM.")}`,
    kp: ["Nyquist for all β", "β=0 narrowest, long tails", "β=1 wide, fast decay", "B = (1+β)/(2T)"]
  },
  {
    t: "theory", src: "Lec 9 · Matched filter",
    q: "What is the matched filter, what is it optimal for and how do you show it?",
    a: `<p>Setting: pulse g(t) plus <b>white</b> noise n(t) (flat PSD η) into a receive filter h<sub>R</sub>; goal: maximise SNR of y(t) at the sampling instant τ: <code>v²(τ)/P<sub>w</sub></code> with v = h<sub>R</sub>∗g (signal) and w = h<sub>R</sub>∗n (noise), P<sub>w</sub> = η∫|H<sub>R</sub>|²df.</p>
        <p>By <b>Schwarz’s inequality</b> the ratio is ≤ ∫|G|²df/η with equality when <code>H<sub>R</sub>(f) = k·(G(f)e^{j2πfτ})*</code> ⇒ <code>h<sub>R</sub>(t) = k·g(τ − t)</code>: <b>the time-reversed (and delayed, for causality) pulse</b>. Magnitude spectra of pulse and matched filter are equal. It is a correlator with the pulse.</p>
        <p>Optimal only for white noise and a single pulse; delay τ ≥ pulse width for causality.</p>`,
    kp: ["h_R(t) = g(τ−t)", "Maximises SNR at sampling time", "White noise assumption", "Schwarz inequality", "Causality τ > T"]
  },
  {
    t: "theory", src: "Lec 9 · SRRC",
    q: "What is the square-root raised cosine and why is it used? Is it a Nyquist pulse?",
    a: `<p>We want the <b>combination</b> of pulse shaper g and matched receive filter (g(τ−t)) to be a Nyquist pulse: p = g∗g (g symmetric) ⇒ <code>P(f) = G²(f)</code> ⇒ <code>G(f) = √P(f)</code> with P(f) a Nyquist (raised cosine) spectrum ⇒ g = SRRC.</p>
        ${ul("<b>The SRRC itself is NOT a Nyquist pulse</b> (for β &gt; 0; for β = 0 it is the sinc), and neither is the RC convolved with itself.", "<b>SRRC ∗ SRRC = RC, which is Nyquist</b> ⇒ the output of the matched receive filter has no ISI at the sampling times and maximises the SNR for white noise.", "SRRC has a smaller absolute bandwidth than square/sinc/Hamming alternatives – the most widely used pulse.")}
        <p>Consequence for the lab (PS9): plot SRRC → it does not have zero crossings at kT; plot SRRC∗SRRC shifted by multiples of T → no ISI.</p>`,
    kp: ["G = √P", "SRRC not Nyquist", "SRRC∗SRRC Nyquist (RC)", "Matched + ISI-free"]
  },
  {
    t: "exercise", src: "PS9 · 1(c) sinc∗sinc",
    q: "Derive y = sinc∗sinc for x(t) = sinc(t) and conclude that both are Nyquist pulses.",
    a: `<p>sinc(t) = sin(πt)/(πt) ↔ rect(f) (1 for |f| &lt; ½). Convolution property: <code>Y(f) = X(f)² = rect²(f) = rect(f)</code> ⇒ <b>y(t) = sinc(t)</b>: a sinc convolved with itself is again the same sinc (unit amplitude here).</p>
        <p>Both are zero at t = k, k ≠ 0 ⇒ Nyquist. In Matlab (finite sinc from srrc.m with β = 0) the plot is a scaled/longer copy because of truncation and sampling normalisation, hence “scale to peak 1” when comparing.</p>
        <p>Shifted sincs by integer multiples of T each hit zero at the other sampling instants ⇒ no ISI when summed.</p>`,
    kp: ["Sinc ↔ rect", "rect² = rect", "y = sinc", "Scaling by truncation"]
  },
  {
    t: "theory", src: "Lec 9 / PS9 · Eye diagrams with noise",
    q: "What happens in the eye diagram when noise of variance v is added to the pulse-shaped signal? And when you vary β in the RC/SRRC eye?",
    a: ul("Noise adds a random vertical spread to each trace: the eye <b>closes vertically</b> as v increases; at some v the levels overlap and the quantizer makes errors. (Horizontal opening decreases too.)", "SRRC∗SRRC (RC) eye, β = 1: eyes very open horizontally and vertically (fast decaying tails, robust to timing jitter); β → 0: the eye is ‘narrow’ in time (traces cross at the exact sampling instant only, sinc tails) – very sensitive to timing offset though ideally still open.", "Number of eyes = number of symbol intervals shown (2, 3, 4 symbols wide)."),
    kp: ["Noise closes vertically", "Smaller β → narrower horizontal opening", "Eye overlays n-symbol segments"]
  },
  {
    t: "theory", src: "PS9 · P4 SRRC in idsys.m",
    q: "What must change in idsys.m when the Hamming blip is replaced by an SRRC pulse, or its width is varied? How about noise immunity?",
    a: `${ul("Pulse: <code>p = srrc(L, β, M, 0)</code> (2L symbols long, M samples/symbol); pulse shape filter and <b>receive correlator both use the SRRC</b> (matched), possibly normalised.", "Pulse length 2L·M ≠ T-wide: the <b>delay m</b> of the downsampler changes (L·M samples from each of shaper+matched filter, plus LPF delay), the symbol-energy normalisation changes, and the last 2L symbols are delayed out/lost unless zero padding is added.", "The wider the pulse (larger L), the more ISI-free spectrum compactness but the longer the delay.", "Noise immunity: the SRRC pair is a <b>matched filter</b> pair (SNR-optimal for white noise) and its smaller bandwidth admits less noise than the Hamming blip + correlator ⇒ better broadband noise immunity.")}`,
    kp: ["Use srrc(L,β,M,0) in both", "Recompute delay m", "Normalise", "Better noise immunity"]
  },
  {
    t: "exercise", src: "Lec 9 · Bandwidth numbers",
    q: "A PAM system sends 20 kSymbols/s (T = 50 µs) with an RC pulse (SRRC at both ends), β = 0.35, carrier 1 MHz (AM). Give the baseband and the passband bandwidth, and the bit rate for 4-PAM.",
    a: `<p>Baseband: B = (1+β)/(2T) = 1.35·10 kHz = <b>13.5 kHz</b> (one-sided). After modulation (double sideband): 2B = <b>27 kHz</b> centred at 1 MHz (986.5–1013.5 kHz).</p>
        <p>Bit rate = 20 kSym/s × 2 bit/symbol = <b>40 kbit/s</b> (4-PAM).</p>
        <p>Compare: β = 0 ⇒ 10 kHz baseband (minimum, ideal brick-wall); β = 1 ⇒ 20 kHz.</p>`,
    kp: ["B = (1+β)/2T", "13.5 kHz", "27 kHz passband", "40 kb/s"]
  }
]);
