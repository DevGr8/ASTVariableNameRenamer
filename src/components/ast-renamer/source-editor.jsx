import { useAppDispatch, useAppSelector } from '@/store/redux-hooks';
import { setSourceCode } from '@/store/ast-slice';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

export function SourceEditorInputStrip() {
  const dispatch = useAppDispatch();
  const sourceCode = useAppSelector((s) => s.ast.sourceCode);
  const parseErrors = useAppSelector((s) => s.ast.parseErrors);

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex items-center justify-between">
        <label
          className="text-sm font-semibold tracking-wide uppercase text-slate-400"
        >
          Source Code Input
        </label>
        {parseErrors.length > 0 && (
          <Badge variant="destructive" className="text-xs animate-pulse">
            {parseErrors.length} Error{parseErrors.length > 1 ? 's' : ''}
          </Badge>
        )}
      </div>
      <Textarea
        value={sourceCode}
        onChange={(e) => dispatch(setSourceCode(e.target.value))}
        placeholder="Paste your JavaScript code here..."
        className="flex-1 min-h-[200px] resize-none font-mono text-sm bg-black/30 text-emerald-400 border-white/10 focus:border-emerald-500/40 focus:ring-emerald-500/20 transition-all duration-300 placeholder:text-slate-700"
        style={{
          fontFamily: "'Courier New', Courier, monospace",
          fontSize: '12pt',
          lineHeight: '1.5',
        }}
        spellCheck={false}
      />
      {parseErrors.length > 0 && (
        <div className="max-h-24 overflow-y-auto rounded-lg border border-red-500/20 bg-red-950/20 backdrop-blur-sm p-2 animate-slide-up">
          {parseErrors.map((err, i) => (
            <p key={i} className="text-red-400">
              {err}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
