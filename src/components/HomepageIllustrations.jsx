import React from 'react';

/**
 * Editorial SaaS retail store & inventory illustration for the Hero section.
 */
export function StoreInventoryIllustration() {
  return (
    <svg
      viewBox="0 0 560 220"
      role="img"
      aria-label="Small retail store shelves with organized stock and digital inventory check"
      className="home-illustration-svg"
    >
      <defs>
        <linearGradient id="heroBgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0fdfa" />
          <stop offset="55%" stopColor="#eff6ff" />
          <stop offset="100%" stopColor="#ecfdf5" />
        </linearGradient>
        <linearGradient id="shelfWood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>

      {/* Soft sky/store backdrop */}
      <rect width="560" height="220" rx="14" fill="url(#heroBgGrad)" />

      {/* Store awning stripes at top left */}
      <path d="M24 22 H288 L296 42 H16 Z" fill="#0f2942" />
      <rect x="44" y="22" width="28" height="20" fill="#0d9488" opacity="0.85" />
      <rect x="104" y="22" width="28" height="20" fill="#0d9488" opacity="0.85" />
      <rect x="164" y="22" width="28" height="20" fill="#0d9488" opacity="0.85" />
      <rect x="224" y="22" width="28" height="20" fill="#0d9488" opacity="0.85" />

      {/* Shelving unit frame */}
      <rect x="28" y="48" width="256" height="152" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="40" y="96" width="232" height="7" rx="3.5" fill="url(#shelfWood)" />
      <rect x="40" y="146" width="232" height="7" rx="3.5" fill="url(#shelfWood)" />
      <rect x="40" y="190" width="232" height="7" rx="3.5" fill="url(#shelfWood)" />

      {/* Top shelf items (Milk cartons, pantry jars, bottles) */}
      <rect x="52" y="64" width="24" height="32" rx="4" fill="#0d9488" />
      <rect x="57" y="70" width="14" height="10" rx="2" fill="#ffffff" opacity="0.85" />
      <rect x="82" y="64" width="24" height="32" rx="4" fill="#14b8a6" />
      <rect x="87" y="70" width="14" height="10" rx="2" fill="#ffffff" opacity="0.85" />

      <rect x="118" y="68" width="28" height="28" rx="6" fill="#0f2942" />
      <rect x="122" y="62" width="20" height="6" rx="2" fill="#64748b" />
      <rect x="152" y="68" width="28" height="28" rx="6" fill="#1e3a5f" />
      <rect x="156" y="62" width="20" height="6" rx="2" fill="#64748b" />

      <rect x="194" y="62" width="22" height="34" rx="5" fill="#10b981" />
      <rect x="222" y="62" width="22" height="34" rx="5" fill="#34d399" />
      <circle cx="256" cy="82" r="13" fill="#f59e0b" opacity="0.85" />

      {/* Middle shelf items (Boxes & Produce crates) */}
      <rect x="52" y="114" width="38" height="32" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
      <rect x="98" y="114" width="38" height="32" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
      <rect x="148" y="118" width="52" height="28" rx="5" fill="#0f2942" />
      <circle cx="163" cy="116" r="8" fill="#10b981" />
      <circle cx="176" cy="115" r="8" fill="#0d9488" />
      <circle cx="189" cy="117" r="7" fill="#34d399" />
      <rect x="210" y="114" width="46" height="32" rx="5" fill="#ccfbf1" stroke="#0d9488" strokeWidth="1.5" />

      {/* Bottom shelf items */}
      <rect x="52" y="160" width="60" height="30" rx="5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
      <rect x="122" y="160" width="60" height="30" rx="5" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
      <rect x="192" y="160" width="64" height="30" rx="5" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />

      {/* Right side: Digital tablet / Smart Inventory Check */}
      <rect x="314" y="34" width="220" height="156" rx="16" fill="#0f2942" />
      <rect x="324" y="44" width="200" height="136" rx="10" fill="#ffffff" />

      {/* Tablet UI Header */}
      <rect x="336" y="54" width="90" height="10" rx="5" fill="#0f2942" />
      <rect x="466" y="54" width="46" height="10" rx="5" fill="#ccfbf1" />

      {/* Mini demand wave inside tablet */}
      <rect x="336" y="74" width="176" height="54" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
      <path
        d="M348 114 C372 108, 392 94, 418 98 C442 102, 464 84, 498 80"
        fill="none"
        stroke="#0d9488"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="418" cy="98" r="4" fill="#0f2942" />
      <circle cx="498" cy="80" r="4.5" fill="#10b981" />

      {/* Status check bars inside tablet */}
      <rect x="336" y="138" width="84" height="30" rx="7" fill="#ecfdf5" />
      <circle cx="350" cy="153" r="6" fill="#10b981" />
      <rect x="362" y="149" width="46" height="8" rx="4" fill="#047857" opacity="0.7" />

      <rect x="428" y="138" width="84" height="30" rx="7" fill="#fffbeb" />
      <circle cx="442" cy="153" r="6" fill="#f59e0b" />
      <rect x="454" y="149" width="46" height="8" rx="4" fill="#b45309" opacity="0.7" />
    </svg>
  );
}

