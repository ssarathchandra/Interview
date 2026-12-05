import React, { useState } from 'react';
import { Code2, Copy, Check, RotateCcw, Play, Terminal } from 'lucide-react';

export interface LanguageOption {
  id: string;
  label: string;
  extension: string;
  starter: string;
}

export const CODING_LANGUAGES: LanguageOption[] = [
  {
    id: 'javascript',
    label: 'JavaScript (Node / ES6+)',
    extension: 'solution.js',
    starter: `// Write your solution in JavaScript\nfunction solve(input) {\n  // TODO: implement solution\n  return input;\n}\n\nconsole.log(solve("ready"));\n`,
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    extension: 'solution.ts',
    starter: `// Write your solution in TypeScript\nexport function solve<T>(input: T): T {\n  // TODO: implement solution\n  return input;\n}\n`,
  },
  {
    id: 'python',
    label: 'Python 3',
    extension: 'solution.py',
    starter: `# Write your solution in Python 3\ndef solve(data):\n    # TODO: implement solution\n    pass\n\nif __name__ == "__main__":\n    print("Ready")\n`,
  },
  {
    id: 'java',
    label: 'Java',
    extension: 'Solution.java',
    starter: `// Write your solution in Java\nimport java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        // TODO: implement solution\n    }\n}\n`,
  },
  {
    id: 'cpp',
    label: 'C++ (17/20)',
    extension: 'solution.cpp',
    starter: `// Write your solution in C++\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // TODO: implement solution\n    return 0;\n}\n`,
  },
  {
    id: 'c',
    label: 'C',
    extension: 'solution.c',
    starter: `/* Write your solution in C */\n#include <stdio.h>\n\nint main(void) {\n    /* TODO: implement solution */\n    return 0;\n}\n`,
  },
  {
    id: 'csharp',
    label: 'C# (.NET)',
    extension: 'Solution.cs',
    starter: `// Write your solution in C#\nusing System;\n\npublic class Solution {\n    public static void Main(string[] args) {\n        // TODO: implement solution\n    }\n}\n`,
  },
  {
    id: 'go',
    label: 'Go',
    extension: 'main.go',
    starter: `// Write your solution in Go\npackage main\n\nimport "fmt"\n\nfunc main() {\n\t// TODO: implement solution\n\tfmt.Println("Ready")\n}\n`,
  },
  {
    id: 'rust',
    label: 'Rust',
    extension: 'main.rs',
    starter: `// Write your solution in Rust\nfn main() {\n    // TODO: implement solution\n    println!("Ready");\n}\n`,
  },
  {
    id: 'kotlin',
    label: 'Kotlin',
    extension: 'Solution.kt',
    starter: `// Write your solution in Kotlin\nfun main() {\n    // TODO: implement solution\n}\n`,
  },
  {
    id: 'swift',
    label: 'Swift',
    extension: 'Solution.swift',
    starter: `// Write your solution in Swift\nimport Foundation\n\nfunc solve() {\n    // TODO: implement solution\n}\n`,
  },
  {
    id: 'ruby',
    label: 'Ruby',
    extension: 'solution.rb',
    starter: `# Write your solution in Ruby\ndef solve(input)\n  # TODO: implement solution\n  input\nend\n`,
  },
  {
    id: 'php',
    label: 'PHP',
    extension: 'solution.php',
    starter: `<?php\n// Write your solution in PHP\nfunction solve($input) {\n    // TODO: implement solution\n    return $input;\n}\n`,
  },
  {
    id: 'sql',
    label: 'SQL (PostgreSQL / MySQL)',
    extension: 'query.sql',
    starter: `-- Write your SQL query\nSELECT *\nFROM table_name\nWHERE 1 = 1;\n`,
  },
  {
    id: 'scala',
    label: 'Scala',
    extension: 'Solution.scala',
    starter: `// Write your solution in Scala\nobject Solution {\n  def main(args: Array[String]): Unit = {\n    // TODO: implement solution\n  }\n}\n`,
  },
  {
    id: 'dart',
    label: 'Dart',
    extension: 'solution.dart',
    starter: `// Write your solution in Dart\nvoid main() {\n  // TODO: implement solution\n}\n`,
  },
];

interface CodeEditorProps {
  language: string;
  onLanguageChange: (langId: string) => void;
  code: string;
  onChange: (newCode: string) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  language,
  onLanguageChange,
  code,
  onChange,
}) => {
  const [copied, setCopied] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string | null>(null);

  const selectedLang =
    CODING_LANGUAGES.find((l) => l.id === language) || CODING_LANGUAGES[0]!;

  const lineCount = Math.max(12, code.split('\n').length);

  const handleLanguageSelect = (newLangId: string) => {
    const prevLang = CODING_LANGUAGES.find((l) => l.id === language);
    const nextLang = CODING_LANGUAGES.find((l) => l.id === newLangId);
    onLanguageChange(newLangId);
    setConsoleOutput(null);

    // If editor still contains default starter or is empty, swap to the new language's starter
    if (
      nextLang &&
      (!code.trim() || (prevLang && code.trim() === prevLang.starter.trim()))
    ) {
      onChange(nextLang.starter);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${code.slice(0, start)}  ${code.slice(end)}`;
      onChange(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard failures
    }
  };

  const handleReset = () => {
    onChange(selectedLang.starter);
    setConsoleOutput(null);
  };

  const handleRunJS = () => {
    if (language !== 'javascript') return;
    const logs: string[] = [];
    const customConsole = {
      log: (...args: unknown[]) =>
        logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
      error: (...args: unknown[]) =>
        logs.push(`ERR: ${args.map((a) => String(a)).join(' ')}`),
    };
    try {
      const fn = new Function('console', code);
      fn(customConsole);
      setConsoleOutput(logs.length > 0 ? logs.join('\n') : '(Executed cleanly with no console output)');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setConsoleOutput(`Runtime Error: ${message}`);
    }
  };

  return (
    <div className="w-full rounded-2xl border border-slate-300 bg-slate-950 text-slate-100 overflow-hidden shadow-md text-left">
      {/* Editor Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <Code2 className="w-4 h-4 text-indigo-400" />
          <select
            value={language}
            onChange={(e) => handleLanguageSelect(e.target.value)}
            className="bg-slate-800 text-slate-100 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-indigo-500"
          >
            {CODING_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>
          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
            {selectedLang.extension}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {language === 'javascript' && (
            <button
              type="button"
              onClick={handleRunJS}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Run JS</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            title="Reset starter template"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Gutter + Code Area */}
      <div className="flex font-mono text-xs sm:text-sm leading-6 max-h-96 overflow-auto">
        <div
          aria-hidden="true"
          className="select-none py-3 px-3 text-right text-slate-500 bg-slate-900/60 border-r border-slate-800/80 shrink-0"
        >
          {Array.from({ length: lineCount }).map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          rows={Math.max(12, Math.min(20, lineCount))}
          className="flex-1 w-full bg-transparent text-slate-100 p-3 focus:outline-none resize-none whitespace-pre overflow-x-auto"
          placeholder={`Write your ${selectedLang.label} solution here...`}
        />
      </div>

      {/* Console Output (when JS executed) */}
      {consoleOutput !== null && (
        <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 font-mono text-xs space-y-1">
          <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sandbox Output</span>
          </div>
          <pre className="text-emerald-300 whitespace-pre-wrap">{consoleOutput}</pre>
        </div>
      )}
    </div>
  );
};

export default CodeEditor;
