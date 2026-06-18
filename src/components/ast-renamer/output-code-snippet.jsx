import { useAppSelector } from '@/store/redux-hooks';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

export function OutputCodeSnippet() {
  const outputCode = useAppSelector((s) => s.ast.outputCode);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = outputCode;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold tracking-wide uppercase text-slate-400">Output Code</label>
        <Button onClick={handleCopy} variant="outline" size="sm"
          className="gap-1.5 h-7 glow-btn border-white/10 hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-400 transition-all duration-300"
          disabled={!outputCode}>
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Transformed Code'}
        </Button>
      </div>
      <pre className="flex-1 min-h-[180px] max-h-[360px] overflow-auto rounded-xl border border-white/10 bg-black/30 backdrop-blur-sm p-3 text-emerald-400 whitespace-pre-wrap break-words transition-all duration-300 focus-within:border-emerald-500/30 glass-scroll"
        style={{ fontFamily: "'Courier New', Courier, monospace", fontSize: '12pt', lineHeight: '1.5' }}>
        {outputCode || <span className="text-slate-700 italic">Output will appear here after compilation and renaming...</span>}
      </pre>
    </div>
  );
}
