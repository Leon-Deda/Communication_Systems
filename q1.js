/* Lecture 2 and Lecture 3 (+PS3) */
add("L2", [
  {
    t: "theory", src: "Lec 2 · Channel corruption",
    q: "Name the five typical kinds of channel corruption and, for each one, the fix that can be applied at the receiver using linear systems.",
    a: tbl(["Corruption", "Source", "Receiver fix"], [
      ["Interfering users", "adjacent FDM users", "band-pass filter (BPF)"],
      ["Broadband noise", "omnipresent background noise", "BPF"],
      ["Narrowband noise", "nearby systems, harmonics of channel nonlinearities", "BPF + tuned notch filter"],
      ["Multipath echos", "reflections → paths of different length", "equalizer"],
      ["Fading", "Tx / Rx / interferers move", "AGC (flat) or adaptive equalizer (frequency selective)"]
    ]) + "<p>Key idea: fixing the problem matters more than locating its exact source (“if it looks like a duck…”).</p>",
    kp: ["All 5 corruptions named", "BPF for users + broadband noise", "Notch for narrowband", "Equalizer for multipath", "AGC / adaptive EQ for fading"]
  },
  {
    t: "theory", src: "Lec 2 · Broadband noise",
    q: "Why does a band-pass filter improve the SNR although it cannot remove the noise inside the signal band? How is SNR defined for sampled signals?",
    a: `<p>SNR = average power of x / average power of n, i.e. <code>SNR = (1/K Σ|x[k]|²) / (1/K Σ|n[k]|²)</code>.</p>
        <p>Noise is spread over all frequencies. The BPF <b>keeps the signal power</b> (signal lives in the passband) but <b>throws away the noise power outside the band</b>, so average noise power drops → SNR rises (lecture demo: 7.9 → 61.6). The in-band noise remains and must be tolerated; it is handled later by the decider.</p>`,
    kp: ["SNR = signal power / noise power", "Signal power retained", "Out-of-band noise removed", "In-band noise stays (decider handles it)"]
  },
  {
    t: "theory", src: "Lec 2 · Narrowband noise",
    q: "A narrowband interferer sits inside the signal band. Which two filters do you use and what is the side effect?",
    a: `<p>A broad <b>BPF</b> removes everything outside the band, and a <b>tuned notch filter</b> removes the narrowband interferer inside the band.</p>
        <p><b>Side effect:</b> the notch also removes a small piece of the wanted signal spectrum around the notch frequency, i.e. the signal is modified too.</p>`,
    kp: ["BPF + notch", "Notch tuned to the interferer frequency", "Notch also distorts the signal"]
  },
  {
    t: "graph", src: "Lec 2 · Multipath / equalization",
    q: `Multipath: y(t) = a₁x(t−Δ₁) + a₂x(t−Δ₂) + … How is such a channel modelled and how does the receiver undo it? Explain the four spectra in the sketch.<br>` +
      spec({
        xmin: -3, xmax: 3, ticks: [[-1, "−fB"], [0, "0"], [1, "fB"]],
        bands: [{ shape: "rect", from: -1, to: 1, h: 0.6, col: "#2b6cb0", label: "|X|" },
        { shape: "tri", c: 0, w: 2.5, h: 1, col: "#c05621", label: "|H| (dips at some f)" }],
        note: "transmitted spectrum |X(f)| and channel |H(f)|"
      }),
    a: `<p>The channel is a <b>linear filter</b> (FIR): the echoes are scaled, delayed copies of x(t), so <code>Y(f) = H(f)·X(f)</code> – some frequencies are boosted, others attenuated.</p>
        <p><b>Fix (equalization):</b> shape the receiver BPF so that its passband <b>inverts the channel frequency response</b>: <code>G(f) ≈ 1/H(f)</code> in the band. Then <code>G·H·X ≈ X</code> and the transmitted spectrum is recovered.</p>
        ${ul("|H(f)|: channel response", "|X(f)|: transmitted band", "|H X|: distorted received band", "|G H X|: after the shaped BPF – undistorted")}`,
    kp: ["Channel = linear filter H(f)", "Received spectrum H·X", "BPF shaped as inverse of H", "G·H·X ≈ X"]
  },
  {
    t: "theory", src: "Lec 2 · Fading",
    q: "What is fading and when do you use AGC versus an adaptive equalizer?",
    a: `<p>Fading = time-varying gain caused by moving transmitter, receiver or interferers.</p>
        ${ul("If <b>all frequencies are attenuated equally</b> (flat fading): <b>AGC</b> – a quality assessment adapts a single gain a so that y[n] = a·x[n] keeps constant power.", "If fading is <b>frequency selective</b> (different frequencies fade differently): an <b>adaptive equalizer</b>.")}`,
    kp: ["Time-varying gain", "Flat → AGC", "Frequency selective → adaptive equalizer"]
  },
  {
    t: "graph", src: "Lec 2 · AM with large carrier",
    q: `Amplitude modulation with large carrier: y(t) = x(t)cos(2πf<sub>c</sub>t) + A·cos(2πf<sub>c</sub>t). Explain every component of this spectrum and state the condition on A.<br>` +
      spec({
        xmin: -4, xmax: 4, ticks: [[-3, "−fc"], [0, "0"], [3, "fc"]],
        bands: [{ shape: "tri", c: -3, w: 0.8, h: 0.5, col: "#2b6cb0", label: "½X(f+fc)" },
        { shape: "tri", c: 3, w: 0.8, h: 0.5, col: "#2b6cb0", label: "½X(f−fc)" },
        { shape: "imp", c: -3, h: 0.95, col: "#c53030", label: "" },
        { shape: "imp", c: 3, h: 0.95, col: "#c53030", label: "Ac/2 carrier" }],
        note: "|Y(f)|"
      }),
    a: `<p><code>Y(f) = ½[X(f−f<sub>c</sub>) + X(f+f<sub>c</sub>)] + (A/2)[δ(f−f<sub>c</sub>) + δ(f+f<sub>c</sub>)]</code></p>
        ${ul("Two copies of the baseband spectrum X(f) shifted to ±f<sub>c</sub>, scaled by ½ (blue).", "Two impulses at ±f<sub>c</sub> = the added large carrier (red).", "Bandwidth doubles: baseband 2f<sub>B</sub> → 4f<sub>B</sub> double-sided.", "<b>Condition: A &gt; max|x(t)|</b> – then the envelope of y(t) has the same shape as x(t) (A = 1.5 ok, A = 0.5 over-modulates and the envelope is distorted).")}`,
    kp: ["Shifted copies ½X(f±fc)", "Carrier impulses", "A > max|x(t)| (envelope shape)", "Bandwidth doubles"]
  },
  {
    t: "theory", src: "Lec 2 · Envelope detection",
    q: "How does the receiver demodulate AM with a large carrier? Why is this receiver simple? What conditions are needed on f<sub>c</sub> and the LPF cutoff? What is the drawback?",
    a: `<p><b>Envelope detector:</b> absolute value |·| followed by a low-pass filter. <code>|y| = (x+A)|cos(2πf<sub>c</sub>t)|</code>; |cos| has spectral lines at even multiples of f<sub>c</sub>, so X(f)+Aδ(f) is replicated at 0, ±2f<sub>c</sub>, … and the LPF keeps the copy at 0 → x(t)+A (DC removed afterwards).</p>
        ${ul("<b>Simple</b> because neither transmitter frequency nor phase has to be known exactly (no synchronisation).", "Conditions: <b>f<sub>c</sub> &gt; 2f<sub>B</sub></b> and <b>f<sub>B</sub> &lt; f<sub>lp</sub> &lt; f<sub>c</sub> − f<sub>B</sub></b>.", "An M-tap FIR LPF adds a delay of M/2 samples.", "<b>Drawback:</b> large power is wasted on the carrier at the transmitter.")}`,
    kp: ["|·| + LPF", "No frequency/phase sync needed", "fB < flp < fc − fB", "Carrier wastes power"]
  },
  {
    t: "theory", src: "Lec 2 · Suppressed-carrier AM",
    q: "Describe ideal demodulation of AM with suppressed carrier y(t) = x(t)cos(2πf<sub>c</sub>t) and derive the output of the mixer.",
    a: `<p>Mix again with the carrier: <code>x<sub>r</sub>(t) = y(t)cos(2πf<sub>c</sub>t) = ½x(t)(1 + cos(4πf<sub>c</sub>t))</code>.</p>
        <p>The double-frequency term at 2f<sub>c</sub> is removed by the LPF, leaving <b>x(t)/2</b>. It saves transmit power but needs a receiver oscillator with the <b>exact</b> carrier frequency and phase – which is not available in practice.</p>`,
    kp: ["Mix with same carrier", "½x(1+cos 4πfct)", "LPF removes 2fc → x/2", "Needs synchronised carrier"]
  },
  {
    t: "exercise", src: "Lec 2 · Phase offset",
    q: `Suppressed-carrier receiver with phase offset φ (frequency exact). What is the recovered signal? Fill in the amplitude factor for φ = 0, 60°, 90°, 180°.`,
    a: `<p><code>x<sub>r</sub>(t) ≈ ½·x(t)·cos φ</code> (the double-frequency terms are filtered).</p>` +
      tbl(["φ", "cos φ", "x<sub>r</sub>"], [["0", "1", "½x"], ["60°", "0.5", "¼x"], ["90° (π/2)", "0", "<b>0 – signal vanishes</b>"], ["180°", "−1", "−½x (polarity flipped)"]]) +
      "<p>Phase offset typically comes from channel delay (which also varies dynamically).</p>",
    kp: ["xr ≈ ½ x cos φ", "φ = π/2 → vanishes", "φ = π → sign flip"]
  },
  {
    t: "exercise", src: "Lec 2 · Frequency offset",
    q: "The receiver carrier is f<sub>c</sub> + γ (phase 0). (a) What is the demodulated signal? (b) For f<sub>c</sub> = 1 MHz and γ = 0.5 % of f<sub>c</sub>, how often does the output vanish?",
    a: `<p>(a) <code>X<sub>r</sub>(f) ≈ ¼[X(f−γ) + X(f+γ)]</code> ⇒ <code>x<sub>r</sub>(t) ≈ ½x(t)cos(2πγt)</code>: the message is <b>multiplied by a slowly oscillating cosine</b>, so even a small γ makes x(t) unrecoverable whenever cos(2πγt) ≈ 0.</p>
        <p>(b) γ = 0.005 · 1 MHz = 5 kHz. cos(2πγt) has period 1/γ = 200 µs and is zero twice per period, i.e. every 100 µs.</p>`,
    kp: ["xr ≈ ½ x cos(2πγt)", "Small γ is enough to destroy signal", "γ = 5 kHz → period 200 µs"]
  },
  {
    t: "theory", src: "Lec 2 · Bandwidth",
    q: "Does AM use bandwidth efficiently? What are two remedies?",
    a: `<p>No. Mixing with a carrier <b>doubles</b> the bandwidth: baseband bandwidth 2f<sub>B</sub> (double-sided) becomes 4f<sub>B</sub> after double-sideband modulation, because both sidebands around ±f<sub>c</sub> carry the same information (real x ⇒ symmetric spectrum).</p>
        ${ul("<b>Single-sideband</b> modulation (analog communication).", "<b>Quadrature modulation / QAM</b> (digital communication): send two signals in the same band.")}`,
    kp: ["Bandwidth doubles", "SSB", "QAM"]
  },
  {
    t: "theory", src: "Lec 2 · Quadrature modulation",
    q: "Write the QAM transmit signal and show how the receiver separates x₁ and x₂. What happens with frequency offset and phase shift?",
    a: `<p>Transmit: <code>y(t) = x₁(t)cos(2πf<sub>c</sub>t) − x₂(t)sin(2πf<sub>c</sub>t)</code> – two signals share the same band (cos and sin are orthogonal).</p>
        ${ul("Mix with cos then LPF: <code>x₁ᵣ = LPF{y·cos} = ½x₁</code> (the sin·cos term sits at 2f<sub>c</sub> and is filtered).", "Mix with sin then LPF: <code>x₂ᵣ = LPF{y·sin} = −½x₂</code>.", "Frequency offset and phase shift cause the same problems as in AM (scaling, time-varying scaling – and additionally leakage between the two channels).")}`,
    kp: ["y = x1 cos − x2 sin", "x1r = x1/2, x2r = −x2/2", "Same sync problems as AM"]
  },
  {
    t: "exercise", src: "Lec 2 · AM numbers",
    q: "x(t) is bandlimited to f<sub>B</sub> = 5 kHz and AM-modulated with large carrier f<sub>c</sub> = 100 kHz. (a) Which frequency band does y(t) occupy? (b) Choose the LPF cutoff for the envelope detector. (c) Is A = 0.5 acceptable if max|x| = 1?",
    a: `<p>(a) 95 kHz … 105 kHz (and the mirror image at negative frequencies): bandwidth 2f<sub>B</sub> = 10 kHz one-sided.</p>
        <p>(b) Need f<sub>c</sub> &gt; 2f<sub>B</sub> ✓ (100 &gt; 10) and <b>5 kHz &lt; f<sub>lp</sub> &lt; 95 kHz</b>, e.g. 10–20 kHz.</p>
        <p>(c) No – A must exceed max|x(t)| = 1, otherwise over-modulation: the envelope of y no longer has the shape of x(t) and envelope detection is distorted. Use e.g. A = 1.5.</p>`,
    kp: ["95–105 kHz", "fB < flp < fc − fB", "A > max|x|"]
  }
]);

