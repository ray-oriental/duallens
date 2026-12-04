import test from 'node:test';
import assert from 'node:assert/strict';
import {mirrors} from '../../extension/content/walker.js';

test('mirroring transforms are detected from computed matrices (#37)', () => {
  assert.equal(mirrors('matrix(1, 0, 0, -1, 0, 0)'), true, 'scaleY(-1)');
  assert.equal(mirrors('matrix(-1, 0, 0, 1, 0, 0)'), true, 'scaleX(-1)');
  assert.equal(mirrors('matrix(-1, 0, 0, -1, 0, 0)'), true, 'rotate(180deg)');
  assert.equal(mirrors('matrix(1, 0, 0, 1, 0, -24)'), false, 'translateY only');
  assert.equal(mirrors('matrix(0.707107, 0.707107, -0.707107, 0.707107, 0, 0)'), false, 'rotate(45deg)');
  assert.equal(mirrors('none'), false);
  assert.equal(mirrors(''), false);
  assert.equal(mirrors(undefined), false);
});
