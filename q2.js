/* Lecture 4 (+PS4) and Lecture 5 (+PS5) */
add("L4", [
  {
    t: "theory", src: "Lec 4 · Why AGC",
    q: "Why does a sampler need automatic gain control, and where is the AGC placed in the receiver front-end?",
    a: `<p>The ADC works best if x(t) fits its operating range [y<sub>min</sub>, y<sub>max</sub>]: if x(t) is <b>too large</b> samples clip, if <b>too small</b> distinct values of x(t) map to the same sample value (poor resolution). Fading changes the dynamic range of x(t) over time.</p>
        <p>AGC <b>scales x(t) by an adaptive gain a</b> before the sampler (after BPF / IF mixing), based on a quality assessment of the samples y[n], so the average power of y[n] stays approximately constant: attenuate when too large, amplify when too small.</p>`,
    kp: ["Sampler has limited range / resolution", "Gain a adapts", "Keep output power constant despite fading", "Uses feedback from y[n]"]
  },
  {
    t: "exercise", src: "Lec 4 · Steepest descent / PS4 P2",
    q: "Minimise J(x) = x² − 2x + 1 by steepest descent with µ = 0.1, x[0] = 0. Write the update rule and compute x[1], x[2], x[3]. Where does it converge and why?",
    a: `<p>Rule: <code>x[k+1] = x[k] − µ·dJ/dx|<sub>x[k]</sub></code>, dJ/dx = 2x − 2 ⇒ <code>x[k+1] = (1−2µ)x[k] + 2µ = 0.8x[k] + 0.2</code>.</p>
        <p>x[1] = 0.2, x[2] = 0.36, x[3] = 0.488 … → <b>x* = 1</b> (error shrinks by factor 0.8 per step; J(1) = 0, J″ = 2 &gt; 0 so it is a minimum). At convergence the derivative is zero.</p>
        <p>Convergence speed depends on µ and x[0]. For maximisation flip the sign (steepest ascent).</p>`,
    kp: ["x[k+1] = x[k] − µ J'(x[k])", "0.2, 0.36, 0.488", "Converges to 1 (J' = 0, J'' > 0)", "Ascent: flip sign"]
  },
  {
    t: "theory", src: "Lec 4 · Objective functions",
    q: "What is an objective function? What are unimodal and multimodal objective functions, and what problem do local minima cause for steepest descent?",
    a: `${ul("<b>Objective function J:</b> the function we want to minimise or maximise (its plot is the “error surface”).", "<b>Unimodal:</b> one minimum/maximum. <b>Multimodal:</b> several.", "For multimodal J, steepest descent converges to the minimum nearest (in the direction of descent) to the initial value → it may get stuck in a <b>local minimum</b> and miss the global minimum. Hence the error surface should be inspected to pick a good x[0].")}`,
    kp: ["J is function to optimise", "Unimodal vs multimodal", "Local minima depend on initial value"]
  },
  {
    t: "exercise", src: "PS4 · Problems 1–3",
    q: "P(x) = 2x³ − 9x² + 12x + 1. (a) Find its stationary points and classify them. (b) Which starting values converge under steepest descent, and where? (c) Show one Newton step for finding the root of x² + 2x − 3 from x₀ = 2.",
    a: `<p>(a) P′ = 6x² − 18x + 12 = 6(x−1)(x−2) = 0 ⇒ x = 1, 2. P″ = 12x − 18: P″(1) = −6 → <b>local maximum</b> (P = 6); P″(2) = 6 → <b>local minimum</b> (P = 5). The cubic is unbounded, so there is no global minimum.</p>
        <p>(b) Descent x[k+1] = x[k] − µP′: for x₀ ∈ (1, ∞) it converges to the local minimum x = 2; for x₀ &lt; 1 the derivative is positive, it moves left and <b>diverges</b> to −∞ (x = 1 is an unstable point). The choice of x₀ is critical.</p>
        <p>(c) Newton: x<sub>k+1</sub> = x<sub>k</sub> − P(x<sub>k</sub>)/P′(x<sub>k</sub>); P(2) = 5, P′(2) = 6 ⇒ x₁ = 2 − 5/6 = 1.167 → converges to root x* = 1 (other root −3). Newton finds <b>roots</b>; apply it to P′ to find extrema; steepest descent replaces 1/P″ by a fixed step µ.</p>`,
    kp: ["P' = 0 at 1 and 2", "1 = max, 2 = min", "x0 matters, may diverge", "Newton: x − P/P'"]
  },
  {
    t: "theory", src: "Lec 4 · Iterative AGC",
    q: "The desired gain would be a² = Y²/avg{x²}. Why can this not be used directly, and what iterative rule replaces it?",
    a: `<p>The DSP only sees the samples <b>y[n] = a·x[n]</b>, not x. The formula needs avg{x²} – <b>nonconstructive</b>.</p>
        <p>Iteration: compare y²[n] with the desired power Y² and correct proportionally:</p>
        <p><code>a[n+1] = a[n] + µ(Y² − y²[n])</code> (valid for a &gt; 0), robust version for any sign: <code>a[n+1] = a[n] + µ·sign(a[n])(Y² − y²[n])</code>.</p>
        ${ul("y² &gt; Y² → a decreases (bigger deviation → bigger correction).", "y² &lt; Y² → a increases.", "µ small positive step size.")}`,
    kp: ["Only y[n] visible", "a += µ(Y² − y²)", "sign(a) for robustness"]
  },
  {
    t: "theory", src: "Lec 4 · Derivation",
    q: "Derive the AGC update from steepest descent with the objective J₂(a) = avg{ |a|·(y²[k]/3 − Y²) }, y = a·x.",
    a: `<p>Assume µ small so differentiation and averaging commute:</p>
        <p><code>dJ₂/da ≈ avg{ d/da[ |a|(a²x²/3 − Y²) ] } = avg{ sign(a)(a²x² − Y²) } = avg{ sign(a)(y² − Y²) }</code></p>
        <p>(derivative of |a|·a²/3 is sign(a)·a²; derivative of −|a|Y² is −sign(a)Y²). Steepest descent: <code>a[k+1] = a[k] − µ·avg{sign(a[k])(y²[k] − Y²)}</code>.</p>
        <p>For N = 1 (no averaging) this is exactly the earlier design. Dropping the average works because the iteration itself acts as a <b>low-pass filter</b>.</p>`,
    kp: ["Differentiation & averaging commute", "dJ/da = avg sign(a)(y²−Y²)", "N=1 works: iteration is itself LPF"]
  },
  {
    t: "exercise", src: "Lec 4 · Simulation",
    q: "x has average power 1, desired Y² = 0.25. (a) What gain does AGC converge to? (b) What if the initial gain is a[0] = −2? (c) Compute the first two iterations for constant x[n] = 1, a[0] = 2, µ = 0.1.",
    a: `<p>(a) avg{y²} = a²·1 = 0.25 ⇒ <b>|a| = 0.5</b> (a = 2 → +0.5).</p>
        <p>(b) With sign(a) in the update, a stays negative and converges to <b>−0.5</b> (output polarity inverted, power correct).</p>
        <p>(c) y = 2, y² = 4: a[1] = 2 + 0.1·(0.25 − 4) = <b>1.625</b>; y² = 2.64: a[2] = 1.625 + 0.1(0.25 − 2.64) = <b>1.386</b> … → 0.5.</p>`,
    kp: ["|a| = sqrt(Y²/avg x²) = 0.5", "negative start → −0.5", "1.625, 1.386"]
  },
  {
    t: "theory", src: "Lec 4 · Step size",
    q: "What is the effect of the step size µ in the AGC? Why is there a trade-off, and why does a not converge to a fixed number for a random x?",
    a: `${ul("<b>Large µ:</b> fast convergence but a large steady-state deviation of a[n] (noisy gain).", "<b>Small µ:</b> small deviation but slow convergence.", "A trade-off between deviation and convergence rate.", "Even at the perfect gain, each sample with y²[n] ≠ Y² changes a, so a[n] jitters; only the <b>average</b> of y² converges to Y² (average correction µ·sign(a)(Y² − y²) is zero).")}`,
    kp: ["Large µ: fast, noisy", "Small µ: slow, accurate", "Average correction → 0"]
  },
  {
    t: "graph", src: "Lec 4 · Error surface",
    q: `Sketch the error surface J₂(a) = avg{|a|(y²/3 − Y²)} for x with power 1 and Y² = 0.25 and say where the minima are. Why is J₁(a) = ¼avg{(y² − Y²)²} “ill-scaled”?<br>` +
      curve({
        xmin: -1, xmax: 1, ymin: -0.12, ymax: 0.1,
        fns: [{ f: (a) => Math.abs(a) * (a * a / 3 - 0.25), col: "#2b6cb0", label: "J₂(a)" }],
        xticks: [[-1, "−1"], [-0.5, "−0.5"], [0, "0"], [0.5, "0.5"], [1, "1"]], note: "a"
      }),
    a: `<p>J₂ is <b>W-shaped, symmetric</b>: with power 1, J₂(a) = |a|(a²/3 − 0.25) has minima at a = ±0.5 and a local maximum (J = 0) at a = 0. Both minima give the desired power, the sign only inverts the signal. So AGC with sign(a) converges to +0.5 or −0.5 depending on the sign of a[0].</p>
        <p><b>Ill-scaled:</b> J₁ is a quartic in a, so its slope varies by orders of magnitude (very flat near the minimum, very steep far away) → a single step size µ works badly. J₂ has a better-behaved gradient (sign(a)(y² − Y²)).</p>`,
    kp: ["Minima at a = ±0.5", "Local max at a=0", "J1 has badly scaled gradient"]
  },
  {
    t: "theory", src: "Lec 4 / PS4 P5 · Fading",
    q: "How does the AGC behave under amplitude fading? How fast may the fade be, and why does N = 1 work in practice?",
    a: `${ul("AGC tracks <b>slow fades</b> (relative to the sampling period / adaptation speed): the output shows no fading.", "If the fade is faster than the adaptation (large change within a few 1/µ samples), the gain lags and the output still varies; increasing µ tracks faster but jitters more.", "Taking N = 1 (no averaging) works because the update is a low-pass filter itself.", "Only <b>flat</b> fading can be fixed with a single gain.")}
        <p>PS4 P5: for envelopes like <code>0.75+|sin|</code>, <code>1+sin</code> (touching 0!) or <code>sin(3πn/N)</code> (zero crossings) the gain must become very large when env → 0 and can’t recover info at env = 0; for an abrupt step (ustep) the output shows a transient before a re-converges.</p>`,
    kp: ["Slow fade tracked", "Fast fade: lag", "Env → 0 problematic", "Step: transient"]
  },
  {
    t: "exercise", src: "PS4 · Problem 4 (derive)",
    q: "Derive the steepest-descent AGC for J(a) = avg{ |y²[k] − Y²| }. Does it deliver average output power exactly Y²? How could the system be modified to fix that?",
    a: `<p>y = a·x: d|a²x² − Y²|/da = sign(a²x² − Y²)·2a x² = sign(y² − Y²)·2y²/a ⇒</p>
        <p><code>a[k+1] = a[k] − µ·avg{ sign(y²[k] − Y²)·y²[k]/a[k] }</code> (factor 2 absorbed into µ).</p>
        <p>The minimiser of an <i>absolute</i> deviation matches the <b>median</b> of y², not the mean: so avg{y²} is in general ≠ Y² (depends on the distribution of x). Fix: choose the target Y² accordingly / add a calibrated scale factor after the AGC, or use the squared-error objective whose minimum is exactly mean(y²) = Y² (J₂ / J₁).</p>`,
    kp: ["d|.|/da = sign·2y²/a", "Median vs mean", "Rescale or use squared objective"]
  }
]);

