/* Past-exam style questions (modelled on last year's oral exam) */
const levelsPlot = (kind) => {
  // symbol-level trace plot with 4-PAM rails at -3,-1,1,3
  const W = 520, H = 160, Y = (v) => 80 - v * 20, rails = [3, 1, -1, -3];
  let s = rails.map((r) => `<line x1="40" y1="${Y(r)}" x2="500" y2="${Y(r)}" stroke="#ccc" stroke-dasharray="3"/><text x="34" y="${Y(r) + 3}" font-size="10" text-anchor="end">${r}</text>`).join("");
  const seq = [3, -1, 1, -3, 1, 3, -1, -3, -1, 1, 3, -3];
  seq.forEach((v, i) => {
    const x = 50 + i * 37;
    let y;
    if (kind === "gain") y = v * (1 + 0.45 * Math.sin(i / 2.2));
    else if (kind === "freq") y = v * Math.cos(i * 0.5);
    else y = v + (i > 0 ? seq[i - 1] : 0) * 0.45 + (i < seq.length - 1 ? seq[i + 1] : 0) * 0.3;
    s += `<circle cx="${x}" cy="${Y(y)}" r="4" fill="#c05621"/>`;
  });
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}<text x="${W / 2}" y="${H - 6}" font-size="11" text-anchor="middle">received symbol values over time (dashed = ideal 4-PAM levels)</text></svg>`;
};

add("EX", [
  {
    t: "mixed", src: "Past exam · Block diagram (1/4)",
    q: `<p>x(t) = cos(2π·10 MHz·t) is multiplied by cos(2π·1000 MHz·t) (f₂), sent through an ideal channel, <b>sampled with f<sub>s</sub> = 1200 MHz</b>, multiplied by cos(2πf<sub>5</sub>t) and low-pass filtered (cutoff f<sub>6</sub>) to give x<sub>6</sub>(t).</p>
        <p><b>Explain the transmitter and the receiver according to the diagram.</b></p>`,
    a: `<p><b>Transmitter:</b> the mixer multiplies x(t) with a high-frequency cosine carrier ⇒ the spectrum is shifted to a high band (here 990 / 1010 MHz) which the channel can carry (antenna-size, FDM, regulation).</p>
        <p><b>Receiver:</b> the received passband signal is <b>sampled</b> directly at f<sub>s</sub> (bandpass/under-sampling: f<sub>s</sub> is far below 2·1010 MHz, but ≥ 2× bandwidth), which aliases the band down to an intermediate frequency (IF). A digital mixer with cos(2πf₅t) at the IF brings the signal to baseband and the <b>LPF removes the unwanted high-frequency image</b>, recovering the original spectrum x₆ ≈ x.</p>`,
    kp: ["Tx: mix up with carrier", "Rx: sample → IF (aliasing)", "Mix with IF cosine", "LPF removes image"]
  },
  {
    t: "graph", src: "Past exam · Block diagram (2/4)",
    q: `<p>Draw the spectrum of x₂(t) = cos(2π·10 MHz·t)·cos(2π·1000 MHz·t).</p>`,
    a: `<p>cos A·cos B = ½[cos(A−B) + cos(A+B)] ⇒ x₂ = ½[cos(2π·990 MHz·t) + cos(2π·1010 MHz·t)]. Each cosine gives two impulses of weight π/2 (area ¼ each in the one-sided convention) at ±: <b>±990 MHz and ±1010 MHz</b>.</p>
        ${spec({ xmin: -1100, xmax: 1100, ticks: [[-1010, "−1010"], [-990, "−990"], [0, "0"], [990, "990"], [1010, "1010"]], bands: [{ shape: "imp", c: -1010, h: .7 }, { shape: "imp", c: -990, h: .7 }, { shape: "imp", c: 990, h: .7 }, { shape: "imp", c: 1010, h: .7 }], note: "X₂(f) [MHz], impulses of height π/2" })}`,
    kp: ["Product → sum/difference", "990 and 1010 MHz", "± symmetric", "height π/2"]
  },
  {
    t: "graph", src: "Past exam · Block diagram (3/4)",
    q: `<p>With f<sub>s</sub> = 1200 MHz, draw the spectrum of the sampled signal x₄[n]. <b>What if f<sub>s</sub> is changed to 1500 MHz?</b></p>`,
    a: `<p>Sampling replicates the spectrum: <code>X₄(f) = f<sub>s</sub>·Σ<sub>k</sub> X₂(f − k·f<sub>s</sub>)</code>. With k = 1: 990 − 1200 = <b>−210</b>, 1010 − 1200 = <b>−190</b>, and mirror images ⇒ impulses at <b>±190 and ±210 MHz</b> (inside ±f<sub>s</sub>/2 = ±600). All other copies (k = 0, ±2, …) are also there, shifted by multiples of 1200 MHz.</p>
        ${spec({ xmin: -300, xmax: 300, ticks: [[-210, "−210"], [-190, "−190"], [0, "0"], [190, "190"], [210, "210"]], bands: [{ shape: "imp", c: -210, h: .7 }, { shape: "imp", c: -190, h: .7 }, { shape: "imp", c: 190, h: .7 }, { shape: "imp", c: 210, h: .7 }], note: "X₄(f) [MHz], f_s = 1200 MHz (k = 1 copies)" })}
        <p><b>f<sub>s</sub> = 1500 MHz:</b> 990 − 1500 = −510, 1010 − 1500 = −490 ⇒ impulses at <b>±490 and ±510 MHz</b> (inside ±750), IF = 500 MHz. Both choices work: no overlap of the images, band is 20 MHz wide ≪ f<sub>s</sub>/2. Higher f<sub>s</sub> = more samples per second (higher IF, relaxed filters, more processing).</p>`,
    kp: ["Replicas every fs", "990−1200 = −210", "±190, ±210", "fs=1500 → ±490, ±510"]
  },
  {
    t: "exercise", src: "Past exam · Block diagram (4/4)",
    q: `<p>Pick f<sub>5</sub> and f<sub>6</sub> (for f<sub>s</sub> = 1200 MHz) so that x₆ is the <b>same signal</b> as x. Which frequencies do you get after the mixer?</p>`,
    a: `<p>Mixing frequency = centre of the aliased band: <b>f₅ = (190 + 210)/2 = 200 MHz</b> (the IF). After the mixer: 210 − 200 = <b>+10</b>, 190 − 200 = <b>−10</b>, 210 + 200 = 410, 190 + 200 = 390 (all ±). The LPF must pass 10 MHz and reject 390/410 MHz ⇒ <b>f₆ = 10 MHz</b> (anything between 10 and ~390 MHz works, e.g. ≈ 100 MHz). Output: impulses at ±10 MHz ⇒ cos(2π·10 MHz·t) again.</p>
        <p>(For f<sub>s</sub> = 1500 MHz: f₅ = 500 MHz, same LPF.)</p>`,
    kp: ["f5 = midpoint = 200 MHz", "±10 and 390/410", "LPF keeps 10 MHz", "Same x(t)"]
  },
  {
    t: "exercise", src: "Past exam · Same chain, kHz numbers",
    q: `<p>Now f₀ = 10 Hz (message cos(2π·10·t)), carrier f₁ = 10 kHz, f<sub>s</sub> = 15 kHz. (a) Spectrum of x₂. (b) Spectrum after sampling. (c) Choose f<sub>5</sub> and the LPF to recover the message. (d) Same with f₀ = 100 Hz.</p>`,
    a: `<p>(a) ½[cos(2π·9990 t) + cos(2π·10010 t)] ⇒ impulses at <b>±9990, ±10010 Hz</b>.</p>
        <p>(b) 9990 − 15000 = −5010, 10010 − 15000 = −4990 ⇒ <b>±4990, ±5010 Hz</b>.</p>
        <p>(c) f₅ = (4990 + 5010)/2 = <b>5000 Hz</b>; mixer: 5010 − 5000 = +10, 4990 − 5000 = −10 (and 9990/10010 which the LPF removes) ⇒ LPF with a cutoff of e.g. 100 Hz–2 kHz gives ±10 Hz = the message.</p>
        <p>(d) f₀ = 100 Hz: carrier band 9900/10100, sampled → ±4900/±5100, f₅ = 5000, mixer → ±100 Hz ✓.</p>`,
    kp: ["9990, 10010", "Alias −5010, −4990", "f5 = 5 kHz", "±10 Hz after LPF"]
  },
  {
    t: "theory", src: "Past exam · What if M is not an integer?",
    q: `Samples per symbol M = T/T<sub>s</sub>. <b>What if M is not an integer?</b> How do you still get one sample per symbol? Which blocks are needed?`,
    a: `<p>Down-sampling by picking every M-th sample is <b>not possible</b> (the symbol instants fall between samples, e.g. M = 15.4). Instead we <b>interpolate</b> (compute the signal value at the required instants kT + τ from neighbouring samples, e.g. linear/sinc/polyphase interpolation) – this is exactly what timing recovery does with a free-running oscillator – and then <b>quantize</b> (decide the symbol value) to get the final symbol sequence: interpolation + quantization instead of decimation + quantization.</p>
        <p>Number check: T = 1 ms, f<sub>s</sub> = 15 kHz ⇒ M = T/T<sub>s</sub> = 1 ms·15 kHz = <b>15</b> samples/symbol (integer ✓).</p>`,
    kp: ["No integer decimation", "Interpolate at kT+τ", "Then quantize", "M = T/Ts = 15"]
  },
  {
    t: "theory", src: "Past exam · Pilot tone / adder",
    q: `In a transmitter diagram you see a block that adds a cosine to the modulated signal. <b>What is the working of this block (“pulse”)?</b>`,
    a: `<p>It is an <b>adder</b>: it adds the modulated signal and a cosine reference (<b>pilot tone</b>, a.k.a. large carrier). The pilot provides a clean <b>frequency (and phase) reference</b> so that the receiver can detect it (spectral peak, or PLL) and use it for <b>carrier synchronisation/recovery</b> – it is needed because with a suppressed carrier there is no line to lock to (otherwise we would square the signal). Trade-off: part of the transmit power is spent on the pilot, but the receiver aligns its carrier correctly and recovers the original signal.</p>`,
    kp: ["Adder", "Pilot/cosine reference", "Carrier sync/recovery", "Power cost"]
  },
  {
    t: "exercise", src: "Past exam · Average power of PAM",
    q: `Find the average power of 2-PAM {±n} and 4-PAM {±n, ±3n}, with n arbitrary, using P = (1/N)Σ x[n]².`,
    a: `<p><b>2-PAM:</b> P = ½[(−n)² + n²] = ½·2n² = <b>n²</b>.</p>
        <p><b>4-PAM</b> (equally likely): P = ¼[(3n)² + n² + n² + (3n)²] = ¼·20n² = <b>5n²</b>.</p>
        <p>Use: with n = 1, 4-PAM carries 2 bit/symbol but needs 5× the power of 2-PAM at the same minimum level spacing ⇒ AGC normalises to the power (5 for {±1,±3}); and γ = E[s⁴]/E[s²] = 41/5 in the DMA.</p>`,
    kp: ["P = avg x²", "2-PAM: n²", "4-PAM: 5n²"]
  },
  {
    t: "exercise", src: "Past exam · Is it a Nyquist pulse?",
    q: `Is <code>p(t) = ½(1 + cos(πt/T))</code> for |t| &lt; T, and 0 otherwise, a Nyquist pulse? Why?`,
    a: `<p>Nyquist condition (zero ISI): p(0) ≠ 0 and p(kT) = 0 for all k ≠ 0.</p>
        ${ul("p(0) = ½(1 + cos 0) = <b>1 ≠ 0</b> ⇒ the symbol itself is received cleanly.", "p(±T) = ½(1 + cos(±π)) = <b>0</b>, and for |t| ≥ T the pulse is 0 by definition ⇒ p(kT) = 0 for all k ≠ 0.")}
        <p><b>Yes</b> – it satisfies the Nyquist criterion: at the symbol-spaced sampling instants neighbouring symbols do not interfere (zero ISI). (It is a raised cosine in time with 2T total width – smoother than a triangle; its spectrum has a narrow main lobe.)</p>`,
    kp: ["p(0) ≠ 0", "p(kT) = 0, k≠0", "Check ±T", "Zero ISI"]
  },
  {
    t: "theory", src: "Past exam · Nyquist pulse, in words",
    q: `Explain in your own words what a Nyquist pulse is and what “first Nyquist condition” means.`,
    a: `<p>A Nyquist pulse is one that helps you get ISI-free symbols: <b>p(0) ≠ 0</b> ⇒ at its own symbol time we get a clean symbol (scaled), and at all <b>other symbol times it is zero</b> ⇒ the neighbouring symbols do not interfere. That is the first Nyquist condition (p(kT) = 0 for k ≠ 0, p(0) ≠ 0). Shape between the sample instants does not matter; wide pulses (sinc, RC, SRRC∗SRRC) are allowed. Frequency-domain equivalent: Σ P(f − n/T) = const.</p>`,
    kp: ["p(0)≠0", "zero at other symbol times", "no interference", "Σ P(f−n/T) = const"]
  },
  {
    t: "graph", src: "Past exam · Constellation / symbol plot (1)",
    q: `You plot the received symbols over time (below). The rails at ±1, ±3 are not constant – the values slowly move through the levels. <b>What is the impairment and how do we fix it?</b><br>${levelsPlot("gain")}`,
    a: `<p>Level amplitude varies slowly and similarly for all levels ⇒ <b>gain mismatch / fading</b> (the distortion is due to gain mismatch).</p>
        ${ul("Fix: <b>Automatic Gain Control (AGC)</b> – normalise the amplitude so the rails sit exactly at {−3A, −A, A, 3A} (e.g. steepest descent on ¼avg{(a² − y²)²}, or normalise to the 4-PAM average power 5A²).", "Fine tuning: 4-PAM slicing with thresholds {−2A, 0, +2A} – the quantizer decides on the nearest level; or use the average power estimate as the AGC objective.")}
        <p>If instead the values oscillate between positive and negative (like cos(2π∆f t)), see the next question.</p>`,
    kp: ["Gain mismatch / fading", "AGC", "Rails at ±A, ±3A", "Slicer thresholds −2A, 0, 2A"]
  },
  {
    t: "graph", src: "Past exam · Constellation / symbol plot (2)",
    q: `After downconversion the received 4-PAM symbols look like below: every symbol is multiplied by a slowly oscillating factor (passing through zero and flipping sign). <b>What is this, and how can we fix it?</b><br>${levelsPlot("freq")}`,
    a: `<p>This is a <b>carrier frequency offset</b>: after mixing we are left with a residual <code>cos(2π∆f·t + φ)</code>, so the levels shrink, vanish and flip periodically (∆f = difference between Tx and Rx carriers).</p>
        <p>Fix: <b>carrier (frequency/phase) recovery</b> – estimate the offset ∆f and cancel it by adjusting the receiver mixer so it tracks the transmitter carrier. Use a <b>PLL / Costas loop</b> (dual PLL: first PLL tracks the frequency ramp, second the residual phase), or a pilot tone.</p>`,
    kp: ["Frequency offset ∆f", "cos(2π∆f t) factor", "Carrier recovery: PLL/Costas", "Adjust receiver mixer"]
  },
  {
    t: "graph", src: "Past exam · Constellation / symbol plot (3)",
    q: `The symbol plot below has clusters that are smeared – each sample is shifted by a fraction of its neighbours. <b>What is wrong and how do we fix it?</b><br>${levelsPlot("isi")}`,
    a: `<p>The distortion depends on the neighbouring symbols ⇒ <b>timing offset</b> (sampling instant off the eye centre: ISI from neighbours; with a period offset it drifts) – not a gain problem.</p>
        <p>Fix: <b>symbol timing (clock) recovery</b>: use a timing error detector (objective function: cluster variance / output power) to <b>lock the sampling</b> instants to the pulse peaks (τ → 0). If the multipath is the cause, add an equalizer.</p>`,
    kp: ["Depends on neighbours → timing", "Timing error detector", "Clock recovery", "Equalizer if multipath"]
  },
  {
    t: "theory", src: "Past exam · Repairing impairments",
    q: `Name the five “repairing impairment” blocks of the receiver and what each one counters.`,
    a: ul("<b>Carrier recovery:</b> removes carrier frequency and phase offsets.", "<b>Receive filtering</b> (matched filter): counters broadband channel noise.", "<b>Timing recovery:</b> reduces downsampler timing and period offsets.", "<b>Equalization:</b> compensates multipath echoes and narrowband interferers.", "<b>Coding:</b> counters broadband channel noise (error detection/correction).") + "<p>(AGC fixes fading/gain.)</p>",
    kp: ["Carrier", "Receive filter", "Timing", "Equalizer", "Coding"]
  },
  {
    t: "theory", src: "Past exam · Objective function / decision-directed / cluster variance",
    q: `<b>What is an objective function? What does “decision-directed” mean? What is the cluster variance?</b> And where does β come in?`,
    a: `<p><b>Objective function:</b> a scalar cost J(parameter) that measures how far an adaptive parameter (τ, θ, g, h) is from the ideal value – it is <b>a curve whose minimum (or maximum) lies at the correct parameter</b>, e.g. the timing error ⇒ it detects the error. The update follows its gradient.</p>
        <p><b>Decision-directed:</b> the quantizer’s decision Q(x) is used as if it were the true symbol (replacing the unknown/training symbol) in the error (Q(x) − x) ⇒ no training needed; works only if the decisions are mostly right.</p>
        <p><b>Cluster variance:</b> measures <b>how spread out the received samples are around their ideal symbol locations</b>: avg{(Q(x) − x)²}; minimal when sampling at the optimal instant.</p>
        <p><b>β (roll-off):</b> for β ≳ 0.4 the objective function has <b>local minima</b> ⇒ the algorithm may converge to a wrong τ; so convergence depends on the initial value and µ (“voodoo parameters”).</p>`,
    kp: ["J detects timing error", "DD: Q(x) replaces symbol", "Cluster variance = spread around ideal points", "Local minima for β ≥ 0.4"]
  },
  {
    t: "theory", src: "Past exam · Pulse shaping",
    q: `What is pulse shaping and why do we do it? And how do you remove interferers (e.g. adjacent FDM channels)?`,
    a: `<p><b>Pulse shaping:</b> we shape the digital symbol impulses with a pulse p(t) so that the signal remains <b>bandwidth limited</b> (a rectangle would be infinitely wide) and the symbols <b>do not disturb each other</b> – i.e. reduce ISI (Nyquist pulse, SRRC with matched filter at the receiver).</p>
        <p>Interferers from adjacent channels (other FDM users): removed by <b>band-pass/receive filtering</b> before the sampler; narrowband interferers inside the band: <b>equalizer</b> (notch) – plus the bandwidth-limited pulse prevents our own signal from spilling into neighbours.</p>`,
    kp: ["Bandwidth-limited", "Reduce ISI", "BPF for adjacent channels", "Equalizer for in-band narrowband interferer"]
  },
  {
    t: "exercise", src: "Past exam · Bandwidth formulas",
    q: `Write down the bandwidth of the sampled signal and of a raised-cosine pulse stream, and the relation f<sub>s</sub> &gt; 2B / M. Give B for T = 100 µs, β = 0.25.`,
    a: `<p>Nyquist bandwidth of a sampled system: <b>B = f<sub>s</sub>/2</b>, for symbols with period T: <b>B = 1/(2T)</b> Hz (minimum, sinc pulse). Raised cosine: <b>B<sub>RC</sub> = (1 + β)/(2T)</b>. Sampling needs <b>f<sub>s</sub> &gt; 2B</b> (for baseband; with a carrier: f<sub>s</sub> &gt; 2·bandwidth for bandpass sampling), and M = T/T<sub>s</sub> samples per symbol (2M = T<sub>d</sub>/T<sub>s</sub> for a pulse spanning 2 symbols).</p>
        <p>T = 100 µs ⇒ symbol rate 10 kBd ⇒ B = 1.25/(2·100 µs) = <b>6.25 kHz</b> (baseband), double after AM (12.5 kHz).</p>`,
    kp: ["B = 1/(2T)", "B_RC = (1+β)/(2T)", "fs > 2B", "6.25 kHz"]
  },
  {
    t: "mixed", src: "Past exam · Full-chain oral question",
    q: `<b>You get a block diagram of a complete transmitter/receiver with numbers. Prepare the 3-minute answer:</b> (1) explain each block, (2) sketch spectra at 2–3 points, (3) check that the sampling rate and IF are consistent, (4) say which impairment each repair block fixes.`,
    a: `<p><b>Recipe the professor follows:</b></p>
        ${ul("Explain: Tx = upconversion by mixing with a carrier; channel; Rx = (under)sampling → IF, mix with IF cosine, LPF.", "Spectra: product of cosines → sum and difference frequencies (f_c ± f_m) with ± images; sampling → shifted copies f − k·f_s; mixing → difference/sum with the IF; LPF keeps the baseband.", "Consistency: IF = midpoint of the aliased band; f_s ≥ 2·bandwidth, no overlapping images; M = T/T_s.", "Repairs: AGC (gain), carrier recovery (frequency/phase), matched/receive filter (noise), timing recovery (sampling instant), equalizer (multipath), coding (bit errors).")}
        <p>Practice by changing one number (f_s from 1200 to 1500 MHz, f₀ from 10 to 100 Hz) and recomputing the aliases.</p>`,
    kp: ["Explain blocks", "Spectra with aliases", "IF = midpoint", "Impairment → repair block"]
  }
]);
