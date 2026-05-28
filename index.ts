const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Dinámica de fluidos sobre un ala</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #071015;
      --panel: rgba(10, 20, 26, 0.78);
      --panel-strong: rgba(15, 30, 38, 0.94);
      --ink: #eef8f4;
      --muted: #a8bbb5;
      --cyan: #64d7da;
      --green: #94d66d;
      --amber: #ffc857;
      --orange: #ff8b47;
      --red: #ff5c7a;
      --line: rgba(255, 255, 255, 0.14);
      --shadow: 0 22px 80px rgba(0, 0, 0, 0.42);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      background:
        radial-gradient(circle at 15% 18%, rgba(77, 184, 159, 0.18), transparent 26rem),
        radial-gradient(circle at 82% 16%, rgba(255, 139, 71, 0.13), transparent 24rem),
        linear-gradient(135deg, #071015 0%, #10242b 54%, #111614 100%);
      color: var(--ink);
      overflow-x: hidden;
    }

    button, input { font: inherit; }

    .app {
      width: min(1460px, 100%);
      margin: 0 auto;
      padding: 24px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 390px;
      gap: 18px;
      min-height: 100vh;
    }

    .stage {
      position: relative;
      min-height: calc(100vh - 48px);
      border: 1px solid var(--line);
      border-radius: 8px;
      overflow: hidden;
      background:
        linear-gradient(180deg, rgba(255,255,255,0.05), transparent 42%),
        rgba(5, 14, 18, 0.72);
      box-shadow: var(--shadow);
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
      min-height: calc(100vh - 48px);
    }

    .hud {
      position: absolute;
      left: 22px;
      top: 20px;
      width: min(620px, calc(100% - 44px));
      pointer-events: none;
    }

    .eyebrow {
      margin: 0 0 10px;
      color: var(--cyan);
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    h1 {
      max-width: 780px;
      margin: 0;
      font-size: clamp(2rem, 4.8vw, 5.4rem);
      line-height: 0.94;
      letter-spacing: 0;
    }

    .subhead {
      max-width: 620px;
      margin: 16px 0 0;
      color: #d0dfda;
      font-size: clamp(1rem, 1.6vw, 1.2rem);
      line-height: 1.55;
    }

    .legend {
      position: absolute;
      left: 22px;
      bottom: 20px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      width: min(760px, calc(100% - 44px));
    }

    .tag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 34px;
      padding: 7px 10px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: rgba(4, 12, 16, 0.72);
      color: #dcebe6;
      font-size: 0.84rem;
      backdrop-filter: blur(12px);
    }

    .swatch {
      width: 22px;
      height: 3px;
      border-radius: 2px;
      background: var(--cyan);
      box-shadow: 0 0 18px currentColor;
    }

    .swatch.boundary { background: var(--amber); }
    .swatch.separation { background: var(--red); }
    .swatch.turbulence { background: var(--orange); }
    .swatch.pressure { background: var(--green); }

    .side {
      min-height: calc(100vh - 48px);
      display: grid;
      grid-template-rows: auto 1fr auto;
      gap: 14px;
    }

    .panel {
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--panel);
      box-shadow: var(--shadow);
      backdrop-filter: blur(18px);
    }

    .readout {
      padding: 18px;
      background: var(--panel-strong);
    }

    .status-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      margin-bottom: 16px;
    }

    h2 {
      margin: 0;
      font-size: 1rem;
      letter-spacing: 0;
    }

    .state {
      padding: 6px 9px;
      border-radius: 999px;
      color: #071015;
      background: var(--green);
      font-weight: 900;
      font-size: 0.78rem;
      white-space: nowrap;
    }

    .metrics {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .metric {
      min-height: 92px;
      padding: 12px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.045);
    }

    .metric span {
      display: block;
      color: var(--muted);
      font-size: 0.76rem;
      line-height: 1.2;
    }

    .metric strong {
      display: block;
      margin-top: 8px;
      font-size: clamp(1.05rem, 2.2vw, 1.6rem);
      line-height: 1;
      color: var(--ink);
    }

    .controls {
      padding: 16px;
      overflow: auto;
    }

    .control {
      padding: 14px 0;
      border-bottom: 1px solid var(--line);
    }

    .control:first-child { padding-top: 0; }
    .control:last-child { border-bottom: 0; }

    .control-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 10px;
    }

    label {
      color: #dcebe6;
      font-weight: 760;
      font-size: 0.92rem;
    }

    output {
      color: var(--cyan);
      font-weight: 850;
      white-space: nowrap;
      font-size: 0.92rem;
    }

    input[type="range"] {
      width: 100%;
      accent-color: var(--cyan);
    }

    .hint {
      margin: 7px 0 0;
      color: var(--muted);
      font-size: 0.78rem;
      line-height: 1.35;
    }

    .explain {
      padding: 16px;
      color: #d7e6e1;
      line-height: 1.5;
      font-size: 0.94rem;
    }

    .explain p { margin: 0; }

    .note {
      color: var(--muted);
      font-size: 0.78rem;
      line-height: 1.45;
      padding: 0 2px;
    }

    @media (max-width: 980px) {
      .app {
        grid-template-columns: 1fr;
        padding: 12px;
      }

      .stage, canvas {
        min-height: 62vh;
      }

      .side {
        min-height: auto;
      }

      .controls {
        overflow: visible;
      }
    }

    @media (max-width: 620px) {
      .hud {
        left: 14px;
        top: 14px;
        width: calc(100% - 28px);
      }

      .subhead {
        font-size: 0.95rem;
      }

      .legend {
        left: 12px;
        bottom: 12px;
        width: calc(100% - 24px);
      }

      .tag {
        min-height: 30px;
        font-size: 0.74rem;
      }

      .metrics {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <main class="app">
    <section class="stage" aria-label="Visualización animada del flujo alrededor del ala">
      <canvas id="flow" aria-hidden="true"></canvas>
      <div class="hud">
        <p class="eyebrow">Modelo 2D de ingeniería</p>
        <h1>Dinámica de fluidos sobre un ala</h1>
        <p class="subhead">Explorá cómo el ángulo de ataque, la velocidad, la temperatura y la rugosidad modifican la capa límite y el desprendimiento del flujo.</p>
      </div>
      <div class="legend" aria-label="Leyenda">
        <span class="tag"><i class="swatch"></i> Líneas de corriente</span>
        <span class="tag"><i class="swatch boundary"></i> Capa límite</span>
        <span class="tag"><i class="swatch separation"></i> Desprendimiento</span>
        <span class="tag"><i class="swatch turbulence"></i> Turbulencia</span>
        <span class="tag"><i class="swatch pressure"></i> Zona acelerada</span>
      </div>
    </section>

    <aside class="side" aria-label="Controles y lecturas">
      <section class="panel readout">
        <div class="status-row">
          <h2>Estado del flujo</h2>
          <span class="state" id="state">Laminar</span>
        </div>
        <div class="metrics">
          <div class="metric"><span>Reynolds aproximado</span><strong id="reynolds">0</strong></div>
          <div class="metric"><span>Desprendimiento estimado</span><strong id="detach">--</strong></div>
          <div class="metric"><span>Espesor capa límite</span><strong id="thickness">--</strong></div>
          <div class="metric"><span>Intensidad visual separada</span><strong id="turbulence">--</strong></div>
          <div class="metric"><span>Viscosidad dinámica</span><strong id="viscosity">--</strong></div>
          <div class="metric"><span>Coeficiente de sustentación</span><strong id="lift">--</strong></div>
          <div class="metric"><span>Coeficiente de fricción</span><strong id="friction">--</strong></div>
          <div class="metric"><span>Transición capa límite</span><strong id="transition">--</strong></div>
        </div>
      </section>

      <section class="panel controls">
        <div class="control">
          <div class="control-head">
            <label for="angle">Ángulo de ataque</label>
            <output id="angleValue">8°</output>
          </div>
          <input id="angle" type="range" min="-4" max="24" value="8" step="1" />
          <p class="hint">Al crecer, el gradiente adverso de presión empuja el desprendimiento hacia el borde de ataque.</p>
        </div>

        <div class="control">
          <div class="control-head">
            <label for="velocity">Velocidad del flujo</label>
            <output id="velocityValue">45 m/s</output>
          </div>
          <input id="velocity" type="range" min="12" max="95" value="45" step="1" />
          <p class="hint">A mayor velocidad aumenta Reynolds y la capa límite puede pasar antes a transición.</p>
        </div>

        <div class="control">
          <div class="control-head">
            <label for="temperature">Temperatura del aire</label>
            <output id="temperatureValue">15 °C</output>
          </div>
          <input id="temperature" type="range" min="-20" max="45" value="15" step="1" />
          <p class="hint">La temperatura modifica la viscosidad: aire más caliente tiende a ser más viscoso.</p>
        </div>

        <div class="control">
          <div class="control-head">
            <label for="roughness">Rugosidad superficial</label>
            <output id="roughnessValue">22%</output>
          </div>
          <input id="roughness" type="range" min="0" max="100" value="22" step="1" />
          <p class="hint">La rugosidad dispara perturbaciones en la capa límite y adelanta la transición turbulenta.</p>
        </div>
      </section>

      <section class="panel explain">
        <p id="explain">El flujo permanece mayormente adherido. La capa límite es delgada y el desprendimiento ocurre cerca del borde de salida.</p>
      </section>

      <p class="note">Modelo 2D de ingeniería: usa gas ideal, ley de Sutherland, Reynolds, placa plana para capa límite y sustentación de perfil delgado con pérdida aproximada. No resuelve Navier-Stokes ni reemplaza CFD o túnel de viento.</p>
    </aside>
  </main>

  <script>
    const canvas = document.getElementById("flow");
    const ctx = canvas.getContext("2d");
    const controls = {
      angle: document.getElementById("angle"),
      velocity: document.getElementById("velocity"),
      temperature: document.getElementById("temperature"),
      roughness: document.getElementById("roughness")
    };
    const labels = {
      angle: document.getElementById("angleValue"),
      velocity: document.getElementById("velocityValue"),
      temperature: document.getElementById("temperatureValue"),
      roughness: document.getElementById("roughnessValue"),
      reynolds: document.getElementById("reynolds"),
      detach: document.getElementById("detach"),
      thickness: document.getElementById("thickness"),
      turbulence: document.getElementById("turbulence"),
      viscosity: document.getElementById("viscosity"),
      lift: document.getElementById("lift"),
      friction: document.getElementById("friction"),
      transition: document.getElementById("transition"),
      state: document.getElementById("state"),
      explain: document.getElementById("explain")
    };

    const particles = Array.from({ length: 245 }, (_, i) => ({
      x: Math.random(),
      y: (i % 35) / 34 + (Math.random() - 0.5) * 0.025,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 0.8,
      lane: i % 35
    }));

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const mix = (a, b, t) => a + (b - a) * t;

    let metrics = {};
    let dpr = 1;
    let width = 0;
    let height = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, rect.width);
      height = Math.max(360, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function getInputs() {
      return {
        angle: Number(controls.angle.value),
        velocity: Number(controls.velocity.value),
        temperature: Number(controls.temperature.value),
        roughness: Number(controls.roughness.value) / 100
      };
    }

    function computeMetrics(input) {
      const chord = 1.6;
      const pressure = 101325;
      const gasConstant = 287.05;
      const tempK = input.temperature + 273.15;
      const refK = 288.15;
      const sutherland = 110.4;
      const mu = 1.789e-5 * Math.pow(tempK / refK, 1.5) * (refK + sutherland) / (tempK + sutherland);
      const density = pressure / (gasConstant * tempK);
      const nu = mu / density;
      const reynolds = density * input.velocity * chord / mu;
      const roughnessMeters = input.roughness * 0.0008;
      const relativeRoughness = roughnessMeters / chord;
      const alphaRad = input.angle * Math.PI / 180;
      const zeroLiftAlphaRad = -2 * Math.PI / 180;
      const stallAngle = 16 - input.roughness * 5 + clamp((Math.log10(reynolds) - 6) * 1.2, -1.5, 1.5);
      const idealLift = 2 * Math.PI * (alphaRad - zeroLiftAlphaRad);
      const maxLift = 1.45 - input.roughness * 0.25 + clamp((Math.log10(reynolds) - 6) * 0.08, -0.08, 0.08);
      const stallSeverity = clamp((input.angle - stallAngle) / 8, 0, 1);
      const liftCoefficient = clamp(idealLift, -1.2, maxLift) * (1 - 0.55 * stallSeverity);
      const reynoldsFactor = clamp((Math.log10(reynolds) - 5.2) / 1.5, 0, 1);
      const angleFactor = clamp((input.angle - 2) / 20, 0, 1);
      const roughnessTransitionFactor = 1 + 650 * relativeRoughness + 2.4 * input.roughness;
      const criticalRex = clamp(5e5 / roughnessTransitionFactor, 7.5e4, 5e5);
      const transitionX = clamp(criticalRex / reynolds, 0.03, 1);
      const transitionDistance = transitionX * chord;
      const rexAtChord = Math.max(reynolds, 1);
      const laminarDelta = 5 * chord / Math.sqrt(rexAtChord);
      const turbulentDelta = 0.37 * chord / Math.pow(rexAtChord, 0.2);
      const boundaryMeters = transitionX >= 0.98 ? laminarDelta : mix(laminarDelta, turbulentDelta, 1 - transitionX);
      const skinFriction = transitionX >= 0.98
        ? 1.328 / Math.sqrt(rexAtChord)
        : 0.074 / Math.pow(rexAtChord, 0.2) - 1742 / rexAtChord;
      const adversePressure = clamp((input.angle - 4) / Math.max(1, stallAngle - 4), 0, 1.4);
      const separationDemand = clamp(adversePressure * 0.78 + input.roughness * 0.17 + stallSeverity * 0.65 - reynoldsFactor * 0.1, 0, 1.35);
      const detachX = clamp(0.96 - separationDemand * 0.62, 0.14, 0.98);
      const boundary = clamp(boundaryMeters / chord * 7.5 + adversePressure * 0.05, 0.025, 0.14);
      const turbulence = clamp((1 - transitionX) * 0.55 + input.roughness * 0.22 + stallSeverity * 0.65 + adversePressure * 0.18, 0, 1);
      let state = "Laminar";
      let color = "#94d66d";
      let explanation = "Reynolds y rugosidad mantienen la transición cerca del borde de salida. La capa límite se estima con la solución laminar de placa plana.";
      if (transitionX < 0.85) {
        state = "Transición";
        color = "#ffc857";
        explanation = "La transición ocurre dentro de la cuerda. La estimación combina placa plana laminar y turbulenta para el espesor de capa límite.";
      }
      if (detachX < 0.7) {
        state = "Separación parcial";
        color = "#ff8b47";
        explanation = "El ángulo de ataque introduce un gradiente adverso de presión. El punto marcado es una estimación de ingeniería, no una solución local de Navier-Stokes.";
      }
      if (stallSeverity > 0.45 || detachX < 0.42) {
        state = "Pérdida";
        color = "#ff5c7a";
        explanation = "El ángulo supera el umbral de pérdida estimado. El coeficiente de sustentación se reduce y la región separada domina el extradós.";
      }
      return {
        mu,
        density,
        nu,
        reynolds,
        reynoldsFactor,
        angleFactor,
        detachX,
        boundary,
        boundaryMeters,
        transitionX,
        transitionDistance,
        turbulence,
        liftCoefficient,
        skinFriction,
        stallAngle,
        state,
        color,
        explanation
      };
    }

    function airfoilPoint(t, upper) {
      const x = t;
      const thickness = 0.12 / 0.2 * (0.2969 * Math.sqrt(Math.max(x, 0.001)) - 0.1260 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x);
      const camber = 0.035 * Math.sin(Math.PI * x);
      return { x, y: camber + (upper ? -thickness : thickness) };
    }

    function transformPoint(p, input) {
      const chordPx = Math.min(width * 0.58, 620);
      const cx = width * 0.49;
      const cy = height * 0.52;
      const angle = -input.angle * Math.PI / 180;
      const localX = (p.x - 0.5) * chordPx;
      const localY = p.y * chordPx;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      return {
        x: cx + localX * c - localY * s,
        y: cy + localX * s + localY * c
      };
    }

    function drawAirfoil(input) {
      const upper = [];
      const lower = [];
      for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        upper.push(transformPoint(airfoilPoint(t, true), input));
        lower.push(transformPoint(airfoilPoint(t, false), input));
      }

      const bodyGradient = ctx.createLinearGradient(width * 0.25, height * 0.36, width * 0.75, height * 0.65);
      bodyGradient.addColorStop(0, "#f2fbf8");
      bodyGradient.addColorStop(0.5, "#8ea4a6");
      bodyGradient.addColorStop(1, "#243136");

      ctx.beginPath();
      upper.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      lower.reverse().forEach(p => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fillStyle = bodyGradient;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.72)";
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha = 0.36 + input.roughness * 0.45;
      ctx.strokeStyle = "#1d2b2f";
      ctx.lineWidth = 1;
      for (let i = 0; i < 28; i++) {
        const t = i / 27;
        const p = transformPoint(airfoilPoint(t, true), input);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.1 + input.roughness * 2.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      return { upper: upper.reverse(), lower: lower.reverse() };
    }

    function wingSurfaceAtX(xNorm, upper, input) {
      const p = transformPoint(airfoilPoint(clamp(xNorm, 0, 1), upper), input);
      return p;
    }

    function flowY(x, lane, input, m, time) {
      const baseY = (lane + 0.5) / 35 * height;
      const chordStart = width * 0.2;
      const chordEnd = width * 0.78;
      const influence = Math.exp(-Math.pow((x - width * 0.49) / (width * 0.24), 2));
      const upper = baseY < height * 0.52;
      const liftBend = (upper ? -1 : 0.55) * input.angle * 3.4 * influence;
      const suction = upper ? -42 * m.angleFactor * influence : 10 * m.angleFactor * influence;
      const chordPosition = clamp((x - chordStart) / (chordEnd - chordStart), 0, 1.4);
      const separated = upper && chordPosition > m.detachX;
      const turbulence = separated ? Math.sin(x * 0.045 + time * 0.006 + lane) * 34 * m.turbulence : 0;
      const ripple = Math.sin(x * 0.018 + lane * 0.8 + time * 0.002) * 4 * (0.25 + m.turbulence);
      return baseY + liftBend + suction + turbulence + ripple;
    }

    function drawStreamlines(input, m, time) {
      ctx.save();
      ctx.lineWidth = 1.15;
      for (let lane = 3; lane < 33; lane += 3) {
        const upper = lane < 18;
        ctx.beginPath();
        for (let i = 0; i <= 150; i++) {
          const x = i / 150 * width;
          const y = flowY(x, lane, input, m, time);
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = upper ? "rgba(100, 215, 218, 0.58)" : "rgba(145, 205, 198, 0.34)";
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawBoundaryLayers(input, m) {
      const detach = m.detachX;
      const upperDetach = wingSurfaceAtX(detach, true, input);
      const normalLift = 20 + m.boundary * 220;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        const p = wingSurfaceAtX(t, true, input);
        const lift = mix(8, normalLift, t) + Math.max(0, t - detach) * 145 * m.turbulence;
        i ? ctx.lineTo(p.x, p.y - lift) : ctx.moveTo(p.x, p.y - lift);
      }
      ctx.strokeStyle = "rgba(255, 200, 87, 0.88)";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        const p = wingSurfaceAtX(t, false, input);
        const lift = mix(7, 18 + m.boundary * 95, t);
        i ? ctx.lineTo(p.x, p.y + lift) : ctx.moveTo(p.x, p.y + lift);
      }
      ctx.strokeStyle = "rgba(255, 200, 87, 0.48)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(upperDetach.x, upperDetach.y - 6, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#ff5c7a";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,0.84)";
      ctx.stroke();

      ctx.fillStyle = "#ff5c7a";
      ctx.font = "800 13px Inter, system-ui, sans-serif";
      ctx.fillText("desprendimiento", upperDetach.x + 14, upperDetach.y - 12);

      const tail = wingSurfaceAtX(1, true, input);
      ctx.beginPath();
      ctx.moveTo(upperDetach.x, upperDetach.y - 4);
      ctx.bezierCurveTo(
        mix(upperDetach.x, tail.x, 0.34), upperDetach.y - 80 * m.turbulence - 24,
        mix(upperDetach.x, tail.x, 0.72), tail.y - 105 * m.turbulence - 18,
        width + 40, tail.y - 80 * m.turbulence + 10
      );
      ctx.lineTo(width + 40, tail.y + 90 * m.turbulence + 44);
      ctx.bezierCurveTo(
        mix(upperDetach.x, tail.x, 0.72), tail.y + 54,
        mix(upperDetach.x, tail.x, 0.34), upperDetach.y + 28,
        upperDetach.x, upperDetach.y + 6
      );
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 92, 122, " + (0.09 + (1 - detach) * 0.25) + ")";
      ctx.fill();
      ctx.restore();
    }

    function drawTurbulence(input, m, time) {
      const start = wingSurfaceAtX(m.detachX, true, input);
      const amount = Math.floor(12 + m.turbulence * 34 + (1 - m.detachX) * 28);
      ctx.save();
      ctx.lineWidth = 1.6;
      for (let i = 0; i < amount; i++) {
        const spread = i / Math.max(1, amount - 1);
        const x = start.x + spread * (width - start.x + 80);
        const y = start.y - 24 - m.turbulence * 80 + Math.sin(time * 0.003 + i * 1.7) * (18 + m.turbulence * 54) + spread * 70;
        const r = 8 + m.turbulence * 24 + Math.sin(time * 0.004 + i) * 4;
        ctx.beginPath();
        ctx.arc(x, y, r, time * 0.002 + i, time * 0.002 + i + Math.PI * 1.35);
        ctx.strokeStyle = "rgba(255, 139, 71, " + (0.18 + m.turbulence * 0.42) + ")";
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawParticles(input, m, time, dt) {
      ctx.save();
      for (const p of particles) {
        p.x += dt * 0.000035 * p.speed * input.velocity;
        if (p.x > 1.05) {
          p.x = -0.05;
          p.y = Math.random();
        }
        const x = p.x * width;
        const lane = clamp(Math.round(p.y * 34), 0, 34);
        const y = flowY(x, lane, input, m, time) + Math.sin(time * 0.004 + p.phase) * 2;
        const nearWake = p.x > 0.2 + 0.58 * m.detachX && lane < 18;
        const size = nearWake ? 1.4 + m.turbulence * 2.8 : 1.2;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = nearWake ? "rgba(255, 173, 91, 0.76)" : "rgba(183, 245, 239, 0.58)";
        ctx.fill();
      }
      ctx.restore();
    }

    function drawPressureZones(input, m) {
      const top = wingSurfaceAtX(0.42, true, input);
      const bottom = wingSurfaceAtX(0.52, false, input);
      const g1 = ctx.createRadialGradient(top.x, top.y - 62, 8, top.x, top.y - 62, 210);
      g1.addColorStop(0, "rgba(148, 214, 109, " + (0.18 + m.angleFactor * 0.22) + ")");
      g1.addColorStop(1, "rgba(148, 214, 109, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(top.x - 230, top.y - 240, 460, 300);

      const g2 = ctx.createRadialGradient(bottom.x, bottom.y + 48, 8, bottom.x, bottom.y + 48, 190);
      g2.addColorStop(0, "rgba(100, 215, 218, 0.12)");
      g2.addColorStop(1, "rgba(100, 215, 218, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(bottom.x - 220, bottom.y - 50, 440, 250);
    }

    function drawBackground(time) {
      ctx.clearRect(0, 0, width, height);
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#08151b");
      gradient.addColorStop(0.55, "#102a30");
      gradient.addColorStop(1, "#111814");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalAlpha = 0.13;
      ctx.strokeStyle = "#dff8f2";
      ctx.lineWidth = 1;
      const spacing = 46;
      const offset = (time * 0.015) % spacing;
      for (let x = -spacing; x < width + spacing; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x + offset, 0);
        ctx.lineTo(x + offset - 80, height);
        ctx.stroke();
      }
      ctx.restore();
    }

    function updateLabels(input, m) {
      labels.angle.value = input.angle + "°";
      labels.velocity.value = input.velocity + " m/s";
      labels.temperature.value = input.temperature + " °C";
      labels.roughness.value = Math.round(input.roughness * 100) + "%";
      labels.reynolds.textContent = (m.reynolds / 1000000).toFixed(2) + " M";
      labels.detach.textContent = Math.round(m.detachX * 100) + "% cuerda";
      labels.thickness.textContent = (m.boundaryMeters * 1000).toFixed(1) + " mm";
      labels.turbulence.textContent = Math.round(m.turbulence * 100) + "%";
      labels.viscosity.textContent = (m.mu * 1000000).toFixed(1) + " μPa·s";
      labels.lift.textContent = m.liftCoefficient.toFixed(2);
      labels.friction.textContent = m.skinFriction.toFixed(4);
      labels.transition.textContent = Math.round(m.transitionX * 100) + "% cuerda";
      labels.state.textContent = m.state;
      labels.state.style.background = m.color;
      labels.explain.textContent = m.explanation;
    }

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(32, now - last);
      last = now;
      const input = getInputs();
      metrics = computeMetrics(input);
      updateLabels(input, metrics);
      drawBackground(now);
      drawPressureZones(input, metrics);
      drawStreamlines(input, metrics, now);
      drawTurbulence(input, metrics, now);
      drawBoundaryLayers(input, metrics);
      drawAirfoil(input);
      drawParticles(input, metrics, now, dt);
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    for (const input of Object.values(controls)) {
      input.addEventListener("input", () => updateLabels(getInputs(), computeMetrics(getInputs())));
    }
    resize();
    requestAnimationFrame(frame);
  </script>
</body>
</html>`;

export default {
  fetch(): Response {
    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  },
};
