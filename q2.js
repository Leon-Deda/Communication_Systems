/* Lecture 4 (+PS4) and Lecture 5 (+PS5), oral-exam style */
const agcSketch = () => curve({
  xmin: 0, xmax: 10000, ymin: 0, ymax: 2.2,
  xticks: [[0, "0"], [5000, "5000"], [10000, "10000"]],
  yticks: [[0.5, "0.5"], [2, "2"]],
  fns: [
    { f: (x) => 0.5 + 1.5 * Math.exp(-x / 1500), col: "#2b6cb0", label: "small µ: slow, smooth" },
    { f: (x) => 0.5 + 1.5 * Math.exp(-x / 300) + 0.05 * Math.sin(x / 37) * (x > 800 ? 1 : 0.3), col: "#c05621", label: "large µ: fast, noisy" }
  ],
  note: "gain a[n] vs iterations (qualitative sketch), Y² = 0.25, avg{x²} = 1"
});

const parabola = () => curve({
  xmin: -0.5, xmax: 2.5, ymin: 0, ymax: 4,
  xticks: [[0, "0"], [1, "1"], [2, "2"]],
  fns: [{ f: (x) => x * x - 2 * x + 1, col: "#2b6cb0", label: "J(x) = x² − 2x + 1" }],
  note: "x[k]: 0 → 0.2 → 0.36 → 0.488 → … → 1"
});

const bandSpec = () => spec({
  xmin: 0, xmax: 1,
  ticks: [[0, "0"], [0.25, "0.25"], [0.75, "0.75"], [1, "1 (≙ π)"]],
  bands: [{ shape: "rect", from: 0.26, to: 0.74, h: 0.8, label: "A = 1" }],
  note: "desired |H(Ω)|, F = [0 .24 .26 .74 .76 1], A = [0 0 1 1 0 0]"
});

