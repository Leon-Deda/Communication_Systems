/* Lecture 6 (+PS6), Lecture 7 (+PS6/PS7) */
add("L6", [
  {
    t: "theory", src: "Lec 6 · Overview",
    q: "Describe the chain from text to transmitted signal and back (4-PAM system). Which block does what?",
    a: `<p><b>Transmitter:</b> text → ASCII (8 bit/char) → <b>coder</b> maps bit pairs to 4-PAM symbols {−3,−1,+1,+3} → <b>pulse shaping filter</b> (one pulse per symbol, amplitude = symbol) → analog up-converter (carrier).</p>
        <p><b>Receiver:</b> down-conversion to IF/baseband → <b>pulse-matched filter</b> (correlator) → downsampling (one sample per symbol) → equalizer → <b>quantizer</b> (hard decision) → <b>decoder</b> (symbols → bits → ASCII → text).</p>`,
    kp: ["Text → bits → symbols → pulses", "Pulse shaper + up-converter", "Matched filter, downsampler, quantizer, decoder"]
  },
  {
    t: "exercise", src: "Lec 6 · letters2pam",
    q: "Encode the letter 'H' (ASCII 72) into 4-PAM symbols with the mapping 00→−3, 01→−1, 10→+1, 11→+3. How many symbols does “Hello” need and what is the bit rate for T = 1 s?",
    a: `<p>72 = 01001000₂ → pairs <b>01 00 10 00</b> → <b>−1, −3, +1, −3</b>. (Check: 'e' = 101 = 01100101 → −1, +1, −1, −1.)</p>
        <p>“Hello” = 5 chars · 8 bit = 40 bit = <b>20 symbols</b> (4 symbols per character). 4-PAM carries 2 bit/symbol ⇒ for T = 1 s: 1 symbol/s = 2 bit/s.</p>`,
    kp: ["72 = 01001000", "−1 −3 +1 −3", "4 symbols per char", "2 bits/symbol"]
  },
  {
    t: "theory", src: "Lec 6 · Pulse shapes",
    q: "What makes a good pulse shape? Compare the square pulse and the Hamming blip.",
    a: `<p>A good pulse shape (1) does not interfere with neighbouring pulses (no ISI), (2) uses the spectrum efficiently, (3) is resilient to noise, (4) is cheap to implement in the time domain.</p>
        ${ul("<b>Square pulse:</b> easy, T-wide so no overlap, but its spectrum is a sinc with <b>slowly decaying tails</b> (a time-limited pulse has unlimited bandwidth) → wasteful bandwidth.", "<b>Hamming blip</b> w[n] = 0.54 − 0.46cos(πn/n₀), 0 ≤ n ≤ 2n₀: smooth edges → much faster decaying spectrum, smaller 99 % power bandwidth than the square pulse.")}`,
    kp: ["4 criteria", "Square: sinc tails", "Hamming: smaller power bandwidth", "Time-limited ⇒ unbounded bandwidth"]
  },
  {
    t: "exercise", src: "PS6 · Problem 1 (bandwidth)",
    q: "Derive/state the spectrum of a single square pulse (width T, height 1) and of a square wave with pulses of width T and period 2T. Compare their zero-crossing bandwidth with a random ±1 pulse sequence (2-PAM).",
    a: `${ul("<b>Single pulse (−T/2…T/2):</b> <code>X<sub>p</sub>(f) = T·sinc(fT)</code>, continuous spectrum, first zeros at ±1/T ⇒ zero-crossing bandwidth <b>1/T</b>.", "<b>Square wave</b> (period 2T, duty 50 %): periodic ⇒ <b>line spectrum</b> at f = k/(2T) with weights ½sinc(k/2); same sinc envelope, envelope zero-crossing at 1/T (even harmonics vanish).", "<b>Random ±1 pulses (2-PAM):</b> continuous spectrum with the pulse’s sinc-shaped envelope; still first zero at 1/T, scalloped contour from the random data. So bandwidth is set by the pulse shape, not the data.")}`,
    kp: ["T sinc(fT)", "Zero crossing 1/T", "Square wave = lines", "Random PAM follows pulse envelope"]
  },
  {
    t: "theory", src: "Lec 6 · ISI",
    q: "What is intersymbol interference? How can it be prevented and what is the price?",
    a: `<p>ISI: pulses overlap so that the sample at one symbol time contains contributions of neighbouring symbols.</p>
        ${ul("Prevent with a pulse <b>narrower than T</b> (square pulse, Hamming blip of width T) – then no overlap.", "Price: a time-limited pulse has an unbounded spectrum → wide bandwidth. To save bandwidth we want pulses with rapidly decaying spectral tails, which are wider in time ⇒ must be designed such that they are still zero at the other sampling instants (Nyquist pulses, Lec 9).")}`,
    kp: ["Overlap of pulses", "Narrow pulse avoids ISI", "Bandwidth price"]
  },
  {
    t: "theory", src: "Lec 6 · Correlation",
    q: "Define cross- and autocorrelation. How does correlation differ from convolution? When are they equal?",
    a: `<p><code>R<sub>x,y</sub>[k] = Σ<sub>n</sub> x[n]·y[n+k]</code> (finite signals: n = 0..N−k−1; infinite power signals: average over T). Autocorrelation: y = x. It measures how much one signal tells about the other at lag k. Scaled copies are strongly correlated. In Matlab <code>xcorr(x,y) = R<sub>y,x</sub></code>.</p>
        <p>Convolution <code>Σx[k]y[n−k]</code> <b>time-reverses</b> one signal; correlation does not. They are <b>equal if x (or y) is symmetric</b>, x[n] = x[−n]. ⇒ for a symmetric pulse the matched correlator can be implemented as a convolution/filter (even with FFT).</p>`,
    kp: ["Σx[n]y[n+k]", "No time reversal", "Equal for symmetric signal"]
  },
  {
    t: "theory", src: "Lec 6 · Correlation in noise",
    q: "How can correlation find the delay of a known signal hidden in noise? Why does it work?",
    a: `<p>Let y[n] = x[n] + r[n−Δ] be the noisy measurement; correlate with the known sequence r (e.g. a header) that has an autocorrelation with a <b>single peak</b> and is uncorrelated with x: <code>R<sub>r,y</sub>[k] = R<sub>r,x</sub>[k] + R<sub>r</sub>[k−Δ] = R<sub>r</sub>[k−Δ]</code>.</p>
        <p>The <b>peak position gives Δ</b>. Noise adds randomly to all lags but is uncorrelated with the header and does not produce a comparable peak. Example: 10-symbol header in 69 samples of noisy 2-PAM data; xcorr output has length 2N−1 = 137.</p>`,
    kp: ["Header with single-peaked autocorrelation", "Uncorrelated noise averages out", "Peak position = delay"]
  },
  {
    t: "exercise", src: "Lec 6 · Pseudonoise markers",
    q: "Markers A = [1 1 1 1 1 1 1 1] and B = [1 1 1 −1 −1 1 1 −1]. Compute their autocorrelations for lags 0…7 and say which is a better frame marker.",
    a: tbl(["lag", "0", "1", "2", "3", "4", "5", "6", "7"], [
      ["R<sub>A</sub>", "8", "7", "6", "5", "4", "3", "2", "1"],
      ["R<sub>B</sub>", "8", "1", "−4", "−1", "2", "1", "0", "−1"]
    ]) + `<p>A’s autocorrelation is a wide triangle – the peak is ambiguous. B has a <b>sharp peak (8) with small side values</b> like noise ⇒ a <b>pseudonoise</b> marker. A good marker has a single-peaked autocorrelation, so correlation with the received data locates the frame start reliably.</p>`,
    kp: ["A: triangle, ambiguous", "B: peak 8, small sidelobes", "Pseudonoise = noise-like autocorrelation"]
  },
  {
    t: "theory", src: "Lec 6 · Receiver steps",
    q: "Explain the receive filter / pulse-matched correlator and how symbol values are recovered from the received pulse-shaped signal.",
    a: `<ol><li>Low-pass filter (bandwidth ≈ pulse bandwidth) to suppress out-of-band interferers.</li><li><b>Correlate with the pulse shape</b> (matched correlator; for symmetric pulses = convolution = “receive filter”): enhances the peakiness of each pulse.</li><li>In the correlated signal each pulse is as wide as the blip; the <b>first local minimum/maximum</b> marks the start (sample delay).</li><li><b>Downsample by M</b> (samples per symbol) starting there → one extremum per pulse.</li><li><b>Normalise</b> by the pulse energy (power × width) to get soft symbol values, then quantise and decode.</li></ol>`,
    kp: ["LPF", "Correlate with pulse", "First extremum = timing", "Downsample by M", "Normalise by energy"]
  },
  {
    t: "theory", src: "Lec 6 · Frame synchronisation",
    q: "Why do we need frame synchronisation, and how is it achieved?",
    a: `<p>The decoder must know <b>where a group of symbols (here the 4 symbols encoding one ASCII character) starts</b>; one symbol too early/late garbles all characters.</p>
        <p>Group symbols into frames and <b>prepend a marker (header)</b>; the receiver correlates the received symbol stream with the marker and takes the correlation peak as the frame start. The marker should be pseudonoise (single sharp autocorrelation peak).</p>`,
    kp: ["Find start of character/frame", "Marker prepended", "Correlation peak"]
  },
  {
    t: "exercise", src: "Lec 6 · xcorr details",
    q: "Header of 10 symbols, data of N = 69 symbols. What is the length of xcorr(head, data) and how many zeros are at its tail? Why is the correlation with a 180° phase-flipped signal still useful?",
    a: `<p>xcorr zero-pads the shorter argument to N = 69 and returns <b>2N − 1 = 137</b> values (lags −(N−1)…N−1). There are N − 10 = <b>59 zeros at the tail</b> (lags where the shifted header no longer overlaps the data); the peak appears at the lag where header and data are aligned.</p>
        <p>If the signal is multiplied by −1 (180° carrier phase), the correlation peak becomes a <b>negative</b> peak – its magnitude still locates the header, and its sign tells that the polarity has to be flipped (PS10 3c).</p>`,
    kp: ["2N−1 = 137", "59 zeros", "Peak at alignment", "Negative peak = 180° flip"]
  }
]);

