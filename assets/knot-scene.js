// Separate the landscape, sign, and character so each can be animated independently.
export function renderKnotScene() {
  return `<svg viewBox="0 0 620 405" role="img" aria-labelledby="knot-scene-title">
    <title id="knot-scene-title">An anime-style explorer pulls a Place AI sign through a world of floating islands.</title>
    <defs>
      <linearGradient id="knot-sky" x2="0%" y2="100%">
        <stop class="knot-sky-top"/><stop class="knot-sky-bottom" offset="1"/>
      </linearGradient>
      <linearGradient id="knot-sign" x2="0%" y2="100%">
        <stop stop-color="#fff7de"/><stop offset="1" stop-color="#e7cb9a"/>
      </linearGradient>
      <linearGradient id="knot-hair" x2="0%" y2="100%">
        <stop stop-color="#364777"/><stop offset=".8" stop-color="#182039"/>
      </linearGradient>
      <linearGradient id="knot-coat" x2="0%" y2="100%">
        <stop stop-color="#6d69b8"/><stop offset="1" stop-color="#423979"/>
      </linearGradient>
      <linearGradient id="knot-ground" x2="0%" y2="100%">
        <stop stop-color="#708692"/><stop offset="1" stop-color="#384360"/>
      </linearGradient>
    </defs>

    <rect width="620" height="405" fill="url(#knot-sky)"/>
    <circle class="knot-moon" cx="404" cy="112" r="55"/>
    <path d="M0 219 82 150l41 32 62-61 87 91 47-25 72 80H0zm360 24 99-78 33 18 57-74 71 70v113H370z" class="knot-ridge"/>
    <path d="M0 275 70 229l61 24 50-20 98 45 107-12 70-39 56 20 108-57v169H0z" class="knot-ridge knot-ridge-near"/>
    <path class="knot-cloud" d="M-12 253h116c19 0 19 8 43 8h51m151-65h64c12 0 20-7 38-7h82m-512-66h59m430 170h130"/>
    <g class="knot-route">
      <path d="M59 162q76-98 169-72t104 39m111 5q64 7 108-47"/>
      <circle cx="59" cy="162" r="4"/><circle cx="228" cy="90" r="5"/><circle cx="332" cy="129" r="4"/><circle cx="551" cy="87" r="4"/>
    </g>
    <g class="knot-island">
      <path d="m28 133 43-8 48 7-18 12-20 24-27-17z" fill="#5e598a"/>
      <path d="m28 133 43-8 48 7-31 9-34 1z" fill="#9ac1bb"/>
      <path d="m68 127 7-15 5 16m-22 0 5-9 3 9" fill="#b5ddd0"/>
    </g>
    <g class="knot-island knot-island-far">
      <path d="m459 101 40-9 61 6 21 9-30 10-21 19-28-16-29-7z" fill="#665d92"/>
      <path d="m459 101 40-9 61 6 21 9-44 6-42-3z" fill="#aad0c2"/>
      <path d="m499 96 12-22 9 21m21 3 8-17 9 20" fill="#b5ddd0"/>
    </g>
    <g class="knot-sparkles" fill="none" stroke-linecap="round">
      <path d="M129 63v12m-6-6h12m171-25v14m-7-7h14m236 111v10m-5-5h10M73 202v10m-5-5h10m410-154v12m-6-6h12"/>
    </g>

    <path d="M0 347q88-28 165-16 66 8 135 0 123-13 320 9v65H0z" fill="url(#knot-ground)"/>
    <path d="M0 348q88-28 165-16 66 8 135 0 123-13 320 9" fill="none" stroke="#9cbaad" stroke-width="3"/>
    <path d="M32 373l30-7 38 2m265-5 45-4 27 3m91 23 36-6 56 1M90 397l56-12 57 1" fill="none" stroke="#a2b6c5" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>

    <g class="knot-team" stroke="#252239" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="313" cy="341" rx="237" ry="12" fill="#211f3b" opacity=".27" stroke="none"/>
      <g class="knot-board">
        <path d="M317 316h247l-14 18H341q-24 0-24-18Z" fill="#72594c"/>
        <path d="M322 329h247" stroke="#d9ac71" stroke-width="4"/>
        <rect x="313" y="218" width="253" height="103" rx="12" fill="url(#knot-sign)"/>
        <rect x="320" y="225" width="239" height="89" rx="8" fill="none" stroke="#997952" stroke-width="1"/>
        <path d="m337 274 9-10 9 4 11-16" fill="none" stroke="#51459e"/>
        <circle cx="337" cy="274" r="3" fill="#51459e" stroke="none"/>
        <circle cx="366" cy="252" r="3.5" fill="#218069" stroke="none"/>
        <text x="378" y="281" font-size="40" font-weight="750" letter-spacing="-2.6" fill="#252239" stroke="none">Place<tspan fill="#51459e"> AI</tspan></text>
        <circle cx="313" cy="269" r="6" fill="#c39865"/>
      </g>

      <path class="knot-scarf" d="M169 179q42-12 68-2 22 9 51-8l-12 16 15 5q-30 21-59 13-39-11-59 6z" fill="#56bda8"/>
      <path class="knot-rope" d="M199 222q24-3 42 10 28 24 70 37"/>
      <path class="knot-rope-stitch" d="M199 222q24-3 42 10 28 24 70 37"/>

      <g class="knot-step knot-step-back">
        <path d="M170 251q22 3 24 17l-3 34 19 23-12 10-25-25q-5-6-6-15l-3-27z" fill="#29354f"/>
        <path d="m199 327 12-7 13 10q7 7-3 10h-23q-6-2-4-8z" fill="#dacfbd"/>
        <path d="M196 335h28" stroke="#66667e"/>
      </g>
      <g class="knot-step">
        <path d="m146 249 32 6-13 37-16 35-15-3 7-37z" fill="#43506d"/>
        <path d="m135 322 14 1 2 15q-1 5-7 5h-28q-7-3-2-9l13-6z" fill="#f4dec2"/>
        <path d="M114 338h35" stroke="#66667e"/>
      </g>
      <path d="M146 183q-15 5-23 23l-16 32 10 8 25-24 16-29z" fill="#504489"/>
      <path d="M107 236q-13 5-14 13 0 5 5 5l6-7q-4 8 1 9 6-2 14-14z" fill="#bc8065"/>
      <path d="M143 182q16-9 30-5 20 5 23 24l-1 61q-31 11-61-3l3-43z" fill="url(#knot-coat)"/>
      <path d="m154 184 6 17-3 51 16 2 4-55 7-14" fill="#f1ddbc"/>
      <path d="m143 181 10-8q15 6 28-1l6 15q-15 13-41 5z" fill="#7bdbbf"/>
      <path d="m172 221 12 2-1 10-6 4-6-5z" fill="#e4ae70" stroke-width="1.5"/>
      <path d="M184 195q7-10 16 0l12 15 19 9-5 12-24-6q-6-2-10-7l-11-12" fill="#7770c1"/>
      <path d="M225 221q9-6 14-3l5 5q1 4-3 7l-7 2-8-4z" fill="#cd9478"/>
      <path d="m235 220 3 3m-7-1 3 4" stroke="#8e5e58" stroke-width="1"/>

      <g class="knot-head">
        <path d="M116 155q-18-11-14-39 1-23 29-33 15-11 40-3 30 1 37 26 8 29-12 49l-14 13-45 2z" fill="url(#knot-hair)"/>
        <path d="m148 161 25-2 5 19q-12 10-27 0z" fill="#c28a70"/>
        <path d="M118 126q4-30 36-33 39-2 43 28l-3 26q-3 19-26 29-13 4-26-5-15-10-20-26-12-2-11-12 0-7 7-7z" fill="#edb393"/>
        <path d="M117 126q-9-25 23-37 29-10 46 5 13 7 16 25-11-1-20-16-8 18-26 23l6-13q-11 10-31 16l2-11-13 16z" fill="url(#knot-hair)"/>
        <path d="M120 106q13-13 34-14-12 4-20 14m26-14 12 2" fill="none" stroke="#8996c5" stroke-width="1.7"/>
        <path d="m124 117 9-12m-5 15 9-10" stroke="#84dcc3" stroke-width="2"/>
        <path d="M143 130q5-4 12-2m21-1q6-3 12 1" fill="none" stroke-width="1.6"/>
        <g class="knot-eyes">
          <path d="M141 137q7-6 15-1l-1 9q-8 4-13-1zm33-2q8-5 15 0l-2 9q-7 5-12 0z" fill="#fff8eb" stroke-width="1.3"/>
          <path d="M148 135q5-1 6 3v4q-3 5-6 1zm32-2q6 0 6 4v5q-2 4-5 1z" fill="#34545c" stroke="none"/>
          <path d="M150 137h1m31-1h1" stroke="#fff" stroke-width="1.8"/>
        </g>
        <path d="m165 140-2 8 4 1m-9 8q8 6 15-2" fill="none" stroke="#885555" stroke-width="1.5"/>
        <path d="M141 150l7 1m32-2 6-2" stroke="#c17670" stroke-width="1"/>
        <ellipse class="knot-mouth" cx="165" cy="158" rx="7" ry="4" fill="#783f59" stroke="none"/>
      </g>
    </g>
  </svg>`;
}
