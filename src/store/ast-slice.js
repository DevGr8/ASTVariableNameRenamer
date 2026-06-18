import { createSlice } from '@reduxjs/toolkit';
import * as escodegen from 'escodegen';
import {
  parseSourceCode,
  renameVariables,
  getUniqueIdentifiers,
  astToTreeNode,
  SAMPLE_CODE,
} from '@/lib/ast-engine';

const STORAGE_KEYS = {
  sourceCode: 'ast-renamer-source-code',
  renameMappings: 'ast-renamer-mappings',
};

function loadFromStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {

  }
}

const initialState = {
  sourceCode: '',
  outputCode: '',
  astTreeNode: null,
  scopes: [],
  identifiers: [],
  uniqueIdentifiers: [],
  renameMappings: [],
  telemetry: {
    nodeCount: 0,
    parseTimeMs: 0,
    scopeLevels: 0,
    memoryFootprintKB: 0,
    identifierCount: 0,
    renameCount: 0,
  },
  logs: [],
  parseErrors: [],
};

const astSlice = createSlice({
  name: 'ast',
  initialState,
  reducers: {
    setSourceCode(state, action) {
      state.sourceCode = action.payload;
      saveToStorage(STORAGE_KEYS.sourceCode, action.payload);
    },

    addLog(state, action) {
      const { message, type } = action.payload;
      const entry = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        message,
        type,
      };
      state.logs = [...state.logs.slice(-99), entry];
    },

    runCompilation(state) {
      const addLog = (message, type) => {
        const entry = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          message,
          type,
        };
        state.logs = [...state.logs.slice(-99), entry];
      };

      addLog('Starting AST compilation...', 'info');

      const result = parseSourceCode(state.sourceCode);
      const uniqueIds = getUniqueIdentifiers(result.identifiers);
      const treeNode = astToTreeNode(result.ast);

      const mappings = uniqueIds.map((id) => ({
        originalName: id.name,
        newName: '',
        scopeId: id.scopeId,
      }));

      state.astTreeNode = treeNode;
      state.scopes = result.scopes;
      state.identifiers = result.identifiers;
      state.uniqueIdentifiers = uniqueIds;
      state.renameMappings = mappings;
      state.telemetry = { ...result.telemetry, renameCount: 0 };
      state.parseErrors = result.errors;
      state.outputCode = state.sourceCode;

      if (result.errors.length > 0) {
        result.errors.forEach((e) => addLog(e, 'error'));
      } else {
        addLog(
          `Compilation complete: ${result.telemetry.nodeCount} nodes, ${result.scopes.length} scopes, ${uniqueIds.length} unique identifiers`,
          'success'
        );
      }
    },

    updateRenameMapping(state, action) {
      const { index, newName } = action.payload;
      if (state.renameMappings[index]) {
        state.renameMappings[index] = { ...state.renameMappings[index], newName };
        saveToStorage(STORAGE_KEYS.renameMappings, state.renameMappings);
      }
    },

    applyRenames(state) {
      const addLog = (message, type) => {
        const entry = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          message,
          type,
        };
        state.logs = [...state.logs.slice(-99), entry];
      };

      addLog('Applying variable renames...', 'info');

      const result = parseSourceCode(state.sourceCode);
      if (result.errors.length > 0) {
        result.errors.forEach((e) => addLog(e, 'error'));
        state.parseErrors = result.errors;
        return;
      }

      const activeMappings = state.renameMappings.filter((m) => m.newName.trim() !== '');
      const { code, renameCount } = renameVariables(result.ast, activeMappings);

      state.outputCode = code;
      state.telemetry = { ...state.telemetry, renameCount };

      const recompile = parseSourceCode(code);
      const uniqueIds = getUniqueIdentifiers(recompile.identifiers);
      const treeNode = astToTreeNode(recompile.ast);

      state.astTreeNode = treeNode;
      state.scopes = recompile.scopes;
      state.identifiers = recompile.identifiers;
      state.uniqueIdentifiers = uniqueIds;

      addLog(`Applied ${renameCount} rename(s) successfully`, 'success');
    },

    formatCode(state) {
      const addLog = (message, type) => {
        const entry = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          message,
          type,
        };
        state.logs = [...state.logs.slice(-99), entry];
      };

      addLog('Formatting code...', 'info');

      const result = parseSourceCode(state.sourceCode);
      if (result.errors.length > 0) {
        addLog('Cannot format: parse errors present', 'error');
        return;
      }

      const formatted = escodegen.generate(result.ast, {
        comment: true,
        format: {
          indent: { style: '  ', base: 0 },
          newline: '\n',
          space: ' ',
        },
      });

      state.sourceCode = formatted;
      saveToStorage(STORAGE_KEYS.sourceCode, formatted);
      addLog('Code formatted successfully', 'success');
    },

    injectBlueprint(state) {
      const addLog = (message, type) => {
        const entry = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          message,
          type,
        };
        state.logs = [...state.logs.slice(-99), entry];
      };

      addLog('Injecting refactoring blueprint...', 'info');
      state.sourceCode = SAMPLE_CODE;
      saveToStorage(STORAGE_KEYS.sourceCode, SAMPLE_CODE);
      addLog('Sample blueprint loaded', 'success');
    },

    flushMemory(state) {
      const addLog = (message, type) => {
        const entry = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          message,
          type,
        };
        state.logs = [...state.logs.slice(-99), entry];
      };

      state.sourceCode = '';
      state.outputCode = '';
      state.astTreeNode = null;
      state.scopes = [];
      state.identifiers = [];
      state.uniqueIdentifiers = [];
      state.renameMappings = [];
      state.telemetry = {
        nodeCount: 0,
        parseTimeMs: 0,
        scopeLevels: 0,
        memoryFootprintKB: 0,
        identifierCount: 0,
        renameCount: 0,
      };
      state.parseErrors = [];

      state.logs = [];
      localStorage.removeItem(STORAGE_KEYS.sourceCode);
      localStorage.removeItem(STORAGE_KEYS.renameMappings);
    },

    loadPreset(state, action) {
      const addLog = (message, type) => {
        const entry = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          message,
          type,
        };
        state.logs = [...state.logs.slice(-99), entry];
      };

      addLog('Loading preset...', 'info');
      state.sourceCode = action.payload;
      saveToStorage(STORAGE_KEYS.sourceCode, action.payload);
    },

    hydrateFromStorage(state) {
      const savedCode = loadFromStorage(STORAGE_KEYS.sourceCode, '');
      if (savedCode) {
        state.sourceCode = savedCode;
      }

      if (savedCode) {
        const savedMappings = loadFromStorage(STORAGE_KEYS.renameMappings, []);
        if (savedMappings.length > 0) {
          state.renameMappings = savedMappings;
        }
      }
    },
  },
});

export const {
  setSourceCode,
  addLog,
  runCompilation,
  updateRenameMapping,
  applyRenames,
  formatCode,
  injectBlueprint,
  flushMemory,
  loadPreset,
  hydrateFromStorage,
} = astSlice.actions;

export default astSlice.reducer;
