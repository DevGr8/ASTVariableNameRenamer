import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
import * as escodegen from 'escodegen';

let scopeCounter = 0;

function resetScopeCounter() {
  scopeCounter = 0;
}

function createScopeId() {
  return `scope_${++scopeCounter}`;
}

function getScopeLabel(scope) {
  if (scope.type === 'program') return 'Global';
  if (scope.name) return `${scope.type}::${scope.name}`;
  return scope.type;
}

const SCOPE_CREATING_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
  'ForStatement',
  'CatchClause',
]);

function getScopeInfoForNode(node) {
  switch (node.type) {
    case 'FunctionDeclaration':
    case 'FunctionExpression':
      return { type: 'function', name: node.id?.name || 'anonymous' };
    case 'ArrowFunctionExpression':
      return { type: 'function', name: 'arrow' };
    case 'ForStatement':
      return { type: 'for', name: 'for-loop' };
    case 'CatchClause':
      return { type: 'catch', name: 'catch' };
    default:
      return null;
  }
}

function isNonVariableIdentifier(node, parent) {
  if (!parent) return false;
  switch (parent.type) {
    case 'MemberExpression':
    case 'OptionalMemberExpression':
      return parent.property === node && !parent.computed;
    case 'Property':
      return parent.key === node && !parent.shorthand && !parent.computed;
    case 'MethodDefinition':
    case 'PropertyDefinition':
      return parent.key === node && !parent.computed;
    case 'LabeledStatement':
      return parent.label === node;
    case 'BreakStatement':
    case 'ContinueStatement':
      return parent.label === node;
    default:
      return false;
  }
}

function resolveScopeLazy(ancestors, context) {
  for (let i = ancestors.length - 1; i >= 0; i--) {
    const ancestor = ancestors[i];
    if (ancestor === context.programScopeNode) {
      return context.programScope;
    }
    const info = getScopeInfoForNode(ancestor);
    if (!info) continue;

    let scope = context.nodeScopeMap.get(ancestor);
    if (!scope) {
      const parent = resolveScopeLazy(ancestors.slice(0, i), context);
      scope = {
        id: createScopeId(),
        type: info.type,
        name: info.name,
        parentId: parent.id,
        depth: parent.depth + 1,
        variables: [],
      };
      context.nodeScopeMap.set(ancestor, scope);
      context.scopes.push(scope);
    }
    return scope;
  }
  return context.programScope;
}

