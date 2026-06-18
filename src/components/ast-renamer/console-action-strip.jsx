import { useAppDispatch, useAppSelector } from '@/store/redux-hooks';
import { runCompilation, formatCode, injectBlueprint, flushMemory, applyRenames } from '@/store/ast-slice';
import { Button } from '@/components/ui/button';
import { Play, Code2, FileCode2, Trash2, ArrowRight } from 'lucide-react';

export function ConsoleActionStrip() {
  const dispatch = useAppDispatch();
  const uniqueIdentifiers = useAppSelector((s) => s.ast.uniqueIdentifiers);

  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => dispatch(runCompilation())}
        className="gap-1.5 glow-btn bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all duration-300">
        <Play className="h-4 w-4" /> Run Parser Compilation
      </Button>
      <Button onClick={() => dispatch(applyRenames())} disabled={uniqueIdentifiers.length === 0}
        className="gap-1.5 glow-btn bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 transition-all duration-300 disabled:opacity-40 disabled:shadow-none">
        <ArrowRight className="h-4 w-4" /> Apply Renames
      </Button>
      <Button onClick={() => dispatch(formatCode())} variant="outline"
        className="gap-1.5 glow-btn border-white/10 hover:border-sky-500/30 hover:bg-sky-500/10 hover:text-sky-400 transition-all duration-300">
        <Code2 className="h-4 w-4" /> Format Code Layout
      </Button>
      <Button onClick={() => dispatch(injectBlueprint())} variant="outline"
        className="gap-1.5 glow-btn border-white/10 hover:border-purple-500/30 hover:bg-purple-500/10 hover:text-purple-400 transition-all duration-300">
        <FileCode2 className="h-4 w-4" /> Inject Refactoring Blueprint
      </Button>
      <Button onClick={() => dispatch(flushMemory())} variant="destructive"
        className="gap-1.5 glow-btn shadow-lg shadow-red-500/10 hover:shadow-red-500/20 transition-all duration-300">
        <Trash2 className="h-4 w-4" /> Flush Workbench Memory
      </Button>
    </div>
  );
}
