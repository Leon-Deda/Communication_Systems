/* Lecture 6 (+PS6), Lecture 7 (+PS6/PS7) — oral-exam style */
const lec6Bars = (title, vals, x0, col) => {
  // bar plot of an autocorrelation, lags -7..7
  const W = 520, H = 150, base = 120, sc = 11;
  let s = `<line x1="20" y1="${base}" x2="500" y2="${base}" stroke="#555"/>`;
  vals.forEach((v, i) => {
    const x = x0 + i * 22, h = Math.abs(v) * sc;
    s += `<rect x="${x - 6}" y="${v >= 0 ? base - h : base}" width="12" height="${h}" fill="${col}" fill-opacity=".6"/>`;
  });
  s += `<text x="${W / 2}" y="14" font-size="11" text-anchor="middle" font-weight="bold">${title}</text>`;
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
};

const softPlot = (scale) => {
  // soft decisions of 4-PAM symbols multiplied by a constant factor; dashed = ideal levels
  const W = 520, H = 160, Y = (v) => 80 - v * 20, rails = [3, 1, -1, -3];
  let s = rails.map((r) => `<line x1="40" y1="${Y(r)}" x2="500" y2="${Y(r)}" stroke="#ccc" stroke-dasharray="3"/><text x="34" y="${Y(r) + 3}" font-size="10" text-anchor="end">${r}</text>`).join("");
  [3, -1, 1, -3, 1, 3, -1, -3, -1, 1, 3, -3].forEach((v, i) => {
    s += `<circle cx="${50 + i * 37}" cy="${Y(v * scale)}" r="4" fill="#c05621"/>`;
  });
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}<text x="${W / 2}" y="${H - 6}" font-size="11" text-anchor="middle">soft decisions z over time (dashed = ideal 4-PAM levels)</text></svg>`;
};

add("L6", [
  {
    t: "theory", src: "Lec 6 · Bits → symbols → signals and back",
    q: `<p><b>Explain in your own words the chain from a text message to the transmitted signal and back.</b> What does each block do?</p>`,
    a: `<p><b>Transmitter:</b> message → bits {0,1} → <b>coder</b> groups bits into symbols (4-PAM: {−3,−1,1,3}) → <b>pulse shape filter</b> turns each symbol into a pulse of width T with that amplitude → analog up-conversion.</p>
        <p><b>Receiver:</b> down-conversion to baseband → <b>pulse-matched filter</b> with sampling/downsampling (one sample per symbol) → equalizer → <b>quantizer</b> (round to nearest symbol) → <b>decoder</b> back to bits and message.</p>`,
    kp: ["Bits → symbols → pulses", "Coder + pulse shaping at Tx", "Matched filter + downsample at Rx", "Quantizer + decoder → message"]
  },
  {
    t: "exercise", src: "Lec 6 · Text to bits to symbols",
    q: `<p>The coder maps bit pairs to symbols: 00 → −3, 01 → −1, 10 → +1, 11 → +3. The letter 'H' has ASCII code 72. <b>Which 4 symbols represent 'H'? How many symbols does 'Hello' need?</b></p>`,
    a: `<p>72 = 64 + 8 = <b>01001000</b> (8 bit). Pairs: 01 | 00 | 10 | 00 → <b>−1, −3, +1, −3</b> (this matches the first four symbols of letters2pam('Hel') in the lecture).</p>
        <p>One letter = 8 bit = 4 symbols, so 'Hello' (5 letters) = 40 bit = <b>20 symbols</b>.</p>`,
    kp: ["72 = 01001000", "−1, −3, +1, −3", "4 symbols per letter", "Hello = 20 symbols"]
  },
  {
    t: "theory", src: "Lec 6 · Symbols to signals (PAM)",
    q: `<p><b>What is pulse amplitude modulation (PAM)? What do we want from a good pulse shape?</b></p>`,
    a: `<p>PAM scales the amplitude of successive pulses of width T with the symbol values (4-PAM: alphabet {±1, ±3}; one pulse per symbol time T).</p>
        ${ul("A good pulse shape <b>does not interfere</b> with neighbouring pulses (no ISI)", "uses the <b>spectrum efficiently</b>", "is <b>resilient to noise</b>", "admits a <b>low-complexity implementation</b> in the time domain")}`,
    kp: ["Pulses of width T scaled by symbols", "No intersymbol interference", "Efficient bandwidth use", "Noise resilient, simple to implement"]
  },
  {
    t: "graph", src: "Lec 6 · Square pulse vs Hamming blip / PS6 P1",
    q: `<p>We use a square pulse of width T. Sketch its spectrum. <b>What is the problem, and why is the Hamming blip a better pulse shape?</b></p>`,
    a: `<p>Square pulse: <code>X(f) = T·sinc(fT)</code>, first zero crossing at 1/T, but the <b>tails decay slowly</b>.</p>
        ${curve({ xmin: -4, xmax: 4, ymin: 0, ymax: 1.05, fns: [{ f: (x) => Math.abs(sinc(x)), col: "#2b6cb0", label: "|X(f)|/T, square pulse" }], xticks: [[-3, "−3/T"], [-2, "−2/T"], [-1, "−1/T"], [0, "0"], [1, "1/T"], [2, "2/T"], [3, "3/T"]], note: "square pulse: |sinc(fT)|" })}
        <p>A pulse narrower than T prevents ISI, but <b>any time-limited pulse has an unlimited spectrum</b>. To conserve bandwidth we want rapidly decaying tails. The Hamming blip (the Hamming window as pulse) is smooth, so its spectrum has smaller power bandwidth (99 %-bandwidth) than the square pulse (lecture plots of 'Hello').</p>`,
    kp: ["X(f) = T·sinc(fT)", "Time-limited ⇒ unlimited spectrum", "Want rapidly decaying tails", "Hamming blip: smaller 99 %-bandwidth"]
  },
  {
    t: "theory", src: "Lec 6 · Correlation",
    q: `<p><b>Why do we correlate a received signal with a known pulse or header, and why can we often use a convolution (filter) to do it?</b></p>`,
    a: `<p>Correlation measures how much knowing one signal tells you about another (a scaled copy is highly correlated) as a function of the lag k, so a peak shows where the known pulse or header sits. Formally, the crosscorrelation with lag k is <code>R<sub>x,y</sub>[k] = Σ<sub>n</sub> x[n]·y[n+k]</code> (autocorrelation: x = y).</p>
        <p>Convolution is <code>Σ<sub>k</sub> x[k]·y[n−k]</code>: one signal is <b>time-reversed</b>. Hence <b>if x (or y) is symmetric, correlation = convolution</b>.</p>`,
    kp: ["Similarity as a function of lag k", "R_xy[k] = Σ x[n] y[n+k]", "Convolution flips one signal", "Equal for a symmetric signal"]
  },
  {
    t: "theory", src: "Lec 6 · Correlation in a noisy environment",
    q: `<p>y[n] = x[n] + r[n − Δ] is a noisy measurement, where r is noise with a single-peaked autocorrelation and uncorrelated with x. <b>How can we find the delay Δ?</b></p>`,
    a: `<p>Correlate r with y: the x-part vanishes because x and r are uncorrelated (R<sub>rx</sub>[k] = 0), leaving <code>R<sub>ry</sub>[k] = R<sub>r</sub>[k − Δ]</code>.</p>
        <p>Since R<sub>r</sub> has a <b>single peak</b>, the peak of R<sub>ry</sub> sits at lag k = Δ. <b>Correlation identifies a delay even in a noisy environment.</b></p>`,
    kp: ["Uncorrelated parts drop out", "R_ry[k] = R_r[k − Δ]", "Single peak at k = Δ", "Works in noise"]
  },
  {
    t: "exercise", src: "Lec 6 · Header identification (correx.m)",
    q: `<p>A 10-symbol header is hidden in 2-PAM data of length N = 69 (29 symbols before it, 30 after). We compute xcorr(head, data). <b>How long is the correlation array, and where is the peak?</b> What does it show?</p>`,
    a: `<p>xcorr zero-pads the header to N = 69 and slides over lags −(N−1) … N−1, so the array has <b>2N − 1 = 137</b> entries (59 zeros at the tail, since 69 − 10 = 59).</p>
        <p>The header aligns with the data at lag k = −30, i.e. at index N − 30 + 1 = <b>40</b>. The <b>single peak</b> there marks the start of the header (29 symbols + 1) in the noisy data.</p>`,
    kp: ["Array length 2N − 1 = 137", "Header zero-padded to N", "Peak at lag −30, index 40", "Peak = start of header"]
  },
  {
    t: "theory", src: "Lec 6 · Signals to symbols (receive filter)",
    q: `<p><b>Explain how the receiver gets from the pulse-shaped received signal back to symbols.</b> What is a receive filter?</p>`,
    a: `${ul("Start is unknown. A <b>LPF</b> with bandwidth close to that of the pulse shape suppresses out-of-band interferers.", "The <b>pulse-matched correlator</b> (Hamming blip) enhances the peakiness of the pulses. For a <b>symmetric</b> pulse, correlation = convolution (fast FFT convolution possible) — that is called the <b>receive filter</b>.", "The <b>first local min/max</b> of the output gives the start; <b>downsampling</b> by the pulse width (10) picks the extremum of every pulse.", "<b>Normalize</b> by the energy of the blip (power × width) to recover the symbol values; then decode.")}`,
    kp: ["LPF removes out-of-band noise", "Correlate with pulse shape", "First extremum = start; downsample", "Normalize by pulse energy"]
  },
  {
    t: "graph", src: "Lec 6 · Frame synchronization markers",
    q: `<p>We prepend a marker to each frame to find its start by correlation. Below are the autocorrelations of marker A = [1,1,1,1,1,1,1,1] and B = [1,1,1,−1,−1,1,1,−1]. <b>Which is the better marker and why?</b></p>
        ${lec6Bars("xcorr(A,A): 1,2,…,7,8,7,…,1", [1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1], 40, "#c05621")}
        ${lec6Bars("xcorr(B,B): peak 8, side values small", [-1, 0, 1, 2, -1, -4, 1, 8, 1, -4, -1, 2, 1, 0, -1], 40, "#2b6cb0")}`,
    a: `<p><b>B is better.</b> A good marker has an autocorrelation with a <b>single peak</b>, like noise — such markers are called <b>pseudonoise</b>.</p>
        <p>A's autocorrelation falls off only linearly (side values 7, 6, 5 …), so with noise the peak is hard to locate (a shift by one symbol still gives 7 of 8). B has peak 8 and side values of at most 4 in magnitude, so the start is clearly identified. Insight: pseudonoise markers facilitate <b>frame synchronization</b>.</p>`,
    kp: ["Marker located by correlation", "Good marker: single autocorrelation peak", "Pseudonoise (like noise)", "A: broad triangle; B: sharp peak"]
  },
  {
    t: "mixed", src: "Lec 6 / PS6 P3 · What if…?",
    q: `<p><b>What if the pulse shape were not symmetric?</b> And <b>what if we increase the noise power</b> before correlating the Hamming-blip signal (PS6 P3)?</p>`,
    a: `${ul("<b>Asymmetric pulse:</b> correlation ≠ convolution, so a filter/conv implementation (and fast FFT convolution) would not give the correlation directly. The lecture's receive filter relies on a symmetric pulse. (xcorr vs conv/filter, see corrvsconv.m.)", "<b>More noise:</b> the pulse-matched correlation suppresses the uncorrelated noise and enhances the pulse peaks, but with increasing noise power the peaks gradually get harder to distinguish and the symbol estimates become unreliable.")}`,
    kp: ["Symmetric ⇒ correlation = convolution", "Asymmetric: filter ≠ correlation", "Correlator enhances pulse peaks", "Heavy noise: peaks vanish"]
  }
]);

