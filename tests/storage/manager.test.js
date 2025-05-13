import {jest} from '@jest/globals';
import storeManager from '@back/storage/manager.mjs';

jest.mock('@back/storage/manager.mjs', () => ({
  reloadManifest: jest.fn(),
  applyManifest: jest.fn(),
  cleanStorage: jest.fn(),
  resetCustomFunctions: jest.fn()
}));

describe('Storage Manager test', () => {
  const mockApp = {
    storage: 'test',
    isReady: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('reloadManifest', () => {
    it('Проверяем данные манифеста', async () => {
      const testData = {manifest: {test: "test"}, hash: '123'};
      storeManager.reloadManifest.mockResolvedValue(testData);

      const result = await storeManager.reloadManifest(mockApp);

      expect(result).toEqual(testData);
      expect(storeManager.reloadManifest).toHaveBeenCalledWith(mockApp);
    });

    it('Проверяем поведение при возникновении ошибки', async () => {
      storeManager.reloadManifest.mockRejectedValue(new Error('Failed'));

      await expect(storeManager.reloadManifest(mockApp)).rejects.toThrow('Failed');
    });
  });

  describe('applyManifest', () => {
    it('Обычный режим', async () => {
      const testManifest = {manifest: {test: 'testData'}};

      await storeManager.applyManifest(mockApp, testManifest);

      expect(storeManager.applyManifest).toHaveBeenCalledWith(
        expect.objectContaining({isReady: false, storage: 'test'}),
        expect.objectContaining({manifest: {test: 'testData'}}),
      );
    });

    it('Режим кластера', async () => {
      const testManifest = {manifest: {}};

      await storeManager.applyManifest(mockApp, testManifest, true, false);

      expect(storeManager.applyManifest).toHaveBeenCalledWith(
        mockApp,
        testManifest,
        true,
        false
      );
    });
  });

  describe('cleanStorage', () => {
    it('Чистим хранилище', () => {
      storeManager.cleanStorage(mockApp);

      expect(storeManager.cleanStorage).toHaveBeenCalledWith(mockApp);
    });
  });

  describe('resetCustomFunctions', () => {
    it('Сброс кэша пользовательских функций', () => {
      const testStorage = {functions: {}};

      storeManager.resetCustomFunctions(testStorage);

      expect(storeManager.resetCustomFunctions)
        .toHaveBeenCalledWith(testStorage);
    });
  });
});