add("L7", [
  {
    t: "graph", src: "Lec 7 · Ideal system (idsys.m)",
    q: "Draw the block diagram of the ideal 4-PAM transmitter and receiver (idsys.m) and state the function of each block. Which assumptions make it “ideal”?",
    a: `<p><b>Tx:</b> char string → 4-PAM coder (8-bit ASCII → symbols {±1,±3}) → T-spaced impulse generation → Hamming-blip pulse-shape filter (M = 100 samples/symbol) → mixer cos(2πf<sub>c</sub>t) (f<sub>c</sub> = 20 Hz) → passband signal.</p>
        <p><b>Rx:</b> sampler (T<sub>s</sub> = T/M) → mixer cos(2πf<sub>c</sub>nT<sub>s</sub>) → LPF (firpm(50,[0 .1 .2 1],[1 1 0 0])) removes the 2f<sub>c</sub> replica → pulse correlator (Hamming blip) → downsampler (M, offset m) → soft decisions → quantizer → hard decisions → decoder → message.</p>
        <p><b>Ideal:</b> ideal channel (r = transmitted), synchronised sampler, mixer with exact carrier frequency and phase, known delay/timing.</p>`,
    kp: ["Tx chain", "Rx chain with LPF, correlator, downsampler", "Quantizer = hard decisions", "Ideal = no impairments, everything synchronised"]
  },
  {
    t: "exercise", src: "Lec 7 · Delay bookkeeping",
    q: "In idsys.m the correlator output y is downsampled starting at m = 125. Explain where 125 comes from. Why is the last letter lost?",
    a: `<p>m is the total delay until the first pulse extremum: <b>25</b> (L/2 of the 51-tap demodulator LPF) + <b>50</b> (L/2 of the correlator) + <b>50</b> (M/2: the extremum of the first pulse lies half a symbol after its start) = <b>125</b>.</p>
        <p>The LPF and the correlator delay the signal (≈ 3 symbols in total) so the tail of the message is pushed beyond the end of the signal ⇒ the last symbols – and thus the last letter – are lost.</p>`,
    kp: ["25 + 50 + 50 = 125", "Filter delay L/2", "Delay shifts last symbols out"]
  },
  {
    t: "graph", src: "Lec 7 · Eye diagram",
    q: "What is an eye diagram, how is it constructed in idsys.m, and what do you read from it?",
    a: `<p>Overlay consecutive segments of the correlator output y (here 400 samples ≈ 4 pulses, starting at m = 125). With correct timing the symbol values {±1,±3} are clearly separated at the sampling instants (samples 0, 100, 200, 300, 400) – the <b>“eyes” are open</b>.</p>
        ${ul("<b>Vertical opening</b> = noise/ISI margin (distance between levels).", "<b>Horizontal opening</b> = timing margin (how wrong the sampling instant may be).", "Closed eye ⇒ decision errors (noise, ISI, wrong timing, period offset).")}`,
    kp: ["Overlay segments", "Open eyes at sampling times", "Vertical = amplitude margin", "Horizontal = timing margin"]
  },
  {
    t: "theory", src: "Lec 7 · Soft/hard decisions",
    q: "What are soft and hard decisions and what is the constellation (history) plot?",
    a: `<p><b>Soft decisions z</b>: downsampler outputs, real-valued estimates of the symbol levels (one per symbol). <b>Hard decisions m′</b>: quantizer rounds each estimate to the nearest symbol ∈ {−3,−1,1,3} (<code>quantalph.m</code>). The decoder (<code>pam2letters.m</code>) turns hard decisions into text.</p>
        <p>The <b>constellation history</b> plots z over time – a history of how well the estimates cluster around the four levels; impairments show up as smeared, scaled or drifting clusters.</p>`,
    kp: ["Soft = estimate", "Hard = rounded symbol", "Constellation = scatter of soft decisions"]
  },
  {
    t: "theory", src: "Lec 7 + PS6 P4 · Flat fading",
    q: "Simulate flat fading (gain G between 0.2 and 0.6 of the total time). What does the receiver show and how does AGC help? What gain does the AGC reach for G = 0.5?",
    a: `<p>Flat fading = time-varying gain affecting <b>all frequencies equally</b> (e.g. a truck between Tx and Rx): g(t) = G for 0.2T<sub>tot</sub> ≤ t &lt; 0.6T<sub>tot</sub>, else 1.</p>
        ${ul("Without AGC the soft decisions shrink to G times their values ⇒ with G = 0.5 the level ±3 becomes ±1.5, exactly on the decision threshold between 1 and 3 ⇒ errors during the fade.", "With AGC (idsysmod2) the adaptive gain compensates: for a gain drop to 0.5 it <b>rises to about 2</b>; only a few characters (4 in the lecture example) are wrong, during the adaptation transient.", "Constellation history and eye diagram show the clusters shrinking, then re-expanding.")}`,
    kp: ["Gain affects all frequencies", "Soft decisions shrink", "AGC gain → ≈ 1/G = 2", "Errors only in transient"]
  },
  {
    t: "theory", src: "Lec 7 · Channel noise & multipath",
    q: "How do (a) broadband channel noise and (b) mild/harsh multipath echos show up in eye diagrams and soft decisions, and why does the receiver survive some of them?",
    a: `${ul("<b>(a) Noise:</b> even if noise visibly buries the signal in time/spectrum, the LPF + pulse-matched correlator average noise out (SNR gain) – the eye of the correlator output is much more open than the demodulated signal’s eye ⇒ message can be received without errors at moderate noise.", "<b>(b) Mild multipath:</b> clusters smear into <i>stripes</i> that are still narrow ⇒ hard decisions error-free. <b>Harsh multipath:</b> stripes overlap (clusters wash out) ⇒ erroneous decisions (ISI). Needs an equalizer.")}`,
    kp: ["Matched filter averages noise", "Mild echo: narrow stripes", "Harsh echo: washed out → errors"]
  },
  {
    t: "theory", src: "Lec 7 + PS7 · Recognising impairments",
    q: "How do you recognise carrier phase offset, carrier frequency offset, timing offset and period (clock) offset in the soft decisions/eye diagram?",
    a: tbl(["Impairment", "Effect", "Symptom"], [
      ["Carrier phase offset φ", "x<sub>r</sub> ≈ ½x cos φ", "constellation scaled (cos φ); φ = π/2 → collapses to 0; errors when scaled below decision thresholds"],
      ["Carrier frequency offset γ", "x<sub>r</sub> ≈ ½x cos(2πγt)", "soft decisions <b>garbled</b>, periodically pulsating in and out through zero (and flipping sign)"],
      ["Downsampler timing offset", "sampling at wrong instants", "all samples off the extrema; some pulses read wrong; eye diagram sampled away from its opening"],
      ["Downsampler period offset (M ± 1)", "sampling instant drifts", "<b>eye closes</b>; soft decisions look modulated with a low-frequency sinusoid, like a carrier frequency offset"],
      ["Noise / echo / fading", "see above", "blurred clusters / stripes / shrinking clusters"]
    ]),
    kp: ["Phase: constant scale", "Freq: time-varying scale", "Timing: wrong instant", "Period: drift, looks like freq offset"]
  },
  {
    t: "exercise", src: "PS7 · 1(c) AGC & phase offset",
    q: "A carrier phase offset φ scales the demodulated signal by cos φ. Over which range of φ can the AGC compensate? What happens near φ = π/2 and beyond?",
    a: `<p>The AGC measures the output power and restores it, so it can undo any <b>scaling</b> cos φ ≠ 0 – i.e. for |φ| &lt; π/2 the gain becomes ≈ 1/cos φ. As φ → π/2 the required gain explodes (signal and noise amplified; cos φ = 0 ⇒ nothing to recover). For |φ| &gt; π/2 the scale factor is negative: with the sign(a) variant the AGC may settle on a negative gain, which restores the power but still leaves the symbol polarity as inverted/unknown (must be solved by carrier recovery / marker, PS10).</p>
        <p>So AGC only fixes the amplitude part – it is no replacement for carrier phase recovery.</p>`,
    kp: ["Gain ≈ 1/cos φ", "Fails near π/2", "Sign flip for |φ| > π/2", "AGC ≠ phase recovery"]
  },
  {
    t: "exercise", src: "PS7 · 2(e)/(f) Sampling rate change",
    q: "BigIdeal.m: the sampling frequency is reduced from 100 Hz to 50 Hz and then to 15 Hz (assume carrier f<sub>c</sub> = 20 Hz, T = 1 s). What changes in the receiver?",
    a: `${ul("Oversampling factor M = f<sub>s</sub>·T drops from 100 to <b>50</b> (then 15): the number of samples per symbol, the SRRC/correlator length in samples, the delay m and the downsampling factor must be adapted.", "<b>f<sub>s</sub> = 50 Hz:</b> sampling theorem needs f<sub>s</sub> &gt; 2(f<sub>c</sub> + f<sub>B</sub>) ⇒ OK only while the highest passband component stays below 25 Hz, i.e. f<sub>B</sub> &lt; 5 Hz.", "<b>f<sub>s</sub> = 15 Hz</b> &lt; 2f<sub>c</sub>: Nyquist is violated for the passband signal, but <b>undersampling</b> may still work: the carrier aliases to 20 mod 15 = 5 Hz (an IF) – the receiver must mix with the aliased carrier instead of 20 Hz (like Lec 3) and the band must not overlap its mirror.")}
        <p>Check with spectrum plots on the receiver side to see where the band ends up.</p>`,
    kp: ["M = fs·T", "Pulse length/delay in samples", "Nyquist for passband", "Undersampling: alias carrier at fc mod fs"]
  },
  {
    t: "theory", src: "Lec 7 · Step 4 of SRD",
    q: "Which adaptive receiver component repairs which impairment?",
    a: tbl(["Impairment", "Adaptive component", "Lecture"], [
      ["carrier frequency + phase offset", "carrier recovery (PLL, Costas)", "8"],
      ["broadband channel noise", "receive filtering (matched filter) and coding", "9, 12"],
      ["downsampler timing / period offset", "timing (clock) recovery", "10"],
      ["multipath echos, narrowband interferers", "equalization", "11"],
      ["flat fading", "AGC", "4"],
      ["bit errors from noise", "channel coding", "12"]
    ]) + "<p>B3IG (Basic Black Box Impairment Generator) is the test transmitter: first make the receiver work for the ideal system, then subject it to increasingly harsh impairments.</p>",
    kp: ["Carrier → PLL", "Timing → clock recovery", "Echo → equalizer", "Noise → matched filter + coding"]
  },
  {
    t: "theory", src: "PS6 · Correlation vs convolution",
    q: "How does a correlator find a known pulse in a signal, and how does correlation differ from convolution?",
    a: `<p>Cross-correlation <code>r[k] = Σ x[n]·p[n−k]</code> slides the pulse p along x and sums products: it peaks where x contains a copy of p (aligned). Convolution <code>(x∗p)[k] = Σ x[n]·p[k−n]</code> is the same operation with the pulse <b>time-reversed</b>. So correlating with p = filtering with the time-reversed p (a matched filter).</p>
        <p>For a symmetric pulse (e.g. Hamming blip) the two coincide. Peak height ∝ pulse energy and the sign gives the symbol polarity, so sampling the correlator output at the right instants recovers the PAM symbols.</p>`,
    kp: ["Slide and sum", "Convolution = correlation with reversed pulse", "Peak = alignment", "Symmetric pulse: identical"]
  }
]);
