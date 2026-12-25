import { createSaveSystem } from './save.ts';
import { BOOK_IDS, type Book, type Reader } from '../game/books.ts';
import { store } from './store.ts';
interface Progress { version: number; reader: Reader; shelf: Book[] }
export const saveSystem = createSaveSystem<Progress>({
    key: 'wandering-reader-save', version: 1,
    defaultSave: () => ({ version: 1, reader: 'mara', shelf: [] }),
    validate(s) {
        if (s.reader !== 'rowan') s.reader = 'mara';
        s.shelf = BOOK_IDS.filter(id => Array.isArray(s.shelf) && s.shelf.includes(id));
    },
});
export async function loadProgress() {
    const data = await saveSystem.load();
    store.patch({ reader: data.reader, shelf: data.shelf });
}
export function keepProgress() {
    const { reader, shelf } = store.get();
    if (saveSystem.data) Object.assign(saveSystem.data, { reader, shelf });
    saveSystem.save();
}
