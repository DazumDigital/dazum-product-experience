import type { ReactNode } from "react";

export function InsideVisual({ asset }: { asset?: ReactNode }) {
  return (
    <div className="inside-visual" data-inside-visual aria-hidden="true">
      <svg className="inside-diagram" viewBox="0 0 600 650" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="transit-steel" x1="139" x2="469" y1="116" y2="116" gradientUnits="userSpaceOnUse">
            <stop stopColor="#d4d9cd" />
            <stop offset=".14" stopColor="#727e71" />
            <stop offset=".49" stopColor="#a4ad9c" />
            <stop offset=".87" stopColor="#717d6f" />
            <stop offset="1" stopColor="#d4d9cd" />
          </linearGradient>
          <linearGradient id="transit-vacuum" x1="300" x2="300" y1="116" y2="573" gradientUnits="userSpaceOnUse">
            <stop stopColor="#c7d4ad" stopOpacity=".44" />
            <stop offset="1" stopColor="#5a7355" stopOpacity=".12" />
          </linearGradient>
          <linearGradient id="transit-void" x1="300" x2="300" y1="100" y2="527" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1a241a" />
            <stop offset=".7" stopColor="#141b15" />
            <stop offset="1" stopColor="#0d130e" />
          </linearGradient>
          <radialGradient id="transit-heat">
            <stop stopColor="#ffd6a0" stopOpacity=".61" />
            <stop offset=".55" stopColor="#c78855" stopOpacity=".26" />
            <stop offset="1" stopColor="#a46240" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="transit-cold">
            <stop stopColor="#d7f0ed" stopOpacity=".55" />
            <stop offset=".56" stopColor="#79aead" stopOpacity=".32" />
            <stop offset="1" stopColor="#446c72" stopOpacity="0" />
          </radialGradient>
          <clipPath id="transit-lumen">
            <path d="M217 81h166v405q0 39-42 43h-82q-42-4-42-43Z" />
          </clipPath>
        </defs>

        <g className="inside-register" stroke="#c4cdb7" strokeOpacity=".24">
          <circle cx="300" cy="319" r="244" strokeDasharray="2 8" />
          <path d="M300 18v608M92 109h416M91 555h418" strokeDasharray="3 8" />
          <path d="M76 315v18m-9-9h18m430-9v18m-9-9h18M300 611v18m-9-9h18" />
        </g>

        <g className="inside-shell">
          <path d="M153 107h30v381q0 75 70 79h94q70-4 70-79V107h30v383q0 98-96 105H249q-96-7-96-105Z" fill="url(#transit-steel)" stroke="#d6dfd0" strokeOpacity=".35" />
          <path d="M184 107h23v380q0 48 50 55h86q50-7 50-55V107h23v381q0 75-69 78h-94q-69-3-69-78Z" fill="url(#transit-vacuum)" stroke="#b9c8a6" strokeOpacity=".7" strokeDasharray="3 6" />
          <path d="M207 107h10v379q0 39 42 43h82q42-4 42-43V107h10v380q0 48-50 55h-86q-50-7-50-55Z" fill="url(#transit-steel)" stroke="#f5f7ef" strokeOpacity=".55" />
          <path d="M217 108h166v378q0 39-42 43h-82q-42-4-42-43Z" fill="url(#transit-void)" />
          <path d="M153 107h64m166 0h64M165 125v361q0 81 85 95h100q85-14 85-95V125" stroke="#e1e8db" strokeOpacity=".4" />
          <path d="M231 112v359q0 34 32 41h74q32-7 32-41V112" stroke="#a7b6a3" strokeOpacity=".2" />
          <path d="M236 341h128m-128 48h128m-128 48h128" stroke="#c1cfb5" strokeOpacity=".16" strokeDasharray="3 10" />
        </g>

        <g className="inside-thermal" clipPath="url(#transit-lumen)">
          <ellipse className="inside-warm" cx="300" cy="355" rx="110" ry="203" fill="url(#transit-heat)" />
          <ellipse className="inside-cold" cx="300" cy="363" rx="115" ry="213" fill="url(#transit-cold)" />
          <g className="inside-particles" fill="#dbf1f0">
            <circle cx="257" cy="273" r="2.8" /><circle cx="323" cy="322" r="2.1" />
            <circle cx="345" cy="421" r="1.7" /><circle cx="280" cy="458" r="2" />
            <circle cx="303" cy="231" r="1.7" /><circle cx="274" cy="371" r="1.4" />
          </g>
        </g>

        <g className="inside-steam" stroke="#f4d7b1" strokeLinecap="round">
          <path d="M265 260c-35-76 34-105 1-176" strokeWidth="2.5" />
          <path d="M307 305c38-81-29-132 4-207" strokeWidth="2" />
          <path d="M338 220c25-38-6-73 15-115" strokeWidth="1.5" />
        </g>

        <g className="inside-leaders" strokeWidth="1.3">
          <path d="M163 231H110l-36-37H50" stroke="#d0d7cc" />
          <circle cx="162" cy="231" r="4" fill="#d0d7cc" />
          <path d="M404 319h73l32-36h42" stroke="#9eae84" strokeDasharray="4 4" />
          <circle cx="403" cy="319" r="4" fill="#9eae84" />
          <path d="M388 444h76l44 34h43" stroke="#eff4e9" />
          <circle cx="388" cy="444" r="4" fill="#eff4e9" />
        </g>
      </svg>
      <canvas className="inside-canvas" data-inside-canvas />
      {asset && <div className="inside-asset" data-inside-asset>{asset}</div>}
    </div>
  );
}
