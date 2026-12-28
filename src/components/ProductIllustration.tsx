import React, { useState } from 'react';
import { Product, ProductCategory } from '../types';
import { getProductPhotoUrl } from '../data/productImages';

interface ProductIllustrationProps {
  product: Product;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'detail';
  interactive?: boolean;
}

// Generates a deterministic visual seed from the exact product code
function getCodeHash(code: string): number {
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = (hash << 5) - hash + code.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export const ProductIllustration: React.FC<ProductIllustrationProps> = ({
  product,
  className = '',
  size = 'md',
}) => {
  const [imgError, setImgError] = useState(false);
  const photoUrl = !imgError
    ? (
        getProductPhotoUrl(product.productCode) ||
        (product.image && !product.image.includes('placeholder') && !product.image.startsWith('/assets/spares/')
          ? product.image
          : null)
      )
    : null;
  const hash = getCodeHash(product.productCode);
  const variant = hash % 3;

  const getDimensions = () => {
    switch (size) {
      case 'sm':
        return 'w-24 h-24';
      case 'md':
        return 'w-full aspect-square max-h-64';
      case 'lg':
        return 'w-full aspect-square max-h-96';
      case 'detail':
        return 'w-full aspect-square max-h-[460px]';
    }
  };

  const renderSvgContent = (cat: ProductCategory, code: string) => {
    switch (cat) {
      case 'Flush Valves':
        return (
          <g>
            {/* Base Flange & Gasket */}
            <ellipse cx="200" cy="330" rx="90" ry="24" fill="#0f172a" opacity="0.4" />
            <ellipse cx="200" cy="315" rx="76" ry="18" fill="#1e293b" />
            <ellipse cx="200" cy="310" rx="72" ry="16" fill="#0284c7" opacity="0.7" />
            <rect x="140" y="270" width="120" height="42" rx="6" fill="url(#plastic-grad)" />
            {/* Valve Body Column */}
            <rect x="155" y="130" width="90" height="142" rx="4" fill="url(#body-grad)" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.4" />
            {/* Internal Overflow Pipe */}
            <rect x="215" y="90" width="22" height="180" rx="3" fill="#0284c7" opacity="0.8" />
            <ellipse cx="226" cy="90" rx="11" ry="5" fill="#38bdf8" />
            {/* Dual Flush Top Housing & Mechanism */}
            <path d="M145 130 C145 105, 255 105, 255 130 Z" fill="url(#metal-grad)" />
            {/* Dual Push Rods */}
            <rect x="175" y="55" width="8" height="50" rx="2" fill="#38bdf8" />
            <rect x="195" y="65" width="8" height="40" rx="2" fill="#0ea5e9" />
            <circle cx="179" cy="52" r="7" fill="#bae6fd" />
            <circle cx="199" cy="62" r="7" fill="#7dd3fc" />
            {/* Adjustment measurement marks */}
            <line x1="160" y1="160" x2="175" y2="160" stroke="#38bdf8" strokeWidth="2" />
            <line x1="160" y1="180" x2="170" y2="180" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="160" y1="200" x2="175" y2="200" stroke="#38bdf8" strokeWidth="2" />
            <line x1="160" y1="220" x2="170" y2="220" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="162" y="240" fill="#38bdf8" fontSize="10" fontFamily="monospace" opacity="0.8">3.8 / 4.8 L</text>
          </g>
        );

      case 'Inlet/Fill Valves':
        return (
          <g>
            <ellipse cx="200" cy="340" rx="80" ry="20" fill="#0f172a" opacity="0.4" />
            {/* Bottom Threaded Brass Connector */}
            <rect x="182" y="290" width="36" height="50" rx="3" fill="url(#brass-grad)" stroke="#ca8a04" strokeWidth="1" />
            <line x1="182" y1="300" x2="218" y2="300" stroke="#713f12" strokeWidth="2" />
            <line x1="182" y1="310" x2="218" y2="310" stroke="#713f12" strokeWidth="2" />
            <line x1="182" y1="320" x2="218" y2="320" stroke="#713f12" strokeWidth="2" />
            <line x1="182" y1="330" x2="218" y2="330" stroke="#713f12" strokeWidth="2" />
            {/* Vertical Shank */}
            <rect x="188" y="100" width="24" height="192" rx="4" fill="url(#body-grad)" stroke="#0284c7" strokeWidth="1.5" />
            {/* Float Cup */}
            <rect x="155" y="160" width="90" height="75" rx="8" fill="url(#plastic-grad)" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="155" y1="185" x2="245" y2="185" stroke="#0ea5e9" strokeWidth="1" />
            {/* Top Diaphragm Valve Head */}
            <path d="M160 100 Q200 65 240 100 Z" fill="url(#metal-grad)" />
            <circle cx="200" cy="85" r="14" fill="#0284c7" />
            <rect x="196" y="55" width="8" height="30" rx="2" fill="#38bdf8" />
            {/* Threaded Adjustment Arm */}
            <line x1="170" y1="95" x2="170" y2="165" stroke="#f59e0b" strokeWidth="3" strokeDasharray="3,3" />
            <circle cx="170" cy="95" r="6" fill="#f59e0b" />
            <circle cx="170" cy="165" r="5" fill="#f59e0b" />
          </g>
        );

      case 'Cartridges':
        return (
          <g>
            <ellipse cx="200" cy="330" rx="70" ry="18" fill="#0f172a" opacity="0.4" />
            {/* Base Gasket & Alignment Pins */}
            <rect x="155" y="275" width="90" height="35" rx="4" fill="url(#plastic-grad)" stroke="#0284c7" strokeWidth="1.5" />
            <rect x="165" y="308" width="12" height="14" rx="2" fill="#ef4444" />
            <rect x="223" y="308" width="12" height="14" rx="2" fill="#0284c7" />
            {/* Main Cartridge Cylinder */}
            <rect x="150" y="140" width="100" height="136" rx="8" fill="url(#brass-grad)" stroke="#ca8a04" strokeWidth="1.5" />
            {/* Water inlet ports */}
            <rect x="168" y="220" width="64" height="24" rx="4" fill="#0f172a" />
            <circle cx="184" cy="232" r="6" fill="#0284c7" />
            <circle cx="216" cy="232" r="6" fill="#ef4444" />
            {/* Collar & Temperature Ring */}
            <rect x="156" y="125" width="88" height="18" rx="3" fill="url(#metal-grad)" />
            {/* Brass Control Stem / Spindle */}
            <rect x="188" y="58" width="24" height="70" rx="3" fill="url(#brass-grad)" stroke="#eab308" strokeWidth="1" />
            <line x1="192" y1="62" x2="192" y2="120" stroke="#713f12" strokeWidth="1.5" />
            <line x1="200" y1="62" x2="200" y2="120" stroke="#713f12" strokeWidth="1.5" />
            <line x1="208" y1="62" x2="208" y2="120" stroke="#713f12" strokeWidth="1.5" />
            <text x="200" y="180" fill="#451a03" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              {code.includes('SMA') ? 'SMA 40mm' : 'TOTO 35mm'}
            </text>
          </g>
        );

      case 'Solenoid Valves':
        return (
          <g>
            <ellipse cx="200" cy="330" rx="85" ry="20" fill="#0f172a" opacity="0.4" />
            {/* Heavy Brass Manifold Base */}
            <path d="M120 280 L280 280 L270 315 L130 315 Z" fill="url(#brass-grad)" stroke="#ca8a04" strokeWidth="1.5" />
            {/* Flow Ports */}
            <rect x="100" y="278" width="30" height="22" rx="3" fill="url(#brass-grad)" />
            <rect x="270" y="278" width="30" height="22" rx="3" fill="url(#brass-grad)" />
            {/* Solenoid Electromagnetic Coil Tower */}
            <rect x="150" y="130" width="100" height="140" rx="10" fill="url(#plastic-grad)" stroke="#38bdf8" strokeWidth="1.5" />
            <rect x="160" y="155" width="80" height="85" rx="4" fill="#0f172a" stroke="#1e293b" />
            {/* Copper Coil Graphic */}
            <line x1="165" y1="170" x2="235" y2="170" stroke="#d97706" strokeWidth="3" />
            <line x1="165" y1="180" x2="235" y2="180" stroke="#d97706" strokeWidth="3" />
            <line x1="165" y1="190" x2="235" y2="190" stroke="#d97706" strokeWidth="3" />
            <line x1="165" y1="200" x2="235" y2="200" stroke="#d97706" strokeWidth="3" />
            <line x1="165" y1="210" x2="235" y2="210" stroke="#d97706" strokeWidth="3" />
            {/* Electric Terminals & Connector Clip */}
            <rect x="180" y="85" width="40" height="46" rx="4" fill="url(#metal-grad)" />
            <rect x="188" y="65" width="8" height="22" rx="2" fill="#ca8a04" />
            <rect x="204" y="65" width="8" height="22" rx="2" fill="#ca8a04" />
            <text x="200" y="255" fill="#38bdf8" fontSize="10" textAnchor="middle" fontFamily="monospace">DC / AC PULSE</text>
          </g>
        );

      case 'Soft Close Components':
        return (
          <g>
            <ellipse cx="200" cy="325" rx="75" ry="16" fill="#0f172a" opacity="0.4" />
            {/* Damper Cylinder Body */}
            <rect x="140" y="150" width="120" height="145" rx="14" fill="url(#body-grad)" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Internal Hydraulic Vane Indicator */}
            <circle cx="200" cy="220" r="38" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" strokeDasharray="4,4" />
            <path d="M200 195 A25 25 0 0 1 225 220" fill="none" stroke="#0ea5e9" strokeWidth="4" markerEnd="url(#arrow)" />
            {/* Splined/Notched Hold Shaft */}
            <rect x="178" y="70" width="44" height="82" rx="6" fill="url(#metal-grad)" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="184" y1="78" x2="184" y2="135" stroke="#334155" strokeWidth="2" />
            <line x1="192" y1="78" x2="192" y2="135" stroke="#334155" strokeWidth="2" />
            <line x1="200" y1="78" x2="200" y2="135" stroke="#334155" strokeWidth="2" />
            <line x1="208" y1="78" x2="208" y2="135" stroke="#334155" strokeWidth="2" />
            <line x1="216" y1="78" x2="216" y2="135" stroke="#334155" strokeWidth="2" />
            {/* Pin Mount Hole */}
            <circle cx="200" cy="100" r="7" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
            <text x="200" y="278" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">HYDRAULIC DAMPER</text>
          </g>
        );

      case 'Hinges':
        return (
          <g>
            <ellipse cx="200" cy="330" rx="85" ry="18" fill="#0f172a" opacity="0.4" />
            {/* Stainless Steel Hinge Flange Base */}
            <rect x="120" y="260" width="160" height="42" rx="8" fill="url(#metal-grad)" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="150" cy="281" r="9" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
            <circle cx="250" cy="281" r="9" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
            {/* Vertical Support Post */}
            <rect x="175" y="130" width="50" height="135" rx="6" fill="url(#metal-grad)" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Pivot Pin / Quick Release Mechanism */}
            <circle cx="200" cy="115" r="28" fill="url(#metal-grad)" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="200" cy="115" r="14" fill="#0f172a" />
            <rect x="194" y="60" width="12" height="45" rx="3" fill="#38bdf8" />
            <text x="200" y="240" fill="#38bdf8" fontSize="10" textAnchor="middle" fontFamily="monospace">SUS304 STAINLESS</text>
          </g>
        );

      case 'Sensors':
        return (
          <g>
            <ellipse cx="200" cy="330" rx="80" ry="16" fill="#0f172a" opacity="0.4" />
            {/* Sensor Housing Frame */}
            <rect x="140" y="110" width="120" height="180" rx="14" fill="url(#pcb-grad)" stroke="#10b981" strokeWidth="1.5" />
            {/* Anti-glare Optical Glass Window */}
            <rect x="160" y="140" width="80" height="65" rx="8" fill="#022c22" stroke="#059669" strokeWidth="2" />
            {/* Dual IR Transceiver Lenses */}
            <circle cx="182" cy="172" r="14" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
            <circle cx="182" cy="172" r="6" fill="#818cf8" />
            <circle cx="218" cy="172" r="14" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
            <circle cx="218" cy="172" r="6" fill="#818cf8" />
            {/* Infrared detection wave graphic */}
            <path d="M165 115 Q200 80 235 115" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3,3" />
            <path d="M150 95 Q200 55 250 95" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,4" opacity="0.6" />
            {/* Sealed Potting & Wiring Harness Exit */}
            <rect x="180" y="290" width="40" height="30" rx="4" fill="#0f172a" />
            <path d="M190 320 Q180 350 160 365" stroke="#ef4444" strokeWidth="4" fill="none" />
            <path d="M200 320 Q200 355 190 370" stroke="#000000" strokeWidth="4" fill="none" />
            <path d="M210 320 Q215 350 225 365" stroke="#3b82f6" strokeWidth="4" fill="none" />
            <text x="200" y="245" fill="#34d399" fontSize="10" textAnchor="middle" fontFamily="monospace">HUMAN DETECTION</text>
          </g>
        );

      case 'Controllers':
        return (
          <g>
            <ellipse cx="200" cy="335" rx="90" ry="18" fill="#0f172a" opacity="0.4" />
            {/* Emerald Substrate Board */}
            <rect x="120" y="100" width="160" height="210" rx="10" fill="url(#pcb-grad)" stroke="#059669" strokeWidth="2" />
            {/* CPU Microcontroller Chip */}
            <rect x="160" y="150" width="80" height="80" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
            <circle cx="170" cy="160" r="3" fill="#e2e8f0" />
            <text x="200" y="195" fill="#e2e8f0" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">TOTO</text>
            <text x="200" y="210" fill="#94a3b8" fontSize="8" textAnchor="middle" fontFamily="monospace">MCU-CORE</text>
            {/* Circuit Traces */}
            <path d="M135 120 L160 160" stroke="#10b981" strokeWidth="2" fill="none" />
            <path d="M135 140 L160 170" stroke="#10b981" strokeWidth="1.5" fill="none" />
            <path d="M240 180 L265 180 L265 230" stroke="#10b981" strokeWidth="1.5" fill="none" />
            <path d="M240 210 L255 240" stroke="#10b981" strokeWidth="1.5" fill="none" />
            {/* Multi-pin Terminal Blocks */}
            <rect x="135" y="270" width="60" height="28" rx="3" fill="#1e293b" stroke="#475569" />
            <rect x="205" y="270" width="60" height="28" rx="3" fill="#1e293b" stroke="#475569" />
            {/* Capacitors and Resistors */}
            <circle cx="140" cy="200" r="10" fill="#0284c7" />
            <circle cx="140" cy="230" r="8" fill="#0284c7" />
            <rect x="250" y="125" width="16" height="30" rx="3" fill="#e2e8f0" />
          </g>
        );

      case 'Nozzles':
        return (
          <g>
            <ellipse cx="200" cy="335" rx="80" ry="18" fill="#0f172a" opacity="0.4" />
            {/* Nozzle Housing Guide Sleeve */}
            <rect x="160" y="180" width="80" height="135" rx="8" fill="url(#body-grad)" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Telescopic Extension Wand */}
            <rect x="175" y="90" width="50" height="120" rx="6" fill="url(#metal-grad)" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* Wand Tip & Precision Micro-Orifice */}
            <path d="M180 90 L200 45 L220 90 Z" fill="url(#metal-grad)" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="200" cy="65" r="4" fill="#0284c7" stroke="#38bdf8" strokeWidth="1" />
            <circle cx="194" cy="78" r="3" fill="#0284c7" />
            <circle cx="206" cy="78" r="3" fill="#0284c7" />
            {/* Water spray trajectory lines */}
            <path d="M200 45 Q195 25 180 15" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3,3" fill="none" />
            <path d="M200 45 Q200 20 200 10" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3,3" fill="none" />
            <path d="M200 45 Q205 25 220 15" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3,3" fill="none" />
            <text x="200" y="260" fill="#38bdf8" fontSize="10" textAnchor="middle" fontFamily="monospace">SELF-CLEANING WAND</text>
          </g>
        );

      case 'Pumps':
        return (
          <g>
            <ellipse cx="200" cy="330" rx="85" ry="18" fill="#0f172a" opacity="0.4" />
            {/* Heavy Motor Cylinder */}
            <rect x="135" y="160" width="130" height="110" rx="10" fill="url(#metal-grad)" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Cooling Ribs */}
            <line x1="155" y1="160" x2="155" y2="270" stroke="#64748b" strokeWidth="2" />
            <line x1="175" y1="160" x2="175" y2="270" stroke="#64748b" strokeWidth="2" />
            <line x1="195" y1="160" x2="195" y2="270" stroke="#64748b" strokeWidth="2" />
            <line x1="215" y1="160" x2="215" y2="270" stroke="#64748b" strokeWidth="2" />
            <line x1="235" y1="160" x2="235" y2="270" stroke="#64748b" strokeWidth="2" />
            {/* Diaphragm Pump Head */}
            <rect x="150" y="85" width="100" height="80" rx="8" fill="url(#plastic-grad)" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Fluid Intake & Output Barbs */}
            <rect x="120" y="105" width="34" height="18" rx="4" fill="url(#metal-grad)" />
            <rect x="246" y="105" width="34" height="18" rx="4" fill="url(#metal-grad)" />
            {/* Rubber Vibration Mount Feet */}
            <rect x="130" y="270" width="25" height="25" rx="4" fill="#0f172a" />
            <rect x="245" y="270" width="25" height="25" rx="4" fill="#0f172a" />
            <text x="200" y="140" fill="#38bdf8" fontSize="10" textAnchor="middle" fontFamily="monospace">HIGH PRESSURE</text>
          </g>
        );

      case 'Water Heater Components':
        return (
          <g>
            <ellipse cx="200" cy="335" rx="85" ry="18" fill="#0f172a" opacity="0.4" />
            {/* Stainless Heat Exchanger Tank */}
            <rect x="140" y="110" width="120" height="190" rx="14" fill="url(#metal-grad)" stroke="#cbd5e1" strokeWidth="2" />
            {/* Thermal Insulation Jacket layer */}
            <rect x="150" y="130" width="100" height="135" rx="6" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
            {/* Internal Heating Element Coil Graphic */}
            <path d="M165 150 Q200 165 165 180 Q200 195 165 210 Q200 225 165 240" fill="none" stroke="#f97316" strokeWidth="4" />
            {/* High-temp Safety Sensor Terminals */}
            <rect x="170" y="65" width="16" height="48" rx="3" fill="url(#brass-grad)" />
            <rect x="214" y="65" width="16" height="48" rx="3" fill="url(#brass-grad)" />
            {/* Water Barb Connections */}
            <circle cx="200" cy="285" r="10" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
            <text x="200" y="215" fill="#fdba74" fontSize="10" textAnchor="middle" fontFamily="monospace">THERMAL TANK</text>
          </g>
        );

      case 'Deodorizer Components':
        return (
          <g>
            <ellipse cx="200" cy="330" rx="80" ry="16" fill="#0f172a" opacity="0.4" />
            {/* Blower Enclosure */}
            <rect x="135" y="135" width="130" height="145" rx="14" fill="url(#plastic-grad)" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Centrifugal Air Extractor Fan Grille */}
            <circle cx="200" cy="205" r="45" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Fan Blades */}
            <path d="M200 205 L200 165 A40 40 0 0 1 230 180 Z" fill="#0284c7" opacity="0.8" />
            <path d="M200 205 L240 205 A40 40 0 0 1 225 235 Z" fill="#0284c7" opacity="0.8" />
            <path d="M200 205 L200 245 A40 40 0 0 1 170 230 Z" fill="#0284c7" opacity="0.8" />
            <path d="M200 205 L160 205 A40 40 0 0 1 175 175 Z" fill="#0284c7" opacity="0.8" />
            {/* Activated Carbon Honeycomb Filter Cartridge */}
            <rect x="155" y="70" width="90" height="65" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
            <line x1="165" y1="85" x2="235" y2="85" stroke="#475569" strokeWidth="2" strokeDasharray="4,4" />
            <line x1="165" y1="100" x2="235" y2="100" stroke="#475569" strokeWidth="2" strokeDasharray="4,4" />
            <line x1="165" y1="115" x2="235" y2="115" stroke="#475569" strokeWidth="2" strokeDasharray="4,4" />
            <text x="200" y="270" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">CATALYTIC AIR UNIT</text>
          </g>
        );

      case 'Remote Controllers':
        return (
          <g>
            <ellipse cx="200" cy="340" rx="60" ry="14" fill="#0f172a" opacity="0.4" />
            {/* Slim Handset Body */}
            <rect x="150" y="60" width="100" height="265" rx="14" fill="url(#plastic-grad)" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* Top IR Window */}
            <rect x="180" y="52" width="40" height="10" rx="3" fill="#1e1b4b" stroke="#4338ca" strokeWidth="1" />
            {/* LCD Status Screen */}
            <rect x="162" y="80" width="76" height="55" rx="4" fill="#0f172a" stroke="#334155" />
            <text x="170" y="102" fill="#38bdf8" fontSize="11" fontFamily="monospace">REAR / FRONT</text>
            <rect x="170" y="112" width="40" height="4" rx="2" fill="#38bdf8" />
            {/* Tactile Control Buttons */}
            <circle cx="180" cy="165" r="14" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="220" cy="165" r="14" fill="#1e293b" stroke="#0ea5e9" strokeWidth="1.5" />
            <circle cx="180" cy="205" r="14" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
            <circle cx="220" cy="205" r="14" fill="#1e293b" stroke="#10b981" strokeWidth="1.5" />
            {/* Pressure & Position Rockers */}
            <rect x="168" y="240" width="64" height="22" rx="6" fill="#0f172a" stroke="#475569" />
            <rect x="168" y="272" width="64" height="22" rx="6" fill="#0f172a" stroke="#475569" />
            <text x="200" y="312" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">RF / IR WIRELESS</text>
          </g>
        );

      case 'Seats & Covers':
        return (
          <g>
            <ellipse cx="200" cy="335" rx="90" ry="18" fill="#0f172a" opacity="0.4" />
            {/* Duroplast Toilet Seat / Cover Contour */}
            <path d="M130 180 C130 80, 270 80, 270 180 C270 290, 130 290, 130 180 Z" fill="url(#ceramic-grad)" stroke="#cbd5e1" strokeWidth="2" />
            {/* Inner Ring Opening for Seat */}
            <ellipse cx="200" cy="180" rx="42" ry="60" fill="#090d16" stroke="#475569" strokeWidth="1" />
            {/* Buffer Cushions */}
            <rect x="150" y="145" width="10" height="20" rx="4" fill="#334155" />
            <rect x="240" y="145" width="10" height="20" rx="4" fill="#334155" />
            <rect x="150" y="215" width="10" height="20" rx="4" fill="#334155" />
            <rect x="240" y="215" width="10" height="20" rx="4" fill="#334155" />
            {/* Hinge Mounting Points */}
            <circle cx="165" cy="90" r="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="235" cy="90" r="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          </g>
        );

      case 'Shower Components':
        return (
          <g>
            <ellipse cx="200" cy="330" rx="75" ry="16" fill="#0f172a" opacity="0.4" />
            {/* Hand Shower Wand Head */}
            <path d="M165 70 C165 50, 235 50, 235 70 L220 150 L180 150 Z" fill="url(#metal-grad)" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* Spray Face with Precision Nozzles */}
            <ellipse cx="200" cy="65" rx="30" ry="12" fill="#0284c7" />
            <circle cx="185" cy="65" r="2" fill="#ffffff" />
            <circle cx="200" cy="65" r="2" fill="#ffffff" />
            <circle cx="215" cy="65" r="2" fill="#ffffff" />
            <circle cx="192" cy="62" r="1.5" fill="#ffffff" />
            <circle cx="208" cy="62" r="1.5" fill="#ffffff" />
            {/* Ergonomic Handle */}
            <rect x="188" y="150" width="24" height="90" rx="4" fill="url(#metal-grad)" stroke="#94a3b8" />
            {/* Flexible Braided Stainless Hose */}
            <path d="M200 240 Q230 265 220 300 Q205 325 180 305 Q160 280 190 270" fill="none" stroke="#94a3b8" strokeWidth="14" strokeDasharray="3,3" />
            <text x="200" y="325" fill="#38bdf8" fontSize="10" textAnchor="middle" fontFamily="monospace">THX FLEX-HOSE</text>
          </g>
        );

      default:
        // Generic Precision Technical Component Representation
        return (
          <g>
            <ellipse cx="200" cy="330" rx="80" ry="16" fill="#0f172a" opacity="0.4" />
            {/* Engineered Component Assembly */}
            <rect x="135" y="125" width="130" height="165" rx="12" fill="url(#body-grad)" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Inner Precision Core */}
            <rect x="155" y="150" width="90" height="115" rx="6" fill="#0f172a" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4,4" />
            {/* Mechanical Flange & Boss */}
            <circle cx="200" cy="207" r="32" fill="url(#metal-grad)" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="200" cy="207" r="14" fill="#0284c7" />
            {/* Mounting Bosses / Ports */}
            <rect x="185" y="75" width="30" height="52" rx="4" fill="url(#metal-grad)" />
            <circle cx="200" cy="95" r="7" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Dimension Lines */}
            <line x1="115" y1="125" x2="115" y2="290" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2,2" />
            <line x1="110" y1="125" x2="120" y2="125" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="110" y1="290" x2="120" y2="290" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="100" y="210" fill="#38bdf8" fontSize="9" textAnchor="middle" transform="rotate(-90 100 210)" fontFamily="monospace">GENUINE TOTO</text>
          </g>
        );
    }
  };

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-slate-800/80 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-4 transition-all duration-300 group ${getDimensions()} ${className}`}
    >
      {/* Studio Lighting Ambient Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-950/20 via-slate-950/40 to-transparent pointer-events-none" />

      {/* Subtle Blueprint Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(#38bdf8 1px, transparent 1px), linear-gradient(90deg, #38bdf8 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {photoUrl ? (
        <div className="relative z-10 w-full h-full flex items-center justify-center p-2">
          <img
            src={photoUrl}
            alt={`${product.productCode} - ${product.description}`}
            onError={() => setImgError(true)}
            className="max-h-full max-w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        /* Studio SVG Technical Illustration */
        <svg
          viewBox="0 0 400 400"
          className="relative z-10 w-full h-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:scale-[1.03]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Metal Chrome Gradient */}
            <linearGradient id="metal-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="25%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#f8fafc" />
              <stop offset="75%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>

            {/* Brass Finish Gradient */}
            <linearGradient id="brass-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="30%" stopColor="#eab308" />
              <stop offset="60%" stopColor="#ca8a04" />
              <stop offset="100%" stopColor="#854d0e" />
            </linearGradient>

            {/* Precision Polymer Body Gradient */}
            <linearGradient id="body-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>

            {/* Engineered Plastic White/Cyan */}
            <linearGradient id="plastic-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>

            {/* Ceramic / Duroplast Clean Gloss */}
            <linearGradient id="ceramic-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>

            {/* PCB Circuit Board Gradient */}
            <linearGradient id="pcb-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="50%" stopColor="#047857" />
              <stop offset="100%" stopColor="#065f46" />
            </linearGradient>

            {/* Arrow Marker */}
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#0ea5e9" />
            </marker>
          </defs>

          {renderSvgContent(product.category, product.productCode)}

          {/* Technical Specification Crosshairs & Code Overlay */}
          <g opacity="0.35">
            <line x1="20" y1="20" x2="35" y2="20" stroke="#38bdf8" strokeWidth="1" />
            <line x1="20" y1="20" x2="20" y2="35" stroke="#38bdf8" strokeWidth="1" />
            <line x1="380" y1="20" x2="365" y2="20" stroke="#38bdf8" strokeWidth="1" />
            <line x1="380" y1="20" x2="380" y2="35" stroke="#38bdf8" strokeWidth="1" />
            <line x1="20" y1="380" x2="35" y2="380" stroke="#38bdf8" strokeWidth="1" />
            <line x1="20" y1="380" x2="20" y2="365" stroke="#38bdf8" strokeWidth="1" />
            <line x1="380" y1="380" x2="365" y2="380" stroke="#38bdf8" strokeWidth="1" />
            <line x1="380" y1="380" x2="380" y2="365" stroke="#38bdf8" strokeWidth="1" />
          </g>
        </svg>
      )}

      {/* Technical Spec / Authentic Photo Badge (hide on sm thumbnails) */}
      {size !== 'sm' && (
        <div className={`absolute top-2.5 right-2.5 z-20 flex items-center gap-1 rounded px-2 py-0.5 border text-[10px] font-mono ${
          photoUrl 
            ? 'bg-emerald-950/90 border-emerald-700/60 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)]' 
            : 'bg-slate-900/90 border-slate-800 text-cyan-300'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${photoUrl ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400 animate-pulse'}`} />
          {photoUrl ? 'AUTHENTIC PHOTO' : 'TOTO REF'}
        </div>
      )}

      {/* Bottom Category Tag (hide on sm thumbnails) */}
      {size !== 'sm' && (
        <div className="absolute bottom-2 left-3 right-3 z-20 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span className="truncate max-w-[170px]">{product.category}</span>
          <span className="text-slate-500 text-[9px]">CATALOG SPEC</span>
        </div>
      )}
    </div>
  );
};
