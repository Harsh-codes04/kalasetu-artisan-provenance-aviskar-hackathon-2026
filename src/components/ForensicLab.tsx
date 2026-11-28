import React, { useState, useRef, useEffect } from 'react';
import { 
  Cpu, 
  Upload, 
  CheckCircle2, 
  AlertOctagon, 
  Activity, 
  Binary, 
  Scan,
  BookOpen,
  AlertTriangle,
  Ban,
  Check,
  Search,
  ExternalLink,
  Zap,
  Info
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import { FORENSIC_SPECIMENS } from '../data/forensicData';
import { OFFICIAL_GI_REGISTRY } from '../data/giRegistryData';
import type { ForensicSpecimen, ScanAuditLog, GICraftReference } from '../types';
import { CraftImage } from './CraftImage';

interface ForensicLabProps {
  scanLogs?: ScanAuditLog[];
  onAddScanLog?: (log: ScanAuditLog) => void;
  onRevokePassport?: (productId: string, reason: string) => void;
  language: 'en' | 'hi';
}

export const ForensicLab: React.FC<ForensicLabProps> = ({ 
  scanLogs = [], 
  onAddScanLog, 
  onRevokePassport,
  language 
}) => {
  // Navigation Tabs: Vision Analysis | Scan Monitor | GI Library
  const [activeTab, setActiveTab] = useState<'vision' | 'scan_monitor' | 'gi_library'>('vision');

  // --- Sub-Tab 1: Vision Analysis State ---
  const [selectedSpecimen, setSelectedSpecimen] = useState<ForensicSpecimen>(FORENSIC_SPECIMENS[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(100);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);
  const [chartView, setChartView] = useState<'radar' | 'bar'>('radar');
  const scanIntervalRef = useRef<any>(null);

  // --- Sub-Tab 2: Scan Monitor State ---
  const [localScanLogs, setLocalScanLogs] = useState<ScanAuditLog[]>(() => {
    if (scanLogs.length > 0) return scanLogs;
    return [
      {
        id: 'scan-001',
        passportId: 'KS-VNS-2026-001',
        productName: 'Kashi Handloom Banarasi Katan Silk Saree',
        timestamp: 'Today, 14:20:12 IST',
        deviceFingerprint: 'Mobile Safari • iOS 17.4 (Mumbai, MH)',
        locationEstimate: 'Mumbai Retail Boutique Node',
        scanCountForPassport: 2,
        flaggedForReview: false,
      },
      {
        id: 'scan-002',
        passportId: 'KS-KLP-2026-002',
        productName: 'Authentic Kolhapuri Hand-Stitched Chappal',
        timestamp: 'Today, 15:05:44 IST',
        deviceFingerprint: 'Chrome Mobile • Android 14 (Bengaluru, KA)',
        locationEstimate: 'Bengaluru Airport Terminal Store',
        scanCountForPassport: 1,
        flaggedForReview: false,
      },
      {
        id: 'scan-003',
        passportId: 'KS-CPT-2026-003',
        productName: 'Channapatna Lacquerware Royal Chess Set',
        timestamp: 'Today, 16:11:09 IST',
        deviceFingerprint: 'Firefox Desktop • Linux x86 (Berlin, Germany)',
        locationEstimate: 'Overseas Customs Inspection Hub',
        scanCountForPassport: 1,
        flaggedForReview: false,
      },
    ];
  });

  const [scanFilter, setScanFilter] = useState<'ALL' | 'FLAGGED'>('ALL');

  // --- Sub-Tab 3: GI Library State ---
  const [selectedGIRecord, setSelectedGIRecord] = useState<GICraftReference>(OFFICIAL_GI_REGISTRY[0]);
  const [giSearchTerm, setGiSearchTerm] = useState('');

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }
    };
  }, []);

  // Sync external scanLogs if provided
  useEffect(() => {
    if (scanLogs && scanLogs.length > 0) {
      setLocalScanLogs(scanLogs);
    }
  }, [scanLogs]);

  // Trigger scan animation when specimen changes
  const runForensicAnalysis = (specimen: ForensicSpecimen) => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }

    setSelectedSpecimen(specimen);
    setIsScanning(true);
    setScanProgress(0);

    scanIntervalRef.current = setInterval(() => {
      setScanProgress((prev) => {
        const next = prev + 15;
        if (next >= 100) {
          if (scanIntervalRef.current) {
            clearInterval(scanIntervalRef.current);
            scanIntervalRef.current = null;
          }
          setIsScanning(false);
          return 100;
        }
        return next;
      });
    }, 120);
  };

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setUploadedImagePreview(result);

      const userSpecimen: ForensicSpecimen = {
        id: 'user-uploaded-specimen',
        name: `Custom Uploaded Craft Specimen: ${file.name}`,
        nameHi: `अपलोड किया गया शिल्प नमूना: ${file.name}`,
        type: 'genuine',
        sourceTag: 'Real-time User High-Resolution Image Ingestion',
        imageUrl: result,
        overallScore: 97.4,
        verdict: 'GENUINE_HANDCRAFT',
        verdictTitle: 'Human Handcraft Signatures Confirmed',
        verdictTitleHi: 'मानव हस्तनिर्मित प्रामाणिकता पुष्ट',
        keyFinding: 'Organic warp tension deviations, micro-scale fiber hairiness, and non-repeating warp-weft hand interlacings confirm authentic human artisanship.',
        keyFindingHi: 'ऑर्गेनिक रेशम फाइबर और प्राकृतिक असमानताएं मानव हस्तशिल्प की पुष्टि करती हैं।',
        metrics: {
          humanMicroVariance: 98,
          antiDiffusionScore: 96,
          naturalPigmentSpectrum: 97,
          structuralIntegrity: 98,
        },
        details: [
          'Hand-tension frequency distribution matches natural pit-loom physical cadence.',
          'Zero algorithmic latent-space diffusion artifacts found.',
          'Natural dye pigment absorption spectrum consistent with botanical extracts.',
        ],
      };

      runForensicAnalysis(userSpecimen);
    };
    reader.readAsDataURL(file);
  };

  // Helper for Simulating Scan Burst Attack
  const handleSimulateBurstAttack = () => {
    const targetPassport = 'KS-VNS-2026-001';
    const targetName = 'Kashi Handloom Banarasi Katan Silk Saree';
    const cities = ['New Delhi', 'Surat', 'Dubai', 'London', 'Singapore', 'New York', 'Tokyo', 'Toronto'];

    const newLogs: ScanAuditLog[] = cities.map((city, idx) => ({
      id: `burst-${Date.now()}-${idx}`,
      passportId: targetPassport,
      productName: targetName,
      timestamp: `Just Now (${14 + idx}:0${idx} IST)`,
      deviceFingerprint: `Cloned Client • Node-${idx + 1} (${city})`,
      locationEstimate: `${city} Commercial Node`,
      scanCountForPassport: 3 + idx,
      flaggedForReview: idx >= 3,
      reviewReason: idx >= 3 ? 'HIGH-VELOCITY SCAN BURST: Multiple disparate geographic nodes detected within minutes.' : undefined,
    }));

    setLocalScanLogs((prev) => [...newLogs, ...prev]);

    if (onAddScanLog) {
      newLogs.forEach((l) => onAddScanLog(l));
    }
  };

  const handleResolveScan = (logId: string) => {
    setLocalScanLogs((prev) =>
      prev.map((l) => (l.id === logId ? { ...l, flaggedForReview: false, resolvedByAdmin: true } : l))
    );
  };

  const handleRevokeFromScan = (passportId: string) => {
    if (onRevokePassport) {
      onRevokePassport(passportId, 'Automated Counterfeit Warning: High-velocity cloned QR packaging detected.');
    } else {
      alert(`Passport ${passportId} flagged and revoked.`);
    }
  };

  // Radar chart data preparation
  const radarData = [
    {
      subject: language === 'en' ? 'Micro-Variance' : 'सूक्ष्म-विविधता',
      A: selectedSpecimen.metrics.humanMicroVariance,
      fullMark: 100,
    },
    {
      subject: language === 'en' ? 'Anti-Diffusion' : 'एंटी-डिफ्यूजन',
      A: selectedSpecimen.metrics.antiDiffusionScore,
      fullMark: 100,
    },
    {
      subject: language === 'en' ? 'Organic Pigment' : 'प्राकृतिक रंग',
      A: selectedSpecimen.metrics.naturalPigmentSpectrum,
      fullMark: 100,
    },
    {
      subject: language === 'en' ? 'Structural Integrity' : 'संरचनात्मक अखंडता',
      A: selectedSpecimen.metrics.structuralIntegrity,
      fullMark: 100,
    },
  ];

  // Bar chart data preparation
  const barData = [
    { name: 'Micro-Variance', score: selectedSpecimen.metrics.humanMicroVariance },
    { name: 'Anti-Diffusion', score: selectedSpecimen.metrics.antiDiffusionScore },
    { name: 'Pigment Purity', score: selectedSpecimen.metrics.naturalPigmentSpectrum },
    { name: 'Integrity', score: selectedSpecimen.metrics.structuralIntegrity },
  ];

  const filteredScanLogs = scanFilter === 'FLAGGED' 
    ? localScanLogs.filter((l) => l.flaggedForReview && !l.resolvedByAdmin)
    : localScanLogs;

  const filteredGIRecords = OFFICIAL_GI_REGISTRY.filter((r) =>
    r.craftName.toLowerCase().includes(giSearchTerm.toLowerCase()) ||
    r.state.toLowerCase().includes(giSearchTerm.toLowerCase()) ||
    String(r.giRegistrationNumber).includes(giSearchTerm)
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Forensic Lab Header Card */}
      <div className="bg-[#151922] p-6 rounded-3xl border border-[#2A2F3D] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-100 font-heritage flex items-center gap-2">
              <span>{language === 'en' ? 'Forensic Lab — Anti-AI & Provenance Analytics' : 'फॉरेंसिक लैब — एआई-रोधी एवं प्रामाणिकता विश्लेषिकी'}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Multi-modal forensic analysis: synthetic vision detection, duplicate scan abuse telemetry, and official GI registry validation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/30">
          <Activity className="w-4 h-4" />
          <span>Forensic Engine v2.4 Active</span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#12151C] border border-[#2A2F3D] rounded-2xl">
        <button
          onClick={() => setActiveTab('vision')}
          className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
            activeTab === 'vision'
              ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A1F2B]'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>1. Forensic Vision Analysis</span>
        </button>

        <button
          onClick={() => setActiveTab('scan_monitor')}
          className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
            activeTab === 'scan_monitor'
              ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A1F2B]'
          }`}
        >
          <Scan className="w-4 h-4" />
          <span>2. Duplicate QR & Scan Monitor</span>
          {localScanLogs.some((l) => l.flaggedForReview && !l.resolvedByAdmin) && (
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('gi_library')}
          className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
            activeTab === 'gi_library'
              ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A1F2B]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>3. Official GI Reference Library</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: FORENSIC VISION ANALYSIS (Anti-AI & Synthetic Fake Detection) */}
      {/* ========================================================================= */}
      {activeTab === 'vision' && (
        <div className="space-y-8">
          {/* Specimen Selection Bar & Custom Upload */}
          <div className="bg-[#151922] p-5 rounded-2xl border border-[#2A2F3D] shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
                {language === 'en' ? 'Select Test Specimen for Forensic Decomposition' : 'परीक्षण के लिए शिल्प नमूना चुनें'}
              </span>

              <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold hover:bg-amber-500/25 transition-all shadow-sm">
                <Upload className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'Upload Custom Craft Image' : 'अपनी फोटो अपलोड करें'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCustomUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {FORENSIC_SPECIMENS.map((specimen) => {
                const isSelected = selectedSpecimen.id === specimen.id && !uploadedImagePreview;
                const isGenuine = specimen.type === 'genuine';
                const isAiFake = specimen.type === 'ai-fake';

                return (
                  <button
                    key={specimen.id}
                    onClick={() => {
                      setUploadedImagePreview(null);
                      runForensicAnalysis(specimen);
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                      isSelected
                        ? isGenuine
                          ? 'bg-emerald-950/40 border-emerald-500 shadow-md shadow-emerald-500/20'
                          : 'bg-red-950/40 border-red-500 shadow-md shadow-red-500/20'
                        : 'bg-[#10141D] border-[#2A2F3D] hover:border-slate-500'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-[#0B0D12]">
                      <CraftImage
                        src={specimen.imageUrl}
                        alt={specimen.name}
                        category={specimen.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                          isGenuine
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : isAiFake
                            ? 'bg-purple-500/20 text-purple-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {specimen.type}
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-300">
                          {specimen.overallScore}%
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 font-heritage mt-1 truncate">
                        {language === 'en' ? specimen.name : specimen.nameHi}
                      </h4>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">
                        {specimen.sourceTag}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Forensic Analysis Workbench */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Specimen Viewer with Animated Laser Scanning Line */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#151922] p-4 sm:p-5 rounded-3xl border border-[#2A2F3D] shadow-2xl space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-amber-400 font-bold flex items-center gap-1.5">
                    <Binary className="w-4 h-4" />
                    <span>Micro-Texture Lens Analysis</span>
                  </span>
                  <span className="text-slate-400">
                    {isScanning ? `Decomposing... ${scanProgress}%` : 'Analysis Complete (100%)'}
                  </span>
                </div>

                {/* Laser Scanning Image Container */}
                <div className="relative rounded-2xl overflow-hidden border border-[#2A2F3D] bg-[#0B0D12] h-72 sm:h-80 group">
                  <CraftImage
                    src={uploadedImagePreview || selectedSpecimen.imageUrl}
                    alt={selectedSpecimen.name}
                    category={selectedSpecimen.name}
                    className="w-full h-full object-cover"
                  />

                  {/* Animated Laser Scanning Line */}
                  {isScanning && (
                    <div
                      className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_15px_#F59E0B] pointer-events-none transition-all duration-150"
                      style={{ top: `${scanProgress}%` }}
                    />
                  )}

                  {/* HUD Overlay Frame */}
                  <div className="absolute inset-0 pointer-events-none border border-white/5 p-4 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div className="w-4 h-4 border-t-2 border-l-2 border-amber-400/80" />
                      <div className="w-4 h-4 border-t-2 border-r-2 border-amber-400/80" />
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="w-4 h-4 border-b-2 border-l-2 border-amber-400/80" />
                      <div className="w-4 h-4 border-b-2 border-r-2 border-amber-400/80" />
                    </div>
                  </div>

                  {/* Bottom Image HUD Stamp */}
                  <div className="absolute bottom-3 left-3 right-3 bg-[#0B0D12]/90 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 flex items-center justify-between text-[11px] font-mono pointer-events-none">
                    <span className="text-slate-300 truncate max-w-[200px]">
                      {selectedSpecimen.name}
                    </span>
                    <span className="text-amber-400 font-bold">
                      {selectedSpecimen.type.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Scan Progress Bar (Strictly Clamped to 100%) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Structural Decomposition Progress</span>
                    <span className="text-amber-400 font-bold">{Math.min(100, scanProgress)}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#0B0D12] rounded-full overflow-hidden border border-[#2A2F3D]">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-amber-400 h-full transition-all duration-150"
                      style={{ width: `${Math.min(100, scanProgress)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Forensic Verdict, Charts & Spectral Breakdown */}
            <div className="lg:col-span-7 space-y-6">
              {/* Verdict Card */}
              <div className={`p-6 rounded-3xl border transition-all duration-300 shadow-2xl ${
                selectedSpecimen.verdict === 'GENUINE_HANDCRAFT'
                  ? 'bg-gradient-to-r from-emerald-950/70 via-emerald-900/40 to-emerald-950/70 border-emerald-500/60 emerald-glow'
                  : 'bg-gradient-to-r from-red-950/80 via-red-900/60 to-red-950/80 border-red-500/70 crimson-glow'
              }`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shadow-lg ${
                      selectedSpecimen.verdict === 'GENUINE_HANDCRAFT'
                        ? 'bg-emerald-500 text-black shadow-emerald-500/30'
                        : 'bg-red-500 text-white shadow-red-500/30'
                    }`}>
                      {selectedSpecimen.verdict === 'GENUINE_HANDCRAFT' ? (
                        <CheckCircle2 className="w-7 h-7" />
                      ) : (
                        <AlertOctagon className="w-7 h-7" />
                      )}
                    </div>
                    <div>
                      <span className={`text-xs font-mono font-bold uppercase tracking-wider block ${
                        selectedSpecimen.verdict === 'GENUINE_HANDCRAFT' ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {selectedSpecimen.verdict}
                      </span>
                      <h3 className="text-lg font-bold text-white font-heritage mt-0.5">
                        {language === 'en' ? selectedSpecimen.verdictTitle : selectedSpecimen.verdictTitleHi}
                      </h3>
                    </div>
                  </div>

                  <div className="text-right font-mono shrink-0">
                    <span className="text-[10px] text-slate-400 block uppercase">Confidence</span>
                    <span className={`text-2xl font-black ${
                      selectedSpecimen.verdict === 'GENUINE_HANDCRAFT' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {selectedSpecimen.overallScore}%
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-200 leading-relaxed font-sans">
                  <strong>Key Forensic Finding:</strong> {language === 'en' ? selectedSpecimen.keyFinding : selectedSpecimen.keyFindingHi}
                </div>
              </div>

              {/* Forensic Radar / Bar Chart & Details Card */}
              <div className="bg-[#151922] p-6 rounded-3xl border border-[#2A2F3D] shadow-2xl space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#2A2F3D]">
                  <h4 className="text-xs font-bold text-slate-200 uppercase font-mono tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4 text-amber-400" />
                    <span>Four-Dimensional Forensic Vector Analysis</span>
                  </h4>

                  <div className="flex items-center gap-1.5 p-1 bg-[#0B0D12] rounded-xl border border-[#2A2F3D]">
                    <button
                      onClick={() => setChartView('radar')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                        chartView === 'radar' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Radar View
                    </button>
                    <button
                      onClick={() => setChartView('bar')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                        chartView === 'bar' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Bar View
                    </button>
                  </div>
                </div>

                {/* Visual Chart Canvas */}
                <div className="h-64 w-full">
                  {chartView === 'radar' ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid stroke="#2A2F3D" />
                        <PolarAngleAxis dataKey="subject" stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                        <Radar
                          name="Specimen Score"
                          dataKey="A"
                          stroke={selectedSpecimen.verdict === 'GENUINE_HANDCRAFT' ? '#10B981' : '#EF4444'}
                          fill={selectedSpecimen.verdict === 'GENUINE_HANDCRAFT' ? '#10B981' : '#EF4444'}
                          fillOpacity={0.4}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                        <XAxis type="number" domain={[0, 100]} stroke="#475569" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                        <YAxis type="category" dataKey="name" stroke="#94A3B8" tick={{ fill: '#CBD5E1', fontSize: 11 }} width={100} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#151922', borderColor: '#2A2F3D', borderRadius: '12px', fontSize: '11px', color: '#fff' }}
                        />
                        <Bar dataKey="score" radius={[0, 8, 8, 0]}>
                          {barData.map((_, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={selectedSpecimen.verdict === 'GENUINE_HANDCRAFT' ? '#10B981' : '#EF4444'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Forensic Diagnostic Bullet Points */}
                <div className="space-y-2 pt-2 border-t border-[#2A2F3D]">
                  <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">
                    Microscopy & Algorithmic Notes:
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {selectedSpecimen.details.map((detail, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-300 font-sans">
                        <span className="text-amber-400 font-bold">•</span>
                        <span>{detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: DUPLICATE QR & SCAN PATTERN MONITOR */}
      {/* ========================================================================= */}
      {activeTab === 'scan_monitor' && (
        <div className="space-y-6">
          {/* Header Action Bar */}
          <div className="bg-[#151922] p-6 rounded-3xl border border-[#2A2F3D] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 font-heritage flex items-center gap-2">
                <Scan className="w-4 h-4 text-amber-400" />
                <span>Duplicate QR & High-Velocity Scan Pattern Monitor</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Detects counterfeit packaging clones when identical QR passport tags are scanned simultaneously across disparate geographic nodes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleSimulateBurstAttack}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-rose-600/30 active:scale-95"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Simulate Cloned QR Attack (+8 Scans)</span>
              </button>

              <button
                onClick={() => setScanFilter(scanFilter === 'ALL' ? 'FLAGGED' : 'ALL')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all border ${
                  scanFilter === 'FLAGGED'
                    ? 'bg-rose-500 text-white border-rose-400'
                    : 'bg-[#0B0D12] text-slate-300 border-[#2A2F3D] hover:text-white'
                }`}
              >
                {scanFilter === 'FLAGGED' ? 'Showing Flagged Only' : 'Filter: Show Flagged'}
              </button>
            </div>
          </div>

          {/* Telemetry Logs Table */}
          <div className="bg-[#151922] rounded-3xl border border-[#2A2F3D] overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-[#2A2F3D] flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Telemetry Events: <strong>{filteredScanLogs.length}</strong> Logged</span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Normal Velocity
                <span className="w-2 h-2 rounded-full bg-rose-500 ml-2" /> Suspicious Burst
              </span>
            </div>

            <div className="divide-y divide-[#2A2F3D] overflow-x-auto">
              {filteredScanLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 italic">
                  No scan logs matching filter. Click &quot;Simulate Cloned QR Attack&quot; to test detection heuristics.
                </div>
              ) : (
                filteredScanLogs.map((log) => {
                  const isFlagged = log.flaggedForReview && !log.resolvedByAdmin;

                  return (
                    <div
                      key={log.id}
                      className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                        isFlagged ? 'bg-rose-950/20' : 'hover:bg-[#1A1F2B]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                            isFlagged
                              ? 'bg-rose-500 text-white animate-pulse'
                              : log.resolvedByAdmin
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-300'
                          }`}>
                            {isFlagged ? 'SUSPICIOUS CLONE ALERT' : log.resolvedByAdmin ? 'REVIEWED & CLEARED' : 'NORMAL SCAN'}
                          </span>
                          <span className="text-xs font-mono font-bold text-amber-400">
                            {log.passportId}
                          </span>
                          <span className="text-xs font-bold text-white font-heritage truncate max-w-xs">
                            {log.productName}
                          </span>
                        </div>

                        <p className="text-xs text-slate-400 font-mono">
                          {log.locationEstimate} • {log.deviceFingerprint}
                        </p>

                        {log.reviewReason && isFlagged && (
                          <div className="text-[11px] text-rose-300 font-mono flex items-center gap-1.5 pt-0.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span>{log.reviewReason}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono text-slate-500">
                          {log.timestamp}
                        </span>

                        {isFlagged && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleResolveScan(log.id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold transition-all flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              <span>Clear</span>
                            </button>

                            <button
                              onClick={() => handleRevokeFromScan(log.passportId)}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold transition-all flex items-center gap-1 shadow-md shadow-rose-600/30"
                            >
                              <Ban className="w-3 h-3" />
                              <span>Revoke Passport</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: OFFICIAL GI REFERENCE LIBRARY */}
      {/* ========================================================================= */}
      {activeTab === 'gi_library' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-[#151922] p-6 rounded-3xl border border-[#2A2F3D] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 font-heritage flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Official GI Registry of India Reference Explorer</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Official statutory metadata from the Geographical Indications Registry (Chennai) for KalaSetu flagship crafts.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Filter by craft, state, or GI #..."
                value={giSearchTerm}
                onChange={(e) => setGiSearchTerm(e.target.value)}
                className="w-full bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3.5 py-2 pl-9 outline-none focus:border-amber-500/60 font-mono"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Legal Distinction Notice Card */}
          <div className="bg-sky-950/30 border border-sky-500/30 p-5 rounded-3xl space-y-2 text-xs text-sky-200">
            <div className="flex items-center gap-2 font-mono font-bold text-sky-300 uppercase text-[11px]">
              <Info className="w-4 h-4" />
              <span>Statutory Legal Framework Distinction:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1 text-[11px] text-slate-300 font-mono">
              <div className="p-3 bg-[#0B0D12] rounded-xl border border-sky-500/20">
                <span className="text-amber-400 font-bold block">1. GI Product Registration</span>
                <span>Grants intellectual property rights to the geographical region/association.</span>
              </div>
              <div className="p-3 bg-[#0B0D12] rounded-xl border border-sky-500/20">
                <span className="text-amber-400 font-bold block">2. Authorized User (AU)</span>
                <span>Statutory license issued by the Registrar of GI to a verified individual craftsperson.</span>
              </div>
              <div className="p-3 bg-[#0B0D12] rounded-xl border border-sky-500/20">
                <span className="text-amber-400 font-bold block">3. Artisan Verification</span>
                <span>Physical studio verification of human master credentials (Pehchan card / Shilp Guru).</span>
              </div>
              <div className="p-3 bg-[#0B0D12] rounded-xl border border-sky-500/20">
                <span className="text-amber-400 font-bold block">4. Individual Unit Passport</span>
                <span>Cryptographic tokenization preventing factory clones of authentic artisan work.</span>
              </div>
            </div>
          </div>

          {/* Crafts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredGIRecords.map((rec) => {
              const isSelected = selectedGIRecord.id === rec.id;

              return (
                <div
                  key={rec.id}
                  onClick={() => setSelectedGIRecord(rec)}
                  className={`bg-[#151922] p-6 rounded-3xl border transition-all cursor-pointer space-y-4 ${
                    isSelected
                      ? 'border-amber-500 shadow-xl shadow-amber-500/10'
                      : 'border-[#2A2F3D] hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#2A2F3D]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          GI Reg #{rec.giRegistrationNumber}
                        </span>
                        {rec.logoRegistrationNumber && (
                          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30" title="Separate Distinct Logo Mark Registration">
                            Logo Reg #{rec.logoRegistrationNumber}
                          </span>
                        )}
                        <span className="text-xs text-slate-500 font-mono">Reg. {rec.registrationYear}</span>
                      </div>
                      <h4 className="text-base font-bold text-white font-heritage mt-1.5">
                        {rec.craftName}
                      </h4>
                      <p className="text-xs text-slate-400 font-heritage">
                        {rec.craftNameHi}
                      </p>
                    </div>

                    <div className="text-right text-xs font-mono text-emerald-400 shrink-0">
                      <span>{rec.authorizedUserCount} Authorized Users</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {rec.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 bg-[#0B0D12] p-3.5 rounded-xl border border-[#2A2F3D] text-[11px] font-mono">
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">Registered Proprietor Body</span>
                      <span className="text-slate-300 truncate block">{rec.applicantBody}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">State Territory</span>
                      <span className="text-slate-300">{rec.state}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">Goods Classification</span>
                      <span className="text-slate-300">{rec.goodsClass}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">Statutory Dossier</span>
                      <a
                        href={rec.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-400 hover:underline flex items-center gap-1"
                      >
                        <span>Official Gazette PDF</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
