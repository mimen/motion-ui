import { expect, test } from 'bun:test';
import { glyphs } from './shared';

test('negative money keys every glyph uniquely', () => {
  expect(glyphs('-$1,240')).toEqual([
    { key: 'lead', run: '-$' },
    { key: 'd3', run: '1' },
    { key: 's3', run: ',' },
    { key: 'd2', run: '2' },
    { key: 'd1', run: '4' },
    { key: 'd0', run: '0' },
  ]);
});

test('a wheel keeps its key when the number loses a digit', () => {
  expect(glyphs('-$980')).toEqual([
    { key: 'lead', run: '-$' },
    { key: 'd2', run: '9' },
    { key: 'd1', run: '8' },
    { key: 'd0', run: '0' },
  ]);
});

test('text around and between digits', () => {
  expect(glyphs('Sep 26 · 4 slips').map((g) => g.key)).toEqual([
    'lead',
    'd2',
    'd1',
    's1',
    'd0',
    's0',
  ]);
});
