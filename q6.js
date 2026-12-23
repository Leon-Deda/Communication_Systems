/* Lecture 12 (coding) and mixed whole-course questions */
add("L12", [
  {
    t: "theory", src: "Lec 12 · Information and entropy",
    q: "Define information and entropy. When is entropy maximal? Compute H for probabilities (½, ¼, ⅛, ⅛).",
    a: `<p>Information of a symbol: <code>I = −log₂ p</code> bits (rare ⇒ more information). Entropy = average information: <code>H = −Σ p<sub>i</sub> log₂ p<sub>i</sub> ≤ log₂ N</code>, with equality for <b>uniform</b> probabilities (maximum uncertainty).</p>
        <p>(½, ¼, ⅛, ⅛): H = ½·1 + ¼·2 + ⅛·3 + ⅛·3 = <b>1.75 bit/symbol</b> (vs. 2 bit for a fixed 4-symbol code).</p>`,
    kp: ["I = −log₂ p", "H = −Σ p log p", "Max for uniform: log₂ N", "1.75 bit"]
  },
  {
    t: "theory", src: "Lec 12 · Source coding efficiency",
    q: "What is the efficiency of a code? Compare a fixed-length and a variable-length code for (½, ¼, ⅛, ⅛).",
    a: `<p>Efficiency E<sub>c</sub> = H / b with b the average codeword length (bits/symbol); H is a lower bound on b.</p>
        <p>Fixed code (2 bit): b = 2 ⇒ E<sub>c</sub> = 1.75/2 = <b>0.875</b>. Variable code 0, 10, 110, 111: b = ½·1 + ¼·2 + ⅛·3 + ⅛·3 = 1.75 ⇒ E<sub>c</sub> = <b>1</b>. Short codes for frequent symbols – this is what compression exploits.</p>`,
    kp: ["Ec = H/b", "0.875", "1", "Frequent → short"]
  },
  {
    t: "theory", src: "Lec 12 · Huffman",
    q: "Explain the Huffman algorithm and why the code is prefix-free.",
    a: `<p>(1) Sort symbols by probability. (2) Merge the two least probable into one node (add probabilities), labelling the branches 0/1. (3) Repeat until one node remains; read codewords from the root to each leaf.</p>
        <p>Symbols are leaves of a binary tree ⇒ no codeword is the prefix of another ⇒ <b>instantaneously decodable</b> without separators. It is optimal among symbol-by-symbol prefix codes. The lecture example gives x₁ = 1, x₂ = 01, x₃ = 001, x₄ = 000.</p>`,
    kp: ["Merge two smallest", "Tree leaves", "Prefix-free", "Optimal"]
  },
  {
    t: "exercise", src: "Lec 12 · Huffman example",
    q: "Symbols with probabilities 0.4, 0.3, 0.2, 0.1. Build the Huffman code, the average length, the entropy and the efficiency.",
    a: `<p>Merge 0.1+0.2 = 0.3; then 0.3+0.3 = 0.6; then 0.6+0.4. One valid code: 0.4 → <b>1</b>, 0.3 → <b>01</b>, 0.2 → <b>001</b>, 0.1 → <b>000</b>. Lengths 1, 2, 3, 3.</p>
        <p>b = 0.4 + 0.6 + 0.6 + 0.3 = <b>1.9</b> bit. H = 0.4·1.32 + 0.3·1.74 + 0.2·2.32 + 0.1·3.32 = <b>1.846</b> bit. E<sub>c</sub> ≈ <b>0.972</b> (fixed code would be 1.846/2 = 0.923).</p>`,
    kp: ["Lengths 1,2,3,3", "b = 1.9", "H = 1.846", "Ec ≈ 97 %"]
  },
  {
    t: "exercise", src: "Lec 12 · Decoding",
    q: "With the code x₁ = 1, x₂ = 01, x₃ = 001, x₄ = 000, decode 0011010001.",
    a: `<p>Read bit by bit until a codeword matches: 001 → x₃, 1 → x₁, 01 → x₂, 000 → x₄, 1 → x₁. Result: <b>x₃ x₁ x₂ x₄ x₁</b>. Works unambiguously because no code is a prefix of another.</p>`,
    kp: ["Match prefix-free code", "x3 x1 x2 x4 x1"]
  },
  {
    t: "theory", src: "Lec 12 · Channel coding",
    q: "Why add redundancy? Explain the repetition code, and its error detection/correction capability.",
    a: `<p>Source coding removes redundancy, channel coding <b>adds it back in a controlled way</b> so that errors from noise can be detected/corrected. Repetition code, each bit sent n times: n = 3 detects 2 errors and corrects 1 (majority vote). n = 4: received 1010 is a tie ⇒ error detected but <b>not correctable</b>. General rule with minimum Hamming distance D<sub>min</sub>: detect D<sub>min</sub> − 1, correct ⌊(D<sub>min</sub> − 1)/2⌋. The price is rate 1/n.</p>`,
    kp: ["Controlled redundancy", "n=3: detect 2, correct 1", "Dmin rule", "Rate 1/n"]
  },
  {
    t: "exercise", src: "Lec 12 · Hamming distance",
    q: "Codewords 00000, 01011, 10101, 11110. What is D<sub>min</sub> and what can this code do?",
    a: `<p>Distances: 00000↔01011: 3, 00000↔10101: 3, 00000↔11110: 4, 01011↔10101: 4, 01011↔11110: 3, 10101↔11110: 3 ⇒ <b>D<sub>min</sub> = 3</b> (for a linear code = minimum weight of nonzero codeword). Detects 2 errors, corrects 1.</p>`,
    kp: ["Dmin = 3", "Detect 2", "Correct 1"]
  },
  {
    t: "theory", src: "Lec 12 · Linear block codes",
    q: "Describe the linear (5,2) block code: generator matrix, parity check matrix, code rate.",
    a: `<p>k = 2 info bits → n = 5 coded bits. G = [I | P] = [[1,0,1,0,1],[0,1,0,1,1]] (c = mG). Codewords: 00000, 01011, 10101, 11110. Parity-check matrix H = [Pᵀ | I] = [[1,0,1,0,0],[0,1,0,1,0],[1,1,0,0,1]], with c·Hᵀ = 0 for every codeword. Code rate k/n = <b>2/5</b>. Only 4 of 32 words are valid.</p>`,
    kp: ["G = [I|P]", "H = [Pᵀ|I]", "cHᵀ = 0", "Rate 2/5"]
  },
  {
    t: "exercise", src: "Lec 12 · Syndrome decoding",
    q: "Received r = 11011 with the (5,2) code. Decode using the syndrome. What if r = 00111?",
    a: `<p>Syndrome s = r·Hᵀ. Single-bit-error syndromes (column of H): pos1 = 101, pos2 = 011, pos3 = 100, pos4 = 010, pos5 = 001.</p>
        <p><b>r = 11011:</b> s = 101 ⇒ error in position 1 ⇒ e = 10000 ⇒ c = 01011 (info bits 01).</p>
        <p><b>r = 00111:</b> s = 111, not a single-error syndrome ⇒ at least two errors. Two different 2-bit patterns give it: e = 10010 (→ 10101) and e = 01100 (→ 01011): a tie, so the decoder may guess wrong. With D<sub>min</sub> = 3, two errors can be detected but not corrected.</p>`,
    kp: ["s = rHᵀ", "Syndrome table", "r = 11011 → 01011", "2 errors → possible miscorrection"]
  },
  {
    t: "theory", src: "Lec 12 · Shannon",
    q: "Why is there a trade-off between rate, bandwidth and noise? What does coding achieve?",
    a: `<p>Wide pulses/high-order PAM (more bits/symbol) give a higher rate but smaller noise margin; narrower bandwidth means more ISI or less rate. Channel coding trades rate (k/n) for reliability: lower error probability at the same SNR (coding gain) and operation near channel capacity. Source coding gets bits/symbol → H.</p>`,
    kp: ["Rate vs reliability", "Coding gain", "Source coding → H"]
  }
]);

