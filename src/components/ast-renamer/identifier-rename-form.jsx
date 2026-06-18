import { useAppDispatch, useAppSelector } from '@/store/redux-hooks';
import { updateRenameMapping } from '@/store/ast-slice';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowRight } from 'lucide-react';

export function IdentifierRenameForm() {
  const dispatch = useAppDispatch();
  const uniqueIdentifiers = useAppSelector((s) => s.ast.uniqueIdentifiers);
  const renameMappings = useAppSelector((s) => s.ast.renameMappings);

  if (uniqueIdentifiers.length === 0) {
    return (
      <div className="flex flex-col gap-2 h-full">
        <label className="text-sm font-semibold tracking-wide uppercase text-slate-400">
          Identifier Rename Mapping
        </label>
        <div className="flex-1 flex items-center justify-center text-slate-600 border border-dashed border-white/10 rounded-xl bg-black/20 backdrop-blur-sm p-4">
          Run &quot;Parse Compilation&quot; to discover identifiers
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold tracking-wide uppercase text-slate-400">
          Identifier Rename Mapping
        </label>
        <Badge variant="secondary" className="text-xs bg-white/[0.05] border-white/10 text-slate-400">
          {uniqueIdentifiers.length} identifier{uniqueIdentifiers.length !== 1 ? 's' : ''}
        </Badge>
      </div>
      <ScrollArea className="flex-1 max-h-[280px] glass-scroll">
        <div className="space-y-1 pr-3">
          <div className="grid grid-cols-[1fr_40px_1fr_100px] gap-2 px-2 py-1 border-b border-white/10 text-slate-600">
            <span>Original</span>
            <span />
            <span>Rename To</span>
            <span>Scope</span>
          </div>
          {uniqueIdentifiers.map((id, index) => (
            <div key={`${id.name}@${id.scopeId}`}
              className="grid grid-cols-[1fr_40px_1fr_100px] gap-2 items-center px-2 py-1.5 rounded-lg hover:bg-white/[0.03] transition-all duration-200 animate-log-slide"
              style={{ animationDelay: `${index * 50}ms` }}>
              <code className="font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2 py-0.5 rounded-md text-sm truncate" style={{ fontSize: '12pt' }}>
                {id.name}
              </code>
              <span className="text-slate-600 flex items-center justify-center">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <Input
                value={renameMappings[index]?.newName || ''}
                onChange={(e) => dispatch(updateRenameMapping({ index, newName: e.target.value }))}
                placeholder="new name"
                className="h-8 font-mono text-sm bg-black/30 border-white/10 focus:border-purple-500/30 focus:ring-purple-500/20 transition-all duration-300 placeholder:text-slate-700"
                style={{ fontFamily: "'Courier New', monospace", fontSize: '12pt' }}
              />
              <Badge variant="outline" className="text-[10px] truncate justify-center border-white/10 bg-white/[0.03] text-slate-500">
                {id.scopeName}
              </Badge>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
