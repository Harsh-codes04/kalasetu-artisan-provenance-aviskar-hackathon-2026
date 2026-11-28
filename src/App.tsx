import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { VerifyPortal } from './components/VerifyPortal';
import { ArtisanStudio } from './components/ArtisanStudio';
import { ForensicLab } from './components/ForensicLab';
import { ImpactDashboard } from './components/ImpactDashboard';
import { SEED_PRODUCTS } from './data/seedProducts';
import { SEED_ARTISANS } from './data/seedArtisans';
import type { 
  ArtisanProduct, 
  ArtisanRecord, 
  ArtisanVerificationStatus, 
  ScanAuditLog, 
  TamperAuditRecord 
} from './types';
import { TRANSLATIONS } from './utils/translations';
import type { Language } from './utils/translations';
import { loadPersistedState, savePersistedState, clearPersistedState } from './utils/storage';
import { initializeSeedSignatures } from './utils/digitalSignatures';
import { CheckCircle2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';

export function App() {
  const [initialState] = useState(() => loadPersistedState());
  const [currentTab, setCurrentTab] = useState<'verify' | 'studio' | 'forensics' | 'impact'>('verify');
  const [language, setLanguage] = useState<Language>('en');

  // State
  const [products, setProducts] = useState<ArtisanProduct[]>(initialState.products);
  const [artisans, setArtisans] = useState<ArtisanRecord[]>(initialState.artisans);
  const [selectedProduct, setSelectedProduct] = useState<ArtisanProduct>(initialState.selectedProduct);
  const [auditLogs, setAuditLogs] = useState<TamperAuditRecord[]>(initialState.auditLogs);
  const [scanAuditLogs, setScanAuditLogs] = useState<ScanAuditLog[]>(initialState.scanAuditLogs);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = TRANSLATIONS[language];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Auto-sync state to localStorage for persistence
  useEffect(() => {
    savePersistedState(products, artisans, selectedProduct.id, auditLogs, scanAuditLogs);
  }, [products, artisans, selectedProduct.id, auditLogs, scanAuditLogs]);

  // Public Verification URL Hash Routing (e.g. #/verify/KS-VNS-2026-001)
  const handleHashChange = useCallback(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash.startsWith('#/verify/') || hash.startsWith('#verify/')) {
      const passportId = hash.replace(/^#\/?verify\/?/, '').trim();
      if (passportId) {
        const found = products.find(
          (p) => p.id.toUpperCase() === passportId.toUpperCase()
        );
        if (found) {
          setSelectedProduct(found);
          setCurrentTab('verify');
          showToast(`Loaded Passport: ${found.id}`);
        }
      }
    }
  }, [products]);

  useEffect(() => {
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [handleHashChange]);

  // Initialize and verify authentic browser signatures on mount
  useEffect(() => {
    let isCancelled = false;
    initializeSeedSignatures(products).then((signedProducts) => {
      if (!isCancelled && signedProducts !== products) {
        setProducts(signedProducts);
        setSelectedProduct((curr) => {
          const matched = signedProducts.find((p) => p.id === curr.id);
          return matched || curr;
        });
      }
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  // Reset Demo handler: Clears storage & restores initial seed dataset cleanly
  const handleResetDemo = async () => {
    clearPersistedState();
    const freshProducts: ArtisanProduct[] = JSON.parse(JSON.stringify(SEED_PRODUCTS));
    const freshArtisans: ArtisanRecord[] = JSON.parse(JSON.stringify(SEED_ARTISANS));
    
    // Ensure all fresh seed products have verified browser WebCrypto signatures
    const signedProducts = await initializeSeedSignatures(freshProducts);

    setProducts(signedProducts);
    setArtisans(freshArtisans);
    setSelectedProduct(signedProducts[0]);
    setAuditLogs([]);
    setScanAuditLogs([]);
    if (window.location.hash) {
      window.location.hash = '';
    }
    showToast(t.common.resetToast);
  };

  // Mint new craft handler
  const handleMintProduct = (newProduct: ArtisanProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`${newProduct.name} ${t.common.mintSuccess}`);
  };

  // View minted passport in verify tab
  const handleViewPassport = (product: ArtisanProduct) => {
    setSelectedProduct(product);
    setCurrentTab('verify');
  };

  // Update existing product state (e.g., direct tips or alterations)
  const handleUpdateProduct = (updated: ArtisanProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  // Register new artisan
  const handleRegisterArtisan = (newArtisan: ArtisanRecord) => {
    setArtisans((prev) => [newArtisan, ...prev]);
    showToast(`Artisan Application Submitted: ${newArtisan.fullName}`);
  };

  // Update artisan verification status (Admin Desk)
  const handleUpdateArtisanStatus = async (
    artisanId: string, 
    status: ArtisanVerificationStatus, 
    reason?: string
  ) => {
    setArtisans((prev) =>
      prev.map((a) => {
        if (a.id === artisanId) {
          return {
            ...a,
            verificationStatus: status,
            statusReason: reason || `Status set to ${status}`,
            statusUpdatedAt: new Date().toISOString(),
          };
        }
        return a;
      })
    );
    showToast(`Artisan Status Updated: ${status}`);
  };

  // Revoke a passport
  const handleRevokePassport = (productId: string, reason: string) => {
    const updatedProducts = products.map((p) => {
      if (p.id === productId) {
        return {
          ...p,
          isRevoked: true,
          passportStatus: 'REVOKED' as const,
          revocationReason: reason,
          revokedAt: new Date().toISOString(),
        };
      }
      return p;
    });

    setProducts(updatedProducts);

    if (selectedProduct.id === productId) {
      setSelectedProduct((prev) => ({
        ...prev,
        isRevoked: true,
        passportStatus: 'REVOKED',
        revocationReason: reason,
        revokedAt: new Date().toISOString(),
      }));
    }

    setAuditLogs((prev) => [
      {
        id: `audit-revoke-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        productId,
        productName: selectedProduct.name,
        stageNumber: 5,
        stageName: 'Passport Custody & Authority',
        type: 'TAMPER_DETECTED',
        details: `AUTHORITY REVOCATION: ${reason}`,
      },
      ...prev,
    ]);

    showToast(`Passport ${productId} Revoked by Authority`);
  };

  // Reinstate a revoked passport
  const handleReinstatePassport = (productId: string) => {
    const updatedProducts = products.map((p) => {
      if (p.id === productId) {
        return {
          ...p,
          isRevoked: false,
          passportStatus: 'VERIFIED' as const,
          revocationReason: undefined,
          revokedAt: undefined,
        };
      }
      return p;
    });

    setProducts(updatedProducts);

    if (selectedProduct.id === productId) {
      setSelectedProduct((prev) => ({
        ...prev,
        isRevoked: false,
        passportStatus: 'VERIFIED',
        revocationReason: undefined,
        revokedAt: undefined,
      }));
    }

    setAuditLogs((prev) => [
      {
        id: `audit-reinstate-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        productId,
        productName: selectedProduct.name,
        stageNumber: 5,
        stageName: 'Passport Custody & Authority',
        type: 'CHAIN_RESTORED',
        details: `AUTHORITY REINSTATEMENT: Passport cleared of suspicion and restored.`,
      },
      ...prev,
    ]);

    showToast(`Passport ${productId} Reinstated`);
  };

  // Add scan telemetry log
  const handleAddScanLog = (log: ScanAuditLog) => {
    setScanAuditLogs((prev) => [log, ...prev]);
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#0B0D12] text-slate-100 flex flex-col selection:bg-amber-500 selection:text-black">
        {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-emerald-600 to-emerald-500 text-black px-4 py-3 rounded-2xl shadow-2xl font-semibold text-xs flex items-center gap-2.5 animate-fade-in border border-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-black shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Navigation */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        language={language}
        setLanguage={setLanguage}
        onResetDemo={handleResetDemo}
        totalProductsCount={products.length}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {currentTab === 'verify' && (
          <VerifyPortal
            products={products}
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            onUpdateProduct={handleUpdateProduct}
            onRevokePassport={handleRevokePassport}
            onReinstatePassport={handleReinstatePassport}
            auditLogs={auditLogs}
            onAddAuditLog={(record) => setAuditLogs((prev) => [record, ...prev])}
            language={language}
          />
        )}

        {currentTab === 'studio' && (
          <ArtisanStudio
            products={products}
            artisans={artisans}
            onMintProduct={handleMintProduct}
            onViewPassport={handleViewPassport}
            onRegisterArtisan={handleRegisterArtisan}
            onUpdateArtisanStatus={handleUpdateArtisanStatus}
            language={language}
          />
        )}

        {currentTab === 'forensics' && (
          <ForensicLab 
            scanLogs={scanAuditLogs}
            onAddScanLog={handleAddScanLog}
            onRevokePassport={handleRevokePassport}
            language={language} 
          />
        )}

        {currentTab === 'impact' && (
          <ImpactDashboard
            products={products}
            artisans={artisans}
            auditLogs={auditLogs}
            scanLogs={scanAuditLogs}
            language={language}
          />
        )}
      </main>

      {/* Heritage-Tech Footer */}
      <footer className="bg-[#0B0D12] border-t border-[#2A2F3D] py-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-heritage font-bold text-slate-200">KalaSetu (कलासेतु)</span>
            <span>•</span>
            <span>Cryptographic & Anti-AI Provenance for Indian Artisans</span>
            <span>•</span>
            <span className="text-emerald-400 font-mono">ECDSA P-256 WebCrypto</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Problem Statement #1 Solution</span>
            <span>•</span>
            <span className="text-amber-400 font-medium">82%+ Direct to Artisan</span>
          </div>
        </div>
      </footer>
    </div>
  </AuthProvider>
  );
}

export default App;
