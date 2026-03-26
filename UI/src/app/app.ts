import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { GridListComponent } from './grid-list/grid-list';
import { BaseEntity, Book, Author, UNCHANGED, MODIFIED, ADDED, DELETED, genreOptions, genreOptionsList } from './models';
import { ApiService } from './api.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, GridListComponent, FormsModule, MatSnackBarModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private apiService = inject(ApiService);
  private snackBar = inject(MatSnackBar);

  allBooks: Book[] = [];
  allAuthors: Author[] = [];
  deletedBooks: Book[] = [];
  deletedAuthors: Author[] = [];

  filteredBooks = signal<Book[]>(this.allBooks);
  filteredAuthors = signal<Author[]>(this.allAuthors);
  filteredDeletedBooks = signal<Book[]>([]);
  filteredDeletedAuthors = signal<Author[]>([]);
  showAddPanel = signal(false);
  showDeletedPanel = signal(false);
  genreOptionsList = genreOptionsList;

  newBooks: Book[] = [];
  newAuthors: Author[] = [];

  newBookForm = { ISBN: '', Title: '', Genre: '' };
  newAuthorForm = { Name: '', Surname: '', Pseudonym: '' };

  private cascadeInProgress = false;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.allBooks = [];
    this.allAuthors = [];
    this.deletedBooks = [];
    this.deletedAuthors = [];
    this.apiService.getAllBooks().subscribe({
      next: (books) => {
        this.allBooks = books;
        this.filteredBooks.set(books);
      },
      error: (error) => console.error('Errore in caricamento libri:', error)
    });

    this.apiService.getAllAuthors().subscribe({
      next: (authors) => {
        this.allAuthors = authors;
        this.filteredAuthors.set(authors);
      },
      error: (error) => console.error('Errore in caricamento autori:', error)
    });

    this.apiService.getGenreTypes().subscribe({
      next: (genre) => {
        genreOptions.set(genre);
      },
      error: (error) => console.error('Errore nel caricare i tipi genere per libri:', error)
    });

    this.setAddPanel(false);
    this.setDeletedPanel(false);
  }

  toggleAddPanel(): void {
    this.setAddPanel(!this.showAddPanel());
  }

  setAddPanel(addPanel: boolean): void {
    this.showAddPanel.update(() => addPanel);
    if (!this.showAddPanel()) {
      this.newBooks = [];
      this.newAuthors = [];
      this.resetForms();
    }
  }

  resetForms(): void {
    this.newBookForm = { ISBN: '', Title: '', Genre: '' };
    this.newAuthorForm = { Name: '', Surname: '', Pseudonym: '' };
  }

  addNewBook(): void {
    if (!this.newBookForm.ISBN) return;

    // controlle se esiste il libro con ISBN
    const existingBook = this.allBooks.find(b => b.ISBN === this.newBookForm.ISBN);

    if (existingBook) {
      // Usa il libro esistente
      if (!this.newBooks.some(b => b.ISBN === existingBook.ISBN)) {
        this.newBooks = [...this.newBooks, existingBook];
      }
    } else {
      // Crea un nuovo libro se non esiste
      if (!this.newBookForm.Title) return;
      const book = Object.assign(new Book(), {
        ISBN: this.newBookForm.ISBN,
        Title: this.newBookForm.Title,
        Genre: this.newBookForm.Genre,
        State: ADDED
      });
      this.newBooks = [...this.newBooks, book];
    }
    this.newBookForm = { ISBN: '', Title: '', Genre: '' };
  }

  addNewAuthor(): void {
    if (!this.newAuthorForm.Pseudonym) return;

    // Controlla se l'autore esiste tramite pseudonimo
    const existingAuthor = this.allAuthors.find(a => a.Pseudonym === this.newAuthorForm.Pseudonym);

    if (existingAuthor) {
      // Usa 'autore esistente
      if (!this.newAuthors.some(a => a.Pseudonym === existingAuthor.Pseudonym)) {
        this.newAuthors = [...this.newAuthors, existingAuthor];
      }
    } else {
      // Crea un nuovo autore se non esiste
      if (!this.newAuthorForm.Name) return;
      const author = Object.assign(new Author(), {
        Name: this.newAuthorForm.Name,
        Surname: this.newAuthorForm.Surname,
        Pseudonym: this.newAuthorForm.Pseudonym,
        State: ADDED
      })
      this.newAuthors = [...this.newAuthors, author];
    }
    this.newAuthorForm = { Name: '', Surname: '', Pseudonym: '' };
  }

  confirmAdd(): void {
    if (this.newBooks.length > 0 && this.newAuthors.length === 0) {
      this.snackBar.open('Un libro deve avere almeno un autore!', 'Close', { duration: 3000 });
      return;
    }
    if (this.newBooks.length === 0 && this.newAuthors.length > 0) {
      this.snackBar.open('Un autore deve avere almeno un libro!', 'Close', { duration: 3000 });
      return;
    }

    // collega i nuovi libri con gli autori
    for (const book of this.newBooks) {
      book.Authors = this.newAuthors.map(a => ({
        Id: a.Id, Name: a.Name, Surname: a.Surname, Pseudonym: a.Pseudonym, State: a.State
      }));
    }

    // aggiorna la referenze libri/autori
    for (const author of this.newAuthors) {
      for (const book of this.newBooks) {
        if (!author.Books.some(b => (book.Id && b.Id === book.Id) || (book.ISBN && b.ISBN === book.ISBN))) {
          author.Books.push({ Id: book.Id, ISBN: book.ISBN, Title: book.Title, Genre: book.Genre, State: book.State });
        }
      }
    }

    // Aggungi solo nuovi libri, non quelli già esistenti
    const newBooksToAdd = this.newBooks.filter(b => !this.allBooks.some(ab => ab.ISBN === b.ISBN));
    this.allBooks.push(...newBooksToAdd);

    // Aggungi solo nuovi autori, non quelli già esistenti
    const newAuthorsToAdd = this.newAuthors.filter(a => !this.allAuthors.some(aa => aa.Pseudonym === a.Pseudonym));
    this.allAuthors.push(...newAuthorsToAdd);

    // aggiorna la lista filtrata
    this.filteredBooks.set([...this.allBooks]);
    this.filteredAuthors.set([...this.allAuthors]);

    // resetta e chiudi i pannelli
    this.newBooks = [];
    this.newAuthors = [];
    this.resetForms();
  }

  selectRow(event: {row: object, deselect: boolean}): void {
    const { row, deselect } = event;
    if (row instanceof Book) {
      const book = row as Book;
      let authors = this.allAuthors;
      if(!deselect){
        // Filtra solo gli autori non eliminati collegati al libro
        const bookAuthors = book.Authors
          .filter(ba => !this.isDeleted(ba))
          .map(ba => ({Id: ba.Id, Pseudonym: ba.Pseudonym}));
        authors = this.allAuthors.filter(a =>
          bookAuthors.some(ba => ba.Id > 0 ? ba.Id === a.Id : (ba.Pseudonym && ba.Pseudonym === a.Pseudonym))
        );
      }
      this.filteredAuthors.set(authors);
    } else if (row instanceof Author) {
      const author = row as Author;
      let books = this.allBooks;
      if(!deselect){
        // Filtra solo i libri non eliminati collegati all'autore
        const authorBooks = author.Books
          .filter(ab => !this.isDeleted(ab))
          .map(ab => ({Id: ab.Id, ISBN: ab.ISBN}));
        books = this.allBooks.filter(b =>
          authorBooks.some(ab => ab.Id > 0 ? ab.Id === b.Id : (ab.ISBN && ab.ISBN === b.ISBN))
        );
      }
      this.filteredBooks.set(books);
    }
  }

  async save(){
    await this.apiService.saveAll(this.allBooks, this.allAuthors, this.deletedBooks, this.deletedAuthors);
    setTimeout(() => this.loadData(), 0);
  }

  removeItem(row: object): void {
    if(row instanceof Book){
      const book = row as Book;
      this.removeBook(book);
    }else if(row instanceof Author){
      const author = row as Author;
      this.removeAuthor(author);
    }
  }

  removeAddingItem(row: object): void {
    if(row instanceof Book){
      const book = row as Book;
      this.removeAddingBook(book);
    }else if(row instanceof Author){
      const author = row as Author;
      this.removeAddingAuthor(author);
    }
  }

  removeBook(book: Book): void {
    // Marca il libro come eliminato
    book.State = DELETED;

    // Rimuovi il libro da allBooks
    this.allBooks = this.allBooks.filter(b => b !== book);
    this.filteredBooks.set([...this.allBooks]);

    // Aggiungilo a deletedBooks per il tracking
    if (!this.deletedBooks.includes(book)) {
      this.deletedBooks.push(book);
      this.filteredDeletedBooks.set([...this.deletedBooks]);
    }

    // Marca i riferimenti agli autori nel libro come eliminati
    for (const bookAuthor of book.Authors) {
      bookAuthor.State = DELETED;
    }

    // Controlla che ogni autore abbia ancora almeno un libro non eliminato
    if (!this.cascadeInProgress) {
      this.cascadeInProgress = true;

      for (const bookAuthor of book.Authors) {
        const author = this.allAuthors.find(a => a.Pseudonym === bookAuthor.Pseudonym);

        if (author && !this.isDeleted(author)) {
          // Marca il riferimento al libro nell'autore come eliminato
          const bookRef = author.Books.find(b =>
            b.Id > 0 ? b.Id === book.Id : b.ISBN === book.ISBN
          );
          if (bookRef) {
            bookRef.State = DELETED;
          }

          // Se l'autore non ha libri non-eliminati, cascade delete l'autore
          const hasActiveBooks = author.Books.some(b => !this.isDeleted(b));
          if (!hasActiveBooks) {
            this.removeAuthor(author);
          }
        }
      }

      this.cascadeInProgress = false;
    }
  }

  removeAuthor(author: Author): void {
    // Marca l'autore come eliminato
    author.State = DELETED;

    // Rimuovi l'autore da allAuthors
    this.allAuthors = this.allAuthors.filter(a => a !== author);
    this.filteredAuthors.set([...this.allAuthors]);

    // Aggiungi l'autore a deletedAuthors per il tracking
    if (!this.deletedAuthors.includes(author)) {
      this.deletedAuthors.push(author);
      this.filteredDeletedAuthors.set([...this.deletedAuthors]);
    }

    // Marca i riferimenti ai libri nell'autore come eliminati
    for (const authorBook of author.Books) {
      authorBook.State = DELETED;
    }

    // Marca l'autore come eliminato in tutti i libri collegati
    if (!this.cascadeInProgress) {
      this.cascadeInProgress = true;

      for (const book of this.allBooks) {
        if (this.isDeleted(book)) continue;

        const authorRef = book.Authors.find(a =>
          a.Id > 0 ? a.Id === author.Id : a.Pseudonym === author.Pseudonym
        );

        if (authorRef) {
          // Marca il riferimento all'autore nel libro come eliminato
          authorRef.State = DELETED;

          // Se il libro non ha più nessun autore non-eliminato, cascade delete il libro
          const hasActiveAuthors = book.Authors.some(a => !this.isDeleted(a));
          if (!hasActiveAuthors) {
            this.removeBook(book);
          }
        }
      }

      this.cascadeInProgress = false;
    }
  }

  removeAddingBook(book: Book): void {
    this.newBooks = this.newBooks.filter(b => b !== book);
  }

  removeAddingAuthor(author: Author): void {
    this.newAuthors = this.newAuthors.filter(a => a !== author);
  }

  toggleDeletedPanel(): void {
    this.showDeletedPanel.update(v => !v);
  }

  setDeletedPanel(deletePanel: boolean): void {
    this.showDeletedPanel.update(() => deletePanel);
  }

  restoreItem(row: object): void {
    if (row instanceof Book) {
      this.restoreBook(row);
    } else if (row instanceof Author) {
      this.restoreAuthor(row);
    }

    if(this.deletedBooks.length == 0 && this.deletedAuthors.length == 0){
      this.toggleDeletedPanel();
    }
  }

  restoreBook(book: Book): void {
    // Marca il libro come non eliminato
    book.State = book.Id > 0 ? UNCHANGED : ADDED;

    // Rimuovi da deletedBooks
    this.deletedBooks = this.deletedBooks.filter(b => b !== book);
    this.filteredDeletedBooks.set([...this.deletedBooks]);

    // Aggiungi di nuovo a allBooks
    this.allBooks.push(book);
    this.filteredBooks.set([...this.allBooks]);

    // Ripristina i riferimenti agli autori nel libro
    for (const bookAuthor of book.Authors) {
      bookAuthor.State = bookAuthor.Id > 0 ? UNCHANGED : ADDED;
    }

    // Ripristina gli autori collegati se sono eliminati
    for (const bookAuthor of book.Authors) {
      const author = this.deletedAuthors.find(a => a.Pseudonym === bookAuthor.Pseudonym);
      if (author) {
        this.restoreAuthor(author);
      } else {
        // L'autore è in allAuthors, ripristina il riferimento al libro
        const activeAuthor = this.allAuthors.find(a => a.Pseudonym === bookAuthor.Pseudonym);
        if (activeAuthor) {
          const bookRef = activeAuthor.Books.find(b =>
            b.Id > 0 ? b.Id === book.Id : b.ISBN === book.ISBN
          );
          if (bookRef) {
            bookRef.State = bookRef.Id > 0 ? UNCHANGED : ADDED;
          }
        }
      }
    }
  }

  restoreAuthor(author: Author): void {
    // Marca l'autore come non eliminato
    author.State = author.Id > 0 ? UNCHANGED : ADDED;

    // Rimuovi da deletedAuthors
    this.deletedAuthors = this.deletedAuthors.filter(a => a !== author);
    this.filteredDeletedAuthors.set([...this.deletedAuthors]);

    // Aggiungi di nuovo a allAuthors
    this.allAuthors.push(author);
    this.filteredAuthors.set([...this.allAuthors]);

    // Ripristina i riferimenti ai libri nell'autore
    for (const authorBook of author.Books) {
      authorBook.State = authorBook.Id > 0 ? UNCHANGED : ADDED;
    }

    // Ripristina i libri collegati se sono eliminati
    for (const authorBook of author.Books) {
      const book = this.deletedBooks.find(b => b.ISBN === authorBook.ISBN);
      if (book) {
        this.restoreBook(book);
      } else {
        // Il libro è in allBooks, ripristina il riferimento all'autore
        const activeBook = this.allBooks.find(b => b.ISBN === authorBook.ISBN);
        if (activeBook) {
          const authorRef = activeBook.Authors.find(a =>
            a.Id > 0 ? a.Id === author.Id : a.Pseudonym === author.Pseudonym
          );
          if (authorRef) {
            authorRef.State = authorRef.Id > 0 ? UNCHANGED : ADDED;
          }
        }
      }
    }
  }

  isDeleted(entity: BaseEntity): boolean{
    return entity.State == DELETED;
  }
}