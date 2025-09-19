/**
 * Test file for folderStyleService
 * This is a basic test to verify the service structure
 */

import { folderStyleService } from '../folderStyleService';

describe('FolderStyleService', () => {
  it('should be defined', () => {
    expect(folderStyleService).toBeDefined();
  });

  it('should have createFolderStyle method', () => {
    expect(typeof folderStyleService.createFolderStyle).toBe('function');
  });

  it('should have getMyFolderStyles method', () => {
    expect(typeof folderStyleService.getMyFolderStyles).toBe('function');
  });

  it('should have getFolderStyleById method', () => {
    expect(typeof folderStyleService.getFolderStyleById).toBe('function');
  });

  it('should have updateFolderStyle method', () => {
    expect(typeof folderStyleService.updateFolderStyle).toBe('function');
  });

  it('should have deleteFolderStyle method', () => {
    expect(typeof folderStyleService.deleteFolderStyle).toBe('function');
  });
});