add("MIX", [
  {
    t: "theory", src: "Mixed · Whole receiver",
    q: "Draw the block diagram of the digital receiver and name, for each block, the impairment it fixes.",
    a: `<p>Antenna → <b>BPF</b> (interference) → <b>AGC</b> (fading, Lec 4) → <b>A/D, IF mixer, downconversion + LPF</b> (Lec 3) with <b>carrier recovery</b> (Lec 8) → <b>matched filter / pulse correlator</b> (Lec 9) → <b>clock recovery + downsampler</b> (Lec 10) → <b>equalizer</b> (Lec 11) → <b>quantizer/decision</b> → <b>frame sync, channel decoder</b> (Lec 10/12) → source decoder.</p>
        ${tbl(["Impairment", "Block", "Lec"], [["flat fading", "AGC", "4"], ["carrier offset", "PLL / Costas", "8"], ["noise", "matched filter, coding", "9, 12"], ["timing offset", "clock recovery", "10"], ["multipath", "equalizer", "11"], ["bit errors", "channel code", "12"]])}`,
    kp: ["Order of blocks", "Impairment ↔ fix", "Lecture numbers"]
  },
  {
    t: "theory", src: "Mixed · Adaptive algorithms",
    q: "AGC, PLL, timing recovery and LMS all work in the same way. Explain the pattern.",
    a: `<p>Parameter (g, θ, τ, h) + objective J + steepest descent/ascent with step µ. Objectives: AGC ¼avg{(a² − y²)²}; PLL avg{y cos(…θ)}; timing avg{(Q(x) − x)²}; LMS avg{(s − y)²}. Common issues: µ, initial value, local minima/ambiguities (θ + kπ, τ + kT), tracking of drifts.</p>`,
    kp: ["Parameter, J, gradient", "Same pitfalls"]
  },
  {
    t: "theory", src: "Mixed · Frequency vs period offset",
    q: "Compare carrier frequency offset and clock period offset: symptoms and cures.",
    a: tbl(["", "Carrier freq. offset", "Clock period offset"], [["Symptom", "baseband multiplied by cos(2πγt); constellation/amplitude fades, signal rotates", "sampling instant drifts: eye slowly closes, symbols repeat/skip"], ["Estimate", "θ[n] ramps with slope ∝ γ", "τ ramps"], ["Fix", "dual PLL", "timing loop with enough µ"]]),
    kp: ["cos(2πγt)", "Ramps in θ and τ", "Dual PLL / timing loop"]
  },
  {
    t: "exercise", src: "Mixed · Undersampling",
    q: "10 kSym/s, SRRC β = 0.5, f<sub>c</sub> = 100 kHz. Baseband and passband bandwidth? Choose an undersampling rate f<sub>s</sub>.",
    a: `<p>B = (1+β)/(2T) = 1.5·5 kHz = <b>7.5 kHz</b> baseband; passband <b>92.5–107.5 kHz</b> (15 kHz wide). Bandpass sampling with the band (92.5, 107.5): the alias-free condition 2f<sub>u</sub>/n ≤ f<sub>s</sub> ≤ 2f<sub>l</sub>/(n−1) with n = 3 gives 2·107.5/3 = 71.67 ≤ f<sub>s</sub> ≤ 2·92.5/2 = 92.5, i.e. 71.67–92.5 kHz; e.g. <b>f<sub>s</sub> = 80 kHz</b> (M = 8 samples/symbol); the IF is 100 − 80 = 20 kHz.</p>`,
    kp: ["7.5 kHz", "92.5–107.5 kHz", "71.67–92.5 kHz", "fs = 80, IF 20"]
  },
  {
    t: "theory", src: "Mixed · Fading",
    q: "Flat vs frequency-selective fading: what are they and how are they countered?",
    a: `<p><b>Flat fading:</b> the entire signal bandwidth is scaled by the same slowly varying gain (the channel looks like a gain, delay spread &lt; symbol time) ⇒ <b>AGC</b>. <b>Selective:</b> channel gain differs across the band (multipath with delay spread ≳ T) ⇒ ISI ⇒ <b>equalizer</b>.</p>`,
    kp: ["Flat → AGC", "Selective → equalizer"]
  },
  {
    t: "graph", src: "Mixed · Eye diagrams",
    q: "What can cause a closed eye diagram? How do you identify which?",
    a: ul("Noise: vertical blur, traces random.", "Bad pulse shape/non-Nyquist: ISI, discrete extra levels.", "Timing offset: traces clean but crossings shifted, sampling away from opening.", "Multipath: extra discrete trace clusters (echo-copy ISI).", "Carrier offset: amplitude oscillates, eye opening varies over time.") + "<p>Fix: matched filter / SRRC, timing recovery, equalizer, PLL.</p>",
    kp: ["Noise, ISI, timing, multipath, carrier", "Matching fix"]
  },
  {
    t: "theory", src: "Mixed · Constellation",
    q: "What does a 4-PAM symbol-level scatter plot look like under each impairment?",
    a: tbl(["Impairment", "Look"], [["Ideal", "4 tight clusters at ±1, ±3"], ["Noise", "broadened clusters"], ["Gain error", "clusters scaled"], ["Timing offset", "clusters spread by ISI"], ["Phase offset", "clusters shrunk by cos φ"], ["Frequency offset", "clusters slide through zero"], ["Multipath", "many sub-clusters / smeared"]]),
    kp: ["Clusters", "Each symptom"]
  },
  {
    t: "exercise", src: "Mixed · Rate",
    q: "4-PAM with T = 20 µs. Bit rate? With the (5,2) code? Passband bandwidth with SRRC β = 0.25?",
    a: `<p>Symbol rate 50 kSym/s × 2 bit = <b>100 kbit/s</b>; with a (5,2) code the information rate is ×2/5 = <b>40 kbit/s</b>. Baseband B = 1.25·25 kHz = 31.25 kHz; passband 62.5 kHz.</p>`,
    kp: ["100 kb/s", "40 kb/s", "62.5 kHz"]
  },
  {
    t: "theory", src: "Mixed · Why these filters",
    q: "Why Nyquist pulses, matched filter and SRRC – how are they related to bandwidth and noise?",
    a: `<p>Nyquist: no ISI at sampling instants with finite bandwidth (RC). Matched filter: maximises SNR for white noise. SRRC at both ends = matched pair whose product is RC ⇒ both ISI-free and SNR-optimal. β sets bandwidth (1+β)/2T vs tail length/timing sensitivity.</p>`,
    kp: ["Nyquist", "Matched", "SRRC∗SRRC = RC", "β trade-off"]
  },
  {
    t: "theory", src: "Mixed · End-to-end story",
    q: "Take one character: what happens to it from the text to the text in the receiver (briefly, 1 minute)?",
    a: `<p>Char → 8 bits → (source/channel coding) → 4-PAM symbols (2 bits each) → impulse train → SRRC pulse shaping → AM upconversion (f<sub>c</sub>) → channel (fading, noise, multipath, delay, offsets) → receiver: AGC, downconversion with carrier recovery, matched filter, timing recovery + downsample, equalizer, quantizer, frame sync → symbols → bits → channel decode → char.</p>`,
    kp: ["Tx chain", "Channel impairments", "Rx chain"]
  }
]);
