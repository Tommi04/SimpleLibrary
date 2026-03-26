using Microsoft.AspNetCore.Mvc;
using SimpleLibrary.DtoS;
using SimpleLibrary.Services.Book.Interfaces;
using BookModel = SimpleLibrary.Models.Book;

namespace SimpleLibrary.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookController(ILogger<BookController> logger, IBookService service, ApplicationDbContext context)
        : BaseController<IBookService, BookModel, BookDto>(logger, service, context)
    {
        [HttpGet("Get/{ISBN}")]
        public async Task<List<BookDto>> GetRecordISBN(string ISBN)
        {
            return await _service.GetDto(null, ISBN);
        }

        [HttpGet("GetGenreTypes")]
        public Dictionary<int, string> GetGenreTypes()
        {
            try
            {
                return _service.GetGenreTypes();
            }
            catch (Exception ex)
            {
                throw new Exception($"Errore in recupero tipi genere libri: {ex.Message}");
            }
        }
    }
}