import { AuthPanel } from './AuthPanel';
import React from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Cpu, 
  Award, 
  RotateCcw, 
  Fingerprint
} from 'lucide-react';
import { TRANSLATIONS } from '../utils/translations';
import type { Language } from '../utils/translations';

interface HeaderProps {
  currentTab: 'verify' | 'studio' | 'forensics' | 'impact';
  setCurrentTab: (tab: 'verify' | 'studio' | 'forensics' | 'impact') => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  onResetDemo: () => void;
  totalProductsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  language,
  setLanguage,
  onResetDemo,
  totalProductsCount,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-50 bg-[#0B0D12]/95 backdrop-blur-md border-b border-[#2A2F3D] shadow-xl">
      {/* Top Banner / Gov & Heritage Authenticity Tag */}
      <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/30 to-amber-950/40 border-b border-amber-900/40 px-4 py-1 text-xs text-amber-200/90 flex flex-wrap items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span className="font-medium tracking-wide">
            {language === 'en' 
              ? 'GI Authority & Sovereign Craft Ledger Active'
              : 'जीआई प्राधिकरण एवं संप्रभु शिल्प लेज़र सक्रिय'}
          </span>
          <span className="text-amber-500/60">•</span>
          <span className="text-slate-400 hidden sm:inline">
            Supabase Authentication • PostgreSQL Database • WebCrypto Verification
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-300">
          <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono">
            {totalProductsCount} {language === 'en' ? 'Craft Passports Minted' : 'पासपोर्ट जारी'}
          </span>
          <span className="hidden md:inline text-emerald-400 font-mono">
            SHA-256 Ledger: ONLINE
          </span>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo & Name */}
          <div 
            onClick={() => setCurrentTab('verify')}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 p-0.5 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform duration-200">
              <div className="w-full h-full bg-[#0B0D12] rounded-[10px] flex items-center justify-center">
                <Fingerprint className="w-7 h-7 text-amber-400 group-hover:text-amber-300 transition-colors" />
              </div>
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#0B0D12]" />
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold tracking-tight font-heritage text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500">
                  {t.brandName}
                </span>
                <span className="text-sm font-semibold text-amber-500/80 font-sans tracking-wide">
                  ({t.brandHindi})
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold tracking-widest uppercase bg-amber-400/10 border border-amber-400/30 text-amber-400 rounded">
                  v2.6 GI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-1 max-w-md hidden md:block">
                {t.brandTagline}
              </p>
            </div>
          </div>

          {/* Action Buttons: Language Toggle & Demo Reset */}
          <div className="flex items-center gap-2.5">
            <AuthPanel />
            {/* Language Switcher */}
            <div className="flex items-center bg-[#151922] p-1 rounded-lg border border-[#2A2F3D]">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded transition-all ${
                  language === 'en'
                    ? 'bg-amber-500 text-black shadow-sm font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Switch to English"
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-2.5 py-1 text-xs font-semibold rounded transition-all ${
                  language === 'hi'
                    ? 'bg-amber-500 text-black shadow-sm font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="हिंदी में बदलें"
              >
                हिंदी
              </button>
            </div>

            {/* Reset Demo State Button */}
            <button
              onClick={onResetDemo}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#151922] hover:bg-[#1C2230] border border-[#2A2F3D] hover:border-amber-500/40 text-xs font-medium text-slate-300 hover:text-amber-400 transition-all duration-150 active:scale-95 shadow-sm"
              title={language === 'en' ? 'Restore initial demo state' : 'आरंभिक डेमो स्थिति रीसेट करें'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.common.resetDemo}</span>
            </button>
          </div>
        </div>

        {/* 4 Module Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-2 border-t border-[#2A2F3D]/60 pt-2 pb-2 overflow-x-auto no-scrollbar">
          {/* Tab 1: Verify */}
          <button
            onClick={() => setCurrentTab('verify')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              currentTab === 'verify'
                ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-300 border border-amber-500/40 shadow-md shadow-amber-500/5'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#151922]/70 border border-transparent'
            }`}
          >
            <ShieldCheck className={`w-4 h-4 ${currentTab === 'verify' ? 'text-amber-400' : 'text-slate-400'}`} />
            <span>{t.tabs.verify}</span>
            <span className="hidden 2xl:inline text-[11px] font-normal text-slate-500">
              ({t.tabs.verifyDesc})
            </span>
          </button>

          {/* Tab 2: Artisan Studio */}
          <button
            onClick={() => setCurrentTab('studio')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              currentTab === 'studio'
                ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-300 border border-amber-500/40 shadow-md shadow-amber-500/5'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#151922]/70 border border-transparent'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${currentTab === 'studio' ? 'text-amber-400' : 'text-slate-400'}`} />
            <span>{t.tabs.studio}</span>
            <span className="hidden 2xl:inline text-[11px] font-normal text-slate-500">
              ({t.tabs.studioDesc})
            </span>
          </button>

          {/* Tab 3: Forensic Lab */}
          <button
            onClick={() => setCurrentTab('forensics')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              currentTab === 'forensics'
                ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-300 border border-amber-500/40 shadow-md shadow-amber-500/5'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#151922]/70 border border-transparent'
            }`}
          >
            <Cpu className={`w-4 h-4 ${currentTab === 'forensics' ? 'text-amber-400' : 'text-slate-400'}`} />
            <span>{t.tabs.forensics}</span>
            <span className="hidden 2xl:inline text-[11px] font-normal text-slate-500">
              ({t.tabs.forensicsDesc})
            </span>
          </button>

          {/* Tab 4: Jury Impact & Pitch */}
          <button
            onClick={() => setCurrentTab('impact')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              currentTab === 'impact'
                ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-300 border border-amber-500/40 shadow-md shadow-amber-500/5'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#151922]/70 border border-transparent'
            }`}
          >
            <Award className={`w-4 h-4 ${currentTab === 'impact' ? 'text-amber-400' : 'text-slate-400'}`} />
            <span>{t.tabs.impact}</span>
            <span className="hidden 2xl:inline text-[11px] font-normal text-slate-500">
              ({t.tabs.impactDesc})
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
};