export function parseSourceCode(source) {
  resetScopeCounter();
  const errors = [];
  let ast;
  const startTime = performance.now();

  try {
    const comments = [];
    const tokens = [];
    ast = acorn.parse(source, {
      ecmaVersion: 2022,
      sourceType: 'module',
      locations: true,
      ranges: true,
      onComment: comments,
      onToken: tokens,
    });
    ast.comments = comments;
    ast.tokens = tokens;
    escodegen.attachComments(ast, comments, tokens);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return {
      ast: { type: 'Program', body: [], sourceType: 'module' },
      scopes: [],
      identifiers: [],
      telemetry: {
        nodeCount: 0,
        parseTimeMs: performance.now() - startTime,
        scopeLevels: 0,
        memoryFootprintKB: 0,
        identifierCount: 0,
        renameCount: 0,
      },
      errors: [`Parse Error: ${errorMsg}`],
    };
  }

  const parseTimeMs = performance.now() - startTime;

  const scopes = [];
  const identifiers = [];

  const nodeScopeMap = new WeakMap();

  const programScope = {
    id: createScopeId(),
    type: 'program',
    parentId: null,
    depth: 0,
    variables: [],
  };
  scopes.push(programScope);
  nodeScopeMap.set(ast, programScope);

  const scopeContext = {
    nodeScopeMap,
    scopes,
    programScope,
    programScopeNode: ast,
  };

  const resolveScope = (ancestors) => resolveScopeLazy(ancestors, scopeContext);

  let nodeCount = 0;

  function registerDeclaration(node, scope) {
    if (!scope.variables.includes(node.name)) {
      scope.variables.push(node.name);
    }
    identifiers.push({
      name: node.name,
      scopeId: scope.id,
      scopeName: getScopeLabel(scope),
      nodeId: node.start,
      type: 'declaration',
      line: node.loc?.start?.line,
      column: node.loc?.start?.column,
    });
  }

  function registerReference(node, scope) {
    identifiers.push({
      name: node.name,
      scopeId: scope.id,
      scopeName: getScopeLabel(scope),
      nodeId: node.start,
      type: 'reference',
      line: node.loc?.start?.line,
      column: node.loc?.start?.column,
    });
  }

  try {
    walk.ancestor(ast, {
      VariableDeclarator(node, ancestors) {
        nodeCount++;
        if (node.id?.type === 'Identifier') {
          const scope = resolveScope(ancestors);
          registerDeclaration(node.id, scope);
        }
      },

      FunctionDeclaration(node, ancestors) {
        nodeCount++;
        if (node.id?.type === 'Identifier') {
          const enclosing = resolveScope(ancestors.slice(0, -1));
          registerDeclaration(node.id, enclosing);
        }
        const funcScope = resolveScope(ancestors);
        for (const param of node.params ?? []) {
          if (param.type === 'Identifier') registerDeclaration(param, funcScope);
        }
      },

      FunctionExpression(node, ancestors) {
        nodeCount++;
        const funcScope = resolveScope(ancestors);
        if (node.id?.type === 'Identifier') {
          registerDeclaration(node.id, funcScope);
        }
        for (const param of node.params ?? []) {
          if (param.type === 'Identifier') registerDeclaration(param, funcScope);
        }
      },

      ArrowFunctionExpression(node, ancestors) {
        nodeCount++;
        const funcScope = resolveScope(ancestors);
        for (const param of node.params ?? []) {
          if (param.type === 'Identifier') registerDeclaration(param, funcScope);
        }
      },

      ForStatement(node, ancestors) {
        nodeCount++;
        resolveScope(ancestors);
      },

      BlockStatement(node) {
        nodeCount++;
      },

      CatchClause(node, ancestors) {
        nodeCount++;
        const catchScope = resolveScope(ancestors);
        if (node.param?.type === 'Identifier') {
          registerDeclaration(node.param, catchScope);
        }
      },

      Identifier(node, ancestors) {
        nodeCount++;
        if (!node.name) return;

        const parent = ancestors[ancestors.length - 2];
        if (isNonVariableIdentifier(node, parent)) return;

        const isDeclaration = identifiers.some(
          (id) => id.nodeId === node.start && id.type === 'declaration'
        );
        if (!isDeclaration) {
          const scope = resolveScope(ancestors);
          registerReference(node, scope);
        }
      },
    });
  } catch (walkErr) {
    const errorMsg = walkErr instanceof Error ? walkErr.message : String(walkErr);
    errors.push(`Walk Error: ${errorMsg}`);
  }

  const maxDepth = scopes.reduce((max, s) => Math.max(max, s.depth), 0);
  const serializedAstSize = JSON.stringify(ast).length;

  return {
    ast,
    scopes,
    identifiers,
    telemetry: {
      nodeCount,
      parseTimeMs: Math.round(parseTimeMs * 100) / 100,
      scopeLevels: maxDepth + 1,
      memoryFootprintKB: Math.round((serializedAstSize / 1024) * 100) / 100,
      identifierCount: identifiers.length,
      renameCount: 0,
    },
    errors,
  };
}

export function getUniqueIdentifiers(identifiers) {
  const seen = new Map();
  for (const id of identifiers) {
    const key = `${id.name}@${id.scopeId}`;
    if (!seen.has(key)) {
      seen.set(key, id);
    }
  }
  return Array.from(seen.values());
}

