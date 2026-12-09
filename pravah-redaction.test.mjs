import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

function load(path, dependencies = {}) {
  const { outputText } = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function('exports', 'require', outputText)(exports, (name) => {
    assert.ok(Object.hasOwn(dependencies, name), 'Unexpected import: ' + name);
    return dependencies[name];
  });
  return exports;
}

test('redacts personal values', () => {
  const { redactPersonal, redactLogFields } = load('./pravah-redaction.ts');
  assert.equal(redactPersonal('fictional@example.test'), '[REDACTED]');
  assert.equal(redactPersonal({ line1: 'Fictional address' }), '[REDACTED]');
  assert.deepEqual(redactLogFields({ orderId: 'order', nested: { phone: 'fictional', dateOfBirth: 'fictional' } }),
    { orderId: 'order', nested: { phone: '[REDACTED]', dateOfBirth: '[REDACTED]' } });
});
