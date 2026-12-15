/**
 * Shared helpers for reading the content bundles without bundling them.
 *
 * The bundles are TypeScript modules whose imports are extensionless, so a
 * plain `import()` from a script fails to resolve. Everything here therefore
 * works on the syntax tree instead: the files are parsed with the TypeScript
 * compiler API and their shape is read directly.
 *
 * A blog post may live inline in a locale's `blog.ts` or in its own file
 * under `posts/`, and the two have to be read the same way, so imports are
 * followed and resolved to the object they export.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

/** Parses a file into a syntax tree. */
export function parseFile(file) {
  const source = fs.readFileSync(file, "utf8");
  return ts.createSourceFile(file, source, ts.ScriptTarget.ESNext, true);
}

/** Unwraps `expr as const`, `expr satisfies T` and parentheses. */
export function unwrap(node) {
  let current = node;
  while (
    current &&
    (ts.isAsExpression(current) ||
      ts.isSatisfiesExpression(current) ||
      ts.isParenthesizedExpression(current) ||
      ts.isTypeAssertionExpression(current))
  ) {
    current = current.expression;
  }
  return current;
}

/**
 * Walks a node and records every literal it contains, together with the path
 * it was found at. The path is what the locale comparison matches on.
 */
export function walk(node, currentPath, entries, sourceFile) {
  if (!node) return;

  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    entries.push({ path: currentPath, kind: "string", value: node.text });
    return;
  }

  if (ts.isNumericLiteral(node)) {
    entries.push({ path: currentPath, kind: "number", value: node.text });
    return;
  }

  if (
    node.kind === ts.SyntaxKind.TrueKeyword ||
    node.kind === ts.SyntaxKind.FalseKeyword
  ) {
    entries.push({ path: currentPath, kind: "boolean", value: node.getText() });
    return;
  }

  if (ts.isObjectLiteralExpression(node)) {
    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property)) {
        entries.push({ path: `${currentPath}.?`, kind: "other", value: "" });
        continue;
      }
      const key = property.name.getText(sourceFile).replace(/^["']|["']$/g, "");
      walk(property.initializer, `${currentPath}.${key}`, entries, sourceFile);
    }
    return;
  }

  if (ts.isArrayLiteralExpression(node)) {
    entries.push({
      path: `${currentPath}.length`,
      kind: "number",
      value: String(node.elements.length),
    });
    node.elements.forEach((element, index) => {
      walk(element, `${currentPath}[${index}]`, entries, sourceFile);
    });
    return;
  }

  entries.push({ path: currentPath, kind: "other", value: "" });
}

/** Every exported variable in a file, with the shape of its value. */
export function shapeOfFile(file) {
  const sourceFile = parseFile(file);
  const exports = [];
  const entries = [];

  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const isExported = statement.modifiers?.some(
      (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
    );
    if (!isExported) continue;

    for (const declaration of statement.declarationList.declarations) {
      const name = declaration.name.getText(sourceFile);
      exports.push(name);
      walk(declaration.initializer, name, entries, sourceFile);
    }
  }

  return { exports, entries };
}

/** Relative imports of a file, keyed by the name they are bound to. */
function relativeImports(sourceFile, file) {
  const imports = new Map();

  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    if (!ts.isStringLiteral(statement.moduleSpecifier)) continue;

    const specifier = statement.moduleSpecifier.text;
    if (!specifier.startsWith(".")) continue;

    const resolved = path.resolve(path.dirname(file), specifier) + ".ts";
    if (!fs.existsSync(resolved)) continue;

    const bindings = statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;

    for (const element of bindings.elements) {
      imports.set(element.name.text, {
        file: resolved,
        exportName: (element.propertyName ?? element.name).text,
      });
    }
  }

  return imports;
}

/** The value of one exported variable, if the file exports it. */
function exportedValue(file, exportName) {
  const sourceFile = parseFile(file);

  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const isExported = statement.modifiers?.some(
      (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
    );
    if (!isExported) continue;

    for (const declaration of statement.declarationList.declarations) {
      if (declaration.name.getText(sourceFile) === exportName) {
        return { node: unwrap(declaration.initializer), sourceFile };
      }
    }
  }

  return null;
}

/**
 * Reads the posts of a blog bundle.
 *
 * Each post is returned with its slug and the shape of its own fields, so two
 * posts can be compared without caring which file they were written in or
 * which position they occupy in the array.
 */
export function readBlogPosts(file) {
  const sourceFile = parseFile(file);
  const imports = relativeImports(sourceFile, file);
  const posts = [];

  const resolve = (element) => {
    if (ts.isObjectLiteralExpression(element)) {
      return { node: element, sourceFile };
    }

    if (ts.isIdentifier(element)) {
      const target = imports.get(element.text);
      if (!target) return null;
      return exportedValue(target.file, target.exportName);
    }

    return null;
  };

  const findPosts = (node) => {
    if (ts.isPropertyAssignment(node)) {
      const key = node.name.getText(sourceFile).replace(/^["']|["']$/g, "");
      if (key === "posts" && ts.isArrayLiteralExpression(node.initializer)) {
        for (const element of node.initializer.elements) {
          const resolved = resolve(element);
          if (!resolved) continue;

          const entries = [];
          walk(resolved.node, "post", entries, resolved.sourceFile);
          const slug = entries.find(
            (entry) => entry.path === "post.slug" && entry.kind === "string",
          )?.value;

          posts.push({ slug, entries });
        }
        return;
      }
    }
    ts.forEachChild(node, findPosts);
  };

  ts.forEachChild(sourceFile, findPosts);
  return posts;
}

/**
 * Reads the POST_LOCALES registry from the content contract.
 *
 * The registry says which languages publish which post. It is the second
 * source of truth next to the locale bundles, and the verification script
 * checks the two against each other.
 */
export function readPostLocales(typesFile) {
  const sourceFile = parseFile(typesFile);

  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;

    for (const declaration of statement.declarationList.declarations) {
      if (declaration.name.getText(sourceFile) !== "POST_LOCALES") continue;

      const object = unwrap(declaration.initializer);
      if (!ts.isObjectLiteralExpression(object)) return {};

      const registry = {};
      for (const property of object.properties) {
        if (!ts.isPropertyAssignment(property)) continue;
        const slug = property.name.getText(sourceFile).replace(/^["']|["']$/g, "");
        const array = unwrap(property.initializer);
        if (!ts.isArrayLiteralExpression(array)) continue;

        registry[slug] = array.elements
          .filter((element) => ts.isStringLiteral(element))
          .map((element) => element.text);
      }
      return registry;
    }
  }

  return {};
}

/** Every string literal inside a node, including inside nested arrays. */
export function collectStrings(node, out) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    out.push(node.text);
    return;
  }
  if (ts.isArrayLiteralExpression(node)) {
    for (const element of node.elements) collectStrings(element, out);
    return;
  }
  if (ts.isObjectLiteralExpression(node)) {
    for (const property of node.properties) {
      if (ts.isPropertyAssignment(property)) collectStrings(property.initializer, out);
    }
  }
}
