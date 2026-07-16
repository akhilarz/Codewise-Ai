import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');
code = code.replace("        )}\n          </p>\n        </div>\n      </div>\n      {/* Footnote & Sign Out */}", 
`        )}
        
        {/* Sync Controls */}
        <div className="p-4 bg-[#112240] border-b border-[#1E3A5F]">
          <button
            onClick={onManualSync}
            disabled={isSyncing}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-xs font-bold text-blue-100 bg-[#2B6CB0] hover:bg-[#3182CE] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={\`w-3.5 h-3.5 \${isSyncing ? 'animate-spin' : ''}\`} />
            <span>{isSyncing ? 'SYNCING CLOUD...' : 'FORCE CLOUD SYNC'}</span>
          </button>
          <p className="text-center text-[9px] text-slate-500 mt-2 font-mono">
            Requires active Network state.
          </p>
        </div>
      </div>
      {/* Footnote & Sign Out */}`);
fs.writeFileSync('src/components/Sidebar.tsx', code);
