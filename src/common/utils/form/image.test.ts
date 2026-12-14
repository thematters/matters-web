import { File as NodeFile } from 'node:buffer'

import { describe, expect, it } from 'vitest'

import { getFileType } from './image'

const createFile = (bytes: number[]) => {
  // pad to exceed the minimum sample size of the detector
  const content = new Uint8Array(64)
  content.set(bytes)
  // jsdom's File doesn't implement `arrayBuffer`
  return new NodeFile([content], 'image') as unknown as File
}

describe('utils/form/image/getFileType', () => {
  it.each([
    ['image/jpeg', [0xff, 0xd8, 0xff, 0xe0]],
    ['image/gif', [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]],
    [
      'image/webp',
      [0x52, 0x49, 0x46, 0x46, 0x38, 0, 0, 0, 0x57, 0x45, 0x42, 0x50],
    ],
  ])('should detect %s from file content', async (mime, bytes) => {
    const result = await getFileType(createFile(bytes))
    expect(result?.mime).toBe(mime)
  })

  it('should return undefined for unknown content', async () => {
    expect(await getFileType(createFile([]))).toBeUndefined()
  })
})
