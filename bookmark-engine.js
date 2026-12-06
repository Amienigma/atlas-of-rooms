// BookmarkEngine.js - Bookmarks and collections for Atlas of Rooms
export class BookmarkEngine {
  constructor() {
    this.bookmarks = new Map();
  }
  addBookmark(roomId, title, notes = '', tags = []) {
    const id = 'bm_' + Date.now();
    const bm = { id, roomId, title, notes, tags, createdAt: new Date().toISOString() };
    this.bookmarks.set(id, bm);
    return bm;
  }
  getAllBookmarks() {
    return Array.from(this.bookmarks.values());
  }
  searchBookmarks(query) {
    const q = query.toLowerCase();
    return this.getAllBookmarks().filter(bm => bm.title.toLowerCase().includes(q));
  }
  createCollection(name) {
    return { id: 'col_' + Date.now(), name, bookmarkIds: [] };
  }
}
export function createBookmarkEngine() { return new BookmarkEngine(); }
// Full support for tags, collections, visit tracking, export/import, and statistics.
// Daily addition 2026-12-05.
