/* Lec 12 (coding) and whole-course mixed oral questions */
const mixLevels = () => {
  // 4-PAM levels with a slowly oscillating factor cos(0.5 i): amplitude shrinks and flips sign
  const W = 520, H = 160, Y = (v) => 80 - v * 20, rails = [3, 1, -1, -3];
  let s = rails.map((r) => `<line x1="40" y1="${Y(r)}" x2="500" y2="${Y(r)}" stroke="#ccc" stroke-dasharray="3"/><text x="34" y="${Y(r) + 3}" font-size="10" text-anchor="end">${r}</text>`).join("");
  const seq = [3, -1, 1, -3, 1, 3, -1, -3, -1, 1, 3, -3];
  seq.forEach((v, i) => { s += `<circle cx="${50 + i * 37}" cy="${Y(v * Math.cos(i * 0.5))}" r="4" fill="#c05621"/>`; });
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}<text x="${W / 2}" y="${H - 6}" font-size="11" text-anchor="middle">received symbol values over time (dashed = ideal 4-PAM levels)</text></svg>`;
};

add("L12", [
  {
    t: "theory", src: "Lec 12 · Source and channel coding",
    q: `<p>Explain in your own words the difference between <b>source coding</b> and <b>channel coding</b>. Where do they sit in the transmitter and receiver?</p>`,
    a: `<ul><li><b>Problem 1:</b> inefficiently coded messages waste channel capacity. <b>Source coding</b> preprocesses the message to remove redundant information (example: Huffman coding).</li>
        <li><b>Problem 2:</b> messages suffer bit errors on a noisy channel. <b>Channel coding</b> adds structured redundancy so the receiver can detect, and possibly correct, errors (example: linear block coding).</li>
        <li>Transmitter: message → source coder → channel coder → bits to symbols {−3,−1,1,3} → pulse shaping → … Receiver: … equalizer/quantizer → channel decoder → source decoder → message.</li></ul>
        <p>So source coding removes redundancy, channel coding adds it back in a useful, structured form.</p>`,
    kp: ["Source: remove redundancy", "Channel: add structured redundancy", "Huffman / linear block code", "Order Tx and Rx mirrored"]
  },
  {
    t: "theory", src: "Lec 12 · Information and entropy",
    q: `<p>Why is a rare symbol said to carry more information than a common one, and what does entropy measure? Illustrate with p = {½, ¼, ⅛, ⅛}.</p>`,
    a: `<p>Symbols are independent with probabilities p(x<sub>i</sub>). Information: <code>I(x<sub>i</sub>) = log₂(1/p(x<sub>i</sub>)) = −log₂ p(x<sub>i</sub>)</code> in bits. A less likely symbol carries more information; a certain symbol (p = 1) carries none; for independent symbols the information adds up.</p>
        <p>Entropy = average information: <code>H(x) = −Σ p(x<sub>i</sub>) log₂ p(x<sub>i</sub>)</code> in bits/symbol.</p>
        <p>Example: I = 1, 2, 3, 3 bits, so H = ½·1 + ¼·2 + ⅛·3 + ⅛·3 = <b>1.75 bits/symbol</b> (the total information is 9 bits).</p>`,
    kp: ["I = −log₂ p", "Rare symbol → more information", "H = average information", "H = 1.75 bits/symbol"]
  },
  {
    t: "graph", src: "Lec 12 · Entropy of a binary alphabet",
    q: `<p>Sketch the entropy H(p) of a two-symbol alphabet with p(x₁) = p. Where is it maximal, where zero, and why?</p>`,
    a: `${curve({ xmin: 0, xmax: 1, ymin: 0, ymax: 1.1, fns: [{ f: (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p)), col: "#2b6cb0" }], xticks: [[0, "0"], [0.5, "0.5"], [1, "1"]], yticks: [[0, "0"], [1, "1"]], note: "H(p) [bits/symbol]" })}
        <ul><li>H(p) = −p log₂ p − (1−p) log₂(1−p), symmetric around p = ½.</li>
        <li><b>Maximum 1 bit at p = ½</b> (both symbols equally probable = log₂ N with N = 2).</li>
        <li><b>Zero at p = 0 or 1</b>: no choice, no information.</li></ul>`,
    kp: ["Symmetric, bell-shaped", "Max 1 bit at p = ½", "0 at p = 0 and 1", "Max = log₂ N"]
  },
  {
    t: "theory", src: "Lec 12 · Maximizing entropy",
    q: `<p>Why do we want the entropy of a message to be maximal, and what does that say about source coding?</p>`,
    a: `<ul><li>Goal: maximize the flow of information, i.e. the information bits per symbol.</li>
        <li>Result shown in the lecture: H(x) ≤ log₂ N for N symbols (proof via ln y ≤ y − 1), with <b>equality exactly if all symbols are equally probable</b>.</li>
        <li>Consequence: source coding takes a source text with symbols of unequal probability and compresses it into another code whose symbols occur with (approximately) equal probability.</li></ul>
        <p>Then each coded bit carries as much information as possible.</p>`,
    kp: ["H ≤ log₂ N", "Equality for equal probabilities", "Source coding → equiprobable code symbols"]
  },
  {
    t: "exercise", src: "Lec 12 · Code efficiency",
    q: `<p>Alphabet A = {x₁, x₂, x₃, x₄}, p = {½, ¼, ⅛, ⅛}. Why does the variable-length code 1, 01, 001, 000 beat the fixed-length code 00, 01, 10, 11? Quantify with the code efficiency E<sub>c</sub>.</p>`,
    a: `<p>b(m<sub>c</sub>) = average coded bits per symbol; <code>E<sub>c</sub> = H(A) / b(m<sub>c</sub>)</code>.</p>
        ${tbl(["Code", "H(A)", "b(m_c)", "E_c"], [["fixed-length", "1.75", "2", "1.75/2 = 0.875"], ["variable-length", "1.75", "½·1+¼·2+⅛·3+⅛·3 = 1.75", "1"]])}
        <p>Check with the 8-symbol message x₁x₃x₁x₂x₂x₁x₄x₁: 16 bits fixed versus 14 bits variable. Likely symbols get short code words, so more information per bit.</p>`,
    kp: ["E_c = H / b", "Fixed: 0.875", "Variable: 1.0", "14 vs 16 bits for 8 symbols"]
  },
  {
    t: "theory", src: "Lec 12 · Huffman coding",
    q: `<p>Explain the idea of Huffman coding: why are the two least probable symbols merged first? Build the code for p = {½, ¼, ⅛, ⅛}. What if the probabilities were {0.3, 0.2, 0.15, 0.15, 0.1, 0.1}?</p>`,
    a: `<ol><li>Sort the symbols by decreasing probability.</li><li>Combine the two least probable into a pair with the summed probability (inner tree node).</li><li>Repeat until a single pair, the root, remains.</li></ol>
        <p>Code word = edge labels from root to leaf; more likely symbols get shorter words. Here: x₁ = 1, x₂ = 01, x₃ = 001, x₄ = 000.</p>
        <p>For the six-symbol alphabet: x₁ = 11, x₂ = 01, x₃ = 101, x₄ = 100, x₅ = 001, x₆ = 000. Average length b<sub>c</sub> = 2.5 bits, H = 2.471, so E<sub>c</sub> = 98.84 %.</p>`,
    kp: ["Sort, merge two smallest, repeat", "Short words for likely symbols", "1 / 01 / 001 / 000", "E_c = 98.84 % for 6 symbols"]
  },
  {
    t: "theory", src: "Lec 12 · Repetition code, ML decoding",
    q: `<p>What is a repetition code and how does the receiver decode? What changes when n = 3 becomes n = 4?</p>`,
    a: `<ul><li>Repetition code: repeat each message bit n times, e.g. n = 3: 0 → 000, 1 → 111. Channel model: each bit flips independently with probability ϵ.</li>
        <li><b>Maximum likelihood decoding:</b> interpret the received word r as the code word with the most bits in common with r.</li>
        <li>n = 3: r = 101 has 2 bits in common with 111 → decoded as 1; one flip is corrected.</li>
        <li>n = 4: r = 1010 has 2 bits in common with each code word → the 2 errors are detected, but correction is impossible, since c₀ and c₁ are equally likely.</li></ul>`,
    kp: ["Repeat each bit n times", "ML: most bits in common", "n = 3 corrects 1 flip", "n = 4: tie → detect only"]
  },
  {
    t: "theory", src: "Lec 12 · Hamming distance",
    q: `<p>Why can the n = 3 repetition code correct one error, while n = 4 cannot correct more? Use the Hamming distance and D<sub>min</sub> to explain.</p>`,
    a: `<ul><li>D(v, w) = number of bit positions in which v and w differ; D<sub>min</sub> = smallest distance between any two code words.</li>
        <li><b>Detect</b> up to D<sub>min</sub> − 1 bit flips.</li>
        <li><b>Correct</b> up to ⌊(D<sub>min</sub> − 1)/2⌋ bit flips.</li></ul>
        <p>n = 3: D<sub>min</sub> = 3 → detect 2, correct 1. n = 4: D<sub>min</sub> = 4 → detect 3, correct 1 (still only one; this is the tie seen above).</p>
        <p>Counter-example from the lecture: c₀ = 000, c₁ = 100 has D<sub>min</sub> = 1, so a single flip changes the interpretation.</p>`,
    kp: ["D = differing bits", "Detect D_min − 1", "Correct ⌊(D_min − 1)/2⌋", "n = 3 → 1 corrected"]
  },
  {
    t: "theory", src: "Lec 12 · Linear block codes",
    q: `<p>Explain what an (n, k) linear block code buys you compared to the repetition code, and why linearity makes encoding and finding D<sub>min</sub> easy. Use the (5, 2) code with G = [1 0 1 0 1; 0 1 0 1 1].</p>`,
    a: `<ul><li>k message bits are encoded into n bits: k message bits followed by n − k parity bits. Arithmetic is modulo 2; code words are linear combinations of the message bits, and the sum of two code words is a code word. The repetition code is (n, 1).</li>
        <li>Encoding: <code>c = mG</code>, with <code>G = [I | P]</code>, so p = mP (here p₀ = m₀, p₁ = m₁, p₂ = m₀ + m₁).</li>
        <li>Code words: 00 → 00000, 01 → 01011, 10 → 10101, 11 → 11110.</li>
        <li>For a linear code D<sub>min</sub> = minimum weight of the non-zero code words: weights 3, 3, 4 → <b>D<sub>min</sub> = 3</b> → detects 2, corrects 1 flip.</li></ul>`,
    kp: ["k message + n−k parity bits", "c = mG, G = [I|P]", "Modulo-2 arithmetic", "D_min = min weight = 3"]
  },
  {
    t: "exercise", src: "Lec 12 · Syndrome decoding",
    q: `<p>(5, 2) code, m = 01 is sent as c = 01011, and r = 11011 is received. Why does the syndrome reveal the error position without knowing the message? Decode r. Parity check matrix: H = [1 0 1 0 0; 0 1 0 1 0; 1 1 0 0 1].</p>`,
    a: `<ul><li>H = [Pᵀ | I] satisfies c·Hᵀ = 0 for every code word.</li>
        <li>With r = c + e (modulo 2): <b>r·Hᵀ = e·Hᵀ</b>, the syndrome depends only on the error pattern, not on the message. A syndrome ≠ 0 means r is not a code word.</li>
        <li>A precomputed table maps each syndrome to the most likely error e (e.g. 101 → bit position 1; 000 → no error).</li></ul>
        <p>Here r·Hᵀ = 101 → e = 10000 → c = r + e = 11011 + 10000 = <b>01011</b> ✓.</p>`,
    kp: ["c·Hᵀ = 0", "r·Hᵀ = e·Hᵀ", "Syndrome table → e", "Decode: c = r + e"]
  }
]);

add("MIX", [
  {
    t: "theory", src: "Mixed · Whole chain (Lec 3–12)",
    q: `<p>Walk me through the full transmitter-to-receiver chain in 1–2 minutes.</p>`,
    a: `<p><b>Tx:</b> message → source coder → channel coder → bits to symbols (e.g. {−3,−1,1,3}) → pulse shaping filter → modulation / upconversion to RF → channel (noise, interference, multipath).</p>
        <p><b>Rx:</b> analog down-conversion RF → IF → sampling (A/D) → digital down-conversion to baseband (carrier recovery) → matched filter → symbol-rate sampling (timing recovery) → equalizer → quantizer → symbols to bits → channel decoder → source decoder → message. AGC sits in front to keep the signal power constant.</p>`,
    kp: ["Tx: coding, symbols, pulse shape, upconvert", "Rx: down, AGC, carrier, matched filter", "Timing, equalizer, quantizer", "Decoders last"]
  },
  {
    t: "theory", src: "Mixed · Impairment ↔ block",
    q: `<p>Which block fixes which impairment?</p>`,
    a: `${tbl(["Impairment", "Block", "Lec"], [["time-varying signal power (fading)", "AGC", "4"], ["carrier phase/frequency offset", "carrier recovery (PLL, Costas)", "8"], ["pulse shape distortion, ISI", "Nyquist pulses", "9"], ["channel noise", "matched filter", "9"], ["clock/timing offset", "timing recovery", "10"], ["multipath, ISI from the channel", "equalizer", "11"], ["bit errors", "channel coding", "12"], ["inefficient message", "source coding", "12"]])}
        <p>Lec 2 groups these as channel corruption, desynchronization, time-varying signal power and pulse shape distortion.</p>`,
    kp: ["Fading → AGC", "Carrier → PLL", "Timing → clock recovery", "Multipath → equalizer", "Bit errors → coding"]
  },
  {
    t: "theory", src: "Mixed · Adaptive algorithm pattern (Lec 4, 8, 10, 11)",
    q: `<p>AGC, carrier recovery, timing recovery and equalization are all adaptive. Explain the common design idea: why does minimising an objective function make the receiver work, and what goes wrong if the step size µ is too big or too small?</p>`,
    a: `<p>Step size µ (Lec 4): the larger µ, the farther the correction leaps ahead (larger deviation); the smaller µ, the slower the convergence — a trade-off. Recipe (Lec 4): choose an <b>objective function</b> J of the parameter, then move the parameter by <b>steepest descent</b> (or ascent), θ[k+1] = θ[k] ∓ µ·dJ/dθ, and drop the averaging.</p>
        ${tbl(["Block", "Parameter", "Objective"], [["AGC", "gain a", "avg{(y² − Y²)²}/4"], ["Carrier", "phase θ", "J_PLL = avg{y·cos(…+2θ)}, or squared difference"], ["Timing (DD)", "offset τ", "cluster variance avg{(Q(x) − x)²}"], ["Timing (power)", "τ", "output power avg{x²}"], ["Equalizer", "filter h", "squared error / DD / dispersion"]])}
        <p>Typical issues: step size µ, objectives with local minima or flat regions.</p>`,
    kp: ["Objective J + steepest descent", "AGC, PLL, cluster variance", "Step size µ", "Local minima"]
  },
  {
    t: "theory", src: "Mixed · Why modulate and sample low (Lec 2–3)",
    q: `<p>Why is the baseband message upconverted to a carrier, and why can the receiver sample below the carrier frequency?</p>`,
    a: `<ul><li>Modulation multiplies the message by cos(2πf<sub>c</sub>t) and shifts its spectrum to ±f<sub>c</sub>: the channel carries the signal in an assigned band, and different users can share it by frequency.</li>
        <li>The receiver mixes down to IF and then to baseband; the LPF removes the double-frequency term (x(t)cos² gives ½x(t)(1 + cos 4πf<sub>c</sub>t)).</li>
        <li>Lec 3: sampling replicates the spectrum around multiples of f<sub>s</sub>, so <b>sub-Nyquist (bandpass) sampling</b> aliases the passband to a low IF. This works if the band is narrow, replicas do not overlap, and f<sub>s</sub> is at least twice the bandwidth.</li></ul>`,
    kp: ["Shift spectrum to f_c", "Mix down + LPF", "Sampling replicates spectrum", "Alias to IF, no overlap"]
  },
  {
    t: "theory", src: "Mixed · Pulse shaping filters (Lec 9)",
    q: `<p>Why do we need a Nyquist pulse, a matched filter and the SRRC pulse? How do they relate?</p>`,
    a: `<ul><li><b>Nyquist pulse:</b> a pulse whose samples at the other symbol instants are zero, so symbols do not interfere (no ISI) — and the bandwidth stays finite.</li>
        <li><b>Matched filter:</b> for white channel noise, the receive filter whose impulse response is the time-reversed pulse maximizes the SNR at the sampling instant.</li>
        <li><b>SRRC:</b> use a square-root raised cosine at transmitter and receiver. The pair is matched, and their product is a raised cosine, which is Nyquist: noise-optimal and ISI-free.</li>
        <li>Roll-off β: bandwidth (1+β)/(2T) baseband versus how fast the tails decay.</li></ul>`,
    kp: ["Nyquist: no ISI", "Matched: max SNR", "SRRC × SRRC = RC", "β trades bandwidth"]
  },
  {
    t: "theory", src: "Mixed · Carrier vs timing recovery (Lec 8, 10)",
    q: `<p>Compare carrier recovery and timing recovery: what is wrong in each case, and what is estimated?</p>`,
    a: `${tbl(["", "Carrier recovery (Lec 8)", "Timing recovery (Lec 10)"], [["Problem", "oscillator phase/frequency differs from the transmitter's", "sampling instants do not hit the optimal symbol instants"], ["Where", "demodulation to baseband", "downsampler after the matched filter"], ["Estimate", "phase θ (a frequency offset = a ramping phase)", "time offset τ (a period offset = a ramping τ)"], ["Method", "PLL / Costas loop", "cluster variance or output power maximization"]])}
        <p>Both are desynchronization problems; both are solved by an adaptive loop with an objective and steepest descent.</p>`,
    kp: ["Phase vs time offset", "Ramp = frequency/period offset", "PLL, Costas", "Cluster variance / output power"]
  },
  {
    t: "graph", src: "Mixed · Diagnose a plot",
    q: `<p>The received 4-PAM symbol values look like this. What is wrong and how do you fix it?</p>${mixLevels()}`,
    a: `<p>The symbol values are scaled by a slowly oscillating factor: the levels shrink toward 0 and even flip sign. This is not noise or ISI (which would add scatter), but a <b>carrier frequency offset</b>: the baseband is multiplied by cos(2πγt) instead of being constant.</p>
        <p><b>Fix:</b> carrier frequency/phase tracking (PLL or Costas loop in Lec 8). The phase estimate then ramps, tracking γ. AGC would not help, since the sign flips.</p>`,
    kp: ["Levels shrink and flip", "Multiplied by cos(2πγt)", "Carrier offset, not noise/ISI", "Fix: PLL / Costas"]
  },
  {
    t: "theory", src: "Mixed · What if we remove a block?",
    q: `<p>What would you see at the output if you removed (a) the AGC, (b) the equalizer, (c) timing recovery, (d) the matched filter?</p>`,
    a: `<ul><li><b>(a) No AGC:</b> time-varying signal power scales the levels, so the quantizer (fixed thresholds) makes wrong decisions.</li>
        <li><b>(b) No equalizer:</b> multipath leaves ISI; the eye diagram stays closed although noise and timing are fine.</li>
        <li><b>(c) No timing recovery:</b> sampling away from the optimum; with a clock offset the sampling instant drifts and the eye is hit only occasionally.</li>
        <li><b>(d) No matched filter:</b> more noise at the quantizer, since the matched filter maximizes the SNR.</li></ul>`,
    kp: ["No AGC → wrong levels", "No EQ → ISI from multipath", "No timing → drifting sampling", "No MF → lower SNR"]
  },
  {
    t: "theory", src: "Mixed · Training vs blind (Lec 11)",
    q: `<p>What is the difference between trained and blind equalization? Name the variants from Lec 11.</p>`,
    a: `<ul><li><b>Trained:</b> a known training sequence (e.g. a frame header) is compared with the equalizer output: least squares (direct solution) or adaptive LMS (steepest descent on the squared error).</li>
        <li><b>Blind:</b> no training signal. <b>Decision-directed:</b> if the eye is open, the quantizer output replaces the unknown symbol, so the error is Q(y) − y. <b>Dispersion-minimizing:</b> for 2-PAM s² = 1, so minimize avg{(γ − y²)²}/4 with no decisions needed.</li></ul>
        <p>Trade-off: training costs bandwidth; blind methods save it but need good starting conditions.</p>`,
    kp: ["Trained: LS, LMS", "Blind: DD, DMA", "DD needs an open eye", "DMA uses known s²"]
  },
  {
    t: "exercise", src: "Mixed · Rate and bandwidth",
    q: `<p>A 4-PAM system sends 10 kSym/s (T = 100 µs) with SRRC β = 0.5. What is the bit rate, the information rate with the (5, 2) code, and the baseband and passband bandwidth?</p>`,
    a: `<ul><li>4-PAM: 2 bits/symbol → 10 k × 2 = <b>20 kbit/s</b> coded bits.</li>
        <li>(5, 2) code: only 2 of 5 bits are message → <b>8 kbit/s</b> information.</li>
        <li>Baseband bandwidth (1+β)/(2T) = 1.5 · 5 kHz = <b>7.5 kHz</b>; passband (double sided) <b>15 kHz</b>.</li></ul>
        <p>Coding costs rate but buys error correction; β = 0.5 costs 50 % more bandwidth than the minimum 1/(2T) = 5 kHz.</p>`,
    kp: ["20 kbit/s", "8 kbit/s with (5,2)", "7.5 kHz baseband", "15 kHz passband"]
  }
]);
