// Clean architectural SVG data-URI visuals for templates (offline-safe, zero emojis)

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

export const BUILTIN_VISUALS = {
  newsHero: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 620">
      <rect width="960" height="620" fill="#1C1917"/>
      <rect x="44" y="44" width="872" height="532" fill="#292524" stroke="#44403C" stroke-width="2"/>
      <line x1="44" y1="128" x2="916" y2="128" stroke="#991B1B" stroke-width="3"/>
      <rect x="84" y="170" width="380" height="320" fill="#1C1917" stroke="#57534E" stroke-width="1"/>
      <path d="M120 430 L195 340 L265 378 L345 258 L428 290 L428 455 L120 455 Z" fill="#991B1B" opacity="0.28"/>
      <polyline points="120,430 195,340 265,378 345,258 428,290" fill="none" stroke="#EF4444" stroke-width="3"/>
      <circle cx="345" cy="258" r="5" fill="#FAF9F5"/>
      <circle cx="428" cy="290" r="5" fill="#FAF9F5"/>
      <text x="84" y="96" fill="#FAF9F5" font-family="Georgia, serif" font-size="28" letter-spacing="2">TOSHKENT / IT EXPORT 2026</text>
      <rect x="510" y="170" width="366" height="22" fill="#44403C"/>
      <rect x="510" y="210" width="310" height="22" fill="#44403C"/>
      <rect x="510" y="264" width="366" height="10" fill="#57534E"/>
      <rect x="510" y="286" width="340" height="10" fill="#57534E"/>
      <rect x="510" y="308" width="352" height="10" fill="#57534E"/>
      <rect x="510" y="360" width="174" height="130" fill="#1C1917" stroke="#57534E"/>
      <text x="530" y="420" fill="#FAF9F5" font-family="monospace" font-size="34">+41.8%</text>
      <text x="530" y="454" fill="#A8A29E" font-family="monospace" font-size="13">YoY GROWTH</text>
      <rect x="702" y="360" width="174" height="130" fill="#991B1B"/>
      <text x="722" y="420" fill="#FAF9F5" font-family="monospace" font-size="34">$940M</text>
      <text x="722" y="454" fill="#FECACA" font-family="monospace" font-size="13">IT EXPORT</text>
    </svg>
  `),
  newsCard1: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#EAE5DB"/>
      <rect x="32" y="32" width="576" height="336" fill="#FAF9F5" stroke="#1C1917" stroke-width="1.5"/>
      <rect x="64" y="210" width="52" height="118" fill="#1C1917"/>
      <rect x="136" y="168" width="52" height="160" fill="#44403C"/>
      <rect x="208" y="132" width="52" height="196" fill="#991B1B"/>
      <rect x="280" y="102" width="52" height="226" fill="#1C1917"/>
      <line x1="64" y1="328" x2="576" y2="328" stroke="#1C1917" stroke-width="2"/>
      <text x="64" y="76" fill="#991B1B" font-family="monospace" font-size="14" letter-spacing="2">MACRO // UZS</text>
      <text x="380" y="144" fill="#1C1917" font-family="Georgia, serif" font-size="40">13.5%</text>
      <text x="380" y="176" fill="#57534E" font-family="monospace" font-size="13">BASE RATE</text>
    </svg>
  `),
  newsCard2: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#1F2421"/>
      <g stroke="#3F4742" stroke-width="1">
        <line x1="80" y1="0" x2="80" y2="400"/><line x1="160" y1="0" x2="160" y2="400"/>
        <line x1="240" y1="0" x2="240" y2="400"/><line x1="320" y1="0" x2="320" y2="400"/>
        <line x1="400" y1="0" x2="400" y2="400"/><line x1="480" y1="0" x2="480" y2="400"/>
        <line x1="560" y1="0" x2="560" y2="400"/><line x1="0" y1="100" x2="640" y2="100"/>
        <line x1="0" y1="200" x2="640" y2="200"/><line x1="0" y1="300" x2="640" y2="300"/>
      </g>
      <rect x="160" y="100" width="320" height="200" fill="#2A312D" stroke="#D6D3D1" stroke-width="1.5"/>
      <rect x="200" y="140" width="120" height="120" fill="#991B1B"/>
      <rect x="350" y="150" width="90" height="18" fill="#FAF9F5"/>
      <rect x="350" y="182" width="70" height="12" fill="#A8A29E"/>
      <rect x="350" y="218" width="90" height="42" fill="none" stroke="#FAF9F5" stroke-width="1.5"/>
      <text x="220" y="210" fill="#FAF9F5" font-family="monospace" font-size="22">DC-4</text>
    </svg>
  `),
  coffeeHero: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 620">
      <rect width="960" height="620" fill="#EFECE6"/>
      <rect x="60" y="60" width="840" height="500" fill="#E3DDD2"/>
      <rect x="250" y="140" width="460" height="360" fill="#1F1A17"/>
      <rect x="276" y="166" width="408" height="110" fill="#2C2521" stroke="#4D423A"/>
      <circle cx="330" cy="221" r="24" fill="none" stroke="#C27A3E" stroke-width="3"/>
      <circle cx="406" cy="221" r="24" fill="none" stroke="#C27A3E" stroke-width="3"/>
      <rect x="478" y="198" width="164" height="46" fill="#14110F" stroke="#5A4E45"/>
      <text x="498" y="228" fill="#E8C39E" font-family="monospace" font-size="22">93.0 C / 9 BAR</text>
      <rect x="392" y="294" width="176" height="44" fill="#B5A492"/>
      <rect x="458" y="338" width="44" height="72" fill="#8D7A66"/>
      <path d="M405 426 L555 426 L542 478 L418 478 Z" fill="#FAF8F4"/>
      <rect x="300" y="478" width="360" height="22" fill="#C27A3E"/>
      <text x="90" y="114" fill="#1F1A17" font-family="monospace" font-size="14" letter-spacing="3">QAHVA LAB // SERIES M-2 PRO</text>
      <text x="90" y="532" fill="#5E5349" font-family="monospace" font-size="13">DUAL BOILER PID ESPRESSO SYSTEM — TASHKENT</text>
    </svg>
  `),
  coffeeProd1: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
      <rect width="640" height="440" fill="#F2EFE9"/>
      <rect x="190" y="70" width="260" height="300" fill="#1F1A17"/>
      <rect x="220" y="102" width="200" height="90" fill="#2D2622"/>
      <circle cx="320" cy="147" r="24" fill="none" stroke="#C27A3E" stroke-width="3"/>
      <rect x="292" y="226" width="56" height="44" fill="#A99988"/>
      <rect x="240" y="324" width="160" height="46" fill="#C27A3E"/>
      <text x="40" y="46" fill="#5E5349" font-family="monospace" font-size="13">ESPRESSO // 9 BAR</text>
    </svg>
  `),
  coffeeProd2: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
      <rect width="640" height="440" fill="#EBE6DC"/>
      <rect x="210" y="64" width="220" height="312" fill="#3D2B1F"/>
      <rect x="234" y="128" width="172" height="148" fill="#FAF8F4"/>
      <text x="256" y="176" fill="#1F1A17" font-family="monospace" font-size="16" font-weight="700">ETHIOPIA</text>
      <text x="256" y="202" fill="#8C5327" font-family="monospace" font-size="14">YIRGACHEFFE</text>
      <line x1="256" y1="220" x2="384" y2="220" stroke="#1F1A17" stroke-width="1"/>
      <text x="256" y="246" fill="#5E5349" font-family="monospace" font-size="12">250G / WASHED</text>
    </svg>
  `),
  coffeeProd3: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
      <rect width="640" height="440" fill="#EAE7E1"/>
      <rect x="170" y="170" width="300" height="150" rx="10" fill="#1F1A17"/>
      <rect x="200" y="198" width="240" height="58" fill="#0B0B0D" stroke="#3F3934"/>
      <text x="228" y="238" fill="#E8C39E" font-family="monospace" font-size="28">18.5 g  00:28</text>
      <circle cx="250" cy="288" r="10" fill="#C27A3E"/>
      <circle cx="390" cy="288" r="10" fill="#5E5349"/>
      <text x="40" y="46" fill="#5E5349" font-family="monospace" font-size="13">PRECISION 0.1G</text>
    </svg>
  `),
  swissHero: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 620">
      <rect width="960" height="620" fill="#0F1115"/>
      <g stroke="#1F242D" stroke-width="1">
        <line x1="120" y1="0" x2="120" y2="620"/><line x1="240" y1="0" x2="240" y2="620"/>
        <line x1="360" y1="0" x2="360" y2="620"/><line x1="480" y1="0" x2="480" y2="620"/>
        <line x1="600" y1="0" x2="600" y2="620"/><line x1="720" y1="0" x2="720" y2="620"/>
        <line x1="840" y1="0" x2="840" y2="620"/><line x1="0" y1="124" x2="960" y2="124"/>
        <line x1="0" y1="248" x2="960" y2="248"/><line x1="0" y1="372" x2="960" y2="372"/>
        <line x1="0" y1="496" x2="960" y2="496"/>
      </g>
      <rect x="84" y="84" width="792" height="452" fill="#14171D" stroke="#2D333E"/>
      <rect x="120" y="124" width="220" height="106" fill="#2563EB"/>
      <text x="142" y="170" fill="#FFFFFF" font-family="monospace" font-size="13">E-FAKTURA</text>
      <text x="142" y="206" fill="#FFFFFF" font-family="monospace" font-size="28">14,280</text>
      <rect x="368" y="124" width="472" height="106" fill="#0F1115" stroke="#2D333E"/>
      <text x="392" y="168" fill="#9CA3AF" font-family="monospace" font-size="12">NET CASHFLOW / UZS</text>
      <text x="392" y="208" fill="#F9FAFB" font-family="monospace" font-size="30">2 480 650 000</text>
      <rect x="120" y="264" width="720" height="232" fill="#0F1115" stroke="#2D333E"/>
      <rect x="164" y="388" width="60" height="72" fill="#2D333E"/>
      <rect x="254" y="352" width="60" height="108" fill="#2D333E"/>
      <rect x="344" y="366" width="60" height="94" fill="#2D333E"/>
      <rect x="434" y="320" width="60" height="140" fill="#2563EB"/>
      <rect x="524" y="336" width="60" height="124" fill="#3B82F6"/>
      <rect x="614" y="294" width="60" height="166" fill="#2563EB"/>
      <rect x="704" y="310" width="60" height="150" fill="#60A5FA"/>
    </svg>
  `),
  corpHero: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 620">
      <rect width="960" height="620" fill="#141716"/>
      <polygon points="120,520 120,180 420,90 420,520" fill="#1D2220" stroke="#36403B" stroke-width="1.5"/>
      <polygon points="420,520 420,90 700,190 700,520" fill="#1B4332" stroke="#2D6A4F" stroke-width="1.5"/>
      <polygon points="700,520 700,260 860,310 860,520" fill="#242B28" stroke="#36403B" stroke-width="1.5"/>
      <line x1="60" y1="520" x2="900" y2="520" stroke="#A3B18A" stroke-width="2"/>
      <g fill="#EAECE9" opacity="0.16">
        <rect x="164" y="220" width="38" height="22"/><rect x="220" y="220" width="38" height="22"/>
        <rect x="276" y="220" width="38" height="22"/><rect x="164" y="268" width="38" height="22"/>
        <rect x="220" y="268" width="38" height="22"/><rect x="276" y="268" width="38" height="22"/>
        <rect x="466" y="200" width="44" height="24"/><rect x="530" y="200" width="44" height="24"/>
        <rect x="466" y="248" width="44" height="24"/><rect x="530" y="248" width="44" height="24"/>
        <rect x="466" y="296" width="44" height="24"/><rect x="530" y="296" width="44" height="24"/>
      </g>
      <text x="80" y="72" fill="#A3B18A" font-family="monospace" font-size="14" letter-spacing="3">CLASS-A LOGISTICS HUB // 420 000 M2</text>
    </svg>
  `),
  corpCard1: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#DDE2DC"/>
      <rect x="64" y="130" width="512" height="190" fill="#141716"/>
      <rect x="96" y="176" width="120" height="144" fill="#1B4332"/>
      <rect x="256" y="176" width="120" height="144" fill="#262C29"/>
      <rect x="416" y="176" width="120" height="144" fill="#262C29"/>
      <text x="64" y="88" fill="#141716" font-family="monospace" font-size="15" letter-spacing="2">SERGELI HUB 01</text>
    </svg>
  `),
  corpCard2: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#181D1A"/>
      <line x1="64" y1="300" x2="576" y2="110" stroke="#A3B18A" stroke-width="2"/>
      <circle cx="140" cy="272" r="9" fill="#EAECE9"/>
      <circle cx="320" cy="205" r="9" fill="#1B4332" stroke="#EAECE9" stroke-width="2"/>
      <circle cx="500" cy="138" r="9" fill="#EAECE9"/>
      <text x="64" y="80" fill="#A3B18A" font-family="monospace" font-size="14">TASHKENT — SAMARKAND — FERGANA</text>
    </svg>
  `),
};

export const BUILTIN_VISUAL_LIST = [
  { id: "news-hero", label: "News Analytics Hero", url: BUILTIN_VISUALS.newsHero },
  { id: "news-macro", label: "Macro Chart", url: BUILTIN_VISUALS.newsCard1 },
  { id: "news-dc", label: "Data Center Grid", url: BUILTIN_VISUALS.newsCard2 },
  { id: "coffee-hero", label: "Espresso Machine", url: BUILTIN_VISUALS.coffeeHero },
  { id: "coffee-m2", label: "Coffee Brewer", url: BUILTIN_VISUALS.coffeeProd1 },
  { id: "coffee-beans", label: "Roast Pack", url: BUILTIN_VISUALS.coffeeProd2 },
  { id: "coffee-scale", label: "Digital Scale", url: BUILTIN_VISUALS.coffeeProd3 },
  { id: "swiss-dash", label: "Fintech Dashboard", url: BUILTIN_VISUALS.swissHero },
  { id: "corp-hub", label: "Logistics Facade", url: BUILTIN_VISUALS.corpHero },
  { id: "corp-warehouse", label: "Sergeli Terminal", url: BUILTIN_VISUALS.corpCard1 },
  { id: "corp-route", label: "Route Network", url: BUILTIN_VISUALS.corpCard2 },
];
