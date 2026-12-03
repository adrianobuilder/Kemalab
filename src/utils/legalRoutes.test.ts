import test from 'node:test';
import assert from 'node:assert/strict';
import { getRoutePath, getRouteTitle, parseAppRoute } from './legalRoutes';
import { LEGAL_DOCUMENTS } from '../data/legalDocumentsData';

test('parseAppRoute resolves pathname and hash variants accurately', () => {
  assert.equal(parseAppRoute('/'), 'home');
  assert.equal(parseAppRoute('/privacidade'), 'privacidade');
  assert.equal(parseAppRoute('/privacidade/'), 'privacidade');
  assert.equal(parseAppRoute('/politica-de-privacidade'), 'privacidade');
  assert.equal(parseAppRoute('/termos'), 'termos');
  assert.equal(parseAppRoute('/termos-de-uso/'), 'termos');
  assert.equal(parseAppRoute('/', '#/privacidade'), 'privacidade');
  assert.equal(parseAppRoute('/', '#/termos'), 'termos');
  assert.equal(parseAppRoute('/unknown-page'), 'home');
});

test('getRoutePath and getRouteTitle return canonical paths and titles', () => {
  assert.equal(getRoutePath('home'), '/');
  assert.equal(getRoutePath('privacidade'), '/privacidade');
  assert.equal(getRoutePath('termos'), '/termos');

  assert.match(getRouteTitle('privacidade'), /Privacidade/);
  assert.match(getRouteTitle('termos'), /Termos de Uso/);
  assert.match(getRouteTitle('home'), /KemaLab/);
});

test('legal documents contain complete sequential numbered clauses', () => {
  for (const id of ['privacidade', 'termos'] as const) {
    const doc = LEGAL_DOCUMENTS[id];
    assert.ok(doc.title.length > 0);
    assert.ok(doc.sections.length >= 8);
    doc.sections.forEach((section, index) => {
      const expectedIndex = String(index + 1).padStart(2, '0');
      assert.equal(section.index, expectedIndex);
      assert.ok(section.title.length > 0);
      assert.ok(section.paragraphs.length > 0);
    });
  }
});
