export const BOOK = 'book';
export const AUTHOR = 'author';
export type EntityType = typeof BOOK | typeof AUTHOR;

export const UNCHANGED = 'unchanged';
export const MODIFIED = 'modified';
export const ADDED = 'added';
export const DELETED = 'deleted';
export type EntityState = null | typeof UNCHANGED | typeof MODIFIED | typeof ADDED | typeof DELETED;

export interface BaseEntity {
  Id: number;
  State: EntityState;
}

export interface BaseBook extends BaseEntity {
  Id: number;
  ISBN: string;
  Title: string;
  Genre: string;
}

export class Book implements BaseBook {
  Id: number = 0;
  ISBN: string = "";
  Title: string = "";
  Genre: string = "";
  Authors: BaseAuthor[] = [];
  State: EntityState = UNCHANGED;
}

export interface BaseAuthor extends BaseEntity {
  Id: number;
  Name: string;
  Surname: string;
  Pseudonym: string;
}

export class Author implements BaseAuthor {
  Id: number = 0;
  Name: string = "";
  Surname: string = "";
  Pseudonym: string = "";
  Books: BaseBook[] = [];
  State: EntityState = UNCHANGED;
}

export class EntityMetadata {
  foreignDisplayKeys: Record<string, string> = {};
  displayKeys: string[] = [];
  uniqueIndex: string = "";
}

export const entityMetadata: Record<EntityType, EntityMetadata> = {
  book: {
    foreignDisplayKeys: {Authors: "Pseudonym"},
    displayKeys: ["ISBN", "Title", "Genre", "Authors"],
    uniqueIndex: "ISBN"
  },
  author: {
    foreignDisplayKeys: {},
    displayKeys: ["Name", "Surname", "Pseudonym"],
    uniqueIndex: "Pseudonym"
  }
};

import { signal, computed } from '@angular/core';

export type GENRE_TYPES = Record<number, string>;

export const genreOptions = signal<GENRE_TYPES>({});
export const genreOptionsList = computed(() =>
  Object.entries(genreOptions()).map(([key, value]) => ({ key, value }))
);