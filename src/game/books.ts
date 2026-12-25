export type Book = 'forest' | 'vault';
export type Reader = 'mara' | 'rowan';
export type World = 'home' | Book;
export type Point = { x: number; y: number; id: string; label: string; hue: number };
export const BOOKS = {
    forest: { title: 'The Lanternwood', short: 'Lanternwood', numeral: 'I', hue: 0x7ee6bb, description: 'Gather three lost lights and wake the Heart Tree.' },
    vault: { title: 'The Moonstone Vault', short: 'Moonstone Vault', numeral: 'II', hue: 0xc4b5ff, description: 'Read the moon altar and awaken the three runes in order.' },
} as const;
export const READERS = { mara: { name: 'Mara', role: 'The Wayfinder', hue: 0x55c9b3 }, rowan: { name: 'Rowan', role: 'The Lorekeeper', hue: 0xc58df7 } } as const;
export const BOOK_IDS: Book[] = ['forest', 'vault'];
export const MAP_W = 720, MAP_H = 870;
export const START = { x: 360, y: 694 };
export const RUNE_ORDER = ['star', 'moon', 'sun'];
export const POINTS: Record<World, Point[]> = {
    home: [
        { id: 'shelf', x: 360, y: 257, label: 'Replay Shelf', hue: 0xe8bc7c },
        { id: 'forest', x: 215, y: 489, label: 'Lanternwood', hue: BOOKS.forest.hue },
        { id: 'vault', x: 505, y: 489, label: 'Moonstone Vault', hue: BOOKS.vault.hue },
    ],
    forest: [
        { id: 'shrine', x: 360, y: 237, label: 'Heart Tree', hue: 0x9bfcc7 },
        { id: 'light1', x: 175, y: 580, label: 'Lost Light', hue: 0xfbe391 },
        { id: 'light2', x: 544, y: 456, label: 'Lost Light', hue: 0xfbe391 },
        { id: 'light3', x: 177, y: 337, label: 'Lost Light', hue: 0xfbe391 },
    ],
    vault: [
        { id: 'shrine', x: 360, y: 230, label: 'Moon Altar', hue: 0xd8c9ff },
        { id: 'moon', x: 173, y: 454, label: 'Moon Rune', hue: 0xb9d9ff },
        { id: 'sun', x: 545, y: 358, label: 'Sun Rune', hue: 0xffcd84 },
        { id: 'star', x: 506, y: 615, label: 'Star Rune', hue: 0xe0b7ff },
    ],
};