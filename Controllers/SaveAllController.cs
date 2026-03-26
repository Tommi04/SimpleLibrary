using System.Text.Json;
using System.Text.Json.Serialization;
using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SimpleLibrary.DtoS;
using SimpleLibrary.Services.Author.Interfaces;
using SimpleLibrary.Services.Book.Interfaces;
using SimpleLibrary.WebRequests;

namespace SimpleLibrary.Controllers
{
    [ApiController]
    [Route("api/Base")]
    public class SaveAllController(
        ILogger<SaveAllController> logger,
        IMapper mapper,
        IBookService bookService,
        IAuthorService authorService,
        ApplicationDbContext context) : Controller
    {
        private readonly ILogger<SaveAllController> _logger = logger;
        private readonly IMapper _mapper = mapper;
        private readonly IBookService _bookService = bookService;
        private readonly IAuthorService _authorService = authorService;
        private readonly ApplicationDbContext _context = context;

        [HttpPost("SaveAll")]
        public async Task<IActionResult> SaveAll([FromBody] SaveAllRequest request)
        {
            await using var trx = await _context.Database.BeginTransactionAsync();

            try
            {
                await ProcessModifies(request.ToSave);  //1
                await ProcessDeletes(request.ToDelete); //2
                await ProcessSaves(request.ToSave);     //3

                await CleanupOrphanAuthors();

                await trx.CommitAsync();

                return Ok(new { success = true });
            }
            catch (Exception ex)
            {
                await trx.RollbackAsync();
                _logger.LogError(ex, "Error in SaveAll: " + ex.Message);
                throw;
            }
        }

        private async Task ProcessDeletes(List<EntityRecord> records)
        {
            var bookIds = Deserialize<BookDto>(records, EntityRecord.ENTITY_BOOK)
                .Where(b => b.Id > 0).Select(b => b.Id).ToList();
            if (bookIds.Count > 0)
            {
                await _bookService.RemoveRecs(bookIds);
                await _context.SaveChangesAsync();
            }


            var authorIds = Deserialize<AuthorDto>(records, EntityRecord.ENTITY_AUTHOR)
                .Where(a => a.Id > 0)
                .Select(a => a.Id)
                .ToList();

            if (authorIds.Count == 0)
                return;

            //Cerco i libri ancora collegati agli autori
            var authorsStillLinked = await _context.Books
                .Where(b => !bookIds.Contains(b.Id))
                .SelectMany(b => b.Authors)
                .Where(a => authorIds.Contains(a.Id))
                .Select(a => a.Id)
                .Distinct()
                .ToListAsync();

            //filtra gli
            //
            //  autori che non sono ancora collegati a qualche libro
            var removableAuthorIds = authorIds.Except(authorsStillLinked).ToList();

            if (removableAuthorIds.Count > 0)
            {
                await _authorService.RemoveRecs(removableAuthorIds);
                await _context.SaveChangesAsync();
            }
        }


        private async Task ProcessModifies(List<EntityRecord> records)
        {
            //recupero solo gli autori dal json passato. I libri verranno procesasti in ProcessSaves()
            var authorDtos = Deserialize<AuthorDto>(records, EntityRecord.ENTITY_AUTHOR)
                .Where(b => b.Id > 0).ToList();
            if (authorDtos.Count > 0)
            {
                await _authorService.SaveRecsDto(authorDtos);
                await _context.SaveChangesAsync();
            }
        }

        private async Task ProcessSaves(List<EntityRecord> records)
        {
            //recupero i libri dal json passato
            var bookDtos = Deserialize<BookDto>(records, EntityRecord.ENTITY_BOOK);
            if (bookDtos.Count > 0)
            {
                await _bookService.SaveRecsDto(bookDtos);
                await _context.SaveChangesAsync();
            }
        }

        private static List<T> Deserialize<T>(List<EntityRecord> records, string entityType)
        {
            return records
                .Where(r => string.Equals(r.EntityType, entityType, StringComparison.OrdinalIgnoreCase))
                .Select(r => JsonSerializer.Deserialize<T>(r.Entity.GetRawText(), new JsonSerializerOptions { Converters = { new JsonStringEnumConverter() } }))
                .Where(x => x != null)
                .Select(x => x!)
                .ToList();
        }

        private async Task CleanupOrphanAuthors()
        {
            var orphanAuthors = await _context.Authors
                .Where(a => !a.Books.Any())
                .ToListAsync();

            if (orphanAuthors.Count > 0)
            {
                _context.Authors.RemoveRange(orphanAuthors);
                await _context.SaveChangesAsync();
            }
        }

    }
}
