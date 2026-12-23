/* Lecture 10 (+PS10) and Lecture 11 (+PS11) */
add("L10", [
  {
    t: "theory", src: "Lec 10 · Why timing recovery",
    q: "Why is timing (clock) recovery needed and what are the ways to implement it?",
    a: `<p>The receiver’s sampler must pick the received pulse at the <b>optimal instants</b> (the eye’s widest opening) – with matched filter + Nyquist pulse, x(kT + τ) with τ = 0 gives ISI-free symbols. The receiver’s clock has an unknown <b>offset τ</b> (propagation delay) and often a slightly wrong period (<b>period offset</b>), so the downsampler grid drifts.</p>
        ${ul("Analog: PLL-controlled oscillator driving the A/D (hardware).", "Digital: <b>free-running oscillator + interpolation</b> – oversample, then interpolate/choose the best sample on a grid with adaptive τ.", "Adaptive algorithms: τ is tuned by steepest descent/ascent on an objective.")}`,
    kp: ["Sample at eye opening", "Offset τ and period offset", "Analog PLL / digital interpolation", "Adaptive τ"]
  },
  {
    t: "exercise", src: "Lec 10 · Triangle pulse analysis",
    q: "Triangular pulse of width 2T, 2-PAM symbols s[1] = +1, s[2] = −1, sampled with timing offset τ. What is x[2] for τ = 0, 0.3T, 0.6T? Which offsets still give correct decisions?",
    a: `<p>The triangle has a one-symbol delay: at τ = 0, x[2] = s[1] = +1. A positive offset mixes in the next symbol: <code>x[2] = (1 − τ/T)·s[1] + (τ/T)·s[2] = 1 − 2τ/T</code>.</p>
        ${tbl(["τ", "x[2]", "decision (true s[1] = +1)"], [["0", "1", "correct"], ["0.3T", "0.4", "correct, smaller margin"], ["0.6T", "−0.2", "wrong"]])}
        <p>Generally x = s[k](1 − |τ|/T) + s[k±1]·|τ|/T. With opposite neighbours the sign is correct iff <b>|τ| &lt; T/2</b>, but the noise margin shrinks linearly, so we want τ → 0.</p>`,
    kp: ["Linear mix of neighbours", "1 − 2|τ|/T", "Correct for |τ| < T/2", "Margin shrinks"]
  },
  {
    t: "theory", src: "Lec 10 · Objective functions",
    q: "Which objective functions can be used to tune τ? Explain cluster variance and output power.",
    a: `<p><b>Cluster variance:</b> after the quantizer, CV(τ) = avg{(Q(x[k]) − x[k])²} – spread of samples around their nearest symbol. For the triangle: <code>CV = 2τ²/T²</code> (minimum at τ = 0, periodic in T, other minima at τ = kT).</p>
        <p><b>Output power</b> (maximise): <code>avg{x²} = 1 − 2|τ|/T + 2τ²/T²</code> – largest at τ = 0 because aligned samples have the full amplitude. No quantizer needed, but flat/degenerate for small roll-off β ≈ 0.</p>
        ${ul("Both are periodic in T (any τ + kT is an equally good clock), and local minima/maxima can exist for β ≳ 0.4 in decision-directed form.", "Training-based alternative: J = avg{(s[k−d] − x)²} avoids wrong decisions but needs a known sequence and delay d.")}`,
    kp: ["Cluster variance min", "Output power max", "Periodic in T", "Local minima for β > 0.4"]
  },
  {
    t: "theory", src: "Lec 10 · Decision-directed update",
    q: "Derive the decision-directed (DD) update for the timing offset τ.",
    a: `<p>Minimise <code>J<sub>CV</sub> = ½avg{(Q(x(kT + τ)) − x(kT + τ))²}</code>. Gradient wrt τ (treating Q(x) as locally constant): <code>−(Q(x) − x)·dx/dτ</code>. Approximate the derivative by a finite difference with step δ:</p>
        <p><code>τ[k+1] = τ[k] + µ·(Q(x[k]) − x[k])·(x(kT + τ + δ) − x(kT + τ − δ))</code>, µ = µ′/δ.</p>
        <p>Each iteration needs three samples (centre, early, late). Output-power version: <code>τ[k+1] = τ[k] + µ·x[k]·(x(τ+δ) − x(τ−δ))</code> – converges roughly 2× faster here, no quantizer. Caveat: wrong decisions at the start → the DD algorithm converges to a wrong τ.</p>`,
    kp: ["Gradient of cluster variance", "Finite-difference derivative", "Early/late samples", "τ += µ(Q−x)(x+ − x−)"]
  },
  {
    t: "graph", src: "Lec 10 · τ trajectory and offsets",
    q: "A plot of τ over iterations shows (i) convergence to a constant, (ii) a straight ramp. What do they mean?",
    a: `${ul("(i) Constant: the timing offset was static; the algorithm has locked (the ‘jitter’ around it depends on µ).", "(ii) Ramp: the transmitter and receiver clocks differ in <b>period</b> (clock period offset): the correct sampling instant drifts linearly; a first-order update then tracks with a constant lag, i.e. a nonzero slope in τ – precisely analogous to the carrier frequency offset in the PLL (ramp in θ). Tracking works if µ is large enough.")}
        <p>Final note: too large µ → noisy/unstable τ; too small → slow, cannot follow the drift.</p>`,
    kp: ["Const = timing offset", "Ramp = period offset", "Analogous to freq offset", "µ trade-off"]
  },
  {
    t: "theory", src: "PS10 · Timing in practice",
    q: "How do pulse roll-off β, noise and the choice of algorithm affect the timing recovery?",
    a: ul("Cluster-variance DD: works with SRRC; for larger β (≳ 0.4) local minima may appear and the algorithm can lock to a wrong τ.", "Output-power maximisation: flat objective for β ≈ 0 (sinc-like) ⇒ slow/ambiguous; better at larger β.", "More noise → noisier gradient ⇒ jitter in τ; smaller µ reduces it at the expense of speed.", "Wrong initial decisions: start with training or with a good initial τ.") ,
    kp: ["Local minima β>0.4", "OP flat for β≈0", "Noise → jitter", "Initial τ"]
  },
  {
    t: "exercise", src: "PS10 · Echo channel & eye opening",
    q: "Channel [1, 0, 0.3, 0, 0, 0.8], 2-PAM and 4-PAM. Is the eye open? Use the eye opening measure.",
    a: `<p>OEM = 1 − s<sub>max</sub>·Σ<sub>i≠main</sub>|b<sub>i</sub>| / (s<sub>min</sub>·|b<sub>main</sub>|) = 1 − (0.3 + 0.8)/1 = <b>−0.1</b> for 2-PAM (s<sub>max</sub> = s<sub>min</sub> = 1): <b>closed</b>. For 4-PAM (s<sub>max</sub>/s<sub>min</sub> = 3): 1 − 3.3 = −2.3: even worse. ISI from echoes (~110 % of the main tap) exceeds the margin; an equalizer is needed.</p>`,
    kp: ["OEM formula", "−0.1 closed", "4-PAM worse", "Equalizer needed"]
  },
  {
    t: "theory", src: "PS10 · Frame synchronisation",
    q: "Prepending 3 symbols to the message in BigIdeal.m garbles the decoded text. Why, and how do you fix it?",
    a: `<p>One character is encoded by <b>4 symbols</b> (4-PAM ⇒ 2 bits each, 8-bit chars). Three extra symbols shift the symbol grouping, so every group of 4 straddles two characters ⇒ garbage. Frame (symbol-level) sync is needed: find the start of the first full character.</p>
        <p><b>Fix:</b> prepend a known <b>marker</b> (pseudonoise sequence with a sharp autocorrelation), correlate the received symbols with it, and take the position of the maximum as the frame start. A 180° (polarity) flip from the carrier ambiguity shows up as a <b>negative</b> correlation peak, fixing the sign too.</p>`,
    kp: ["4 symbols per character", "Misaligned grouping", "Marker + correlation", "Negative peak = flip"]
  },
  {
    t: "theory", src: "Lec 10 · Sync hierarchy",
    q: "List all the synchronisation tasks of the receiver and the order in which they are solved.",
    a: tbl(["Task", "Problem", "Tool"], [["Carrier phase/frequency", "offset in oscillator", "PLL/Costas (Lec 8)"], ["Symbol timing", "sampling instant, period", "clock recovery (Lec 10)"], ["Equalization", "multipath ISI", "LMS/DD (Lec 11)"], ["Frame sync", "where do symbols/characters start", "marker correlation"]]) + "<p>Carrier first (demodulate), then timing, equalizer, finally frame.</p>",
    kp: ["Carrier → timing → equalizer → frame"]
  },
  {
    t: "theory", src: "Lec 10 · Steepest descent family",
    q: "What do AGC, PLL, timing recovery have in common?",
    a: `<p>All are <b>adaptive elements</b> built by (1) choosing a parameter (g, θ, τ), (2) defining an objective J(parameter) whose optimum is the desired value, and (3) updating by <b>steepest descent/ascent</b>: param ← param ± µ·dJ/dparam, with the average replaced by the instantaneous value. They share the issues of step size µ, initial value, local minima and tracking of drifts.</p>`,
    kp: ["Parameter + objective + gradient step", "µ, initial value, local minima"]
  },
  {
    t: "exercise", src: "PS10 · Period offset numbers",
    q: "Tx symbol period T = 1 ms, receiver clock is 100 ppm slow. How fast does τ drift and after how many symbols is the sample a full symbol off?",
    a: `<p>Drift per symbol = 100·10⁻⁶·T = 0.1 µs. A full symbol (1 ms) after 1 ms / 0.1 µs = <b>10 000 symbols</b> (10 s); the decision is wrong after about half that (T/2). The timing loop must track a ramp of 0.1 µs/symbol, which is easy for even a small µ.</p>`,
    kp: ["Drift = ppm × T", "10⁴ symbols", "Loop tracks ramp"]
  }
]);

