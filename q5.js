/* Lec 10 (Timing Recovery) and Lec 11 (Linear Equalization): oral-exam style */
const stemPlot = (vals, note) => {
  const W = 520, H = 150, Y0 = 100, S = 70;
  let s = `<line x1="30" y1="${Y0}" x2="500" y2="${Y0}" stroke="#555"/>`;
  vals.forEach((v, i) => {
    const x = 60 + i * 70;
    s += `<line x1="${x}" y1="${Y0}" x2="${x}" y2="${Y0 - v * S}" stroke="#2b6cb0" stroke-width="3"/><circle cx="${x}" cy="${Y0 - v * S}" r="4" fill="#2b6cb0"/><text x="${x}" y="${Y0 + 16}" font-size="10" text-anchor="middle">${i}</text><text x="${x + 12}" y="${Y0 - v * S - 6}" font-size="10" fill="#333">${v.toFixed(2)}</text>`;
  });
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}<text x="${W / 2}" y="${H - 6}" font-size="11" text-anchor="middle">${note}</text></svg>`;
};

const cvPowerPlot = () => {
  const u = (t) => ((((t + 0.5) % 1) + 1) % 1) - 0.5;
  return curve({
    xmin: -1.5, xmax: 1.5, ymin: 0, ymax: 1.1,
    xticks: [[-1, "−T"], [-0.5, "−T/2"], [0, "0"], [0.5, "T/2"], [1, "T"]],
    yticks: [[0.5, "0.5"], [1, "1.0"]],
    fns: [
      { f: (t) => 2 * u(t) * u(t), col: "#c05621", label: "cluster variance (min at τ = nT)" },
      { f: (t) => 1 - 2 * Math.abs(u(t)) + 2 * u(t) * u(t), col: "#2b6cb0", label: "avg{x²[k]} (max at τ = nT)" }
    ],
    note: "2-PAM, triangular pulse: both periodic in τ with period T"
  });
};

const tauPlot = () => curve({
  xmin: 0, xmax: 5000, ymin: -0.1, ymax: 0.4,
  xticks: [[0, "0"], [1000, "1000"], [2000, "2000"], [3000, "3000"], [4000, "4000"], [5000, "5000"]],
  yticks: [[0, "0"], [0.3, "0.3"]],
  fns: [
    { f: (k) => 0.3 * (1 - Math.exp(-k / 500)), col: "#2b6cb0", label: "small μ: slow, smooth" },
    { f: (k) => 0.3 * (1 - Math.exp(-k / 120)) + 0.02 * Math.sin(k / 9) * Math.exp(-k / 800), col: "#c05621", label: "large μ: fast, jittery" }
  ],
  note: "offset estimate τ[k] vs iteration k (sampler offset −0.3 ⇒ τ → +0.3)"
});

add("L10", [
  {
    t: "theory", src: "Lec 10 · Timing recovery / PS10 P2",
    q: `<p><b>What is timing recovery and why do we need it?</b> Explain the baseband PAM model with the unknown offset τ.</p>`,
    a: `<p>Timing (clock) recovery determines the <b>optimal sampling points</b> at the receiver, where the eye is open widest.</p>
        ${ul(`Model: symbols s[i] → pulse shaper g<sub>T</sub> → channel c → receive filter g<sub>R</sub> (+ noise); composite h = g<sub>T</sub>∗c∗g<sub>R</sub>.`,
          `The sampler downsamples by M with an exact interval T but an <b>unknown offset τ</b>: x[k] = x(kT/M + τ).`,
          `Goal: find the "best" τ. Options: analog or digital processing selects τ, or a free-running oscillator plus digital interpolation (the SDR way).`,
          `Assumes ideal frequency conversion; in PS10 carrier recovery (PLL) comes first, then timing recovery.`)}`,
    kp: ["Optimal sampling points, eye widest", "Unknown offset τ in x(kT/M+τ)", "Goal: best τ", "Free-running clock + interpolation"]
  },
  {
    t: "theory", src: "Lec 10 · Time-domain analysis",
    q: `<p>Simplified model: no noise, 2-PAM s[i] = ±1, M = 1, composite h(t) a <b>triangle of width 2T</b>. What does the sampler output for τ = T (or 0) and for 0 &lt; τ &lt; T? When does the quantizer still decide correctly?</p>`,
    a: `${ul(`<b>τ = T</b>: h(kT+τ) = 1 for k = 0, else 0, a <b>Nyquist pulse</b> ⇒ no ISI.`,
          `<b>τ = 0</b> (same as multiples of T): one pulse contributes ⇒ x[k] = s[k−1]: just a delay T, the sampler is synchronized with the transmitter pulse.`,
          `<b>0 &lt; τ<sub>0</sub> &lt; T</b>: two pulses contribute, e.g. x[2] = s[2]·τ<sub>0</sub>/T + s[1](1 − τ<sub>0</sub>/T), a linear combination of neighbours.`)}
        <p>Equal neighbours give x = s[1]; different neighbours give 1 − 2τ<sub>0</sub>/T (for s[1] = +1). If |τ| &lt; T/2 the sign is still right and the quantizer recovers s[k−1] (eye open). For |τ| ≥ T/2, errors are likely.</p>`,
    kp: ["τ=T: Nyquist pulse", "τ=0: x[k]=s[k−1], delay T", "Else: mix of two symbols (ISI)", "|τ|<T/2 ⇒ correct decisions"]
  },
  {
    t: "exercise", src: "Lec 10 · Triangular-pulse example",
    q: `<p>Same model, T = 1. Neighbours s[1] = +1, s[2] = −1. Compute x[2] for τ = 0.3T and for τ = 0.6T. Which one is decided correctly (target s[1])?</p>`,
    a: `<p>Use x[2] = s[2]·τ/T + s[1](1 − τ/T) = −τ + (1 − τ) = 1 − 2τ (T = 1).</p>
        ${ul(`τ = 0.3: x[2] = 1 − 0.6 = <b>0.4</b> ⇒ sign +, correct (s[1] = +1).`,
          `τ = 0.6: x[2] = 1 − 1.2 = <b>−0.2</b> ⇒ sign −, <b>wrong</b>.`)}
        <p>The switch happens at τ = T/2 where x[2] = 0: "if τ<sub>0</sub> &lt; T/2 the quantizer recovers the correct symbols".</p>`,
    kp: ["x[2] = 1 − 2τ/T", "0.3T → 0.4, correct", "0.6T → −0.2, wrong", "Threshold at T/2"]
  },
  {
    t: "theory", src: "Lec 10 · Cluster variance",
    q: `<p><b>What is the cluster variance in words, and why does a small value tell us we sample at the right time?</b> What does it look like versus τ in the 2-PAM triangle example?</p>`,
    a: `<p>The cluster variance is the average squared decision error:</p>
        <p style="text-align:center">CV = avg{e²[k]} = avg{(Q(x[k]) − x[k])²}</p>
        <p>It measures how tightly the samples cluster around the quantizer levels, so it is a <b>quality measure for the choice of τ</b>. For 2-PAM with four equally likely symbol pairs and |τ<sub>0</sub>| &lt; T/2: two pairs have zero error, two have error 2|τ<sub>0</sub>|/T ⇒ <b>CV = 2τ<sub>0</sub>²/T²</b>. It is periodic in τ with period T, and the desired offsets τ = 0 ± nT are its <b>minima</b>.</p>`,
    kp: ["avg{(Q(x)−x)²}", "Quality measure for τ", "2τ₀²/T² for 2-PAM", "Minimum at τ = nT"]
  },
  {
    t: "graph", src: "Lec 10 · Cost functions of τ",
    q: `<p>Explain this plot: two quality measures for τ (2-PAM, triangular pulse). Which do we minimize, which maximize, and where are the good sampling instants?</p>${cvPowerPlot()}`,
    a: `${ul(`<b>Cluster variance</b> (red) = 2τ²/T²: minimum 0 at τ = 0, ±T, …; reaches 0.5 at τ = T/2.`,
          `<b>Average power</b> avg{x²[k]} (blue) = 1 − 2|τ|/T + 2τ²/T²: maximum 1 at τ = nT, equals 0.5 at T/2.`,
          `Both are periodic with period T; the desired offset sits at the CV minima and the power maxima.`,
          `Power needs no quantizer decisions, CV does (decision-directed).`)}`,
    kp: ["CV min at τ=nT", "Power max at τ=nT", "Period T", "Power: no decisions needed"]
  },
  {
    t: "theory", src: "Lec 10 · Decision-directed timing recovery",
    q: `<p><b>Explain the decision-directed timing recovery idea in your own words.</b> Why does minimising the squared decision error make the receiver find the right τ, and why does the algorithm need a derivative with respect to τ?</p>`,
    a: `${ul(`Objective: moving average of the squared decision error, <b>J<sub>CV</sub>(τ) = avg{(Q(x[k]) − x[k])²}</b>.`,
          `Steepest descent: τ[k+1] = τ[k] − μ′·dJ/dτ. Drop the average (the iteration is itself a low-pass filter), so dJ/dτ ≈ −2(Q(x[k]) − x[k])·dx[k]/dτ.`,
          `Approximate dx/dτ by a central difference with small δ.`)}
        <p style="text-align:center">τ[k+1] = τ[k] + μ(Q(x[k]) − x[k])·(x(kT/M+τ[k]+δ) − x(kT/M+τ[k]−δ)), μ = μ′/δ</p>
        <p>"Decision-directed": it uses the quantizer output Q as if it were the true symbol. In the lecture example the offset −0.3 converges to τ = +0.3, compensating it.</p>`,
    kp: ["J = avg of squared decision error", "Steepest descent on τ", "Derivative: central difference ±δ", "Uses Q(·): decision-directed"]
  },
  {
    t: "theory", src: "Lec 10 · Resampling / what if M small",
    q: `<p>The algorithm needs x(kT/M + τ[k]) and x(kT/M + τ[k] ± δ). <b>Where do these samples come from? What if the oversampling factor M is small?</b></p>`,
    a: `${ul(`<b>A1:</b> take them from the oversampled signal before the downsampler, if M is large enough (a fine grid of sample points exists).`,
          `<b>A2:</b> by <b>interpolation (resampling)</b>, cf. interpsinc.m: three resamplers evaluate the signal at τ[k], τ[k]+δ and τ[k]−δ.`)}
        <p>With small M the available grid is too coarse for the small δ and for placing τ precisely, so we need A2: interpolate. This is also option (c) of the lecture: free-running oscillator and digital interpolation. In the block diagram, the difference of the ±δ resamplers is multiplied by the error (Q(x) − x), scaled by μ and accumulated to give τ[k].</p>`,
    kp: ["A1: oversampled signal, M large", "A2: interpolation / resampling", "Three resamplers: τ, τ±δ", "Small M ⇒ interpolate"]
  },
  {
    t: "theory", src: "Lec 10 · Output-power maximization",
    q: `<p><b>Why can the average output power be used to find τ?</b> How does this differ from the decision-directed approach, and what are the trade-offs seen in the lecture plots?</p>`,
    a: `${ul(`Objective: J<sub>OP</sub>(τ) = avg{x²[k]}; the good τ is at the power <b>maxima</b> ⇒ steepest <b>ascent</b>.`,
          `Update: <b>τ[k+1] = τ[k] + μ·x[k]·(x(kT/M+τ[k]+δ) − x(kT/M+τ[k]−δ))</b>, since dx²/dτ = 2x·dx/dτ.`,
          `Differences: no quantizer in the loop (the error (Q(x)−x) is replaced by x[k]).`,
          `Lecture plots: converges about <b>twice as fast</b> as DD. Error surface of J<sub>OP</sub> is <b>flat for β ≈ 0</b> (SRRC roll-off), whereas the J<sub>CV</sub> surface has <b>local minima</b> for larger β (around 0.4 on the slide).`)}`,
    kp: ["J_OP = avg{x²}, ascent", "x[k] replaces Q(x)−x", "~2× faster than DD", "Flat for β≈0; DD local minima"]
  },
  {
    t: "graph", src: "Lec 10 · Convergence / PS10 P1 (b),(c)",
    q: `<p>The sampler has a time offset of −0.3 (T = 1). Explain the two curves of the offset estimate. <b>What if we change the step size μ, or add noise?</b></p>${tauPlot()}`,
    a: `${ul(`Both iterations converge to <b>τ = +0.3</b>, which compensates the offset −0.3 (τ = −t<sub>offset</sub>).`,
          `The iteration acts like an averaging low-pass filter, so μ trades speed against smoothness: <b>small μ</b> = slow but smooth, <b>large μ</b> = fast but jittery (PS10 1b: vary μ and observe).`,
          `Noise (PS10 1c) enters the decision error and the derivative estimate, so τ[k] fluctuates around the optimum; more noise = more fluctuation (to be observed in the simulation).`)}`,
    kp: ["τ → +0.3 = −offset", "Small μ slow & smooth", "Large μ fast & jittery", "Noise ⇒ fluctuation"]
  },
  {
    t: "mixed", src: "Lec 10 · Distorting channel & clock offset",
    q: `<p>(a) <b>What if the channel is not ideal</b>, e.g. h[n] = ⟨1, 0.7, 0, 0, 0.4⟩ with echoes: what does timing recovery do? (b) <b>What if the sampler clock period is off by a factor 1.0001 × T/2</b>? What do the offset estimates look like?</p>`,
    a: `${ul(`(a) The echoes skew the SRRC pulse slightly to the right, which looks like a time offset. In the lecture the estimate converges to a <b>different τ = 0.6</b> (instead of 0.3), but the <b>eye opens</b>. ISI from the channel remains visible in the constellation diagram; timing recovery only picks a good sampling instant, it does not remove ISI (that is the job of the equalizer, Lec 11).`,
          `(b) The clock runs at a slightly wrong rate, so the offset keeps drifting. The offset estimates <b>resemble phase tracking in carrier recovery</b> (a frequency offset): the algorithm continuously tracks the drift.`)}`,
    kp: ["Echoes look like offset τ", "Converges to different τ, eye opens", "ISI remains ⇒ equalizer", "Clock rate error ⇒ tracking, like PLL"]
  }
]);

add("L11", [
  {
    t: "theory", src: "Lec 11 · Multipath and FIR channel model",
    q: `<p><b>Why do we need an equalizer?</b> Describe the multipath channel model and what the delay spread is.</p>`,
    a: `${ul(`Impairments: multipath echoes from the analog channel and narrowband interferers. We assume ideal frequency conversion, carrier and clock recovery.`,
          `x(t) travels over N paths: y(t) = α₁x(t−τ₁) + … + α<sub>N</sub>x(t−τ<sub>N</sub>) + η(t), η = other interference.`,
          `<b>Delay spread Δ = τ<sub>N</sub> − τ₁</b> is the duration of the finite impulse response of the channel.`,
          `DT model: y(kT<sub>s</sub>) = a₁x(kT<sub>s</sub>) + … + a<sub>n</sub>x((k−n)T<sub>s</sub>) + η, with nT<sub>s</sub> ≥ Δ.`,
          `Echoes cause ISI; goal: design an equalizer that undoes the channel interference.`)}`,
    kp: ["Multipath + narrowband interferers", "y = Σ αᵢ x(t−τᵢ) + η", "Delay spread Δ = τ_N − τ₁", "FIR channel, nT_s ≥ Δ"]
  },
  {
    t: "exercise", src: "Lec 11 · Model order",
    q: `<p>The channel has a delay spread of Δ = 10 µs. The equalizer sits after the downsampler (T<sub>s</sub> = T). How many taps are needed for a symbol rate of 10⁶ symbols/s? What if the symbol rate is 10⁷ or 10⁵?</p>`,
    a: `<p>Equalizer needs at least as many taps as the model order n, with nT<sub>s</sub> ≥ Δ and T<sub>s</sub> = T:</p>
        ${tbl(["T<sub>s</sub>", "symbols/s", "n"], [["0.1 µs", "10⁷", "100"], ["1 µs", "10⁶", "10"], ["10 µs", "10⁵", "1"]])}
        <p>So 10⁶ symbols/s ⇒ <b>n = 10</b>; 10⁷ ⇒ 100 taps; 10⁵ ⇒ 1 tap. Higher symbol rate = shorter symbols = the same echo spans more symbols = more ISI and longer equalizer.</p>`,
    kp: ["n·T_s ≥ Δ", "10⁶/s ⇒ n = 10", "10⁷/s ⇒ 100", "10⁵/s ⇒ 1"]
  },
  {
    t: "theory", src: "Lec 11 · Channel equalization",
    q: `<p><b>Explain the trained equalization block diagram</b> in your own words. What is the goal, and where does the training signal come from?</p>`,
    a: `${ul(`The source s[k] passes the channel (echoes, interferers) and gives the received signal r[k]; the equalizer is an FIR filter <b>y[k] = Σ<sub>m=0..n</sub> h[m]·r[k−m]</b>.`,
          `Goal: choose h so that <b>y[k] ≈ s[k−δ]</b> for some delay δ, i.e. the equalization error e[k] = s[k−δ] − y[k] ≈ 0.`,
          `Idea: use a <b>known training sequence</b>, e.g. a frame header, as the reference. The receiver compares y[k] with the delayed training signal and determines h adaptively.`)}`,
    kp: ["FIR equalizer on r[k]", "y[k] ≈ s[k−δ]", "Error e[k] = s[k−δ] − y[k]", "Known training sequence"]
  },
  {
    t: "theory", src: "Lec 11 · Delay δ",
    q: `<p><b>Why is there a delay δ</b> in the error e[k] = s[k−δ] − y[k]? How do you choose it? (Example: channel [0.5, 1, −0.6], 2-PAM, n = 4.)</p>`,
    a: `<p>The channel itself delays the signal (its main tap is not the first), so a causal equalizer cannot reproduce s[k] exactly, only a delayed version. δ is a parameter, and the minimum error J<sub>min LS</sub> is a function of δ.</p>
        ${tbl(["δ", "J<sub>min LS</sub>"], [["0", "867.63"], ["1", "143.27"], ["2", "31.84"], ["3", "45.02"]])}
        <p>Choose the δ with the smallest J<sub>min LS</sub>: <b>δ = 2</b>. The lecture notes that minimizing over δ can be integrated into the matrix formulation. With the LMS equalizer in the lecture plots there are no errors for δ = 1, 2, 3.</p>`,
    kp: ["y[k] ≈ delayed source", "J_min depends on δ", "Example: best δ = 2 (31.84)", "δ=0 is worst (867.63)"]
  },
  {
    t: "graph", src: "Lec 11 · LS equalization result",
    q: `<p>The plot shows the combined impulse response of channel [0.5, 1, −0.6] and the LS equalizer for δ = 2, h = [−0.28, 0.653, 0.310, 0.141]. <b>What do you expect and what does the plot tell you?</b></p>${stemPlot([-0.14, 0.05, 0.98, -0.01, -0.05, -0.08], "channel ∗ equalizer ≈ single spike at index δ = 2")}`,
    a: `${ul(`Perfect equalization means channel ∗ equalizer = <b>δ-shifted unit impulse</b>, because y[k] = s[k−δ].`,
          `Here the combination is ≈ 0.98 at index 2, other taps are small (≤ 0.14): ISI is largely removed and the eye opens.`,
          `Residual taps remain because the equalizer is a short FIR filter (n = 4) with finite length. The lecture shows the same for longer channels (length-33 equalizer): the combined frequency response is nearly flat.`)}`,
    kp: ["Goal: δ-shifted impulse", "Spike ≈ 1 at index 2", "Small residuals: finite length", "ISI removed, eye opens"]
  },
  {
    t: "theory", src: "Lec 11 · Trained least squares",
    q: `<p><b>Explain the idea of trained least squares equalization.</b> Why can the best equalizer be computed in one shot, and what could go wrong?</p>`,
    a: `${ul(`The FIR output is an inner product, stacked over k: <b>y = R·h</b>, where R is a <b>Toeplitz matrix</b> of received samples (equal elements on each diagonal).`,
          `Error e = s − Rh with delayed source s. Objective: summed squared error <b>J<sub>LS</sub> = eᵀe = sᵀs − 2sᵀRh + (Rh)ᵀRh</b>.`,
          `Completing the square gives the minimum at <b>h<sub>min</sub> = (RᵀR)⁻¹Rᵀs</b>, provided (RᵀR)⁻¹ exists.`,
          `The minimum error is J<sub>min LS</sub> = sᵀ(I − R(RᵀR)⁻¹Rᵀ)s, which depends on δ.`)}`,
    kp: ["y = Rh, R Toeplitz", "J_LS = eᵀe", "h = (RᵀR)⁻¹Rᵀs", "Needs inverse to exist"]
  },
  {
    t: "theory", src: "Lec 11 · From LS to LMS",
    q: `<p><b>Why do we move from least squares to LMS?</b> Explain how the adaptive equalizer learns, and what happens if the step size μ is too big or too small.</p>`,
    a: `${ul(`LS computes the minimum directly, but needs the inverse (RᵀR)⁻¹: <b>numerically questionable and compute intensive</b> for larger n.`,
          `Alternative: an <b>adaptive</b> algorithm with the least-mean-square objective J<sub>LMS</sub> = ½ avg{e²[k]}, minimized by steepest descent on each tap h<sub>m</sub>.`,
          `With ∂e²/∂h<sub>m</sub> = −2e[k]r[k−m] and dropping the average (the iteration averages inherently):`)}
        <p style="text-align:center"><b>h<sub>m</sub>[k+1] = h<sub>m</sub>[k] + μ(s[k−δ] − y[k])·r[k−m]</b></p>
        <p>With μ too large the taps jump around and may not converge; with μ too small adaptation is slow (same trade-off as in timing recovery). Still trained: it needs s[k].</p>`,
    kp: ["LS: matrix inverse costly", "J = ½ avg{e²}, steepest descent", "h += μ·e[k]·r[k−m]", "Still needs training"]
  },
  {
    t: "theory", src: "Lec 11 · Blind decision-directed equalization",
    q: `<p><b>What does "blind" mean?</b> Why can the decision-directed equalizer work without a training signal, and when would it fail?</p>`,
    a: `${ul(`<b>Blind</b> = no training signal s is used.`,
          `Observation: if the eye diagram opens, the symbols can be distinguished even if the coefficients are suboptimal. So the quantizer output replaces the training symbol.`,
          `2-PAM: e[k] = sign(y[k]) − y[k]. Multilevel PAM: replace sign with quantizer Q:`)}
        <p style="text-align:center"><b>h<sub>m</sub>[k+1] = h<sub>m</sub>[k] + μ(Q(y[k]) − y[k])·r[k−m]</b></p>
        <p>It uses feedback from the decision device to adapt h, and is the <b>most widely used</b> method in communication systems. (Same idea as decision-directed carrier and timing recovery.) It can only work if the eye is already (nearly) open: with a closed eye the decisions are wrong and the feedback adapts to wrong targets.</p>`,
    kp: ["Blind = no training signal", "Eye open ⇒ decisions usable", "e = Q(y) − y", "Most widely used"]
  },
  {
    t: "theory", src: "Lec 11 · Dispersion minimization",
    q: `<p><b>Why can DMA equalize without a training signal and without a quantizer?</b> What role does γ play? Quick check: what is γ for 4-PAM {±1, ±3}?</p>`,
    a: `${ul(`For 2-PAM s[k] = ±1, so s²[k] = 1 is known: γ = 1. Objective: <b>J<sub>DM</sub> = ¼ avg{(γ − y²[k])²}</b>, the dispersion of y² around γ.`,
          `Update: <b>h<sub>m</sub>[k+1] = h<sub>m</sub>[k] + μ(γ − y²[k])·y[k]·r[k−m]</b>. DMA replaces the LMS error s[k−δ] − y[k] with (γ − y²)y; blind, no quantizer needed.`,
          `Multilevel PAM: <b>γ = avg{s⁴}/avg{s²}</b>.`,
          `4-PAM: avg{s⁴} = (1 + 81)/2 = 41, avg{s²} = (1 + 9)/2 = 5 ⇒ <b>γ = 8.2</b>.`)}`,
    kp: ["Blind: uses known s² = γ", "J = ¼ avg{(γ − y²)²}", "Error (γ − y²)·y", "γ = avg s⁴ / avg s² = 8.2"]
  },
  {
    t: "exercise", src: "Lec 11 · PS11 P1 · Open eye measure",
    q: `<p>PS11 defines the open eye measure OEM = 1 − s<sub>max</sub>·Σ<sub>i≠j</sub>|b<sub>i</sub>| / (s<sub>min</sub>·|b<sub>j</sub>|) with b<sub>j</sub> the largest channel tap; eye open if OEM &gt; 0. <b>What does it measure? Evaluate it for channel [1, 0.4] with 2-PAM and with 4-PAM {±1, ±3}.</b></p>`,
    a: `<p>OEM measures the amount of <b>ISI</b> caused by the channel: the worst-case sum of echo contributions compared with the smallest distance of the symbol to the decision threshold.</p>
        ${ul(`2-PAM: s<sub>max</sub> = s<sub>min</sub> = 1, b<sub>j</sub> = 1, Σ|others| = 0.4 ⇒ OEM = 1 − 0.4 = <b>0.6 &gt; 0</b>: eye open.`,
          `4-PAM: s<sub>max</sub> = 3, s<sub>min</sub> = 1 ⇒ OEM = 1 − 3·0.4/1 = <b>−0.2 &lt; 0</b>: eye closed.`)}
        <p>So the same channel that is harmless for 2-PAM can close the eye for 4-PAM: multilevel signals are more sensitive to ISI, and an equalizer is needed.</p>`,
    kp: ["OEM measures ISI", "OEM > 0 ⇒ open eye", "2-PAM [1,0.4]: 0.6", "4-PAM [1,0.4]: −0.2 closed"]
  }
]);