add("L7", [
  {
    t: "theory", src: "Lec 7 · The ideal communication system (idsys.m)",
    q: `<p><b>Explain the ideal communication system (idsys.m) in your own words:</b> transmitter and receiver block diagram.</p>`,
    a: `<p><b>Tx:</b> text → 8-bit ASCII → 4-PAM symbols {−3,−1,1,3} → impulse generation + <b>T-wide Hamming blip</b> pulse shape (baseband x(t) = Σ m[k]p(t − kT)) → <b>mixer</b> with cos(2πf<sub>c</sub>t) → passband.</p>
        <p><b>Ideal channel:</b> received = transmitted. <b>Rx:</b> synchronized sampler (T<sub>s</sub> = T/M) → synchronized mixer cos(2πf<sub>c</sub>nT<sub>s</sub>) → <b>LPF</b> → <b>pulse correlator filter</b> → <b>downsampler</b> (soft decisions) → <b>quantizer</b> (hard decisions) → decoder → text.</p>`,
    kp: ["Coder + Hamming blip + mixer at Tx", "Ideal channel", "Sampler, mixer, LPF, correlator", "Downsampler → quantizer → decoder"]
  },
  {
    t: "exercise", src: "Lec 7 · Sampling and carrier in idsys.m",
    q: `<p>In idsys.m the symbol time is T = 1 s, the oversampling rate is M = 100 and f<sub>c</sub> = 20 Hz. <b>What are T<sub>s</sub>, the Nyquist frequency, and is f<sub>c</sub> representable?</b></p>`,
    a: `<p>T<sub>s</sub> = T/M = <b>0.01 s</b> → sampling rate 100 Hz → Nyquist frequency = oversampling rate / 2 = <b>50 Hz</b> (the slide's spectrum axis runs to ±50 Hz).</p>
        <p>The passband signal sits at f<sub>c</sub> = 20 Hz &lt; 50 Hz, so it is representable without aliasing. The double-frequency replica after mixing (2f<sub>c</sub> = 40 Hz) is also below 50 Hz and must be removed by the LPF.</p>`,
    kp: ["Ts = T/M = 0.01 s", "Nyquist = 50 Hz", "fc = 20 Hz < 50 Hz", "Replica at 40 Hz"]
  },
  {
    t: "graph", src: "Lec 7 · Demodulator mixer + LPF",
    q: `<p>The receiver multiplies the passband signal by cos(2πf<sub>c</sub>nT<sub>s</sub>). <b>Sketch the spectrum after the mixer. Why do we need the LPF, and how does it look in idsys.m?</b></p>`,
    a: `<p>The mixer copies the baseband spectrum back to 0 and creates <b>double-frequency replicas</b> at ±2f<sub>c</sub> = ±40 Hz. The LPF keeps the baseband and <b>removes the replicas</b>.</p>
        ${spec({ xmin: -60, xmax: 60, ticks: [[-40, "−40"], [-20, "−20"], [0, "0"], [20, "20"], [40, "40"], [50, "50 Hz"]], bands: [{ shape: "tri", c: -40, w: 8, h: .5, col: "#c05621", label: "replica" }, { shape: "tri", c: 0, w: 8, h: .9 }, { shape: "tri", c: 40, w: 8, h: .5, col: "#c05621", label: "replica" }], note: "after mixer, before LPF" })}
        <p>LPF in idsys.m: firpm(50, [0, 0.1, 0.2, 1], [1, 1, 0, 0]), i.e. passband up to 0.1 and stopband from 0.2 of the Nyquist frequency (5 Hz / 10 Hz).</p>`,
    kp: ["Mixer: baseband + replicas at ±2fc", "LPF removes replicas", "firpm(50, [0 .1 .2 1], [1 1 0 0])", "Stopband from 0.2·Nyquist"]
  },
  {
    t: "exercise", src: "Lec 7 · Pulse correlator and delay m = 125",
    q: `<p>The correlator output y has its first pulse minimum at m = 125 instead of 0. <b>Why is there a delay, and why do we need to know it for the downsampler?</b></p>`,
    a: `<p>Delay = L/2 of the demodulator LPF (<b>25</b>, order 50) + L/2 of the correlator (<b>50</b>, Hamming blip of length 100) + M/2 of the symbol period (<b>50</b>) = <b>125</b> samples.</p>
        <p>The correlator is matched to the T-wide Hamming blip. We use m as the <b>start offset of the downsampler</b>: from sample 125 on we pick every M = 100th sample, which hits the pulse extrema. Because of these delays the last three symbols, hence the last letter, are lost.</p>`,
    kp: ["25 + 50 + 50 = 125", "Matched to Hamming blip", "m = start of downsampler", "Delay loses last letter"]
  },
  {
    t: "theory", src: "Lec 7 · Eye diagram, soft and hard decisions",
    q: `<p><b>What is an eye diagram? What are soft decisions and hard decisions, and what does the quantizer do?</b></p>`,
    a: `${ul("<b>Eye diagram:</b> overlay consecutive segments of the correlator output (400 samples = 4 pulses), starting at m = 125. With <b>open eyes</b> the levels ±1, ±3 are clearly separated at samples 0, 100, 200, 300, 400.", "<b>Soft decisions z:</b> the downsampled pulses — the <b>history of the constellation diagram</b>, each sample an estimate of a symbol level.", "<b>Hard decisions m′:</b> the quantizer <b>rounds each soft decision to the nearest symbol</b> in {−3,−1,1,3} (quantalph.m); the decoder then maps to ASCII text.")}`,
    kp: ["Eye: overlay segments of y", "Open eyes = separated levels", "Soft decisions = constellation history", "Quantizer rounds to nearest symbol"]
  },
  {
    t: "graph", src: "Lec 7 · Carrier phase offset / PS7 P1b, P2c",
    q: `<p>The soft decisions of your receiver look like below: they sit at constant, too-small levels. <b>What is this and what does it do to the hard decisions? What if φ = π/2?</b></p>
        ${softPlot(0.5)}`,
    a: `<p>A <b>carrier phase offset φ</b> between transmitter and receiver carrier appears as a <b>scale factor cos φ</b>: x<sub>r</sub>(t) ≈ ½·x(t)·cos φ. Here cos φ is about 0.5 (φ ≈ 60°), so the levels ±3 sit near ±1.5, and are decided as ±1 ⇒ <b>erroneous hard decisions</b>.</p>
        <p>With φ = π/2, cos φ = 0: the signal vanishes completely. Fix: <b>carrier recovery</b> (Lec 8). An AGC only rescales and can compensate just a limited φ range.</p>`,
    kp: ["Phase offset φ → factor cos φ", "x_r ≈ ½ x(t) cos φ", "Levels shrink → wrong decisions", "φ = π/2: signal gone"]
  },
  {
    t: "theory", src: "Lec 7 · Carrier frequency offset vs downsampler period offset",
    q: `<p>The soft decisions look like they are modulated with a slow sinusoid, sometimes passing through zero. <b>Which two impairments can cause this, and how do the eye diagrams/causes differ?</b></p>`,
    a: `${ul("<b>Carrier frequency offset γ:</b> the receiver oscillator is f<sub>c</sub> + γ, so the reconstruction has a time-varying factor x<sub>r</sub>(t) ≈ ½·x(t)·cos(2πγt). Already for γ = 0.02 % of f<sub>c</sub> the message is garbled.", "<b>Downsampler period offset:</b> if M is off by one (101 instead of 100), the sampling instants drift through the pulses, the <b>eye diagram closes</b>, and the soft decisions look like modulated with a low-frequency sinusoid — like γ ≠ 0.")}
        <p>Fix: <b>carrier recovery</b> for γ, <b>timing recovery</b> for the downsampler.</p>`,
    kp: ["Frequency offset: cos(2πγt) factor", "Period offset M = 101: eye closes", "Same slow-sinusoid symptom", "Carrier vs timing recovery"]
  },
  {
    t: "mixed", src: "Lec 7 · Flat fading and AGC / PS6 P4",
    q: `<p><b>What is flat fading, how does it show up in the soft decisions, and how is it fixed?</b> What if the gain drops from 1 to 0.5?</p>`,
    a: `<p>Flat fading is a <b>time-varying gain that affects all frequency components uniformly</b> (e.g. a truck moving between transmitter and receiver). In the simulation the gain is 1 for the first 20 % of the samples, then drops abruptly to 0.5: the soft decisions shrink to half and hard decisions are wrong.</p>
        <p><b>Fix: AGC</b> (idsysmod2.m): the adaptive gain rises from about 1 to about <b>2</b> (= 1/0.5) and compensates the drop; the soft decisions adapt, and only 4 characters are received erroneously (during the adaptation).</p>`,
    kp: ["Uniform gain change in time", "Gain 1 → 0.5 shrinks soft decisions", "AGC: adaptive gain → about 2", "Only 4 characters wrong"]
  },
  {
    t: "mixed", src: "Lec 7 · Channel noise and multipath echos",
    q: `<p>With channel noise gain 0.6 the received signal looks buried, yet the message is perfect. <b>Why? And what happens with multipath echos — mild vs harsh?</b></p>`,
    a: `<p><b>Noise:</b> the receiver reconstructs the message without errors although the received signal is buried. The demodulator LPF and the pulse correlator suppress the broadband noise; the eye of the correlator output y is much cleaner than that of the demodulated signal.</p>
        <p><b>Multipath:</b> echos give a non-flat channel frequency response. With three <b>mild</b> echos the symbol constellations smear into stripes that are narrow enough: all hard decisions are error free. With <b>harsh</b> echos the constellations wash out and hard decisions become erroneous. Fix: <b>equalization</b>.</p>`,
    kp: ["Noise: LPF + correlator help", "Multipath = non-flat frequency response", "Mild: narrow stripes, no errors", "Harsh: washed out, errors"]
  },
  {
    t: "mixed", src: "Lec 7 · Downsampler timing offset",
    q: `<p><b>What if the first pulse extremum is not detected properly</b> — the downsampler uses m = 125 but the actual offset is 100? What do you see?</p>`,
    a: `<p>The offset m sets the sampling time of <b>all</b> following pulses, so every pulse is sampled <b>shifted</b> by 25 samples from its extremum. The eye diagram is no longer sampled at its widest opening, the soft decisions are off their levels, and <b>errors</b> appear.</p>
        <p>Fix: <b>timing recovery</b> (reduces downsampler timing and period offsets).</p>`,
    kp: ["m shifts all sampling times", "Sampling away from pulse peak", "Errors in soft/hard decisions", "Timing recovery"]
  },
  {
    t: "theory", src: "Lec 7 · Repairing impairments / B3IG / PS7 P2",
    q: `<p><b>Which adaptive component repairs which impairment? What is the B3IG and how do we use it?</b></p>`,
    a: `${tbl(["Impairment", "Remedy (Step 4 of SRD)"], [["Carrier frequency and phase offsets", "Carrier recovery"], ["Broadband channel noise", "Receive filtering, coding"], ["Downsampler timing and period offset", "Timing recovery"], ["Multipath echos, narrowband interferers", "Equalization"]])}
        <p>(Flat fading: AGC.) <b>B3IG</b> = Basic Black Box Impairment Generator: a transmitter that combines idsys.m and impsys.m with configurable impairments. Use it: <b>1)</b> first make sure your receiver works without impairments, <b>2)</b> then subject it to increasingly harsher impairments (PS7: tune receiver_gain, add AGC, vary SNR).</p>`,
    kp: ["Carrier recovery: freq/phase", "Timing recovery: sampler offsets", "Equalization: multipath", "B3IG: test receiver step by step"]
  }
]);
