
import React from 'react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'analyze', icon: 'fa-magnifying-glass-chart', label: 'Analysis' },
    { id: 'vault', icon: 'fa-vault', label: 'Script Vault' },
    { id: 'inft', icon: 'fa-gem', label: 'INFT Assets' },
    { id: 'da', icon: 'fa-database', label: '0G DA Insights' },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/50 flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent flex items-center gap-2">
          <i className="fa-solid fa-robot"></i> Upsell-GPT
        </h1>
        <p className="text-slate-500 text-xs mt-1 font-mono uppercase tracking-widest">Powered by 0G Labs</p>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === item.id 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <i className={`fa-solid ${item.icon} w-5`}></i>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-3 text-xs text-slate-400">
          <div className="flex justify-between mb-1">
            <span>0G Storage Node</span>
            <span className="text-emerald-500">Online</span>
          </div>
          <div className="flex justify-between">
            <span>TEE Compute</span>
            <span className="text-emerald-500">Isolated</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
