#!/usr/bin/env node
// Read only the explicitly selected source files. Never run the target project.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

function check(ok, why) {
  if (!ok) throw new Error(why);
}

function analyze(ts, root, mode, entry, paths) {
  check(["flow", "calls", "imports", "steps"].includes(mode) && paths.length,
    "Expected flow, calls, imports or steps and a nonempty source list");
  const sources = new Map();
  const hashes = new Map();
  root = fs.realpathSync(root);
  for (const p of paths) {
    check(/^[a-zA-Z0-9_./ \-]+\.[cm]?[jt]sx?$/.test(p) && !p.startsWith("/") &&
      !p.split("/").some(x => ["", ".", ".."].includes(x)), "Unsupported path " + p);
    let disk = root;
    for (const part of p.split("/")) {
      check(fs.readdirSync(disk).includes(part), "Missing or mis-cased path " + p);
      disk = path.join(disk, part);
      check(!fs.lstatSync(disk).isSymbolicLink(), "Symlink refused " + p);
    }
    check(fs.statSync(disk).isFile() && !sources.has("/" + p), "Invalid or duplicate file " + p);
    const content = fs.readFileSync(disk);
    hashes.set(p, createHash("sha256").update(content).digest("hex"));
    sources.set("/" + p, ts.createSourceFile("/" + p, content.toString("utf8"), ts.ScriptTarget.Latest, true));
  }

  // Virtual compiler host. No project config, plugins, dependencies or filesystem fallback.
  const options = { allowJs: true, noLib: true, noEmit: true, types: [],
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ESNext, jsx: ts.JsxEmit.Preserve };
  const host = {
    getSourceFile: p => sources.get(p), getDefaultLibFileName: () => "lib.d.ts",
    writeFile: () => { throw new Error("Read only"); }, getCurrentDirectory: () => "/",
    getCanonicalFileName: p => p, useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n", fileExists: p => sources.has(p), readFile: p => sources.get(p)?.text
  };
  const program = ts.createProgram([...sources.keys()], options, host);
  check(!program.getSyntacticDiagnostics().length, "Syntax error in selected files");
  const checker = program.getTypeChecker();
  const problems = program.getSemanticDiagnostics().filter(d => d.file && d.start !== undefined);
  const file = n => n.getSourceFile().fileName.slice(1);
  const line = n => n.getSourceFile().getLineAndCharacterOfPosition(n.getStart()).line + 1;
  const ref = n => file(n) + ":L" + line(n);
  const clean = n => !problems.some(d => d.file === n.getSourceFile() &&
    d.start >= n.getStart() && d.start < n.end);
  const names = new Map(), nodes = [], edges = [], evidence = [], gaps = new Set();
  function node(key, label, decision = false) {
    if (!names.has(key)) {
      check(/^[A-Za-z0-9$_.:/ \-]+$/.test(label), "Unsupported label at " + label);
      const id = "N" + names.size;
      names.set(key, id);
      nodes.push("  " + id + (decision ? '{"' + label + '"}' : '["' + label + '"]'));
    }
    return names.get(key);
  }
  function link(a, b, at, branch = "") {
    const edge = "  " + a + " -->" + (branch ? "|" + branch + "|" : "") + " " + b;
    if (!edges.includes(edge)) edges.push(edge);
    evidence.push({from: a, to: b, at: ref(at), branch});
  }
  function gap(n) { gaps.add(ref(n)); }
  // A function declaration can be reassigned even if its original name still resolves.
  const reassigned = new Set();
  function recordWrite(n) {
    if (ts.isIdentifier(n)) reassigned.add(checker.getSymbolAtLocation(n));
    else if (ts.isParenthesizedExpression(n)) recordWrite(n.expression);
    else if (ts.isArrayLiteralExpression(n)) n.elements.forEach(recordWrite);
    else if (ts.isObjectLiteralExpression(n)) n.properties.forEach(p => {
      if (ts.isPropertyAssignment(p)) recordWrite(p.initializer);
      if (ts.isShorthandPropertyAssignment(p)) reassigned.add(checker.getShorthandAssignmentValueSymbol(p));
      if (ts.isSpreadAssignment(p)) recordWrite(p.expression);
    });
    else if (ts.isSpreadElement(n)) recordWrite(n.expression);
  }
  function findWrites(n) {
    if (ts.isBinaryExpression(n) && n.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
        n.operatorToken.kind <= ts.SyntaxKind.LastAssignment) recordWrite(n.left);
    if (ts.isForInStatement(n) || ts.isForOfStatement(n)) recordWrite(n.initializer);
    if ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) &&
        [ts.SyntaxKind.PlusPlusToken, ts.SyntaxKind.MinusMinusToken].includes(n.operator)) recordWrite(n.operand);
    ts.forEachChild(n, findWrites);
  }
  sources.forEach(findWrites);
  function direct(id) {
    if (!ts.isIdentifier(id) || !clean(id)) return;
    let s = checker.getSymbolAtLocation(id);
    if (reassigned.has(s)) return;
    if (s && s.flags & ts.SymbolFlags.Alias) {
      if (s.declarations?.length !== 1 || !ts.isImportSpecifier(s.declarations[0])) return;
      const spec = s.declarations[0];
      if (spec.isTypeOnly || spec.parent.parent.isTypeOnly || !clean(spec)) return;
      s = checker.getAliasedSymbol(s);
    }
    const fn = s?.valueDeclaration;
    if (!reassigned.has(s) && s?.declarations?.length === 1 && fn && ts.isFunctionDeclaration(fn) && fn.name &&
        !fn.asteriskToken && !fn.parameters.some(p => p.initializer) &&
        fn.body && ts.isSourceFile(fn.parent) && ts.isExternalModule(fn.parent)) return fn;
  }
  const describe = fn => node(fn, fn.name.text + " - " + ref(fn.name));
  if (mode === "imports") {
    for (const sf of sources.values()) {
      const a = node(sf, file(sf));
      for (const stmt of sf.statements) {
        if (!ts.isImportDeclaration(stmt) || stmt.importClause?.isTypeOnly) continue;
        const items = stmt.importClause?.namedBindings;
        if (!stmt.importClause?.name && items && ts.isNamedImports(items) &&
            items.elements.length && items.elements.every(item => item.isTypeOnly)) continue;
        const spec = stmt.moduleSpecifier;
        const dest = checker.getSymbolAtLocation(spec)?.declarations;
        if (dest?.length === 1 && ts.isSourceFile(dest[0]) && clean(stmt)) {
          link(a, node(dest[0], file(dest[0])), spec);
        } else gap(spec);
      }
    }
  } else {
    const [filename, name, extra] = entry.split("#");
    const sf = sources.get("/" + filename);
    const start = sf?.statements.find(n => ts.isFunctionDeclaration(n) && n.name?.text === name);
    check(!extra && start && direct(start.name) === start, "No unique top-level module function " + entry);
    const visited = new Set();
    function walk(fn) {
      const a = describe(fn);
      if (visited.has(fn)) return a;
      visited.add(fn);
      function follow(call, origin, branch) {
        const target = !call.questionDotToken && direct(call.expression);
        if (!target) return gap(call);
        link(origin, describe(target), call, branch);
        walk(target);
      }
      if (mode === "calls") {
        function scan(n) {
          if (ts.isFunctionLike(n)) return;
          if (ts.isCallExpression(n)) follow(n, a, "");
          ts.forEachChild(n, scan);
        }
        scan(fn.body);
      } else {
        // Deliberately small grammar. Never linearize a callback, loop or unknown guard.
        function visit(n, origin, branch = "") {
          if (ts.isBlock(n) && n.statements.length === 1) return visit(n.statements[0], origin, branch);
          if (ts.isIfStatement(n) && n.elseStatement && ts.isIdentifier(n.expression) && clean(n.expression)) {
            const q = node(n, n.expression.text + " - " + ref(n.expression), true);
            link(origin, q, n.expression, branch);
            visit(n.thenStatement, q, "truthy");
            visit(n.elseStatement, q, "falsy");
            return;
          }
          if (ts.isReturnStatement(n) && n.expression) {
            const r = n.expression;
            if (ts.isCallExpression(r) && r.arguments.every(x => ts.isIdentifier(x) || ts.isLiteralExpression(x))) {
              return follow(r, origin, branch);
            }
            if (ts.isIdentifier(r) || ts.isLiteralExpression(r) ||
                [ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.FalseKeyword, ts.SyntaxKind.NullKeyword].includes(r.kind)) return;
            if (ts.isObjectLiteralExpression(r) && r.properties.every(p => ts.isPropertyAssignment(p) &&
                !ts.isComputedPropertyName(p.name) && (ts.isLiteralExpression(p.initializer) ||
                ts.isIdentifier(p.initializer) || ts.isPropertyAccessExpression(p.initializer)))) return;
          }
          gap(n);
        }
        visit(fn.body, a);
      }
      return a;
    }
    if (mode !== "steps") walk(start);
    else {
      // Inspect top-level statement order only. Expressions stay opaque.
      // Reject the whole slice if a branch could fall through unexpectedly.
      const oneReturn = s => ts.isBlock(s) && s.statements.length === 1
        ? s.statements[0] : s;
      const row = (s, text, q = false) => node(s, text + " - L" + line(s), q);
      function outcome(s, prev, branch) {
        const ret = oneReturn(s);
        check(ts.isReturnStatement(ret), "Expected an immediate return at " + ref(s));
        const expr = ret.expression;
        const callee = expr && ts.isCallExpression(expr) && !expr.questionDotToken && direct(expr.expression);
        const label = callee ? "return " + callee.name.text : "return";
        link(prev, row(ret, label), ret, branch);
      }
      let prev = describe(start), branch = "";
      const body = start.body.statements;
      for (const s of body) {
        check(prev, "Unreachable statement at " + ref(s));
        if (ts.isVariableStatement(s)) {
          const decls = s.declarationList.declarations;
          check(decls.length === 1 && ts.isIdentifier(decls[0].name), "Unsupported declaration at " + ref(s));
          if (!decls[0].initializer) continue;
          const id = row(s, decls[0].name.text);
          link(prev, id, s, branch);
          prev = id;
          branch = "";
        } else if (ts.isIfStatement(s)) {
          const decision = row(s, "if", true);
          link(prev, decision, s, branch);
          outcome(s.thenStatement, decision, "truthy");
          if (s.elseStatement) {
            outcome(s.elseStatement, decision, "falsy");
            prev = null;
          } else {
            prev = decision;
            branch = "falsy";
          }
        } else if (ts.isTryStatement(s) && !s.finallyBlock && s.catchClause &&
                   s.tryBlock.statements.length === 1 && ts.isExpressionStatement(s.tryBlock.statements[0])) {
          const attempt = s.tryBlock.statements[0];
          const id = row(attempt, "try", true);
          link(prev, id, attempt, branch);
          outcome(s.catchClause.block, id, "caught");
          prev = id;
          branch = "completed";
        } else if (ts.isReturnStatement(s)) {
          outcome(s, prev, branch);
          prev = null;
        } else throw new Error("Unsupported control flow at " + ref(s));
      }
      check(!prev, "Not all branches have explicit returns at " + ref(start));
    }
  }
  for (const [p, expected] of hashes) {
    check(expected === createHash("sha256").update(fs.readFileSync(path.join(root, p))).digest("hex"),
      "Source changed during analysis " + p);
  }
  return {mode, diagram: ["flowchart TD", ...nodes, ...edges].join("\n"),
    evidence, unresolved: [...gaps], sha256: Object.fromEntries(hashes)};
}

module.exports = { analyze };
if (require.main === module) {
  try {
    const [compiler, mode, ...args] = process.argv.slice(2);
    check(compiler && path.isAbsolute(compiler), "Provide an absolute path to a trusted typescript.js");
    const entry = mode === "imports" ? "" : args.shift();
    const report = analyze(require(compiler), process.cwd(), mode, entry, args);
    console.log(JSON.stringify(report, null, 2));
    if (report.unresolved.length) process.exitCode = 2;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