add("L4", [
  {
    t: "theory", src: "Lec 4 · Why AGC",
    q: "Why does the receiver front-end need automatic gain control, and where does it sit? Explain it in your own words.",
    a: `<p>The sampler gives good y[n] = x(nT<sub>s</sub>) only if x(t) matches its operating range [y<sub>min</sub>, y<sub>max</sub>]: it must not exceed the bounds, and max|x(t)| must not be so small that distinguishable values of x(t) map to the same sample value.</p>
        <p>Because of fading, the dynamic range of x(t) changes over time. So the AGC sits <b>between the BPF/IF mixer and the sampler</b>: a gain a scales x(t) adaptively, based on a <b>quality assessment of the samples y[n]</b> (feedback).</p>
        <p>Goal: attenuate when too large, amplify when too small, so the average power of y[n] stays about constant.</p>`,
    kp: ["Sampler has a limited range", "Too large: exceeds bounds; too small: values not distinguishable", "Fading changes range", "Gain a adapted by feedback from y[n]"]
  },
  {
    t: "theory", src: "Lec 4 · Objective function",
    q: "What is an objective function? What does unimodal vs. multimodal mean, and why does it matter for steepest descent?",
    a: `<p>The <b>objective function</b> (e.g. J(x)) is the function we wish to <b>minimize or maximize</b>.</p>
        ${ul("<b>Unimodal:</b> one minimum or maximum.", "<b>Multimodal:</b> more than one minimum or maximum, i.e. local minima/maxima besides the global one.")}
        <p>With a multimodal J, steepest descent may, depending on the initial value, converge to a <b>local</b> minimum and fail to find the global one. In PS4 we plot the error surface J(x) to pick a suited x[0].</p>`,
    kp: ["Function to minimize/maximize", "Unimodal: one extremum", "Multimodal: local extrema", "Result depends on initial value"]
  },
  {
    t: "theory", src: "Lec 4 · Steepest descent",
    q: "Explain the steepest-descent iteration in your own words. Why the minus sign, and what does µ do? How do you maximize instead?",
    a: `<p><code>x[k+1] = x[k] − µ·dJ/dx|<sub>x=x[k]</sub></code></p>
        ${ul("The derivative points toward <b>larger</b> J, so we step in the <b>opposite</b> direction (minus sign) from x[k].", "µ is a small positive <b>step size</b>: the larger µ, the farther each correction leaps ahead.", "Number of iterations until convergence depends on µ and on x[0].", "<b>Maximize:</b> flip the sign (+µ·dJ/dx), steepest ascent.", "If x converges to a limit, the derivative there is zero.")}`,
    kp: ["Step against the derivative", "µ = step size", "Convergence depends on µ and x[0]", "Ascent: flip sign", "At limit derivative = 0"]
  },
  {
    t: "exercise", src: "Lec 4 · Steepest descent / PS4 P2",
    q: `<p>Minimize J(x) = x² − 2x + 1 by steepest descent, µ = 0.1, starting at x[0] = 0. Where does it end up, and how do you know it is a minimum? Take x[1], x[2] by hand. <b>What if µ = 0.5? What if µ = 1?</b></p>`,
    a: `<p>dJ/dx = 2x − 2 ⇒ <code>x[k+1] = (1 − 2µ)x[k] + 2µ = 0.8x[k] + 0.2</code>. So x[1] = 0.2, x[2] = 0.36, x[3] = 0.488 … → <b>x = 1</b>, where the derivative is zero and J″ = 2 &gt; 0 (minimum, J(1) = 0).</p>
        ${parabola()}
        ${ul("<b>µ = 0.5:</b> x[k+1] = 0·x[k] + 1 ⇒ x[1] = 1, converged in one step.", "<b>µ = 1:</b> x[k+1] = −x[k] + 2 ⇒ 0, 2, 0, 2, … it jumps back and forth and never converges: the step is too large.")}`,
    kp: ["x[k+1] = (1−2µ)x[k] + 2µ", "0.2, 0.36, 0.488 → 1", "Derivative zero, J″ > 0", "Too large µ overshoots"]
  },
  {
    t: "theory", src: "Lec 4 · Iterative AGC",
    q: "We want the output power of y[n] = a·x[n] to match Y². Why can't the DSP just compute the right gain directly, and how does the iterative AGC decide whether to raise or lower a?",
    a: `<p>Matching the average power gives <code>a² = Y² / avg{x²[k]}</code>. But on the DSP side we only see samples y[n], <b>not x</b>, so this expression is <b>nonconstructive</b>: it does not permit computing a.</p>
        <p>Instead iterate with each arriving sample: compare y²[n] with Y².</p>
        ${ul("y²[n] &gt; Y²: decrease a.", "y²[n] &lt; Y²: increase a.", "Larger deviation ⇒ larger correction.")}
        <p><code>a[n+1] = a[n] + µ(Y² − y²[n])</code> with small positive µ and a[n] &gt; 0.</p>`,
    kp: ["a² = Y²/avg{x²} needs x", "We only see y[n]", "Compare y²[n] with Y²", "a[n+1] = a[n] + µ(Y² − y²[n])"]
  },
  {
    t: "graph", src: "Lec 4 · Step size trade-off (simulation)",
    q: "Here is the gain a[n] of the AGC for two step sizes (random input with avg{x²} = 1, Y² = 0.25, initial a = 2). Which curve is which? Where does the gain converge and what is the trade-off in µ?",
    a: `${agcSketch()}
        <p>Gain converges to |a| = √0.25 = <b>0.5</b> (a²·1 = Y²). Lecture: µ = 10⁻³ approaches 0.5 smoothly; a larger step size (10⁻²) gets there faster but with <b>noticeable deviation</b>.</p>
        ${ul("Smaller µ: less deviation in a, but slower convergence.", "Larger µ: faster, but larger deviation.", "<b>Trade-off between deviation and convergence rate.</b>", "a never settles to a fixed value (x varies); only the average of y² converges to Y².")}`,
    kp: ["Converges to 0.5 = √Y²", "Small µ: slow, smooth", "Large µ: fast, noisy", "Trade-off deviation vs rate"]
  },
  {
    t: "theory", src: "Lec 4 · Robust AGC with sign(a)",
    q: "The lecture improves the iteration to a[n+1] = a[n] + µ·sign(a[n])·(Y² − y²[n]). Why is the sign(a) factor useful? What happens for initial a = −2?",
    a: `<p>It allows a[n] to take <b>negative values</b> (more robust). Without it, for a &lt; 0 the update would push a the wrong way: y² too large ⇒ correction negative ⇒ a becomes <i>more</i> negative, |a| grows further.</p>
        <p>With sign(a) the correction acts on |a|. Simulation: initial a = −2, µ = 10⁻³ ⇒ a → <b>−0.5</b>; for a = 2 it goes to +0.5. The power y² = a²x² is the same for ±a.</p>
        <p>When a has converged on average, the correction µ·sign(a)(Y² − y²) is zero on average ⇒ avg of Y² − y² is zero (if a does not change sign): our goal.</p>`,
    kp: ["Allows negative a", "Correction acts on |a|", "a = −2 → −0.5", "Average correction zero ⇒ power = Y²"]
  },
  {
    t: "theory", src: "Lec 4 · Objective functions J1, J2",
    q: "How does steepest descent turn the AGC goal into an algorithm? Why does minimising an objective function like J₂ make the output power approach Y², and what does J₂ with N = 1 give you?",
    a: `<p>Steepest descent is a generally applicable method to design <b>adaptive algorithms</b>: choose an objective function, then <code>a[k+1] = a[k] − µ·dJ/da</code>.</p>
        ${ul("<b>J₁(a) = ¼·avg{(y²[k] − Y²)²}</b> (averaged squared error): gives a[k+1] = a[k] − µ·avg{ y²[k]/a[k] · (y²[k] − Y²) }.", "<b>J₂(a) = avg{|a|(y²[k]/3 − Y²)}</b>: derivative avg{sign(a)(y²[k] − Y²)}, so a[k+1] = a[k] − µ·avg{sign(a[k])(y²[k] − Y²)}. For N = 1 this is exactly our earlier iteration.")}
        <p>Differentiation and averaging commute for small µ. The lecture compares the two error surfaces (J averaged over all samples for each a) and flags an <b>ill-scaled</b> objective function.</p>`,
    kp: ["Choose objective, then steepest descent", "J₁: averaged squared error", "J₂ ⇒ sign(a)(y² − Y²)", "N = 1 gives earlier AGC", "Error surfaces compared"]
  },
  {
    t: "mixed", src: "Lec 4 · AGC vs. fading",
    q: "The final AGC uses no averaging (N = 1). Why does that work, and how well does it track fading?",
    a: `<p>Removing the average from the objective function tends to work well in practice because the <b>iterative update is itself a low-pass filter</b>: it has a similar effect as averaging over a window to compute the correction term.</p>
        ${ul("Simulation (J₂, N = 1, µ = 10⁻², Y² = 0.5, a[0] = 1): for a fade that is <b>slow compared to the sampling period</b>, the AGC tracks adequately and the output shows no fading.", "The AGC is a special case of steepest descent without averaging.", "<b>What if the fade is fast?</b> The gain cannot follow: the lecture only claims tracking for slow fades.")}`,
    kp: ["N = 1 is special case of J₂", "Update is a low-pass itself", "Slow fade tracked", "Output shows no fading"]
  },
  {
    t: "mixed", src: "PS4 · Local minima & error surface",
    q: "PS4 asks for steepest descent on J(x) = 2x³ − 9x² + 12x + 1 (and others like 1 + 2|x| + 6 sin 6x). What can go wrong, and what is the error surface good for? How does Newton's method relate?",
    a: `<p>J is multimodal in this sense: the derivative vanishes at several points (here a local maximum and a minimum), so steepest descent finds <b>whichever minimum lies downhill from x[0]</b>. It may be a local, not the global minimum.</p>
        ${ul("The <b>error surface</b> (plot of J(x)) lets us choose a suited initial value x[0].", "µ also matters: a small µ converges slowly (e.g. µ = 0.01 needs hundreds of iterations, Lec 4 plot).", "<b>Newton's method</b> (PS4 P1): x<sub>k+1</sub> = x<sub>k</sub> − P(x<sub>k</sub>)/P′(x<sub>k</sub>) finds roots of P; applied to P′ it finds extrema. Steepest descent is its <b>linear modification</b>, x<sub>k+1</sub> = x<sub>k</sub> − µP′(x<sub>k</sub>).")}`,
    kp: ["Several extrema", "Result depends on x[0]", "Error surface picks x[0]", "Steepest descent = linear Newton"]
  }
]);

