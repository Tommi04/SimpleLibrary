import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Book, Author, BOOK, AUTHOR, UNCHANGED, MODIFIED, ADDED, DELETED } from './models';

export interface SaveAllRequest {
  ToSave: EntityRecord[];
  ToDelete: EntityRecord[];
}

export interface EntityRecord {
  EntityType: string;
  Entity: Book | Author;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);
  private readonly apiUrl = 'http://localhost:5018/api';

  getAllBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/Book/GetAll`).pipe(
      map(books => books.map(b => Object.assign(new Book(), b)))
    );
  }

  getAllAuthors(): Observable<Author[]> {
    return this.http.get<Author[]>(`${this.apiUrl}/Author/GetAll`).pipe(
      map(authors => authors.map(a => Object.assign(new Author(), a)))
    );
  }

  getGenreTypes(): Observable<Record<number, string>> {
    return this.http.get<Record<number, string>>(`${this.apiUrl}/Book/GetGenreTypes`);
  }

  async saveAll(books: Book[], authors: Author[], deletedBooks: Book[], deletedAuthors: Author[]): Promise<any> {
    const toSave: EntityRecord[] = [];
    const toDelete: EntityRecord[] = [];

    // Crea un set di pseudonimi degli autori eliminati per filtro veloce
    const deletedAuthorPseudonyms = new Set(deletedAuthors.map(a => a.Pseudonym));
    // Crea un set di ISBN dei libri eliminati per filtro veloce
    // const deletedBookISBNs = new Set(deletedBooks.map(b => b.ISBN));

    // Salva solo i libri aggiunti o modificati, con riferimenti filtrati
    for (const book of books) {
      if (book.State != ADDED && book.State != MODIFIED) continue;

      // Crea una copia del libro con gli autori filtrati (escludi eliminati)
      const bookToSave: Book = Object.assign(new Book(), {
        ...book,
        Authors: book.Authors
          .filter(a => a.State != DELETED && !deletedAuthorPseudonyms.has(a.Pseudonym))
          .map(a => ({ Id: a.Id, Name: a.Name, Surname: a.Surname, Pseudonym: a.Pseudonym }))
      });
      toSave.push({ EntityType: BOOK, Entity: bookToSave });
    }

    // Salva solo gli autori modificati
    for (const author of authors) {
      if (author.State != MODIFIED) continue;

      //Non faccio particolari filtri perchè il backend salverà questi autori prendendo il record dal db senza toccare i libri
      toSave.push({ EntityType: AUTHOR, Entity: author });
    }

    // Aggiungi gli elementi da eliminare
    for (const book of deletedBooks) {
      toDelete.push({ EntityType: BOOK, Entity: book });
    }

    for (const author of deletedAuthors) {
      toDelete.push({ EntityType: AUTHOR, Entity: author });
    }

    const request: SaveAllRequest = { ToSave: toSave, ToDelete: toDelete };
    try {
      const response = await firstValueFrom(this.http.post(`${this.apiUrl}/Base/SaveAll`, request));
      this.snackBar.open('Salvataggio avvenuto con successo', 'OK', {
        duration: 3000,
        panelClass: ['snackbar-success']
      });
      return response;
    } catch (error: any) {
      const errorMessage = error?.error?.message || error?.message || 'Errore sconosciuto';
      this.snackBar.open('Errore nel salvataggio: ' + errorMessage, 'OK', {
        duration: 5000,
        panelClass: ['snackbar-error']
      });
      throw error;
    }
  }
}
