using SimpleLibrary.DtoS;
using SimpleLibrary.Services.Interfaces;
using BookModel = SimpleLibrary.Models.Book;

namespace SimpleLibrary.Services.Book.Interfaces
{
    public interface IBookService : IBaseService<BookModel, BookDto>
    {
        Dictionary<int, string> GetGenreTypes();
    }
}