add("L5", [
  {
    t: "theory", src: "Lec 5 · Filters in the receiver",
    q: "<i>(Know by heart)</i> Where are digital filters used in the software receiver? Name the roles.",
    a: `<p>Lecture 5 lists the digital filters:</p>
        ${ul("<b>Downconversion:</b> low-pass filter (after digital mixing to baseband).", "<b>Pulse matched filter:</b> correlator for pulses.", "<b>Downsampling:</b> time interpolator.", "<b>Equalizer:</b> undoes channel distortion.", "<b>Decoder:</b> correlator for frame synchronization.")}
        <p>So filter design is needed everywhere in the DSP part of the receiver.</p>`,
    kp: ["Downconversion LPF", "Matched filter = pulse correlator", "Downsampling = interpolator", "Equalizer, decoder"]
  },
  {
    t: "theory", src: "Lec 5 · DT systems",
    q: "Why does the impulse response characterize an LTI system completely? Explain why the output is a convolution.",
    a: `<p>Every DT signal is a linear combination of delayed impulses: x[n] = Σ x[k]δ[n − k]. For an LTI system with δ[n] ↦ h[n] the <b>impulse response</b>, linearity and time invariance give</p>
        <p><code>y[n] = Σ x[k]h[n − k] = (x ∗ h)[n]</code></p>
        <p>Example: x = δ[n] + 2δ[n − 1] ⇒ y[n] = h[n] + 2h[n − 1]. For FIR filters the coefficients b<sub>k</sub> equal h.</p>`,
    kp: ["Signal = sum of delayed impulses", "Output = delayed, scaled h", "y = x ∗ h", "FIR: b = h"]
  },
  {
    t: "theory", src: "Lec 5 · DFT idea",
    q: "What is the DFT / iDFT in your own words? What do X[0] and X[1] mean?",
    a: `<p>For a finite signal of length N: <code>X[k] = Σ x[n]e<sup>−j2πnk/N</sup></code>, k = 0…N−1; inverse <code>x[n] = (1/N) Σ X[k]e<sup>j2πnk/N</sup></code>.</p>
        <p>The iDFT <b>synthesizes the N samples as a linear combination of N harmonically-related complex exponentials</b> (the columns of F⁻¹); X[k] is the contribution of harmonic k.</p>
        ${ul("<b>X[0]:</b> DC component (a vector of 1's, frequency 0).", "<b>X[1]:</b> first harmonic, the N samples traverse the unit circle once: period = N.", "<b>X[2]:</b> second harmonic, twice around, period N/2; the last one is the (N − 1)st harmonic.")}`,
    kp: ["N samples ↔ N coefficients", "Sum of harmonic exponentials", "X[0] = DC", "X[k] = k-th harmonic, k circles"]
  },
  {
    t: "exercise", src: "Lec 5 · DFT resolution",
    q: "A signal is sampled with f<sub>s</sub> = 1000 Hz, N = 100 samples. What are the analysis frequencies and the frequency resolution? A 255 Hz tone is present: what do you see? <b>What if N = 200?</b>",
    a: `<p>T = N·T<sub>s</sub> = 100/1000 = <b>0.1 s</b>. Analysis frequencies f<sub>k</sub> = k·f<sub>s</sub>/N = <b>k·10 Hz</b>, resolution 1/T = f<sub>s</sub>/N = <b>10 Hz</b>.</p>
        <p>255 Hz lies between multiples of f<sub>s</sub>/N, and such components are <b>indistinguishable by the DFT</b>: it is not resolved as a single clean line (lecture's wording only says indistinguishable).</p>
        <p><b>N = 200:</b> T = 0.2 s, resolution 5 Hz: finer in frequency but we observe longer. Trade-off: the lecture's gong: f<sub>s</sub> = 44100 Hz, N = 2<sup>15</sup> ⇒ T = 0.743 s, resolution 1.3458 Hz.</p>`,
    kp: ["f_k = k·fs/N", "Resolution = 1/T = fs/N = 10 Hz", "Between bins: indistinguishable", "Longer T ⇒ finer frequency resolution"]
  },
  {
    t: "theory", src: "Lec 5 · Time vs. frequency resolution",
    q: "Why can't we have both fine time resolution and fine frequency resolution in DFT analysis? Explain with T<sub>s</sub>, N and f<sub>s</sub>.",
    a: ` ${ul("<b>Time resolution</b> = sampling period T<sub>s</sub>: the shortest interval in which we observe changes of x(t). Larger f<sub>s</sub> = 1/T<sub>s</sub> ⇒ smaller time resolution value.", "<b>Total time</b> T = N·T<sub>s</sub>.", "<b>Frequency resolution</b> = 1/T = f<sub>s</sub>/N, analysis frequencies f<sub>k</sub> = k·f<sub>s</sub>/N.")}
        <p>Lecture: the larger the time resolution (less accurate), the smaller the frequency resolution (more accurate), and vice versa. To resolve close frequencies, observe longer (more samples).</p>`,
    kp: ["Time resolution = Ts", "Frequency resolution = 1/T = fs/N", "Trade-off", "Longer observation ⇒ finer frequencies"]
  },
  {
    t: "theory", src: "Lec 5 · Convolution by DFT / PS5 P2",
    q: "Why can convolution be done by multiplying DFTs, and what goes wrong if you forget to zero-pad? How long must the DFTs be for two length-N signals?",
    a: `<p>Convolution property: <code>(x₁ ∗ x₂)[n] ↔ X₁(f)X₂(f)</code>. Multiply in frequency, transform back:</p>
        <pre>X1 = fft(x1, 2*N-1);  X2 = fft(x2, 2*N-1);
y = ifft(X1 .* X2);</pre>
        ${ul("Two length-N signals have a linear convolution of length <b>2N − 1</b>; the DFTs must be zero-padded to that length.", "The lecture notes FFT is the fastest known algorithm for a linear convolution.")}`,
    kp: ["Convolution ↔ multiplication", "fft → multiply → ifft", "Zero-pad to 2N − 1", "FFT is fast"]
  },
  {
    t: "theory", src: "Lec 5 · FIR vs IIR",
    q: "<i>(Know by heart)</i> What is the difference between FIR and IIR filters? What are taps and poles?",
    a: `${ul("<b>FIR</b> (finite impulse response): transfer function a polynomial, <code>H(z) = Σ<sub>k=0..N</sub> b<sub>k</sub>z<sup>−k</sup></code>; N + 1 = number of taps of the forward delay line. b<sub>k</sub> = h[k].", "<b>IIR</b> (infinite impulse response): a rational polynomial, <code>H(z) = Σb<sub>k</sub>z<sup>−k</sup> / (1 + Σ<sub>k=1..M</sub> a<sub>k</sub>z<sup>−k</sup>)</code>; M = number of poles = number of taps of the <b>feedback</b> delay line.")}
        <p>Filter types: low-pass, high-pass, band-pass, band-stop (notch). A real filter has passband, transition band and stopband with ripples δ₁, δ₂, not the ideal brick wall.</p>`,
    kp: ["FIR: polynomial, finite h", "IIR: rational, feedback poles", "Taps = delay-line taps", "Real filter has transition band"]
  },
  {
    t: "graph", src: "Lec 5 · FIR design with firpm",
    q: "Explain what this 40-tap band-pass design asks firpm for (F = [0 .24 .26 .74 .76 1], A = [0 0 1 1 0 0]) and why there are transition bands. What does the algorithm minimize? <b>What if we want a cutoff at 200 Hz for f<sub>s</sub> = 1000 Hz?</b>",
    a: `${bandSpec()}
        ${ul("firpm (Parks-McClellan) returns the N + 1 coefficients b<sub>k</sub> = h of an FIR filter; it <b>minimizes the maximum error</b> in passband and stopband.", "F: band edges (normalized, 1 ≙ π); A: desired amplitude at these edges. Here: stop below 0.24, pass 0.26–0.74, stop above 0.76; 0.24–0.26 and 0.74–0.76 are transition bands. 40 taps ⇒ N = 39.", "<b>Normalization:</b> 1 ≙ π ≙ f<sub>s</sub>/2 = 500 Hz, so 200 Hz ↔ Ω = 0.4 (this follows from the normalization, not stated for this case).")}`,
    kp: ["Parks-McClellan", "Minimizes max passband/stopband error", "F = band edges, A = amplitudes", "N = taps − 1", "1 ≙ π"]
  },
  {
    t: "mixed", src: "Lec 5 · Number of taps",
    q: "What happens if we use 20, 40, or 160 taps for the band-pass filter? Why not always take many taps?",
    a: `<p>The larger N, the <b>better the fit</b> to the design specs. The 20-tap example fits worst; 160 taps fits best (lecture plots, N = 19, 39, 159).</p>
        <p>The price: an (N + 1)-tap FIR filter needs <b>N + 1 multipliers, N adders, N registers</b>, so the computational cost grows, and the <b>delay</b> of the processed signal grows as well.</p>
        <p><b>What if we add a narrow notch at 0.6π</b> (F = […0.59 0.595 0.605 0.61…], A = […1 1 0 0 1 1…])? With 60 taps it is barely visible; with 180 taps (N = 179) it shows. A sharper requirement costs more taps.</p>`,
    kp: ["More taps: better fit", "Cost: N+1 mult., N adders, N registers", "More taps: more delay", "Notch at 0.6π needs 180 taps"]
  },
  {
    t: "theory", src: "Lec 5 · IIR design",
    q: "Which IIR design functions exist, and how do the four examples (5th order, Ω<sub>c</sub> = 0.6π) differ? Describe the structure.",
    a: `<p>Designed via the <b>bilinear transformation</b> (signal package):</p>
        ${ul("<b>Butterworth:</b> butter(5, 0.6): order and cutoff only.", "<b>Chebyshev 1:</b> cheby1(5, 10, 0.6): 10 dB passband ripple.", "<b>Chebyshev 2:</b> cheby2(5, 40, 0.6): 40 dB stopband attenuation.", "<b>Cauer:</b> ellip(5, 10, 40, 0.6): both 10 dB passband ripple and 40 dB stopband attenuation.")}
        <p>Structure: direct form 2, an Nth-order IIR with feedforward taps b<sub>k</sub>, feedback taps −a<sub>k</sub> sharing one delay line. In PS5 the same functions are used for the notch filter at 300 Hz.</p>`,
    kp: ["Bilinear transformation", "butter / cheby1 / cheby2 / ellip", "Passband ripple vs stopband attenuation", "Direct form 2"]
  }
]);
