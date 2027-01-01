// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import type { ApiAttachment } from '../../../../api/types';

import findExactPhotoCopy from './findExactPhotoCopy';

function makePhoto(name: string, contents: string): ApiAttachment {
  const blob = new Blob([contents], { type: 'image/jpeg' });
  return {
    blob,
    filename: name,
    blobUrl: 'blob:local',
    uniqueId: name,
    mimeType: blob.type,
    size: blob.size,
    sourceDimensions: { width: 900, height: 900 },
  };
}

function scan(...photos: ApiAttachment[]) {
  return findExactPhotoCopy(photos, new AbortController().signal);
}

describe('findExactPhotoCopy', () => {
  it('returns the first matching pair, keeping selection order after each removal', async () => {
    const original = makePhoto('A.jpg', 'file');
    const copy = makePhoto('B.jpg', 'file');
    const third = makePhoto('C.jpg', 'file');
    const other = makePhoto('A.jpg', 'else');
    const draft = [original, other, copy, third];
    expect(await scan(...draft)).toEqual({ original, copy });
    expect(await scan(original, other, third)).toEqual({ original, copy: third });
    expect(draft).toEqual([original, other, copy, third]);
  });

  it('checks bytes beyond the first chunk even when both names and lengths match', async () => {
    const prefix = 'x'.repeat(300000);
    const first = makePhoto('photo.jpg', prefix + '1');
    const second = makePhoto('photo.jpg', prefix + '2');
    expect(await scan(first, second)).toBeUndefined();
  });

  it('skips spoilers, documents, unfinished files and other media', async () => {
    const first = makePhoto('photo.jpg', 'data');
    expect(await scan(
      first,
      { ...first, shouldSendAsSpoiler: true },
      { ...first, shouldSendAsFile: true },
      { ...first, isPreparing: true },
      { ...first, mimeType: 'video/mp4' },
      { ...first, blob: undefined },
    )).toBeUndefined();
  });

  it('does not read files of different sizes or compare a cancelled draft', async () => {
    const first = makePhoto('photo.jpg', 'data');
    const read = vi.spyOn(first.blob!, 'slice');
    expect(await scan(first, makePhoto('photo.jpg', 'other'))).toBeUndefined();
    const controller = new AbortController();
    controller.abort();
    expect(await findExactPhotoCopy([first, makePhoto('copy.jpg', 'data')], controller.signal)).toBeUndefined();
    expect(read).not.toHaveBeenCalled();
  });

  it('ignores a failed read without blocking the next pair', async () => {
    const missing = makePhoto('missing.jpg', 'data');
    vi.spyOn(missing.blob!, 'slice').mockImplementation(() => {
      throw new Error('Unavailable');
    });
    const original = makePhoto('photo.jpg', 'data');
    const copy = makePhoto('copy.jpg', 'data');
    expect(await scan(missing, original, copy)).toEqual({ original, copy });
  });
});