add("L5", [
  {
    t: "exercise", src: "Lec 5 · DT systems",
    q: "What is the impulse response and why does it characterise an LTI system? Compute y = x∗h for x = ⟨1, −1⟩, h = ⟨1, 2, 1⟩.",
    a: `<p>h[n] is the output for input δ[n]. Any x[n] = Σx[k]δ[n−k] (impulse decomposition) ⇒ by linearity and time invariance <code>y[n] = Σx[k]h[n−k] = (x∗h)[n]</code>.</p>
        <p>y = 1·⟨1,2,1⟩ + (−1)·⟨0,1,2,1⟩ = ⟨1, 2−1, 1−2, −1⟩ = <b>⟨1, 1, −1, −1⟩</b> (length 2+3−1 = 4).</p>`,
    kp: ["h = response to δ", "y = x∗h", "length N+M−1", "⟨1,1,−1,−1⟩"]
  },
  {
    t: "theory", src: "Lec 5 · DFT",
    q: "Define the DFT/iDFT and give the interpretation of the synthesis equation. What are the analysis frequencies?",
    a: `<p><code>X[k] = Σ<sub>n=0..N−1</sub> x[n]e<sup>−j2πnk/N</sup></code>, <code>x[n] = (1/N)Σ<sub>k</sub> X[k]e<sup>j2πnk/N</sup></code>.</p>
        ${ul("iDFT <b>synthesises</b> x as a linear combination of N harmonically related complex exponentials (columns of F⁻¹).", "k = 0: DC component; k = 1: one revolution of the unit circle over the N samples (period N); k = 2: two revolutions, …; k = N−1: N−1 periods.", "Analysis frequencies <code>f<sub>k</sub> = k·f<sub>s</sub>/N</code>, 0 ≤ k &lt; N. Matrix form: X = N·F x, x = (1/N)F⁻¹X.")}`,
    kp: ["Sum formulas", "Harmonics", "fk = k fs/N", "X[0] = DC"]
  },
  {
    t: "exercise", src: "Lec 5 · DFT resolution",
    q: "A signal is sampled with f<sub>s</sub> = 8 kHz, N = 1024 samples. (a) Frequency resolution and total time? (b) How long must you record to resolve tones 5 Hz apart? (c) What is the time–frequency trade-off?",
    a: `<p>(a) T = N·T<sub>s</sub> = 1024/8000 = 0.128 s; resolution <b>f<sub>s</sub>/N = 1/T = 7.8125 Hz</b>.</p>
        <p>(b) Need 1/T ≤ 5 Hz ⇒ T ≥ 0.2 s ⇒ N ≥ 1600 samples (e.g. 2048).</p>
        <p>(c) Frequencies between multiples of f<sub>s</sub>/N cannot be distinguished. Fine frequency resolution needs a long observation time, i.e. poor time resolution (and vice versa). Gong example: f<sub>s</sub> = 44100, N = 2<sup>15</sup>, T = 0.743 s ⇒ 1.3458 Hz.</p>`,
    kp: ["resolution = fs/N = 1/T", "7.8125 Hz", "N ≥ 1600", "time/frequency trade-off"]
  },
  {
    t: "theory", src: "Lec 5 · Fast convolution",
    q: "How do you compute a linear convolution of two length-N signals with the FFT? Why the zero padding?",
    a: `<p>Convolution in time = multiplication in frequency. In Matlab: <code>X1 = fft(x1, 2N−1); X2 = fft(x2, 2N−1); y = ifft(X1.*X2)</code>.</p>
        <p>The linear convolution has length <b>2N−1</b>; the DFT multiplication implements <i>circular</i> convolution of the DFT length. Zero padding both to ≥ 2N−1 prevents wrap-around, so the result equals the linear convolution. The FFT is the fastest known way.</p>`,
    kp: ["Multiply DFTs", "Length 2N−1", "Zero padding avoids circular wrap", "FFT is fastest"]
  },
  {
    t: "theory", src: "PS5 · Problem 1 (DFT of sinusoid)",
    q: "x[n] = e<sup>jΩ₀n</sup>(u[n] − u[n−N]). What is its DTFT and what is the DFT? What changes for cos(Ω₀n)? What if Ω₀ is not a multiple of 2π/N?",
    a: `<p>DTFT: <code>X(e<sup>jΩ</sup>) = e<sup>−j(Ω−Ω₀)(N−1)/2</sup>·sin(N(Ω−Ω₀)/2)/sin((Ω−Ω₀)/2)</code> – a Dirichlet (periodic sinc) kernel centred at Ω₀ with magnitude N at Ω₀ and zeros at Ω₀ + 2πm/N.</p>
        ${ul("DFT = DTFT sampled at Ω = 2πk/N. If Ω₀ = 2πm/N, every sample except k = m hits a zero ⇒ <b>X[k] = N·δ[k−m]</b> (single line).", "cos(Ω₀n) = ½(e^{jΩ₀n} + e^{−jΩ₀n}) ⇒ two lines of height N/2 at k = m and k = N−m.", "If Ω₀ is not on the grid the samples hit the sinc side lobes: <b>spectral leakage</b>, the peak is smeared and lower than N.")}`,
    kp: ["Dirichlet kernel, zeros at 2πm/N", "N δ[k−m]", "cos: N/2 at m and N−m", "Off-grid → leakage"]
  },
  {
    t: "theory", src: "Lec 5 · FIR vs IIR",
    q: "Compare FIR and IIR filters: transfer function, impulse response, structure.",
    a: tbl(["", "FIR", "IIR"], [
      ["Impulse response", "finite", "infinite"],
      ["H(z)", "Σ<sub>k=0..N</sub> b<sub>k</sub>z<sup>−k</sup> (polynomial → zeros only)", "Σb<sub>k</sub>z<sup>−k</sup> / (1 + Σ<sub>k=1..M</sub>a<sub>k</sub>z<sup>−k</sup>) (rational → poles + zeros)"],
      ["Structure", "forward delay line (N+1 taps: N+1 multipliers, N adders, N registers); coefficients b = h", "forward + feedback delay line (direct form 2, M poles)"],
      ["Design", "Parks–McClellan: firpm / remez", "bilinear transform: butter, cheby1, cheby2, ellip"],
      ["Typical", "many taps, delay, easy / linear phase possible", "few coefficients for sharp edges, nonlinear phase"]
    ]),
    kp: ["finite vs infinite", "polynomial vs rational", "feedback", "firpm vs butter/ellip"]
  },
  {
    t: "exercise", src: "Lec 5 · firpm",
    q: "Explain b = firpm(N, F, A). Give the call for a 40-tap band-pass filter with passband 0.26π…0.74π and 0.02π wide transitions. What is the cost of more taps?",
    a: `<p><b>N</b> = order (N+1 taps, b(k+1) = b<sub>k</sub> = h[k]). <b>F</b> = band edges (normalised, 1 ≙ π = f<sub>s</sub>/2), <b>A</b> = desired amplitude at those edges (pairs define each band). Parks–McClellan minimises the <b>maximum error</b> in pass- and stopband (equiripple).</p>
        <pre>N = 39;  F = [0 0.24 0.26 0.74 0.76 1];  A = [0 0 1 1 0 0];  b = firpm(N,F,A);</pre>
        <p>More taps ⇒ better fit to the specs (sharper transitions) but more multipliers/adders/registers and a <b>larger delay (≈ N/2 samples)</b>.</p>`,
    kp: ["N+1 taps", "F, A band-edge vectors", "Minimises max error", "Cost: computation + delay"]
  },
  {
    t: "exercise", src: "PS5 · Problems 4/5",
    q: "(a) Design a low-pass FIR with f<sub>c</sub> = 200 Hz and filter x = cos(2π100t) + cos(2π300t). (b) Band-pass [200, 400] Hz and filter x = cos(2π100t) + cos(2π300t) + cos(2π500t). Assume f<sub>s</sub> = 1 kHz. Which components survive?",
    a: `<p>Normalised frequency = f/(f<sub>s</sub>/2) = f/500.</p>
        <pre>% (a) LPF
b = firpm(40, [0 0.3 0.5 1], [1 1 0 0]);   % pass ≤150 Hz, stop ≥250 Hz
% (b) BPF
b = firpm(60, [0 0.3 0.4 0.8 0.9 1], [0 0 1 1 0 0]);  % pass 200–400</pre>
        ${ul("(a) 100 Hz passes (gain ≈ 1, delayed by N/2 samples), 300 Hz is removed.", "(b) only 300 Hz survives; 100 and 500 Hz are in the stopbands.")}
        <p>Always leave a transition band between pass and stopband; the sampling rate must satisfy f<sub>s</sub> &gt; 2·(highest frequency).</p>`,
    kp: ["Normalise by fs/2", "Transition bands", "100 Hz survives (LPF)", "300 Hz survives (BPF)"]
  },
  {
    t: "graph", src: "Lec 5 · Filter specification",
    q: `Describe the magnitude response specification of a practical low-pass filter (passband, transition band, stopband, ripples δ₁, δ₂) compared to the ideal.<br>` +
      curve({
        xmin: 0, xmax: 1, ymin: 0, ymax: 1.3,
        fns: [{ f: (w) => (w < 0.4 ? 1 + 0.06 * Math.cos(w * 60) : w < 0.6 ? 1 - (w - 0.4) / 0.2 : 0.05 * Math.abs(Math.cos(w * 50))), col: "#2b6cb0", label: "real" },
        { f: (w) => (w < 0.5 ? 1 : 0), col: "#aaa", label: "ideal" }],
        xticks: [[0, "0"], [0.4, "ω₁"], [0.6, "ω₂"], [1, "π"]], note: "|H| vs normalised frequency"
      }),
    a: ul("<b>Passband</b> (0…ω₁): gain 1 ± δ₁ (ripple).", "<b>Transition band</b> (ω₁…ω₂): gain falls from pass to stop – an ideal brick-wall is unrealisable; narrower transition ⇒ more taps/higher order.", "<b>Stopband</b> (ω₂…π): gain ≤ δ₂ (attenuation).", "Common types: LP, HP, BP, band-stop (notch).", "Parks–McClellan minimises the maximum of the weighted δ errors."),
    kp: ["Passband ripple", "Transition band", "Stopband attenuation", "Ideal brick-wall"]
  },
  {
    t: "theory", src: "Lec 5 · IIR types",
    q: "Name the IIR design methods in the signal package and what distinguishes them (Butterworth, Chebyshev I/II, Cauer).",
    a: tbl(["Filter", "function", "property"], [
      ["Butterworth", "butter(N, Ωc)", "maximally flat passband, no ripple, slow roll-off"],
      ["Chebyshev I", "cheby1(N, Rp, Ωc)", "ripple in <b>passband</b> (Rp dB), steeper roll-off"],
      ["Chebyshev II", "cheby2(N, Rs, Ωc)", "ripple in <b>stopband</b> (Rs dB attenuation), flat passband"],
      ["Cauer / elliptic", "ellip(N, Rp, Rs, Ωc)", "ripple in <b>both</b> bands, sharpest transition for a given order"]
    ]) + "<p>Based on the bilinear transformation; direct form 2 with feedback coefficients a<sub>k</sub> and feed-forward b<sub>k</sub>. Example: [b,a] = butter(5, 0.6) – 5th-order LPF with Ω<sub>c</sub> = 0.6π.</p>",
    kp: ["Butterworth flat", "Cheby1 passband ripple", "Cheby2 stopband ripple", "Elliptic both"]
  },
  {
    t: "exercise", src: "PS5 · Problem 7 (notch)",
    q: "Design a 2nd-order IIR notch that stops f₀ = 300 Hz at f<sub>s</sub> = 1 kHz. Place poles/zeros and give coefficients (r = 0.95). Which components of cos(2π280t) + cos(2π300t) + cos(2π320t) pass?",
    a: `<p>Ω₀ = 2π·300/1000 = 0.6π. <b>Zeros on the unit circle</b> at e<sup>±jΩ₀</sup> (kill Ω₀ exactly); <b>poles just inside</b> at r·e<sup>±jΩ₀</sup> (cancel the zeros’ effect away from Ω₀ so the notch is narrow).</p>
        <p><code>H(z) = (1 − 2cosΩ₀ z⁻¹ + z⁻²)/(1 − 2r cosΩ₀ z⁻¹ + r²z⁻²)</code>, cos(0.6π) = −0.309:</p>
        <pre>b = [1  0.618  1];     a = [1  0.5871  0.9025];</pre>
        <p>280 and 320 Hz pass (≈ gain 1, slightly attenuated close to the notch), 300 Hz is removed. r closer to 1 ⇒ narrower notch but longer transient. Alternatives: butter / cheby1 / ellip with 'stop' option.</p>`,
    kp: ["Zeros on unit circle at ±Ω0", "Poles at radius r < 1", "b = [1 −2cosΩ0 1]", "300 Hz removed"]
  },
  {
    t: "exercise", src: "PS5 · Problem 8 (DC removal)",
    q: "Design a DC removal filter and say what it does to x = 1 + cos(2π100t). Where are its pole and zero?",
    a: `<p>A high-pass with a <b>zero at z = 1</b> (Ω = 0 → DC is annihilated) and a <b>pole just inside the unit circle at z = r ≈ 0.99</b> (so the notch is very narrow and other frequencies are nearly untouched):</p>
        <p><code>H(z) = (1 − z⁻¹)/(1 − r z⁻¹)</code> → <code>y[n] = x[n] − x[n−1] + r y[n−1]</code>; b = [1 −1], a = [1 −0.99].</p>
        <p>Output: the constant 1 is removed (after a short transient), cos(2π100t) passes with gain ≈ 1 (slight phase change).</p>`,
    kp: ["Zero at z = 1", "Pole at r ≈ 1", "y = x − x[n−1] + r y[n−1]", "DC removed, tone stays"]
  }
]);
