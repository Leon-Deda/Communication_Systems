/* Lecture 2 and Lecture 3 (+PS3) — oral-exam style */
const amPlot = () => {
  // y(t) = (x(t)+A)cos(2π fc t) with x = cos(2πt), A = 0.5 < max|x|
  const W = 520, H = 160, X = (t) => 30 + t * 470, Y = (v) => 80 - v * 45;
  let y = "", env = "", env2 = "";
  for (let i = 0; i <= 800; i++) {
    const t = i / 800, a = Math.cos(2 * Math.PI * t) + 0.5;
    y += (i ? "L" : "M") + X(t).toFixed(1) + "," + Y(a * Math.cos(2 * Math.PI * 25 * t)).toFixed(1);
    env += (i ? "L" : "M") + X(t).toFixed(1) + "," + Y(a).toFixed(1);
    env2 += (i ? "L" : "M") + X(t).toFixed(1) + "," + Y(-a).toFixed(1);
  }
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><line x1="30" y1="80" x2="500" y2="80" stroke="#999" stroke-dasharray="3"/><path d="${y}" fill="none" stroke="#2b6cb0" stroke-width="1"/><path d="${env}" fill="none" stroke="#c05621" stroke-width="2" stroke-dasharray="5 3"/><path d="${env2}" fill="none" stroke="#c05621" stroke-width="2" stroke-dasharray="5 3"/><text x="${W / 2}" y="${H - 6}" font-size="11" text-anchor="middle">y(t) = (x(t) + A) cos(2πf_c t) with x(t) = cos(2πt), A = 0.5 (dashed = ±(x + A))</text></svg>`;
};

add("L2", [
  {
    t: "theory", src: "Lec 2 · Idealized radio system / channel corruption",
    q: `<p>What is the “idealized radio system” and which kinds of <b>channel corruption</b> does the lecture list? For each, what is the fix at the receiver?</p>`,
    a: `<p>The idealized radio system is a <b>metaphor</b>: we study well-defined problems, whereas in a real radio the source of a problem may not even be known. More important than locating the source is <b>fixing</b> it (“if it looks like a duck…”).</p>
        ${tbl(["Corruption", "Fix"], [["Interfering users", "BPF"], ["Broadband noise", "BPF"], ["Narrowband noise", "BPF and notch filter"], ["Multipath echos", "equalizer"], ["Fading", "AGC and adaptive equalizer"]])}`,
    kp: ["Idealized system = metaphor for well-defined problems", "Fixing matters more than locating", "BPF: users, broadband noise", "Notch: narrowband noise", "Equalizer / AGC: multipath, fading"]
  },
  {
    t: "theory", src: "Lec 2 · Broadband noise / SNR",
    q: `<p>Why does a bandpass filter improve the SNR even though it cannot remove the noise inside the signal band? What happens to signal power and noise power?</p>`,
    a: `<p>SNR = average power of x(t) / average power of n(t); for samples <code>(1/K Σ|x[k]|²) / (1/K Σ|n[k]|²)</code>.</p>
        <p>Background noise is omnipresent in frequency. The BPF <b>retains the signal power</b> but <b>suppresses the out-of-band noise</b>, so the average noise power falls and the SNR rises (improvesnr.m: 7.9 → 61.6). The in-band noise must be tolerated and can be handled e.g. by the decider module. The same holds for interfering users: out-of-band spectra are suppressed, in-band spillover stays.</p>`,
    kp: ["SNR = signal power / noise power", "BPF keeps signal power", "Out-of-band noise suppressed", "In-band part tolerated, decider handles it"]
  },
  {
    t: "theory", src: "Lec 2 · Narrowband noise",
    q: `<p>A narrowband interferer lies <b>inside</b> the signal band. Where does it come from, and how do you deal with it? What is the price?</p>`,
    a: `<p>Sources: nearby systems using the same signal band, harmonics created by channel nonlinearities, etc.</p>
        <p>Fix: a broadband <b>BPF</b> suppresses the out-of-band noise, and a <b>tuned notch filter</b> suppresses the in-band portion at the interferer’s frequency.</p>
        <p>Price: <b>the signal is modified by the notch filter too</b> — a small part of its spectrum is removed along with the interferer.</p>`,
    kp: ["Nearby systems, nonlinearity harmonics", "BPF + tuned notch", "Notch must be tuned to the interferer", "Signal is modified by the notch too"]
  },
  {
    t: "graph", src: "Lec 2 · Multipath interference / equalization",
    q: `<p>Explain multipath interference and its fix using the plot below. What does the receiver BPF have to look like?</p>
        ${curve({ xmin: 0, xmax: 1, ymin: 0, ymax: 2.6, fns: [{ f: (x) => 1.2 - 0.8 * x, col: "#c05621", label: "|H(f)| channel" }, { f: (x) => 1 / (1.2 - 0.8 * x), col: "#2b6cb0", label: "|G(f)| receiver BPF" }, { f: () => 1, col: "#2f855a", label: "|G·H| flat" }], xticks: [[0, "f₀"], [1, "f₀+f_B"]], note: "idealized sketch: shaped passband inverts the channel" })}`,
    a: `<p>Reflections create paths of different length, so the received signal is scaled and delayed copies of the transmitted one: <code>y(t) = a₁x(t−Δ₁) + … + a<sub>N</sub>x(t−Δ<sub>N</sub>)</code>.</p>
        <p>We model the channel as a <b>linear filter</b> H(f): the received band |H·X| is distorted.</p>
        <p>Fix: <b>shape the passband of the receiver BPF to invert the channel’s frequency response</b>, |G(f)| ≈ 1/|H(f)|. Then |G·H·X| recovers the transmitted spectrum. This is <b>equalization</b>.</p>`,
    kp: ["Scaled, delayed echo copies", "Channel = linear filter H(f)", "BPF shaped to invert H(f)", "Called equalization"]
  },
  {
    t: "theory", src: "Lec 2 · Fading",
    q: `<p>What causes fading and what do you do about it? <b>What if</b> the fading affects all frequencies equally vs. only some frequencies?</p>`,
    a: `<p>Source: transmitter, receiver and interferers <b>change position</b>, so the channel gain changes over time.</p>
        <ul><li>If <b>all frequencies are equally affected</b> (flat fading, just a gain a): <b>AGC</b> — a gain adjusted using a quality assessment of the output.</li>
        <li>If fading is <b>frequency selective</b>: <b>adaptive equalization</b>.</li></ul>`,
    kp: ["Tx / Rx / interferers move", "Flat → AGC", "Frequency selective → adaptive equalizer", "Gain adapted via quality assessment"]
  },
  {
    t: "graph", src: "Lec 2 · AM with large carrier",
    q: `<p>AM with large carrier: y(t) = x(t)cos(2πf<sub>c</sub>t) + A cos(2πf<sub>c</sub>t). <b>What’s wrong in the plot below, and how do you fix it?</b> Why is the carrier added at all?</p>
        ${amPlot()}`,
    a: `<p>Here A = 0.5 &lt; max|x(t)|: x(t)+A becomes negative, so the envelope of y(t) <b>no longer has the shape of x(t)</b> (it shows |x+A|, with phase flips). <b>Fix: A &gt; max|x(t)|</b> (the lecture shows A = 1.5: envelope of y has the same shape as x).</p>
        <p>Why add the carrier? It <b>simplifies demodulation</b> at the receiver (envelope detection). The disadvantage: <b>transmit power spent on the large carrier</b>.</p>
        <p>Spectrum: Y(f) = ½(X(f−f<sub>c</sub>)+X(f+f<sub>c</sub>)) + (A<sub>c</sub>/2)(δ(f−f<sub>c</sub>)+δ(f+f<sub>c</sub>)).</p>`,
    kp: ["A > max|x(t)| required", "Else envelope ≠ x(t)", "Large carrier simplifies demodulation", "Cost: transmit power for carrier"]
  },
  {
    t: "theory", src: "Lec 2 · Envelope detection",
    q: `<p>Explain in your own words why envelope detection (|·| then LPF) recovers the message. What goes wrong if the LPF cutoff is too low or too high, or f<sub>c</sub> is too small? Why is it attractive?</p>`,
    a: `<p>Blocks: <b>|·|</b> followed by an <b>LPF</b>. Received y(t) = (x(t)+A)cos(2πf<sub>c</sub>t) ⇒ |y| = (x+A)|cos(2πf<sub>c</sub>t)|.</p>
        <p>In frequency: |cos| has impulses at <b>even integer multiples of f<sub>c</sub></b>, so the convolution replicates X(f)+Aδ(f) there. The LPF keeps the baseband copy ⇒ x(t)+A. Needs <b>f<sub>c</sub> &gt; 2f<sub>B</sub></b> and cutoff <b>f<sub>B</sub> &lt; f<sub>lp</sub> &lt; f<sub>c</sub> − f<sub>B</sub></b>. Too low a cutoff cuts into x(t); too high lets the replicas at ±2f<sub>c</sub> leak in; if f<sub>c</sub> is too small the replicas overlap. An M-tap FIR LPF adds a delay of M/2 samples.</p>
        <p>Attractive: <b>neither transmitter frequency nor phase must be known exactly</b>.</p>`,
    kp: ["|·| then LPF", "|cos| replicas at even multiples of fc", "f_B < f_lp < f_c − f_B", "No frequency/phase knowledge needed"]
  },
  {
    t: "theory", src: "Lec 2 · AM with suppressed carrier",
    q: `<p>Explain suppressed-carrier AM: transmitter, ideal receiver, and <b>why the LPF is needed</b>.</p>`,
    a: `<p>Tx: y(t) = x(t)cos(2πf<sub>c</sub>t) (mixer shifts the spectrum to f<sub>c</sub>; no carrier transmitted, so no carrier power wasted).</p>
        <p>Ideal Rx: mix again with the same carrier:
        <code>x<sub>r</sub> = y·cos(2πf<sub>c</sub>t) = ½x(t)(1 + cos(4πf<sub>c</sub>t))</code>.</p>
        <p>The cos(4πf<sub>c</sub>t) term is a <b>double-frequency component</b> (replicas at ±2f<sub>c</sub>); the <b>LPF removes it</b> and recovers x(t)/2.</p>
        <p>“Ideal” = receiver carrier has exactly the transmitter’s frequency and phase.</p>`,
    kp: ["Tx: x(t)·cos(2πfc t)", "Rx: mix with same carrier", "½x(1 + cos 4πfc t)", "LPF removes double-frequency term", "Needs exact frequency and phase"]
  },
  {
    t: "exercise", src: "Lec 2 · Desynchronization (what if)",
    q: `<p><b>What if</b> the receiver carrier is off? (a) Phase shift φ = 60° and φ = 90°, frequency exact. (b) Phase exact, but frequency offset γ = 0.5 % of f<sub>c</sub> with f<sub>c</sub> = 1 MHz. What is x<sub>r</sub>(t) in each case?</p>`,
    a: `<p><b>(a) Phase shift:</b> x<sub>r</sub> ≈ ½x(t)cos φ. φ = 60° ⇒ cos = ½ ⇒ x<sub>r</sub> ≈ ¼x(t), just weaker. φ = 90° ⇒ cos = 0 ⇒ <b>x<sub>r</sub> = 0, the signal vanishes</b>. Phase shift typically comes from (varying) channel delay.</p>
        <p><b>(b) Frequency offset:</b> γ = 0.005·1 MHz = 5 kHz. x<sub>r</sub> ≈ ½x(t)cos(2πγt): the message is modulated by a 5 kHz cosine (period 1/γ = 200 µs) and <b>vanishes periodically</b>.</p>
        <p>Even a small offset makes x(t) unrecoverable whenever cos(2πγt) ≈ 0 ⇒ carrier recovery needed (Lec 8).</p>`,
    kp: ["Phase: x_r ≈ ½x cos φ", "φ = 90° ⇒ 0", "Offset: x_r ≈ ½x cos(2πγt)", "γ = 5 kHz, period 200 µs", "Needs synchronization"]
  },
  {
    t: "mixed", src: "Lec 2 · Bandwidth and quadrature modulation",
    q: `<p>What does amplitude modulation do to the bandwidth? How can <b>quadrature modulation (QAM)</b> fix the bandwidth waste, and how does the receiver separate the two signals? Example: f<sub>B</sub> = 5 kHz.</p>`,
    a: `<p>Mixing with the carrier <b>doubles the bandwidth</b>: baseband 2f<sub>B</sub> = 10 kHz becomes 4f<sub>B</sub> = 20 kHz for DSB modulation. Remedies: single-sideband (analog) or <b>quadrature modulation (digital)</b>.</p>
        <p><b>QAM:</b> send two signals in the same band, one on a cosine and one on a sine: <code>y = x₁cos(2πf<sub>c</sub>t) − x₂sin(2πf<sub>c</sub>t)</code>.</p>
        <p>Rx: mix with cos and with sin, then LPF: <b>x₁<sub>r</sub> = ½x₁, x₂<sub>r</sub> = −½x₂</b> (cross terms are at 2f<sub>c</sub> and removed). The two 10 kHz signals share one 20 kHz band — efficient. Frequency offset and phase shift cause the same problems as in AM.</p>`,
    kp: ["AM doubles bandwidth: 2f_B → 4f_B", "Two signals on cos and sin", "Rx: mix with cos and sin + LPF", "x₁/2 and −x₂/2", "Same desync problems"]
  }
]);

add("L3", [
  {
    t: "theory", src: "Lec 3 · IF mixing",
    q: `<p>Why do SDRs downconvert in <b>two steps</b> (RF → IF → baseband)? Explain the first step and how it relates to AM demodulation.</p>`,
    a: `<p>SDR division of labor: the RF frontend (<b>ASP</b>) downconverts the RF signal at f<sub>c</sub> to an intermediate frequency f<sub>IF</sub> ≪ f<sub>c</sub>; the second step, IF to baseband, is done in <b>DSP</b>.</p>
        <p>In AM, demodulation is a single mixing step with f<sub>c</sub> to baseband. In an SDR we have (1) f<sub>c</sub> → f<sub>IF</sub> in ASP, (2) f<sub>IF</sub> → baseband in DSP.</p>
        <p>Step 1: multiply y(t) = x(t)cos(2πf<sub>c</sub>t) with cos(2πf<sub>LO</sub>t) from the receiver’s <b>local oscillator</b> (injection frequency f<sub>LO</sub>). W(f) = ½(Y(f+f<sub>LO</sub>) + Y(f−f<sub>LO</sub>)) has four replicas of X.</p>`,
    kp: ["ASP: fc → fIF, DSP: IF → baseband", "Mix with LO cos(2πf_LO t)", "Downconversion = demodulation", "Four replicas of X(f)"]
  },
  {
    t: "exercise", src: "Lec 3 / PS3 P1 · High-side vs low-side injection",
    q: `<p>Given f<sub>c</sub> = 1 kHz and target f<sub>IF</sub> = 200 Hz: which injection frequencies f<sub>LO</sub> are possible? Where are the primary and secondary replicas?</p>`,
    a: `<p>Two choices:</p>
        ${ul("<b>Low-side</b> (f<sub>LO</sub> &lt; f<sub>c</sub>): f<sub>LO</sub> = f<sub>c</sub> − f<sub>IF</sub> = <b>800 Hz</b>", "<b>High-side</b> (f<sub>LO</sub> &gt; f<sub>c</sub>): f<sub>LO</sub> = f<sub>c</sub> + f<sub>IF</sub> = <b>1200 Hz</b>")}
        <p>Primary replicas at <b>±f<sub>IF</sub> = ±200 Hz</b> (wanted). Secondary replicas at ±(f<sub>c</sub>+f<sub>LO</sub>): <b>±1800 Hz</b> (low-side), <b>±2200 Hz</b> (high-side) — far away, removed by filtering.</p>
        <p>Lecture example: f<sub>c</sub> = 868 MHz, f<sub>IF</sub> = 3.57 MHz ⇒ f<sub>LO</sub> = 871.57 MHz (high) or 864.43 MHz (low).</p>`,
    kp: ["Low-side: f_LO = f_c − f_IF", "High-side: f_LO = f_c + f_IF", "800 Hz / 1200 Hz", "Primary at ±f_IF, secondary at ±(f_c+f_LO)"]
  },
  {
    t: "graph", src: "Lec 3 · Image frequencies",
    q: `<p>f<sub>c</sub> = 1000 Hz, f<sub>IF</sub> = 400 Hz, high-side injection ⇒ f<sub>LO</sub> = 1400 Hz. There is an unwanted band in the plot. <b>What is it, why is it a problem, and how do you fix it?</b></p>
        ${spec({ xmin: -2200, xmax: 2200, ticks: [[-1800, "−1800"], [-1000, "−1000"], [0, "0"], [1000, "f_c=1000"], [1400, "f_LO"], [1800, "1800"]], bands: [{ shape: "tri", c: -1000, w: 100, h: .6 }, { shape: "tri", c: 1000, w: 100, h: .6, label: "wanted X" }, { shape: "tri", c: -1800, w: 100, h: .6, col: "#c53030" }, { shape: "tri", c: 1800, w: 100, h: .6, col: "#c53030", label: "image" }], note: "Spectrum at the mixer input" })}`,
    a: `<p>The <b>image</b> at f<sub>LO</sub> + f<sub>IF</sub> = 1800 Hz: the bands at f<sub>LO</sub> ± f<sub>IF</sub> (1000 and 1800 Hz) are <b>both shifted to f<sub>IF</sub> = 400 Hz</b> by the mixer. One is the desired X(f), the other is an <b>unrelated portion of the spectrum</b> landing on top of it, and cannot be separated afterwards.</p>
        <p>Remedy: the ASP must include an <b>anti-image filter</b>, a BPF that attenuates the image <b>before</b> IF mixing.</p>`,
    kp: ["Bands at f_LO ± f_IF both land at f_IF", "One is wanted, the other the image", "Image = unrelated spectrum", "Anti-image BPF before the mixer"]
  },
  {
    t: "theory", src: "Lec 3 · Sampling (ADC model)",
    q: `<p>Explain the ADC model of a sampler in your own words. Why does sampling create copies of the spectrum?</p>`,
    a: `<p>Two steps:</p>
        ${ul("<b>Impulse sampling:</b> multiply x(t) with an impulse train p(t) = Σδ(t−nT<sub>s</sub>) ⇒ x<sub>p</sub>(t) = Σx(nT<sub>s</sub>)δ(t−nT<sub>s</sub>)", "<b>CT/DT conversion:</b> x<sub>p</sub>(t) → x[n] = x(nT<sub>s</sub>); time is normalized so that the spacing between samples is 1")}
        <p>Multiplication in time = convolution in frequency ⇒ <code>X<sub>p</sub>(f) = f<sub>s</sub> Σ<sub>k</sub> X(f − kf<sub>s</sub>)</code>: <b>replicas of X(f) at integer multiples of f<sub>s</sub></b>. After normalization (Ω = 2πf/f<sub>s</sub>) the DTFT is periodic.</p>`,
    kp: ["Impulse sampling = multiply by impulse train", "CT/DT conversion x[n] = x(nT_s)", "Replicas at multiples of f_s", "X_p(f) = f_s Σ X(f−kf_s)"]
  },
  {
    t: "graph", src: "Lec 3 · Sampling theorem / aliasing",
    q: `<p><b>What’s wrong in this plot</b> (X(f) bandlimited to f<sub>B</sub> = 1, replicas every f<sub>s</sub> = 1.5)? Why does sampling too slowly cause aliasing, and how do you fix it?</p>
        ${spec({ xmin: -3.5, xmax: 3.5, ticks: [[-1.5, "−f_s"], [0, "0"], [1.5, "f_s"], [1, "f_B"]], bands: [{ shape: "tri", c: -1.5, w: 1, h: .6, col: "#c05621" }, { shape: "tri", c: 0, w: 1, h: .6 }, { shape: "tri", c: 1.5, w: 1, h: .6, col: "#c05621" }], note: "X_p(f), f_s = 1.5, f_B = 1" })}`,
    a: `<p><b>Theorem:</b> a bandlimited x(t) (X(f) = 0 for |f| &gt; f<sub>B</sub>) is uniquely determined by its samples x(nT<sub>s</sub>) if <b>f<sub>s</sub> &gt; 2f<sub>B</sub></b> (Nyquist rate 2f<sub>B</sub>).</p>
        <p><b>Plot:</b> f<sub>s</sub> = 1.5 &lt; 2f<sub>B</sub> = 2, so the replicas <b>overlap</b> — <b>aliasing</b>. Bandlimited reconstruction no longer recovers x(t) (x<sub>r</sub> ≠ x).</p>
        <p>Fix: sample faster (f<sub>s</sub> &gt; 2) or bandlimit x(t) beforehand.</p>`,
    kp: ["f_s > 2f_B (Nyquist rate)", "Replicas overlap if f_s < 2f_B", "Aliasing: x_r ≠ x", "Raise f_s or bandlimit first"]
  },
  {
    t: "theory", src: "Lec 3 · Bandlimited reconstruction / interpolation",
    q: `<p>Explain the DAC model (bandlimited reconstruction): why does an LPF recover the signal from the samples? Why do we not use the ideal interpolator in practice?</p>`,
    a: `<p>Two steps: (1) <b>impulse generation</b>: x<sub>p</sub>(t) = Σx[n]δ(t−nT<sub>s</sub>); (2) <b>interpolation</b> with an <b>LPF with cutoff f<sub>s</sub>/2 (ω<sub>c</sub> = π/T<sub>s</sub>) and gain T<sub>s</sub></b>, which passes only the baseband replica ⇒ x<sub>r</sub>(t).</p>
        <p>Ideal: the inverse transform of the ideal LPF is a <b>sinc</b>; interpolating with it recovers x(t) exactly (if no aliasing), but it is <b>not realizable in practice</b>.</p>
        <p>Practical: a simple <b>zero-order hold plus a realizable LPF</b> to smooth the staircase.</p>`,
    kp: ["Impulse generation + LPF", "Cutoff f_s/2, gain T_s", "Ideal = sinc, exact but not realizable", "Practical: zero-order hold + LPF"]
  },
  {
    t: "graph", src: "Lec 3 · Modulation by sampling",
    q: `<p>How can a <b>sampler plus a bandpass filter</b> act as a modulator? Explain with the plot (f<sub>s</sub> = 10, f<sub>B</sub> = 2). What is it called?</p>
        ${spec({ xmin: -22, xmax: 22, ticks: [[-10, "−f_s"], [0, "0"], [10, "f_s"], [20, "2f_s"]], bands: [{ shape: "tri", c: -20, w: 2, h: .5, col: "#999" }, { shape: "tri", c: -10, w: 2, h: .5, col: "#2f855a" }, { shape: "tri", c: 0, w: 2, h: .5, col: "#999" }, { shape: "tri", c: 10, w: 2, h: .5, col: "#2f855a", label: "BPF passband" }, { shape: "tri", c: 20, w: 2, h: .5, col: "#999" }], note: "X_p(f): replicas at multiples of f_s; BPF keeps K = 1" })}`,
    a: `<p>Combine impulse sampling (ADC model) with interpolation (DAC model). Sampling creates replicas X(f−kf<sub>s</sub>). Interpolating with a <b>BPF centred about Kf<sub>s</sub></b> instead of an LPF extracts the replicas around ±Kf<sub>s</sub>: <code>Y(f) = ½(X(f+Kf<sub>s</sub>) + X(f−Kf<sub>s</sub>))</code>, which is <b>y(t) = x(t)cos(2πKf<sub>s</sub>t)</b>, i.e. mixing.</p>
        <p>With f<sub>c</sub> = f<sub>s</sub>: sampling + BPF centred at f<sub>s</sub> = mixing with cos(2πf<sub>s</sub>t). Presumes <b>no aliasing</b> (f<sub>s</sub> &gt; 2f<sub>B</sub>). Called a <b>chopper modulator</b>.</p>`,
    kp: ["Sampling → replicas at k·f_s", "BPF about K·f_s instead of LPF", "Result = x(t)cos(2πKf_s t)", "Needs f_s > 2f_B", "Chopper modulator"]
  },
  {
    t: "theory", src: "Lec 3 · Demodulation by sub-Nyquist sampling",
    q: `<p>Can impulse sampling demodulate a passband signal? Explain the idea of <b>undersampling</b>. Why can’t we choose just any f<sub>s</sub> below the Nyquist rate — what goes wrong?</p>`,
    a: `<p>Yes: <b>sub-Nyquist sampling can be used for downconversion of passband signals (undersampling)</b>. Y(f) = ½(X(f+f<sub>c</sub>)+X(f−f<sub>c</sub>)); sampling with f<sub>s</sub> (e.g. f<sub>c</sub>/2) replicates Y at all multiples of f<sub>s</sub>; one replica lands at/near baseband — the <b>aliasing is deliberately used</b> to shift the band down. A badly chosen f<sub>s</sub> makes the replicas of the positive and negative bands overlap, destroying the signal.</p>
        <p>The aliasing must be <b>nondestructive</b>. For passband f<sub>l</sub> &lt; |f| &lt; f<sub>h</sub> (e.g. f<sub>c</sub> ∓ f<sub>B</sub>):</p>
        <p style="text-align:center"><code>2f<sub>h</sub>/n ≤ f<sub>s</sub> ≤ 2f<sub>l</sub>/(n−1),  1 ≤ n ≤ ⌊f<sub>h</sub>/(f<sub>h</sub>−f<sub>l</sub>)⌋</code></p>`,
    kp: ["Undersampling = downconversion by aliasing", "Replicas at multiples of f_s", "Aliasing must be nondestructive", "2f_h/n ≤ f_s ≤ 2f_l/(n−1)"]
  },
  {
    t: "mixed", src: "Lec 3 · PAM system example",
    q: `<p>Explain the idealized PAM receiver in the lecture: BPF [1620, 1760] kHz → sampler f<sub>s</sub> = 800 kHz → mixer cos(2πf<sub>8</sub>nT<sub>s</sub>) with f<sub>8</sub> = 90 kHz → LPF f<sub>9</sub> = 60 kHz → downsampler M = 2. (Baseband f<sub>B</sub> = 50 kHz, carrier f<sub>2</sub> = 1690 kHz.) <b>What if</b> we sample at f<sub>s</sub> = 1000 kHz instead?</p>`,
    a: `<ul><li><b>BPF</b> (anti-image / interferer filter): keeps the band 1640–1740 kHz, rejects interferers at 1920 and 1460 kHz.</li>
        <li><b>Undersampling</b> at 800 kHz: 1690 − 2·800 = 90, so replicas at ±90 kHz (also ±710, ±890) ⇒ the band is now at IF = 90 kHz.</li>
        <li><b>Mixer</b> with f<sub>8</sub> = 90 kHz: shifts the band to baseband (0, and a copy at 180 kHz).</li>
        <li><b>DT LPF</b> with f<sub>9</sub> = 60 kHz &gt; f<sub>B</sub> = 50 kHz keeps only baseband.</li>
        <li><b>Downsampler</b>, M = 2: one sample per symbol (output matches x₁).</li></ul>
        <p><b>What if f<sub>s</sub> = 1000 kHz:</b> constraint with f<sub>l</sub> = 1640, f<sub>h</sub> = 1740, n = 4: 870 ≤ f<sub>s</sub> ≤ 1093 ⇒ valid. 1690 − 2·1000 = −310 ⇒ IF = 310 kHz, so f<sub>8</sub> = 310 kHz; the rest is unchanged except M must give one sample per symbol again.</p>`,
    kp: ["BPF removes interferers", "Undersampling: 1690 → 90 kHz IF", "Mixer f8 = IF → baseband", "LPF removes image, M gives 1 sample/symbol", "fs=1000: IF 310 kHz, n=4 valid"]
  },
  {
    t: "exercise", src: "Lec 3 / PS3 P3 · Choosing frequencies",
    q: `<p>PS3: PAM system with T = 20 µs, x₁ bandlimited to f<sub>B</sub> = 2 kHz, carrier f<sub>2</sub> = 1 MHz, interferers at 990 and 1005 kHz. The receiver samples at f<sub>7</sub> = 950 kHz. Choose f<sub>5</sub>, f<sub>6</sub>, f<sub>8</sub>, f<sub>9</sub> and M.</p>`,
    a: `<ul><li><b>BPF</b>: signal occupies 998–1002 kHz; interferers at 990 and 1005 kHz must be outside ⇒ e.g. f<sub>5</sub> = 996 kHz, f<sub>6</sub> = 1004 kHz.</li>
        <li><b>Undersampling</b> at 950 kHz: 1000 − 950 = 50 kHz ⇒ IF = <b>f<sub>8</sub> = 50 kHz</b> brings the band to baseband.</li>
        <li><b>LPF</b>: must pass 2 kHz and reject the copy at 2·50 = 100 kHz (98–102 kHz) ⇒ e.g. f<sub>9</sub> = 4 kHz (anything between 2 and 98 kHz).</li>
        <li><b>Downsampling</b>: one sample per symbol means M·T<sub>s</sub> = T ⇒ M = T·f<sub>s</sub> = 20 µs · 950 kHz = <b>19</b> (output rate 50 kHz).</li></ul>`,
    kp: ["BPF excludes 990 and 1005 kHz", "IF = 1000 − 950 = 50 kHz = f₈", "LPF cutoff between 2 and 98 kHz", "M = T·f_s = 19"]
  }
]);
