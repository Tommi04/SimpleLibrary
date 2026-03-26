using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SimpleLibrary.DtoS;
using SimpleLibrary.Services.Book.Interfaces;
using BookModel = SimpleLibrary.Models.Book;
using AuthorModel = SimpleLibrary.Models.Author;
using SimpleLibrary.Models;

namespace SimpleLibrary.Services.Book
{
    public class BookService(IMapper mapper, ApplicationDbContext context) : BaseService<BookModel, BookDto, IBookService>(mapper, context), IBookService
    {

        public Dictionary<int, string> GetGenreTypes()
        {
            return Enum.GetValues<GenreTypes>()
                .ToDictionary(genre => (int)genre, genre => genre.ToString());
        }

        protected override IQueryable<BookModel> ImplementQueryGet(IQueryable<BookModel> query, string? cod = null)
        {
            query = query.Include(b => b.Authors);
            if (!string.IsNullOrEmpty(cod))
            {
                query = query.Where(b => b.ISBN == cod);
            }
            return query;
        }

        public override async Task SaveRecsDto(List<BookDto> bookDtos)
        {
            // precarico gli autori con Id == 0 ma con Pseudonimo (identity resolution)
            var pseudonyms = bookDtos
                .SelectMany(b => b.Authors)
                .Where(a => a.Id == 0 && !string.IsNullOrWhiteSpace(a.Pseudonym))
                .Select(a => a.Pseudonym!)
                .Distinct(StringComparer.Ordinal)
                .ToList();

            //per sicurezza cerco se nel db ci sono autori con lo pseudonimo del record con Id == 0
            var authorCache = await _context.Authors
                .Where(a => pseudonyms.Contains(a.Pseudonym))
                .ToDictionaryAsync(a => a.Pseudonym, StringComparer.Ordinal);

            foreach (var dto in bookDtos)
            {
                BookModel book;

                if (dto.Id > 0)
                {
                    book = await _context.Books
                        .Include(b => b.Authors)
                        .FirstOrDefaultAsync(b => b.Id == dto.Id)
                        ?? throw new Exception($"Libro {dto.Id} non trovato");
                }
                else
                {
                    book = await _context.Books
                        .Include(b => b.Authors)
                        .FirstOrDefaultAsync(b => b.ISBN == dto.ISBN)
                        ?? new BookModel();

                    if (book.Id == 0)
                        _context.Books.Add(book);
                }

                _mapper.Map(dto, book);

                // sincronizza gli autori
                book.Authors.Clear();

                foreach (var aDto in dto.Authors)
                {
                    AuthorModel author;

                    if (aDto.Id > 0)
                    {
                        author = await _context.Authors.FindAsync(aDto.Id)
                            ?? throw new Exception($"Autore {aDto.Id} non trovato");
                    }
                    else if (authorCache.TryGetValue(aDto.Pseudonym!, out var cached))
                    {
                        //ho trovato un autore di cui non avevo l'Id
                        author = cached;
                    }
                    else
                    {
                        author = _mapper.Map<AuthorModel>(aDto);
                        _context.Authors.Add(author);
                        authorCache[aDto.Pseudonym!] = author;
                    }

                    book.Authors.Add(author);
                }
            }
        }
    }
}