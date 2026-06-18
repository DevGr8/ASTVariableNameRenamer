import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/redux-hooks';
import { addLog, hydrateFromStorage } from '@/store/ast-slice';
import { SourceEditorInputStrip } from '@/components/ast-renamer/source-editor';
import { IdentifierRenameForm } from '@/components/ast-renamer/identifier-rename-form';
import { ConsoleActionStrip } from '@/components/ast-renamer/console-action-strip';
import { AstVisualizerTreeMap } from '@/components/ast-renamer/ast-visualizer-tree';
import { OutputCodeSnippet } from '@/components/ast-renamer/output-code-snippet';
import { CompilerTelemetryHUD } from '@/components/ast-renamer/compiler-telemetry-hud';
import { Code2, Cpu, Activity, Sparkles, Zap } from 'lucide-react';

export default function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(hydrateFromStorage());
    dispatch(addLog({ message: 'AST Variable Name Renamer initialized', type: 'info' }));
    dispatch(addLog({ message: 'Ready to parse JavaScript source code', type: 'info' }));
  }, [dispatch]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0e1a] relative overflow-hidden">
      <div className="orb-emerald" style={{ top: '10%', left: '5%' }} />
      <div className="orb-sky" style={{ top: '50%', right: '5%' }} />
      <div className="orb-purple" style={{ bottom: '10%', left: '30%' }} />

      <header className="relative z-10 border-b border-white/5 bg-gradient-to-r from-[#0a0e1a]/90 via-[#0f172a]/80 to-[#0a0e1a]/90 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 shadow-lg shadow-emerald-500/20">
              <Code2 className="h-5 w-5 text-white" />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 animate-glow-pulse opacity-50" />
            </div>
            <div>
              <h1 className="font-bold tracking-tight leading-tight gradient-text">
                AST Variable Name Renamer
              </h1>
              <p className="text-slate-500 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-emerald-500" /> Scope-Aware Code Refactoring Workbench
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-slate-500 glass-inner px-3 py-1.5 rounded-full">
              <Cpu className="h-3.5 w-3.5 text-sky-400" /> Client-Side Only
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 glass-inner px-3 py-1.5 rounded-full">
              <Zap className="h-3.5 w-3.5 text-amber-400" /> Zero Server Latency
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-[1600px] mx-auto w-full px-4 py-4 space-y-4">
        <div className="glass-card animate-slide-up p-5" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/20">
              <Cpu className="h-4 w-4 text-emerald-400" />
            </div>
            <h2 className="gradient-text font-bold tracking-wide">
              Compilation Console &amp; Identifier Mapping Panel
            </h2>
          </div>
          <ConsoleActionStrip />
          <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-4" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SourceEditorInputStrip />
            <IdentifierRenameForm />
          </div>
        </div>

        <div className="glass-card animate-slide-up p-5" style={{ animationDelay: '0.25s' }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/20">
              <Code2 className="h-4 w-4 text-amber-400" />
            </div>
            <h2 className="font-bold tracking-wide bg-gradient-to-r from-amber-400 via-orange-400 to-amber-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-header-gradient">
              Interactive AST Tree Map &amp; Output Workspace
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AstVisualizerTreeMap />
            <OutputCodeSnippet />
          </div>
        </div>

        <div className="glass-card animate-slide-up p-5" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500/20 to-purple-500/20 border border-sky-500/20">
              <Activity className="h-4 w-4 text-sky-400" />
            </div>
            <h2 className="font-bold tracking-wide bg-gradient-to-r from-sky-400 via-purple-400 to-sky-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-header-gradient">
              System Telemetry &amp; Compiler Diagnostic HUD
            </h2>
          </div>
          <CompilerTelemetryHUD />
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/5 bg-[#0a0e1a]/80 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <p className="text-slate-600">
            AST Variable Name Renamer &mdash; React JS + Redux
          </p>
          <p className="text-slate-600">
            Powered by Acorn + Escodegen
          </p>
        </div>
      </footer>
    </div>
  );
}
