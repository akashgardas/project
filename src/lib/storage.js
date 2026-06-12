// File storage abstraction
// Easy to migrate between local filesystem and cloud storage (S3, Supabase Storage)

import { promises as fs } from 'fs';
import path from 'path';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

// Storage interface — swap implementation for cloud migration
const storage = {
  async save(file, subdir = '') {
    const dir = path.join(UPLOAD_DIR, subdir);
    await fs.mkdir(dir, { recursive: true });

    const filename = `${Date.now()}-${file.name}`;
    const filepath = path.join(dir, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(filepath, buffer);

    return {
      filename: file.name,
      filepath,
      size: buffer.length,
      mimeType: file.type,
    };
  },

  async read(filepath) {
    return fs.readFile(filepath);
  },

  async delete(filepath) {
    try {
      await fs.unlink(filepath);
    } catch (e) {
      console.warn('File deletion failed:', e.message);
    }
  },

  async exists(filepath) {
    try {
      await fs.access(filepath);
      return true;
    } catch {
      return false;
    }
  },

  getPublicUrl(filepath) {
    // For local dev, serve from API
    // For production, return cloud URL
    return `/api/files/${encodeURIComponent(filepath)}`;
  },
};

export default storage;
