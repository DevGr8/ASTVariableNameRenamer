import { useAppSelector } from '@/store/redux-hooks';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronRight, ChevronDown, Circle } from 'lucide-react';
import { useState, useCallback } from 'react';

function TreeNode({ node, depth = 0 }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  const nodeType = typeof node.type === 'string' ? node.type : 'Unknown';

  const getNodeColor = (type) => {
    if (typeof type !== 'string') return 'text-slate-400';
    if (type.includes('Declaration') || type.includes('Declarator')) return 'text-emerald-400';
    if (type.includes('Expression')) return 'text-sky-400';
    if (type.includes('Statement')) return 'text-amber-400';
    if (type.includes('Identifier')) return 'text-purple-400';
    if (type.includes('Literal')) return 'text-orange-400';
    if (type.includes('Function')) return 'text-pink-400';
    return 'text-slate-400';
  };

  const getNodeGlow = (type) => {
    if (typeof type !== 'string') return 'hover:bg-white/[0.03]';
    if (type.includes('Declaration') || type.includes('Declarator')) return 'hover:bg-emerald-500/5';
    if (type.includes('Expression')) return 'hover:bg-sky-500/5';
    if (type.includes('Statement')) return 'hover:bg-amber-500/5';
    if (type.includes('Identifier')) return 'hover:bg-purple-500/5';
    if (type.includes('Literal')) return 'hover:bg-orange-500/5';
    if (type.includes('Function')) return 'hover:bg-pink-500/5';
    return 'hover:bg-white/[0.03]';
  };

  const toggleExpand = useCallback(() => setExpanded((prev) => !prev), []);

  return (
    <div>
      <div className={`flex items-center gap-1 py-0.5 px-1 rounded-lg ${getNodeGlow(nodeType)} cursor-pointer select-none transition-all duration-200`}
        style={{ paddingLeft: `${depth * 16 + 4}px` }} onClick={toggleExpand}>
        {hasChildren ? (
          expanded ? <ChevronDown className="h-3.5 w-3.5 text-slate-500 shrink-0 transition-transform duration-200" />
                   : <ChevronRight className="h-3.5 w-3.5 text-slate-500 shrink-0 transition-transform duration-200" />
        ) : <Circle className="h-1.5 w-1.5 text-slate-600 shrink-0" />}
        <span className={`${getNodeColor(nodeType)} font-mono`} style={{ fontSize: '11px' }}>{nodeType}</span>
        {node.label && <span className="text-slate-500 font-mono ml-1 truncate" style={{ fontSize: '11px' }}>&quot;{node.label}&quot;</span>}
        {hasChildren && <span className="text-slate-600 text-[10px] ml-1">({node.children.length})</span>}
      </div>
      {expanded && hasChildren && (
        <div>
          {node.children.map((child, i) => (
            <TreeNode key={`${child.type}-${i}-${depth}`} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AstVisualizerTreeMap() {
  const astTreeNode = useAppSelector((s) => s.ast.astTreeNode);

  if (!astTreeNode) {
    return (
      <div className="flex flex-col gap-2 h-full">
        <label className="text-sm font-semibold tracking-wide uppercase text-slate-400">AST Tree Map</label>
        <div className="flex-1 flex items-center justify-center text-slate-600 border border-dashed border-white/10 rounded-xl bg-black/20 backdrop-blur-sm p-4">
          Compile source code to visualize AST
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 h-full">
      <label className="text-sm font-semibold tracking-wide uppercase text-slate-400">AST Tree Map</label>
      <ScrollArea className="flex-1 max-h-[360px] rounded-xl border border-white/10 bg-black/30 backdrop-blur-sm glass-scroll">
        <div className="p-3"><TreeNode node={astTreeNode} /></div>
      </ScrollArea>
    </div>
  );
}