add("L3", [
  {
    t: "theory", src: "Lec 3 · IF mixing",
    q: "Why do SDRs use two downconversions (RF → IF → baseband) instead of one? Which part is analog and which digital?",
    a: `<p><b>Division of labour:</b> the analog front-end (ASP) mixes the RF signal (carrier f<sub>c</sub>) down to a low intermediate frequency f<sub>IF</sub> ≪ f<sub>c</sub> using a local oscillator (<code>cos(2πf<sub>LO</sub>t)</code>), so that a sampler can digitise it at a reasonable rate. The second step IF → baseband is done in <b>DSP</b> (digital downconverter).</p>
        <p>Both steps are “demodulation by mixing”; in plain AM there is only one mixing step f<sub>c</sub> → 0.</p>`,
    kp: ["ASP: fc → fIF", "DSP: fIF → baseband", "Low IF → low sampling rate"]
  },
  {
    t: "exercise", src: "Lec 3 · High/low-side injection",
    q: "f<sub>c</sub> = 868 MHz, target f<sub>IF</sub> = 3.57 MHz. Give f<sub>LO</sub> for high-side and low-side injection and the centres of the primary and secondary replicas after mixing.",
    a: tbl(["", "f<sub>LO</sub>", "primary replicas", "secondary replicas"], [
      ["high-side (f<sub>LO</sub> &gt; f<sub>c</sub>)", "f<sub>c</sub> + f<sub>IF</sub> = 871.57 MHz", "±3.57 MHz", "±(f<sub>c</sub> + f<sub>LO</sub>) = ±1739.57 MHz"],
      ["low-side (f<sub>LO</sub> &lt; f<sub>c</sub>)", "f<sub>c</sub> − f<sub>IF</sub> = 864.43 MHz", "±3.57 MHz", "±(f<sub>c</sub> + f<sub>LO</sub>) = ±1732.43 MHz"]
    ]) + `<p>Spectrum: <code>W(f) = ¼[X(f+f<sub>c</sub>+f<sub>LO</sub>) + X(f+f<sub>c</sub>−f<sub>LO</sub>) + X(f−f<sub>c</sub>+f<sub>LO</sub>) + X(f−f<sub>c</sub>−f<sub>LO</sub>)]</code>. The secondary replicas far away are removed by a low-pass/band-pass filter.</p>`,
    kp: ["fLO = fc ± fIF", "Primary at ±fIF", "Secondary at ±(fc+fLO)"]
  },
  {
    t: "graph", src: "Lec 3 · Image frequency",
    q: `Explain the “image” problem of IF mixing using the sketch (f<sub>c</sub> = 1000 Hz, f<sub>IF</sub> = 400 Hz, high-side injection f<sub>LO</sub> = 1400 Hz). Where is the image, and what is the remedy?<br>` +
      spec({
        xmin: -2000, xmax: 2000, ticks: [[-1800, "−1800"], [-1000, "−fc"], [0, "0"], [1000, "fc"], [1800, "1800"]],
        bands: [{ shape: "tri", c: 1000, w: 120, h: 0.8, col: "#2b6cb0", label: "wanted" },
        { shape: "tri", c: -1000, w: 120, h: 0.8, col: "#2b6cb0", label: "" },
        { shape: "tri", c: 1800, w: 120, h: 0.6, col: "#c53030", label: "image" },
        { shape: "tri", c: -1800, w: 120, h: 0.6, col: "#c53030", label: "" }],
        note: "received spectrum with an interferer at the image position"
      }),
    a: `<p>Mixing with f<sub>LO</sub> shifts the band at f<sub>LO</sub> − f<sub>IF</sub> <b>and</b> the band at f<sub>LO</sub> + f<sub>IF</sub> to the same IF. One is the wanted signal (f<sub>c</sub> = 1000), the other is an unrelated <b>image</b> that lands on top of it.</p>
        ${ul("High-side: f<sub>LO</sub> = 1400 → wanted at 1400 − 400 = 1000 Hz, <b>image at 1400 + 400 = 1800 Hz</b> (= f<sub>c</sub> + 2f<sub>IF</sub>).", "Low-side: f<sub>LO</sub> = 600 → image at 600 − 400 = 200 Hz (= f<sub>c</sub> − 2f<sub>IF</sub>).", "<b>Remedy:</b> an <b>anti-image band-pass filter</b> in the ASP before the IF mixer that attenuates the image band.")}`,
    kp: ["Two bands map to fIF", "Image at fc ± 2fIF", "Anti-image BPF before mixer"]
  },
  {
    t: "theory", src: "Lec 3 · ADC model",
    q: "Describe the ADC model in two steps and the effect of each step on the spectrum.",
    a: `${ul("<b>Impulse sampling:</b> x<sub>p</sub>(t) = x(t)·Σδ(t−nT<sub>s</sub>). Multiplication in time ⇒ convolution in frequency: <code>X<sub>p</sub>(f) = f<sub>s</sub> Σ<sub>k</sub> X(f − k f<sub>s</sub>)</code> – <b>replicas of X(f) at multiples of f<sub>s</sub></b>.", "<b>CT/DT conversion:</b> x[n] = x(nT<sub>s</sub>); time normalised so that spacing is 1, frequency normalised Ω = ωT<sub>s</sub> = 2πf/f<sub>s</sub>. The DTFT is periodic with period 2π (i.e. f<sub>s</sub>).")}`,
    kp: ["Impulse train multiplication", "Replicas at k·fs", "CT/DT normalises: Ω = 2πf/fs", "DTFT periodic"]
  },
  {
    t: "theory", src: "Lec 3 · DAC / reconstruction",
    q: "Describe the DAC model (bandlimited reconstruction). Which filter, with which cutoff and gain? Why is ideal interpolation not realisable?",
    a: `<p>(1) Impulse generation: x<sub>p</sub>(t) = Σx[n]δ(t−nT<sub>s</sub>). (2) <b>Interpolation: LPF with cutoff f<sub>s</sub>/2 (ω<sub>c</sub> = π/T<sub>s</sub>) and gain T<sub>s</sub></b> passes only the baseband replica, giving x<sub>r</sub>(t).</p>
        <p>The ideal LPF has a <b>sinc</b> impulse response (infinite, non-causal) – not realisable. In practice use a <b>zero-order hold plus a realisable LPF</b> to smooth the staircase.</p>`,
    kp: ["Impulse generation", "LPF fc = fs/2, gain Ts", "Ideal = sinc, not realisable", "Practical: ZOH + LPF"]
  },
  {
    t: "exercise", src: "Lec 3 · Sampling theorem & aliasing",
    q: "State the sampling theorem. A signal contains a 5 kHz tone and is sampled with f<sub>s</sub> = 6 kHz. What frequency do you see after sampling? What would the minimum f<sub>s</sub> be for a signal bandlimited to 4 kHz?",
    a: `<p><b>Theorem:</b> a signal bandlimited to f<sub>B</sub> (X(f) = 0 for |f| &gt; f<sub>B</sub>) is uniquely determined by its samples if <b>f<sub>s</sub> &gt; 2f<sub>B</sub></b> (Nyquist rate). Otherwise the spectral replicas overlap (<b>aliasing</b>) and x(t) cannot be recovered.</p>
        ${ul("5 kHz at f<sub>s</sub> = 6 kHz: replicas at 5 − 6 = −1 kHz → appears as a <b>1 kHz</b> tone (alias).", "Bandlimited to 4 kHz: f<sub>s</sub> &gt; 8 kHz.")}`,
    kp: ["fs > 2fB", "Replicas overlap = aliasing", "5k @ 6k → 1 kHz alias"]
  },
  {
    t: "graph", src: "Lec 3 · Sampling in frequency domain",
    q: `The triangular spectrum (f<sub>B</sub> = 1 kHz) is sampled with f<sub>s</sub> = 3 kHz and then with f<sub>s</sub> = 1.5 kHz. Sketch / describe X<sub>p</sub>(f) in both cases and explain what happens.`,
    a: `<p>Case f<sub>s</sub> = 3 kHz (&gt; 2f<sub>B</sub> = 2 kHz): replicas at 0, ±3, ±6 kHz do not overlap → reconstruction with an LPF of cutoff 1.5 kHz works.</p>` +
      spec({ xmin: -6, xmax: 6, ticks: [[-6, "−6k"], [-3, "−3k"], [0, "0"], [3, "3k"], [6, "6k"]], bands: [-6, -3, 0, 3, 6].map((c) => ({ shape: "tri", c, w: 1, h: 0.8 })), note: "fs = 3 kHz: no overlap" }) +
      `<p>Case f<sub>s</sub> = 1.5 kHz (&lt; 2 kHz): replicas at multiples of 1.5 kHz are 1.5 kHz apart but each is 2 kHz wide → they <b>overlap</b>; the sum cannot be separated → aliasing, x(t) ≠ x<sub>r</sub>(t).</p>` +
      spec({ xmin: -4.5, xmax: 4.5, ticks: [[-3, "−3"], [-1.5, "−1.5"], [0, "0"], [1.5, "1.5"], [3, "3"]], bands: [-4.5, -3, -1.5, 0, 1.5, 3, 4.5].map((c) => ({ shape: "tri", c, w: 1, h: 0.6, col: "#c53030" })), note: "fs = 1.5 kHz: overlapping replicas" }),
    kp: ["Replicas at k·fs", "fs > 2fB → no overlap", "fs < 2fB → overlap/aliasing"]
  },
  {
    t: "theory", src: "Lec 3 · Modulation by sampling",
    q: "How can a sampler plus a filter act as a modulator (chopper modulator)? What must hold?",
    a: `<p>Impulse sampling gives replicas X(f − kf<sub>s</sub>). A <b>BPF centred about K·f<sub>s</sub></b> extracts <code>Y(f) = ½[X(f+Kf<sub>s</sub>) + X(f−Kf<sub>s</sub>)]</code> which equals mixing with cos(2πKf<sub>s</sub>t): <code>y(t) = x(t)cos(2πKf<sub>s</sub>t)</code>.</p>
        <p>So with f<sub>c</sub> = f<sub>s</sub>: <b>impulse sampling + BPF centred at f<sub>s</sub> = mixing with cos(2πf<sub>s</sub>t)</b>. Presumption: no aliasing, i.e. x bandlimited and f<sub>s</sub> &gt; 2f<sub>B</sub>.</p>`,
    kp: ["Replicas = shifted copies", "BPF at K fs extracts one", "= mixing with cos(2πK fs t)", "No aliasing needed"]
  },
  {
    t: "theory", src: "Lec 3 · Sub-Nyquist sampling",
    q: "Can sampling be used for demodulation/downconversion? Explain undersampling and the condition for valid sampling frequencies.",
    a: `<p><b>Yes – sub-Nyquist sampling (undersampling)</b> aliases a passband signal down to a lower frequency. Mixing y(t) = x(t)cos(2πf<sub>c</sub>t) and sampling with f<sub>s</sub> = f<sub>c</sub>/2 puts replicas of the band at multiples of f<sub>s</sub>, one of which lands at baseband (since cos(2πf<sub>c</sub>nT<sub>s</sub>) = cos(4πn) = 1, the sampler “mixes” with 1).</p>
        <p>For a passband f<sub>l</sub> &lt; |f| &lt; f<sub>h</sub> the replicas must not overlap destructively:</p>
        <p><code>2f<sub>h</sub>/n ≤ f<sub>s</sub> ≤ 2f<sub>l</sub>/(n−1),&nbsp; 1 ≤ n ≤ ⌊f<sub>h</sub>/(f<sub>h</sub>−f<sub>l</sub>)⌋</code></p>
        <p>(n = 1 is ordinary Nyquist sampling f<sub>s</sub> ≥ 2f<sub>h</sub>.) Needs only to cover the <b>bandwidth</b>, not the carrier.</p>`,
    kp: ["Aliasing used on purpose", "fs = fc/k gives baseband", "2fh/n ≤ fs ≤ 2fl/(n−1)", "Replicas must not overlap"]
  },
  {
    t: "exercise", src: "PS3 · Problem 2 (sub-Nyquist)",
    q: "y(t) = sinc(100(t−2))·cos(2πf<sub>c</sub>t), f<sub>c</sub> = 1 kHz. (a) Find X(f) and the bandwidth of x. (b) Minimum f<sub>s</sub> by the sampling theorem. (c) Which of f<sub>s</sub> ∈ {5/6, 3/4, 2/3, 1/2, 1/3, 1/4}·f<sub>c</sub> give a clean down-converted copy?",
    a: `<p>(a) sinc(100t) ↔ (1/100)·rect(f/100); the delay 2 s only adds a phase e<sup>−j4πf</sup>. So <code>X(f) = (1/100)e<sup>−j4πf</sup>, |f| &lt; 50 Hz</code>, f<sub>B</sub> = 50 Hz. Y(f) = ½[X(f−1000)+X(f+1000)] occupies 950–1050 Hz (and its mirror).</p>
        <p>(b) Nyquist for the passband: f<sub>s</sub> &gt; 2f<sub>h</sub> = <b>2100 Hz</b>.</p>
        <p>(c) f<sub>l</sub>=950, f<sub>h</sub>=1050, n ≤ ⌊1050/100⌋ = 10:</p>` +
      tbl(["f<sub>s</sub>", "result"], [
        ["5/6 f<sub>c</sub> = 833 Hz", "n=3 range 700–950 ✓ → copy at 1000 − 833 = <b>167 Hz</b> (an IF)"],
        ["3/4 f<sub>c</sub> = 750 Hz", "n=3 ✓ → copy at <b>250 Hz</b>"],
        ["2/3 f<sub>c</sub> = 667 Hz", "no valid n → copy at 333 Hz = f<sub>s</sub>/2: the band and its mirror overlap → distorted"],
        ["1/2, 1/3, 1/4 f<sub>c</sub>", "f<sub>c</sub> is an integer multiple of f<sub>s</sub> → carrier sampled as cos(2πk·n) = 1 → copy directly at <b>baseband</b> (symmetric spectra add up constructively)"]
      ]) + "<p>Super-Nyquist f<sub>s</sub> = 10f<sub>c</sub>: replicas are far apart (at 10 kHz multiples) – the original band at ±1 kHz is visible.</p>",
    kp: ["Passband 950–1050", "fs > 2100", "Alias position = fc mod fs", "fs = fc/k → baseband"]
  },
  {
    t: "exercise", src: "PS3 · Problem 3 / Lec 3 PAM example",
    q: "Idealized PAM receiver: T = 20 µs, x₁ bandlimited to f₁ = 2 kHz, carrier f₂ = 1 MHz, narrowband interferers at 990 kHz and 1005 kHz, receiver samples with f₇ = 950 kHz. Choose BPF edges f₅, f₆, the digital mixer f₈, LPF cutoff f₉ and downsampling factor M.",
    a: `<p>x₂ = x₁·cos(2π·1 MHz·t) is the passband PAM signal occupying 998–1002 kHz.</p>
        ${ul("<b>BPF:</b> must keep 998–1002 kHz and reject 990 and 1005 kHz → e.g. f₅ = 995 kHz, f₆ = 1003 kHz (any f₅ ∈ (990, 998), f₆ ∈ (1002, 1005)).", "<b>Undersampling</b> with 950 kHz: band aliases to 1000 − 950 = 50 kHz → band 48–52 kHz. <b>f₈ = 50 kHz</b> mixes it to baseband.", "<b>LPF f₉:</b> must pass 2 kHz and remove the replica around 2f₈ = 100 kHz; also must be &lt; 25 kHz so that downsampling does not alias → e.g. <b>f₉ = 5 kHz</b>.", "<b>M:</b> symbol period T = M·T<sub>s</sub> ⇒ M = T·f<sub>s</sub> = 20 µs · 950 kHz = <b>19</b> → one sample per symbol, output rate 50 kHz.")}`,
    kp: ["BPF around 998–1002", "Alias to 50 kHz → f8 = 50 kHz", "M = T·fs = 19", "LPF removes 100 kHz replica"]
  }
]);
