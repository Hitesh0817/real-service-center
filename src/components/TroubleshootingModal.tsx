import React, { useState } from 'react';
import { 
  X, 
  Wrench, 
  HelpCircle, 
  CheckCircle2, 
  Search, 
  ChevronRight, 
  AlertTriangle, 
  Layers, 
  MessageSquare,
  Compass,
  ArrowRight
} from 'lucide-react';
import { ProductCategory } from '../types';

interface TroubleshootingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFilterCategory: (category: ProductCategory) => void;
  onOpenAssistant: () => void;
}

export const TroubleshootingModal: React.FC<TroubleshootingModalProps> = ({
  isOpen,
  onClose,
  onFilterCategory,
  onOpenAssistant,
}) => {
  const [activeTab, setActiveTab] = useState<'find-model' | 'diagnostics'>('diagnostics');

  if (!isOpen) return null;

  const diagnosticsList = [
    {
      title: 'Toilet Seat or Lid Slams Shut With Loud Noise',
      symptom: 'Soft-close mechanism has lost internal fluid damping; seat drops abruptly instead of gently closing over 8-12 seconds.',
      rootCause: 'Depleted silicone hydraulic damper seal or cracked spindle splines inside the hinge boss.',
      solutionCategory: 'Soft Close Components' as ProductCategory,
      keyParts: ['TC500-D1', 'P853-STIV1', 'P853-STIV2', 'HCV-HA10', 'HSV-HA10', 'D46964R', 'D46965R'],
      guide: 'Inspect whether the right damper (lid) or left damper (seat ring) has failed. Both should typically be replaced simultaneously to maintain balanced torque.',
    },
    {
      title: 'Water Continuously Running or Dripping Into Bowl',
      symptom: 'Water ripples across the ceramic bowl continuously, causing tank fill valve to cycle intermittently ("phantom flush").',
      rootCause: 'Degraded rubber base gasket on dual-flush valve or calcified high-pressure fill valve diaphragm allowing water to overflow into center tube.',
      solutionCategory: 'Flush Valves' as ProductCategory,
      keyParts: ['WH131-T1', 'WH132-T1', 'WH053-E1', '1CH501', '1BH500', 'CONICALSEALGASKET'],
      guide: 'Shut off angle valve. If water drops below the overflow pipe, replace base seal washer (WH053-E1). If water rises above the pipe, replace the inlet fill valve.',
    },
    {
      title: 'Washlet Bidet Spray Wand Will Not Extend or Spray',
      symptom: 'Pressing Rear or Front wash generates motor noise, but the stainless wand stays recessed or extends without water flow.',
      rootCause: 'Limescale binding on telescopic wand rack gears, calcified solenoid flow valve, or worn diaphragm pump.',
      solutionCategory: 'Nozzles' as ProductCategory,
      keyParts: ['D43800ZR', 'TCM1568R', 'TCH816S', 'TCM10530', 'TCM1155-1NR', 'HH05155R'],
      guide: 'Perform manual wand cleaning mode. If gears click without movement, replace the gear driver assembly or nozzle wand unit.',
    },
    {
      title: 'Automatic Urinal or Faucet Sensor Does Not Flush',
      symptom: 'Optical sensor red LED may flash when approached, but no water discharges from spreader or spout.',
      rootCause: 'Electromagnetic solenoid valve plunger stuck with mineral sediment, or depleted DC battery box / AC control card.',
      solutionCategory: 'Solenoid Valves' as ProductCategory,
      keyParts: ['DH818G', 'DH826G', 'TT5601', 'TT5602', 'DH817G', 'DH824G', 'SHXBP50'],
      guide: 'Listen for a distinct "click" sound when sensor beam is blocked. If clicking occurs with no water, the solenoid valve requires replacement.',
    },
    {
      title: 'Washlet Water Spray Is Cold (No Warm Water)',
      symptom: 'Water sprays at ambient tap temperature despite heated washlet setting selected on remote controller.',
      rootCause: 'Burnt heating element in the instant thermal tank or tripped high-limit safety thermistor.',
      solutionCategory: 'Water Heater Components' as ProductCategory,
      keyParts: ['TCM1152-1SR', 'TCM7281', 'TCM11679', 'TCM1486-1', 'TCM2672', 'TCM7389R'],
      guide: 'Inspect thermal tank continuity using a multimeter. Ensure cold water supply stop valve has adequate dynamic pressure.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fadeIn transition-all duration-300">
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] rounded-3xl border border-amber-500/30 bg-slate-900/95 shadow-2xl overflow-hidden flex flex-col bevel-3d animate-scaleUp transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
              <Wrench className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base sm:text-lg">
                TOTO Sanitaryware Diagnostic & Identification Desk
              </h3>
              <p className="text-xs font-mono text-slate-400">
                Authoritative troubleshooting guidelines for Real Service Center clients
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all hover:rotate-90 duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6 py-2 gap-4 flex-shrink-0">
          <button
            onClick={() => setActiveTab('diagnostics')}
            className={`pb-2 pt-1 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'diagnostics'
                ? 'border-cyan-500 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wrench className="w-4 h-4" />
            Symptom-to-Part Diagnostic Matrix
          </button>
          <button
            onClick={() => setActiveTab('find-model')}
            className={`pb-2 pt-1 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'find-model'
                ? 'border-cyan-500 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-4 h-4" />
            How to Locate Your TOTO Model Number
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'diagnostics' ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-400 font-mono">
                Select your functional issue to view root causes and exact genuine TOTO spare part codes:
              </p>

              <div className="space-y-4">
                {diagnosticsList.map((diag, index) => (
                  <div
                    key={index}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-display font-bold text-base text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-400" />
                        {diag.title}
                      </h4>
                      <button
                        onClick={() => {
                          onClose();
                          onFilterCategory(diag.solutionCategory);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-mono text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/60 px-2.5 py-1 rounded-lg border border-cyan-800/50 transition-colors w-fit"
                      >
                        Browse {diag.solutionCategory} Spares
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-300">
                      <strong className="text-slate-200">Symptom: </strong> {diag.symptom}
                    </p>

                    <p className="text-xs text-slate-300">
                      <strong className="text-slate-200">Root Cause: </strong> {diag.rootCause}
                    </p>

                    <div className="rounded-xl bg-slate-900/90 p-3 border border-slate-800 text-xs">
                      <div className="text-[11px] font-mono text-cyan-400 font-semibold mb-1.5 uppercase">
                        Genuine TOTO Component Codes:
                      </div>
                      <div className="flex flex-wrap gap-1.5 font-mono">
                        {diag.keyParts.map((code) => (
                          <span
                            key={code}
                            className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-cyan-300 text-xs font-semibold"
                          >
                            {code}
                          </span>
                        ))}
                      </div>
                      <p className="mt-2 text-slate-400 text-[11px] leading-relaxed">
                        {diag.guide}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Locate Model Number Guide */
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-800/40 text-xs text-slate-300 leading-relaxed">
                TOTO products feature laser-stamped or printed model identifiers that allow our Gurugram technical desk to cross-reference the exact revision schematic. Here is where to check:
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    1. Under Tank Lid / Tank Interior
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Carefully lift your porcelain cistern lid. The ceramic underside or inside wall has a stamped model code starting with <strong>ST</strong>, <strong>SW</strong>, <strong>CW</strong>, or <strong>C</strong> (e.g. <em>SW320M, CW272, CST854</em>).
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    2. Right Side of Washlet Electronic Bidet
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Look at the right flank or underside of your Washlet casing. There is a silver rating plate listing model <strong>TCF</strong> (e.g. <em>TCF4731, TCF6631, TCF802, TCF9788</em>).
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    3. Underside of Toilet Seat Ring
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Tilt the toilet seat up. The mold stamp on the bottom of the Duroplast plastic indicates the seat series (e.g. <em>TC500, TC384, TC281, TC273</em>).
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    4. Concealed Cistern Flush Panel Plate
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Remove the wall flush push button panel by sliding it upwards. The internal plastic frame has embossed codes such as <strong>WH131</strong>, <strong>WH132</strong>, or <strong>WH172</strong>.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h5 className="font-semibold text-white text-sm">Cannot Find Your Model Number?</h5>
                  <p className="text-xs text-slate-400 mt-1">
                    Take a clear photo of your toilet or broken part and upload it to our AI Diagnostic Assistant or WhatsApp team.
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAssistant();
                    }}
                    className="py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto"
                  >
                    Launch AI Assistant
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
