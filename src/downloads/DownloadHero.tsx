import type { ReactNode } from 'react'

// Traces, pads and through-holes on three projected PCB layers.
function Board() {
  return (
    <svg aria-hidden="true" viewBox="0 0 660 320" className="pointer-events-none absolute top-9 -right-8 hidden h-[284px] w-[565px] mask-t-from-80% sm:block sm:opacity-20 lg:opacity-100" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id="laminate" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#10679d" stopOpacity=".5" />
          <stop offset="1" stopColor="#0e304f" stopOpacity=".96" />
        </linearGradient>
        <linearGradient id="foil">
          <stop stopColor="#4a9dce" />
          <stop offset="1" stopColor="#8be6fc" />
        </linearGradient>
        <g id="layer" stroke="url(#foil)">
          <rect height="138" width="214" rx="10" fill="url(#laminate)" strokeWidth="1.6" />
          <g fill="#0b314d" strokeWidth="2.4">
            <circle cx="13" cy="13" r="5" /><circle cx="201" cy="13" r="5" />
            <circle cx="13" cy="125" r="5" /><circle cx="201" cy="125" r="5" />
          </g>
          <g stroke="#88d7f8" strokeWidth="1.1">
            <path d="M39 18v16l14 14h26M31 24v13l17 17h31M20 44h9l16 16h34M15 66h64M15 72h64M25 89h21l11-11h22M33 108h10l24-24h12" />
            <path d="M135 48h13l22-22h15M135 54h18l20-20h15M135 60h26l15-15h20M135 66h44M135 72h44M135 78h25l23 23h14M135 84h17l24 24h9" />
            <path d="M91 39V25L78 12H58M97 39V22L86 11M103 39V14M109 39V14M115 39V20l9-9M121 39v-9l10-10h25M91 93v9l-21 21H57M97 93v14l-16 16M103 93v28M109 93v28M115 93v14l16 16h16M121 93v10l12 12h13" />
          </g>
          {[[39,18],[31,24],[20,44],[15,66],[15,72],[25,89],[33,108],[185,26],[188,34],[196,45],[179,66],[179,72],[197,101],[185,108],[58,12],[86,11],[103,14],[109,14],[124,11],[156,20],[57,123],[81,123],[103,121],[109,121],[147,123],[146,115]].map(([x,y]) =>
            <circle key={x + '-' + y} cx={x} cy={y} r="2.6" fill="#092941" stroke="#a2e6ff" strokeWidth="1.5" />
          )}
          <rect x="79" y="39" width="56" height="54" rx="4" fill="#164e77" stroke="#87defd" />
          {Array.from({length: 7}, (_, x) => Array.from({length: 7}, (_, y) =>
            <circle key={x + '-' + y} cx={89 + 6*x} cy={48 + 6*y} r="1.5" stroke="none" fill="#9be8ff" />
          ))}
        </g>
      </defs>
      <g stroke="#77bbec" strokeOpacity=".42" strokeWidth="1">
        <path d="m0 260 192-91m-124 76 120-58M512 94l136-65M528 104l131-62M538 118l109-51M494 213l112 54M72 85l138 66" />
        <path strokeDasharray="4 5" d="M153 57v201m200-221v236m208-217v184M84 86l421 198M53 220 505 4" />
      </g>
      {[60, 30, 0].map(dy => (
        <g key={dy} transform={'matrix(1.14 .54 -1.14 .54 316 ' + (44 + dy) + ')'} opacity={dy === 0 ? 1 : .62}>
          <use href="#layer" />
        </g>
      ))}
      <path d="M316 58v60m214 42v60m-342-102v60m214 42v60" stroke="#a8ecff" strokeDasharray="2 4" />
    </svg>
  )
}

export default function DownloadHero({ title, children }: { title: string, children: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(113deg,#0a1d32_4%,#123554_62%,#0d466b_100%)] text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(#c8eeff38_1px,transparent_1px)] bg-size-[24px_24px] mask-l-from-2% mask-l-to-90%" />
      <div className="relative mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-9 sm:pt-32 sm:pb-28">
        <Board />
        <div className="relative max-w-xl">
          <div className="flex items-center gap-3 text-[11px] font-bold tracking-[.22em] text-sky-200">
            <span className="h-0.5 w-8 bg-sky-300" /> JM ELECTRONICS
          </div>
          <h1 className="mt-4 text-[2.3rem] font-bold tracking-tight sm:text-5xl">{title}</h1>
          <div className="mt-4 max-w-lg text-base leading-7 text-slate-200 [word-break:keep-all]">{children}</div>
        </div>
      </div>
    </section>
  )
}
