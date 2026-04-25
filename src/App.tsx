import React, { useState, useMemo, useEffect } from 'react';
import { Search, Info, Settings, AlertTriangle, Cpu, List, Database, ExternalLink, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Import data
import midCodes from './data/mid_codes.json';
import cidCodes from './data/cid_codes.json';
import fmiCodes from './data/fmi_codes.json';
import eidCodes from './data/eid_codes.json';
import spnCodes from './data/spn_codes.json';
import serviceCodes from './data/service_codes.json';

type CodeType = 'ALL' | 'MID' | 'CID' | 'FMI' | 'EID' | 'SPN' | 'SERVICE';

interface FaultCode {
  code: string;
  description: string;
  type: CodeType;
}

const ITEMS_PER_PAGE = 40;

const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<CodeType>('ALL');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  // Debounce search term to prevent excessive filtering during typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setVisibleCount(ITEMS_PER_PAGE); // Reset pagination on new search
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const allData: FaultCode[] = useMemo(() => [
    ...midCodes.map(c => ({ ...c, type: 'MID' as CodeType })),
    ...cidCodes.map(c => ({ ...c, type: 'CID' as CodeType })),
    ...fmiCodes.map(c => ({ ...c, type: 'FMI' as CodeType })),
    ...eidCodes.map(c => ({ ...c, type: 'EID' as CodeType })),
    ...spnCodes.map(c => ({ ...c, type: 'SPN' as CodeType })),
    ...serviceCodes.map(c => ({ ...c, type: 'SERVICE' as CodeType })),
  ], []);

  const filteredData = useMemo(() => {
    let data = allData;
    if (activeTab !== 'ALL') {
      data = data.filter(item => item.type === activeTab);
    }
    
    if (debouncedSearchTerm.trim() === '') {
      return data;
    }

    const term = debouncedSearchTerm.toLowerCase();
    return data.filter(item => 
      item.code.toLowerCase().includes(term) || 
      item.description.toLowerCase().includes(term)
    );
  }, [debouncedSearchTerm, activeTab, allData]);

  const visibleData = useMemo(() => {
    return filteredData.slice(0, visibleCount);
  }, [filteredData, visibleCount]);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + ITEMS_PER_PAGE);
  };

  const tabs: { id: CodeType; label: string; icon: any }[] = [
    { id: 'ALL', label: 'All Codes', icon: Database },
    { id: 'MID', label: 'MID', icon: Cpu },
    { id: 'CID', label: 'CID', icon: Settings },
    { id: 'FMI', label: 'FMI', icon: Info },
    { id: 'EID', label: 'EID', icon: AlertTriangle },
    { id: 'SPN', label: 'SPN', icon: List },
    { id: 'SERVICE', label: 'Service', icon: ExternalLink },
  ];

  return (
    <div className="min-vh-100 flex flex-col">
      {/* Header */}
      <header className="glass sticky top-0 z-50 p-4 border-b">
        <div className="container flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-lg shadow-lg shadow-primary/20">
              <AlertTriangle className="text-bg-dark" size={24} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              CAT <span className="text-primary">Fault Codes</span>
            </h1>
          </div>
          <div className="hidden md:block text-text-muted text-sm font-medium">
            Search 10,000+ Caterpillar Diagnostic Codes
          </div>
        </div>
      </header>

      <main className="container flex-1 py-8">
        {/* Search Bar Area */}
        <div className="relative mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative"
          >
            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-text-muted">
              <Search size={20} />
            </div>
            <input
              type="text"
              placeholder="Search by code (e.g. 1302) or description..."
              className="w-full bg-bg-card border border-border rounded-2xl py-5 pl-14 pr-6 text-lg focus:outline-none focus:border-primary transition-all shadow-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center md:justify-start">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setVisibleCount(ITEMS_PER_PAGE);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all ${
                activeTab === tab.id 
                  ? 'bg-primary text-bg-dark border-primary font-semibold shadow-lg shadow-primary/20' 
                  : 'bg-glass border-border text-text-muted hover:text-text-main hover:bg-glass/20'
              }`}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Results Info */}
        <div className="mb-6 flex justify-between items-center px-2">
          <span className="text-text-muted">
            Found <span className="text-text-main font-semibold">{filteredData.length}</span> results
            {debouncedSearchTerm && ` for "${debouncedSearchTerm}"`}
          </span>
          <div className="h-px flex-1 mx-6 bg-border hidden sm:block"></div>
        </div>

        {/* Results List */}
        <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {visibleData.map((item, index) => (
            <motion.div
              key={`${item.type}-${item.code}-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.3) }}
              className="bg-bg-card glass rounded-2xl p-6 border border-border hover:border-primary/50 transition-colors group"
            >
              <div className="flex justify-between items-start mb-3">
                <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-bold text-accent uppercase tracking-wider">
                  {item.type}
                </span>
                <span className="text-primary font-bold text-xl group-hover:scale-110 transition-transform">
                  {item.code}
                </span>
              </div>
              <p className="text-text-main leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Load More Button */}
        {filteredData.length > visibleCount && (
          <div className="mt-12 flex justify-center">
            <button
              onClick={handleLoadMore}
              className="flex items-center gap-2 px-8 py-4 bg-bg-card glass border border-border rounded-2xl text-text-main font-semibold hover:border-primary transition-all shadow-lg group"
            >
              <ChevronDown className="group-hover:translate-y-1 transition-transform" size={20} />
              Load More Codes ({filteredData.length - visibleCount} remaining)
            </button>
          </div>
        )}

        {filteredData.length === 0 && (
          <div className="text-center py-20 bg-glass rounded-3xl border border-dashed border-border mt-10">
            <Search className="mx-auto text-text-muted mb-4" size={48} />
            <h3 className="text-xl font-semibold mb-2">No matches found</h3>
            <p className="text-text-muted">Try a different search term or check another category.</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="glass border-t p-8 mt-20">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-text-muted text-sm">
            © 2026 Caterpillar Fault Codes Tool. For reference only.
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-text-muted hover:text-primary transition-colors">Documentation</a>
            <a href="#" className="text-text-muted hover:text-primary transition-colors">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

