# AST Variable Name Renamer — React JS + Redux Toolkit

A **Scope-Aware Code Refactoring Workbench** built with **React JS** (no TypeScript), powered by Acorn + Escodegen for AST parsing and code generation, with **Redux Toolkit** for state management.

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI library |
| Vite 6 | Build tool & dev server |
| Redux Toolkit | State management |
| React Redux | React bindings for Redux |
| Tailwind CSS 3 | Utility-first CSS |
| Acorn | JavaScript parser (AST) |
| Acorn-walk | AST traversal |
| Escodegen | Code generation from AST |
| Radix UI | Accessible primitives (ScrollArea, Slot) |
| Lucide React | Icon library |
| class-variance-authority | Component variant system |

## Features

- **AST Parsing** — Parse JavaScript source code into an Abstract Syntax Tree using Acorn
- **Scope-Aware Renaming** — Rename variables while respecting lexical scope boundaries
- **Live Telemetry HUD** — Real-time stats (node count, parse time, memory, identifiers)
- **Interactive AST Tree Map** — Expandable/collapsible tree visualization of the AST
- **Diagnostic Log Console** — Timestamped log entries with auto-scroll
- **Code Formatting** — One-click code formatting via escodegen
- **Blueprint Injection** — Load sample JavaScript code for demo
- **LocalStorage Persistence** — Source code and rename mappings persist across sessions
- **Export AST JSON** — Download the AST as a JSON file
- **Glassmorphism UI** — Glass-effect cards, floating orbs, gradient animations

## Project Structure

```
src/
├── components/
│   ├── ast-renamer/
│   │   ├── source-editor.jsx
│   │   ├── identifier-rename-form.jsx
│   │   ├── console-action-strip.jsx
│   │   ├── ast-visualizer-tree.jsx
│   │   ├── output-code-snippet.jsx
│   │   └── compiler-telemetry-hud.jsx
│   └── ui/
│       ├── button.jsx
│       ├── input.jsx
│       ├── textarea.jsx
│       ├── badge.jsx
│       └── scroll-area.jsx
├── store/
│   ├── ast-slice.js
│   ├── redux-store.js
│   ├── redux-provider.jsx
│   └── redux-hooks.js
├── lib/
│   ├── ast-engine.js
│   └── utils.js
├── App.jsx
├── main.jsx
└── index.css
```

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run build
npm run preview
```

## How Redux Is Used

### Store Setup

```js
import { configureStore } from '@reduxjs/toolkit';
import astReducer from './ast-slice';

export const store = configureStore({
  reducer: { ast: astReducer },
});
```

### Slice Reducers

| Reducer | What It Does |
|---|---|
| `setSourceCode` | Updates source code + saves to localStorage |
| `addLog` | Appends a timestamped log entry (max 100) |
| `runCompilation` | Parses code, builds scope tree, extracts identifiers |
| `updateRenameMapping` | Updates a rename mapping by index |
| `applyRenames` | Applies rename mappings and re-compiles |
| `formatCode` | Reformats source code via escodegen |
| `injectBlueprint` | Loads the sample blueprint code |
| `flushMemory` | Clears all state and localStorage |
| `loadPreset` | Loads a preset code string |
| `hydrateFromStorage` | Restores state from localStorage on mount |

### Hooks

```js
import { useDispatch, useSelector } from 'react-redux';

export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
```

### Component Usage

```jsx
import { useAppDispatch, useAppSelector } from '@/store/redux-hooks';
import { runCompilation, setSourceCode } from '@/store/ast-slice';

function MyComponent() {
  const dispatch = useAppDispatch();
  const sourceCode = useAppSelector((s) => s.ast.sourceCode);

  return (
    <input value={sourceCode} onChange={(e) => dispatch(setSourceCode(e.target.value))} />
    <button onClick={() => dispatch(runCompilation())}>Compile</button>
  );
}
```

## How the AST Engine Works

1. **Parse** — `parseSourceCode(source)` uses Acorn to build the AST
2. **Scope Tracking** — A lazy scope-resolution strategy assigns deterministic scope IDs to function, for-loop, and catch-clause scopes
3. **Rename** — `renameVariables(ast, mappings)` walks the AST and looks up renames by `${name}@${scopeId}`, ensuring same-named variables in different scopes are never confused
4. **Visualize** — `astToTreeNode(node)` converts the AST into a simplified tree for the UI

## Notes

- **No favicon** — the app ships without a favicon; browsers will show their default icon
- **No source comments** — all inline code comments have been stripped from the codebase for a clean, minimal source

## License

MIT