add("L11", [
  {
    t: "theory", src: "Lec 11 · Channel model",
    q: "Why do we need an equalizer, and how is the channel modelled?",
    a: `<p>Multipath, echo etc. make the channel a FIR filter <code>y[k] = Σ b<sub>i</sub>s[k−i]</code> with delay spread Δ: the received pulses overlap (ISI) and the eye may close. The equalizer is a <b>linear filter h</b> with n taps, n·T<sub>s</sub> ≥ Δ, that ideally inverts the channel: B(f)·H(f) = e^{−j2πfδ} (a pure delay δ). It works in the frequency domain by boosting what the channel attenuates (and fixes selective fading) – but also amplifies noise.</p>
        <p>Assumes carrier and timing recovery are done (sample-rate = symbol-rate).</p>`,
    kp: ["FIR channel", "n·Ts ≥ Δ", "Equalizer ≈ inverse", "After carrier+timing"]
  },
  {
    t: "theory", src: "Lec 11 · Least squares",
    q: "Derive the least-squares equalizer from training data.",
    a: `<p>Received y = R·h (R is the Toeplitz matrix of the received samples r[k−m]); we want y[k] = s[k−δ]. Minimise <code>J = Σ(s[k−δ] − y[k])²</code> = ‖s − Rh‖²: normal equations <code>RᵀR h = Rᵀs</code> ⇒ <b>h = (RᵀR)⁻¹Rᵀs</b>.</p>
        <p>Delay δ matters: for channel [0.5, 1, −0.6] with n = 4: J<sub>min</sub> = 867.6 (δ=0), 143.3 (1), <b>31.8 (2)</b>, 45.0 (3) – the best delay is near the main tap plus equalizer length effects. Needs training data and a matrix inverse (offline).</p>`,
    kp: ["Toeplitz R", "h = (RᵀR)⁻¹Rᵀs", "Choose δ", "Training required"]
  },
  {
    t: "theory", src: "Lec 11 · LMS",
    q: "Derive the LMS equalizer update. What are its pros/cons relative to least squares?",
    a: `<p>Instantaneous cost ½(s[k−δ] − y[k])², gradient wrt h<sub>m</sub> → <code>h<sub>m</sub>[k+1] = h<sub>m</sub>[k] + µ·(s[k−δ] − y[k])·r[k−m]</code>. Error × regressor; no matrix inverse, can track a slowly changing channel.</p>
        ${ul("Pros: cheap, adaptive; Cons: needs training (known s[k−δ]) and delay, step size trade-off, slower convergence.")}`,
    kp: ["h ← h + µ e r", "Error = s − y", "Training needed", "Adaptive, cheap"]
  },
  {
    t: "theory", src: "Lec 11 · Decision-directed",
    q: "What changes in the decision-directed (DD) equalizer and when does it work?",
    a: `<p>Replace the unknown training error by the decision error: <code>h<sub>m</sub>[k+1] = h<sub>m</sub>[k] + µ·(Q(y[k]) − y[k])·r[k−m]</code>. <b>Blind</b> (no training, no delay), the most widely used in practice, usually after a training phase. It only works if the eye is <b>already open</b> (most decisions right); with a closed eye it can converge to wrong solutions.</p>`,
    kp: ["Q(y) − y", "Blind", "Needs open eye"]
  },
  {
    t: "theory", src: "Lec 11 · DMA",
    q: "Explain the dispersion minimisation algorithm (DMA), including γ for 4-PAM.",
    a: `<p>Without decisions: make y[k]² close to a constant γ: <code>J = ¼avg{(γ − y²)²}</code> ⇒ <code>h<sub>m</sub>[k+1] = h<sub>m</sub>[k] + µ(γ − y²)·y·r[k−m]</code>, with <code>γ = E[s⁴]/E[s²]</code>. 4-PAM {±1, ±3}: E[s²] = 5, E[s⁴] = 41 ⇒ <b>γ = 8.2</b>. Blind, no quantizer and works from a closed eye, but non-convex (may have local minima, phase/delay ambiguity); typically run first, then switched to DD.</p>`,
    kp: ["Dispersion (γ − y²)", "γ = E[s⁴]/E[s²]", "8.2", "Closed eye OK"]
  },
  {
    t: "exercise", src: "PS11 · Eye opening",
    q: "Channel [1, 1, −0.9, −0.2, 0.2, 1] vs [0.1, −0.1, 1, 0.1]: is the eye open for 2-PAM/4-PAM?",
    a: `<p>OEM = 1 − s<sub>max</sub>Σ<sub>i≠j</sub>|b<sub>i</sub>| / (s<sub>min</sub>|b<sub>j</sub>|):</p>
       ${tbl(["Channel", "main tap", "2-PAM", "4-PAM (3×)"], [["[1,1,−0.9,−0.2,0.2,1]", "1", "1−3.3 = −2.3 closed", "−8.9 closed"], ["[0.1,−0.1,1,0.1]", "1", "1−0.3 = 0.7 open", "1−0.9 = 0.1 open (barely)"]])}`,
    kp: ["OEM formula", "2nd channel open", "4-PAM tighter", "First closed"]
  },
  {
    t: "graph", src: "PS11 · Equalizer in frequency",
    q: "A channel has a frequency response with a deep notch. What does the ideal equalizer look like and what is the price?",
    a: `<p>The equalizer response is ≈ 1/B(f): a <b>peak (gain) at the notch</b>. The product is flat, removing ISI. Price: the noise at the notch frequencies is amplified too (noise enhancement); with an exact notch the inverse is unbounded, so finite-length equalizers only approximate it. A longer equalizer (more taps) resolves more.</p>`,
    kp: ["H ≈ 1/B", "Gain at notch", "Noise enhancement"]
  },
  {
    t: "theory", src: "Lec 11 · Training vs blind",
    q: "Compare LS, LMS, DD and DMA in a table.",
    a: tbl(["", "needs training", "needs open eye", "remark"], [["LS", "yes", "no", "one-shot, matrix inverse"], ["LMS", "yes", "no", "adaptive"], ["DD", "no", "yes", "refinement, most used"], ["DMA", "no", "no", "local minima"]]),
    kp: ["Training: LS, LMS", "Eye open: DD", "Blind: DD, DMA"]
  },
  {
    t: "theory", src: "Lec 11 · Choosing n and δ",
    q: "How do you choose the number of taps n and the delay δ of the equalizer?",
    a: `<p>n ≥ delay spread/T<sub>s</sub> (so it can cover the echo); more taps ⇒ lower J<sub>min</sub> but more complexity and noise. δ: the delay of the equalizer output relative to the symbol; try values 0…n and pick the lowest J<sub>min</sub> (often in the middle). For adaptive DD, δ is implicit.</p>`,
    kp: ["n ≥ Δ/Ts", "Scan δ", "Complexity vs accuracy"]
  },
  {
    t: "theory", src: "PS11 · Equalizer vs carrier/timing",
    q: "Why can the equalizer not replace the PLL and timing recovery?",
    a: `<p>An equalizer is a time-invariant (slowly adapting) FIR filter with the symbol-rate sampling; a carrier offset rotates/modulates the signal with a time-varying cos(2πγt), a time offset changes sampling – neither is a stationary filtering operation. Hence carrier and clock recovery come first, the equalizer after.</p>`,
    kp: ["Different impairments", "Order: carrier, clock, equalizer"]
  }
]);