/**
 * Boutique retail shop counter illustration for the About section.
 */
export function RetailCounterIllustration() {
  return (
    <svg
      viewBox="0 0 480 260"
      role="img"
      aria-label="Small retail shop counter with laptop and organized stock boxes"
      className="home-illustration-svg"
    >
      <defs>
        <linearGradient id="aboutBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#f0fdfa" />
        </linearGradient>
      </defs>

      <rect width="480" height="260" rx="16" fill="url(#aboutBg)" />

      {/* Background shelf silhouette */}
      <rect x="42" y="28" width="160" height="120" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
      <line x1="56" y1="68" x2="188" y2="68" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
      <line x1="56" y1="108" x2="188" y2="108" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
      <rect x="64" y="42" width="20" height="24" rx="4" fill="#0d9488" opacity="0.8" />
      <rect x="92" y="44" width="24" height="22" rx="4" fill="#0f2942" opacity="0.85" />
      <rect x="124" y="40" width="22" height="26" rx="4" fill="#10b981" opacity="0.85" />
      <rect x="154" y="46" width="26" height="20" rx="4" fill="#f59e0b" opacity="0.8" />
      <rect x="64" y="80" width="32" height="26" rx="4" fill="#e2e8f0" />
      <rect x="104" y="80" width="32" height="26" rx="4" fill="#ccfbf1" />
      <rect x="144" y="80" width="36" height="26" rx="4" fill="#dbeafe" />

      {/* Floating insight badge card */}
      <rect x="236" y="34" width="204" height="84" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <circle cx="264" cy="60" r="14" fill="#ecfdf5" />
      <path d="M258 60 L262 64 L270 55" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="288" y="50" width="110" height="9" rx="4.5" fill="#0f2942" />
      <rect x="288" y="65" width="78" height="7" rx="3.5" fill="#94a3b8" />
      <rect x="252" y="88" width="172" height="14" rx="7" fill="#f1f5f9" />
      <rect x="252" y="88" width="118" height="14" rx="7" fill="#0d9488" />

      {/* Retail counter desk */}
      <rect x="34" y="168" width="412" height="68" rx="12" fill="#0f2942" />
      <rect x="34" y="160" width="412" height="14" rx="6" fill="#0d9488" />

      {/* Laptop on counter */}
      <rect x="158" y="100" width="112" height="62" rx="8" fill="#1e3a5f" />
      <rect x="165" y="106" width="98" height="50" rx="4" fill="#ffffff" />
      <path d="M174 142 L196 130 L218 135 L250 116" fill="none" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="144" y="160" width="140" height="6" rx="3" fill="#cbd5e1" />

      {/* Delivery / stock box on counter */}
      <rect x="308" y="122" width="54" height="40" rx="6" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
      <line x1="335" y1="122" x2="335" y2="162" stroke="#f59e0b" strokeWidth="1.5" />
      <rect x="372" y="132" width="44" height="30" rx="6" fill="#ccfbf1" stroke="#0d9488" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Visual workflow banner showing CSV import -> demand curve -> reorder badge.
 */
export function WorkflowShowcaseIllustration() {
  return (
    <svg
      viewBox="0 0 840 160"
      role="img"
      aria-label="Workflow illustration from CSV spreadsheet to demand forecasting and reorder alerts"
      className="home-illustration-svg"
    >
      <defs>
        <linearGradient id="wfGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="50%" stopColor="#f0fdfa" />
          <stop offset="100%" stopColor="#ecfdf5" />
        </linearGradient>
      </defs>
      <rect width="840" height="160" rx="14" fill="url(#wfGrad)" stroke="#e2e8f0" />

      {/* Node 1: CSV Sheet */}
      <rect x="44" y="28" width="150" height="104" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="62" y="44" width="60" height="10" rx="5" fill="#0f2942" />
      <rect x="62" y="64" width="114" height="10" rx="4" fill="#f1f5f9" />
      <rect x="62" y="82" width="114" height="10" rx="4" fill="#ccfbf1" />
      <rect x="62" y="100" width="90" height="10" rx="4" fill="#f1f5f9" />

      {/* Arrow 1 */}
      <path d="M214 80 H292" stroke="#0d9488" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" />
      <polygon points="292,74 304,80 292,86" fill="#0d9488" />

      {/* Node 2: Moving Average Analytics */}
      <rect x="322" y="28" width="196" height="104" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="340" y="44" width="84" height="10" rx="5" fill="#0f2942" />
      <path
        d="M342 108 C366 102, 384 82, 412 88 C436 94, 464 62, 496 54"
        fill="none"
        stroke="#0d9488"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="412" cy="88" r="4.5" fill="#0f2942" />
      <circle cx="496" cy="54" r="5" fill="#10b981" />

      {/* Arrow 2 */}
      <path d="M538 80 H616" stroke="#10b981" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" />
      <polygon points="616,74 628,80 616,86" fill="#10b981" />

      {/* Node 3: Smart Reorder Alert */}
      <rect x="646" y="28" width="150" height="104" rx="12" fill="#0f2942" />
      <circle cx="678" cy="58" r="13" fill="#10b981" />
      <path d="M672 58 L676 62 L684 53" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="702" y="52" width="74" height="10" rx="5" fill="#ffffff" />
      <rect x="664" y="84" width="114" height="12" rx="6" fill="#1e3a5f" />
      <rect x="664" y="84" width="82" height="12" rx="6" fill="#0d9488" />
      <rect x="664" y="106" width="66" height="8" rx="4" fill="#94a3b8" opacity="0.6" />
    </svg>
  );
}

/**
 * Topic 1 Hero Visual: Predict Demand (Store shelves + rising demand curve).
 */
export function PredictDemandVisual() {
  return (
    <svg
      viewBox="0 0 440 210"
      role="img"
      aria-label="Predict product demand with historical sales and forecast curves"
      className="home-illustration-svg"
    >
      <defs>
        <linearGradient id="pdArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d9488" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#0d9488" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <rect width="440" height="210" rx="14" fill="#f8fafc" />

      {/* Chart background card */}
      <rect x="20" y="20" width="400" height="170" rx="12" fill="#ffffff" stroke="#e2e8f0" />
      <line x1="40" y1="62" x2="400" y2="62" stroke="#f1f5f9" strokeWidth="1.5" />
      <line x1="40" y1="102" x2="400" y2="102" stroke="#f1f5f9" strokeWidth="1.5" />
      <line x1="40" y1="142" x2="400" y2="142" stroke="#f1f5f9" strokeWidth="1.5" />

      {/* Forecast area */}
      <path d="M232 96 C272 90, 314 66, 382 48 L382 156 L232 156 Z" fill="url(#pdArea)" />

      {/* Historical solid curve */}
      <path
        d="M48 138 C90 128, 122 108, 158 114 C190 120, 212 100, 232 96"
        fill="none"
        stroke="#0f2942"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Forecast dashed curve */}
      <path
        d="M232 96 C272 90, 314 66, 382 48"
        fill="none"
        stroke="#0d9488"
        strokeWidth="3.5"
        strokeDasharray="7 6"
        strokeLinecap="round"
      />

      <circle cx="96" cy="122" r="5" fill="#0f2942" />
      <circle cx="158" cy="114" r="5" fill="#0f2942" />
      <circle cx="232" cy="96" r="6" fill="#0d9488" />
      <circle cx="312" cy="70" r="5" fill="#10b981" />
      <circle cx="382" cy="48" r="6.5" fill="#10b981" />

      {/* Floating tag */}
      <rect x="38" y="32" width="128" height="22" rx="11" fill="#f0fdfa" stroke="#99f6e4" />
      <circle cx="52" cy="43" r="4" fill="#0d9488" />
      <rect x="64" y="39" width="84" height="8" rx="4" fill="#0f766e" opacity="0.75" />
    </svg>
  );
}

/**
 * Topic 2 Hero Visual: Prevent Stockouts (Balanced retail shelves + alert shield).
 */
export function PreventStockoutsVisual() {
  return (
    <svg
      viewBox="0 0 440 210"
      role="img"
      aria-label="Stocked retail shelves protected from stockouts with threshold alerts"
      className="home-illustration-svg"
    >
      <rect width="440" height="210" rx="14" fill="#f8fafc" />
      <rect x="20" y="20" width="256" height="170" rx="12" fill="#ffffff" stroke="#e2e8f0" />

      {/* Shelves */}
      <rect x="34" y="84" width="228" height="7" rx="3.5" fill="#cbd5e1" />
      <rect x="34" y="146" width="228" height="7" rx="3.5" fill="#cbd5e1" />

      {/* Top row products */}
      <rect x="44" y="44" width="26" height="40" rx="5" fill="#0d9488" />
      <rect x="76" y="44" width="26" height="40" rx="5" fill="#14b8a6" />
      <rect x="114" y="50" width="32" height="34" rx="6" fill="#0f2942" />
      <rect x="152" y="50" width="32" height="34" rx="6" fill="#1e3a5f" />
      <rect x="196" y="46" width="26" height="38" rx="5" fill="#10b981" />
      <rect x="228" y="46" width="26" height="38" rx="5" fill="#34d399" />

      {/* Bottom row crates */}
      <rect x="44" y="106" width="60" height="40" rx="6" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
      <rect x="116" y="106" width="60" height="40" rx="6" fill="#f0fdfa" stroke="#0d9488" strokeWidth="1.5" />
      <rect x="188" y="106" width="66" height="40" rx="6" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.5" />

      {/* Right shield / alert card */}
      <rect x="292" y="20" width="128" height="170" rx="12" fill="#0f2942" />
      <path
        d="M356 44 L392 58 V92 C392 116 376 134 356 144 C336 134 320 116 320 92 V58 Z"
        fill="#0d9488"
      />
      <path
        d="M342 94 L352 104 L372 82"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="316" y="158" width="80" height="10" rx="5" fill="#10b981" />
    </svg>
  );
}

/**
 * Topic 3 Hero Visual: Order Smarter (Restock boxes + lead-time checklist).
 */
export function OrderSmarterVisual() {
  return (
    <svg
      viewBox="0 0 440 210"
      role="img"
      aria-label="Smart reorder crates and automated restock quantity calculation"
      className="home-illustration-svg"
    >
      <rect width="440" height="210" rx="14" fill="#f8fafc" />
      <rect x="20" y="20" width="400" height="170" rx="12" fill="#ffffff" stroke="#e2e8f0" />

      {/* Stacked delivery / reorder boxes on left */}
      <rect x="44" y="96" width="76" height="66" rx="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
      <line x1="82" y1="96" x2="82" y2="162" stroke="#f59e0b" strokeWidth="2" />
      <rect x="128" y="110" width="68" height="52" rx="8" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2" />
      <line x1="162" y1="110" x2="162" y2="162" stroke="#0d9488" strokeWidth="2" />
      <rect x="76" y="48" width="64" height="48" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
      <path d="M98 72 L106 80 L120 64" fill="none" stroke="#047857" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* Right smart reorder checklist card */}
      <rect x="220" y="38" width="176" height="134" rx="10" fill="#f8fafc" stroke="#cbd5e1" />
      <rect x="236" y="54" width="96" height="10" rx="5" fill="#0f2942" />
      <rect x="236" y="76" width="144" height="22" rx="6" fill="#ffffff" stroke="#e2e8f0" />
      <circle cx="250" cy="87" r="5" fill="#10b981" />
      <rect x="262" y="83" width="74" height="8" rx="4" fill="#0f2942" opacity="0.7" />

      <rect x="236" y="106" width="144" height="22" rx="6" fill="#ffffff" stroke="#e2e8f0" />
      <circle cx="250" cy="117" r="5" fill="#0d9488" />
      <rect x="262" y="113" width="88" height="8" rx="4" fill="#0f2942" opacity="0.7" />

      <rect x="236" y="138" width="144" height="20" rx="8" fill="#0d9488" />
      <rect x="272" y="145" width="72" height="6" rx="3" fill="#ffffff" />
    </svg>
  );
}
