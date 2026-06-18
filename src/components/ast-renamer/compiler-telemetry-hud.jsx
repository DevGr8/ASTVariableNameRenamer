import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/redux-hooks';
import { addLog, loadPreset } from '@/store/ast-slice';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Download, Upload, Info, CheckCircle2, AlertTriangle, XCircle, Activity, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

function StatCard({ label, value, unit, accent }) {
  const accentColor = accent || 'emerald';
  return (
    <div key={`${label}-${value}`} className="glass-stat flex flex-col items-center p-3 min-w-[120px] animate-stat-pulse group">
      <span className="text-slate-500 uppercase tracking-wider mb-1 group-hover:text-slate-400 transition-colors">{label}</span>
      <span className={`font-mono font-bold text-lg ${
          accentColor === 'emerald' ? 'text-emerald-400' : accentColor === 'sky' ? 'text-sky-400' :
          accentColor === 'amber' ? 'text-amber-400' : accentColor === 'purple' ? 'text-purple-400' :
          accentColor === 'rose' ? 'text-rose-400' : 'text-cyan-400'}`}
        style={{ fontFamily: "'Courier New', monospace", fontSize: '16pt' }}>{value}</span>
      {unit && <span className="text-slate-600 mt-0.5">{unit}</span>}
    </div>
  );
}

function LogEntryItem({ entry, index }) {
  const iconMap = {
    info: <Info className="h-3.5 w-3.5 text-sky-400 shrink-0" />,
    success: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />,
    warning: <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />,
    error: <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />,
  };
  const time = new Date(entry.timestamp).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-white/[0.03] transition-all duration-300 animate-log-slide"
      style={{ animationDelay: `${index * 30}ms` }}>
      <span className="text-slate-600 font-mono shrink-0 text-[11px] w-16 tabular-nums">{time}</span>
      {iconMap[entry.type]}
      <span className="text-slate-300 leading-snug">{entry.message}</span>
    </div>
  );
}

export function CompilerTelemetryHUD() {
  const dispatch = useAppDispatch();
  const telemetry = useAppSelector((s) => s.ast.telemetry);
  const logs = useAppSelector((s) => s.ast.logs);
  const scopes = useAppSelector((s) => s.ast.scopes);
  const astTreeNode = useAppSelector((s) => s.ast.astTreeNode);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) requestAnimationFrame(() => { viewport.scrollTop = viewport.scrollHeight; });
    }
  }, [logs.length]);

  const handleExportJson = () => {
    const json = JSON.stringify(astTreeNode, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ast-blueprint.json'; a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadPreset = () => {
    const preset = `// Preset: Basic Function Example
function greet(name) {
  let message = "Hello, " + name;
  return message;
}

let result = greet("World");
console.log(result);`;
    dispatch(loadPreset(preset));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 flex-1 overflow-x-auto pb-1">
          <StatCard label="AST Nodes" value={telemetry.nodeCount} accent="emerald" />
          <StatCard label="Parse Time" value={telemetry.parseTimeMs} unit="ms" accent="sky" />
          <StatCard label="Scope Levels" value={telemetry.scopeLevels} accent="amber" />
          <StatCard label="Memory" value={telemetry.memoryFootprintKB} unit="KB" accent="purple" />
          <StatCard label="Identifiers" value={telemetry.identifierCount} accent="rose" />
          <StatCard label="Renames" value={telemetry.renameCount} accent="cyan" />
        </div>
        <div className="flex gap-2 shrink-0">
          <Button onClick={handleExportJson} variant="outline" size="sm"
            className="gap-1.5 h-8 glow-btn border-white/10 hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-400">
            <Download className="h-3.5 w-3.5" /> Export AST JSON
          </Button>
          <Button onClick={handleLoadPreset} variant="outline" size="sm"
            className="gap-1.5 h-8 glow-btn border-white/10 hover:border-sky-500/30 hover:bg-sky-500/10 hover:text-sky-400">
            <Upload className="h-3.5 w-3.5" /> Load JS Presets
          </Button>
        </div>
      </div>

      {scopes.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {scopes.map((scope) => (
            <Badge key={scope.id} variant="outline" className="text-[10px] gap-1 border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-colors">
              <span className="text-emerald-400">{scope.type}</span>
              {scope.name && <span className="text-slate-500">::{scope.name}</span>}
              {scope.variables.length > 0 && <span className="text-amber-400">({scope.variables.length} vars)</span>}
            </Badge>
          ))}
        </div>
      )}

      <div className="glass-inner animate-border-glow rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 border-b border-white/5 flex items-center gap-2 bg-white/[0.02]">
          <div className="relative">
            <Activity className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
            <div className="absolute inset-0 h-3.5 w-3.5 rounded-full bg-emerald-400/20 animate-ping" />
          </div>
          <span className="text-slate-400 uppercase tracking-wider shrink-0 font-medium">Compiler Diagnostics</span>
          <span className="text-white/10">|</span>
          <span className="text-slate-600 font-mono tabular-nums text-[11px]">{logs.length} entries</span>
          {logs.length > 0 && (<><span className="text-white/10">|</span><Sparkles className="h-3 w-3 text-amber-500/50" /><span className="text-slate-600 font-mono text-[10px]">Live</span></>)}
        </div>
        <div ref={scrollRef}>
          <ScrollArea className="h-[220px]">
            <div className="p-3 space-y-0.5">
              {logs.length === 0 ? (
                <div className="flex items-center gap-2 py-6 justify-center">
                  <Activity className="h-3 w-3 text-slate-700 animate-pulse" />
                  <p className="text-slate-600 italic">
                    Awaiting compilation — run a parse to see live diagnostics.
                  </p>
                </div>
              ) : logs.map((entry, i) => <LogEntryItem key={entry.id} entry={entry} index={i} />)}
            </div>
          </ScrollArea>
        </div>
        <div className="px-4 py-1.5 border-t border-white/5 flex items-center justify-between text-[10px] bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <span className="text-slate-600 font-mono tabular-nums">{logs.length} entries</span>
            <span className="text-white/10">|</span>
            <span className="text-red-400/60 font-mono">{logs.filter((l) => l.type === 'error').length} errors</span>
            <span className="text-amber-400/60 font-mono">{logs.filter((l) => l.type === 'warning').length} warnings</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-white/10">|</span>
            <span className="text-slate-600 font-mono">Last: {logs.length > 0 ? new Date(logs[logs.length - 1].timestamp).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
