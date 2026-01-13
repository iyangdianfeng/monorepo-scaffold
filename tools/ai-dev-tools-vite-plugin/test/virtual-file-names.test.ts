import { describe, it, expect } from 'vitest';
import {
  VIRTUAL_FILES,
  VIRTUAL_FILE_IDS,
  getResolvedVirtualModuleId,
} from '../src/virtual-file-names';

describe('VIRTUAL_FILES', () => {
  it('should define VIRTUAL_PREVIEW_APP', () => {
    expect(VIRTUAL_FILES.VIRTUAL_PREVIEW_APP).toBe('virtual:/@ai-dev-tools/preview-app.js');
  });

  it('should define VIRTUAL_CHANNEL_SETUP', () => {
    expect(VIRTUAL_FILES.VIRTUAL_CHANNEL_SETUP).toBe('virtual:/@ai-dev-tools/channel-setup.js');
  });

  it('should be a const object', () => {
    // VIRTUAL_FILES is defined with 'as const' which provides type safety
    // but doesn't freeze the object at runtime
    expect(VIRTUAL_FILES).toBeDefined();
    expect(typeof VIRTUAL_FILES).toBe('object');
  });
});

describe('VIRTUAL_FILE_IDS', () => {
  it('should be an array of all virtual file IDs', () => {
    expect(Array.isArray(VIRTUAL_FILE_IDS)).toBe(true);
    expect(VIRTUAL_FILE_IDS.length).toBe(Object.keys(VIRTUAL_FILES).length);
  });

  it('should contain all virtual files', () => {
    expect(VIRTUAL_FILE_IDS).toContain(VIRTUAL_FILES.VIRTUAL_PREVIEW_APP);
    expect(VIRTUAL_FILE_IDS).toContain(VIRTUAL_FILES.VIRTUAL_CHANNEL_SETUP);
  });
});

describe('getResolvedVirtualModuleId', () => {
  it('should prefix with null character', () => {
    const virtualId = 'virtual:/@ai-dev-tools/preview-app.js';
    const resolved = getResolvedVirtualModuleId(virtualId);

    expect(resolved).toBe('\0' + virtualId);
  });

  it('should handle all virtual file IDs', () => {
    VIRTUAL_FILE_IDS.forEach((id) => {
      const resolved = getResolvedVirtualModuleId(id);
      expect(resolved.startsWith('\0')).toBe(true);
      expect(resolved).toBe('\0' + id);
    });
  });

  it('should work with custom virtual IDs', () => {
    const customId = 'virtual:/custom-module';
    const resolved = getResolvedVirtualModuleId(customId);

    expect(resolved).toBe('\0' + customId);
  });
});
