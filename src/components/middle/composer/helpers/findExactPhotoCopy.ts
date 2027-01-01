import type { ApiAttachment } from '../../../../api/types';

const CHUNK_SIZE = 256 * 1024;

export type PhotoPair = {
  original: ApiAttachment;
  copy: ApiAttachment;
};

export default async function findExactPhotoCopy(
  attachments: ApiAttachment[], signal: AbortSignal,
): Promise<PhotoPair | undefined> {
  const candidates = new Map<number, ApiAttachment[]>();
  for (const copy of attachments) {
    if (signal.aborted) return undefined;
    const { blob, mimeType } = copy;
    if (!blob?.size || !copy.sourceDimensions || copy.isPreparing || copy.shouldSendAsSpoiler
      || copy.editState || copy.shouldSendAsFile || copy.isFromMessageMedia || copy.ttlSeconds
      || (mimeType !== 'image/jpeg' && mimeType !== 'image/png')) continue;

    const group = candidates.get(blob.size) || [];
    for (const original of group) {
      if (signal.aborted) return undefined;
      if (await areEqual(original.blob!, blob, signal)) {
        return { original, copy };
      }
    }
    group.push(copy);
    candidates.set(blob.size, group);
  }

  return undefined;
}

async function areEqual(first: Blob, second: Blob, signal: AbortSignal) {
  try {
    for (let offset = 0; offset < first.size; offset += CHUNK_SIZE) {
      if (signal.aborted) return false;
      const end = offset + CHUNK_SIZE;
      const [left, right] = await Promise.all([
        first.slice(offset, end).arrayBuffer(),
        second.slice(offset, end).arrayBuffer(),
      ]);
      if (signal.aborted) return false;
      const bytes = new Uint8Array(right);
      if (!new Uint8Array(left).every((byte, index) => byte === bytes[index])) return false;
    }
    return true;
  } catch {
    // A selected file may no longer be readable on disk
    return false;
  }
}