export function renameVariables(ast, mappings) {
  if (mappings.length === 0) {
    return { code: escodegen.generate(ast, { comment: true }), renameCount: 0 };
  }

  const scopedLookup = new Map();
  for (const m of mappings) {
    if (m.newName.trim()) {
      scopedLookup.set(`${m.originalName}@${m.scopeId}`, m.newName.trim());
    }
  }

  let renameCount = 0;

  let localScopeCounter = 0;
  const localCreateScopeId = () => `scope_${++localScopeCounter}`;

  const nodeScopeMap = new WeakMap();

  const programScope = {
    id: localCreateScopeId(),
    type: 'program',
    parentId: null,
    depth: 0,
  };
  nodeScopeMap.set(ast, programScope);

  function resolveScopeLocal(ancestors) {
    for (let i = ancestors.length - 1; i >= 0; i--) {
      const ancestor = ancestors[i];
      if (ancestor === ast) return programScope;
      const info = getScopeInfoForNode(ancestor);
      if (!info) continue;

      let scope = nodeScopeMap.get(ancestor);
      if (!scope) {
        const parent = resolveScopeLocal(ancestors.slice(0, i));
        scope = {
          id: localCreateScopeId(),
          type: info.type,
          name: info.name,
          parentId: parent.id,
          depth: parent.depth + 1,
        };
        nodeScopeMap.set(ancestor, scope);
      }
      return scope;
    }
    return programScope;
  }

  function tryRename(node, ancestors) {
    if (typeof node.name !== 'string') return false;
    const parent = ancestors[ancestors.length - 2];
    if (isNonVariableIdentifier(node, parent)) return false;

    const scope = resolveScopeLocal(ancestors);
    const newName = scopedLookup.get(`${node.name}@${scope.id}`);
    if (newName && newName !== node.name) {
      node.name = newName;
      renameCount++;
      return true;
    }
    return false;
  }

  try {
    walk.ancestor(ast, {
      FunctionDeclaration(node, ancestors) {
        resolveScopeLocal(ancestors);
      },
      FunctionExpression(node, ancestors) {
        resolveScopeLocal(ancestors);
      },
      ArrowFunctionExpression(node, ancestors) {
        resolveScopeLocal(ancestors);
      },
      ForStatement(node, ancestors) {
        resolveScopeLocal(ancestors);
      },
      CatchClause(node, ancestors) {
        resolveScopeLocal(ancestors);
      },

      Identifier(node, ancestors) {
        tryRename(node, ancestors);
      },

      VariablePattern(node, ancestors) {
        tryRename(node, ancestors);
      },
    });
  } catch {
  }

  const code = escodegen.generate(ast, {
    comment: true,
    format: {
      indent: { style: '  ', base: 0, adjustMultilineComment: false },
      newline: '\n',
      space: ' ',
      json: false,
    },
  });

  return { code, renameCount };
}

export function astToTreeNode(node, depth = 0, maxDepth = 6) {
  if (!node || typeof node !== 'object' || depth > maxDepth) {
    return { type: '...', children: [], depth };
  }

  const label = node.name || (node.value !== undefined ? String(node.value) : undefined);
  const children = [];

  const skipKeys = new Set([
    'loc', 'start', 'end', 'range', 'raw', 'comments', 'leadingComments',
    'trailingComments', 'innerComments', 'sourceType', 'type', 'tokens',
  ]);

  for (const key of Object.keys(node)) {
    if (skipKeys.has(key)) continue;
    const val = node[key];
    if (Array.isArray(val)) {
      for (const child of val) {
        if (child && typeof child === 'object' && typeof child.type === 'string') {
          children.push(astToTreeNode(child, depth + 1, maxDepth));
        }
      }
    } else if (val && typeof val === 'object' && typeof val.type === 'string') {
      children.push(astToTreeNode(val, depth + 1, maxDepth));
    }
  }

  return { type: node.type || 'Unknown', label, children, depth };
}

export const SAMPLE_CODE = `
let count = 0;
let total = 100;

function calculateSum(items) {
  let sum = 0;
  for (let i = 0; i < items.length; i++) {
    sum += items[i];
  }
  return sum;
}

const processData = (data) => {
  let result = calculateSum(data);
  count++;
  return result;
};

let message = "The count variable tracks calls";

try {
  let fallback = processData([1, 2, 3]);
  total += fallback;
} catch (err) {
  console.error(err);
}`;
