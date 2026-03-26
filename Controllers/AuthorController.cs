using Microsoft.AspNetCore.Mvc;
using SimpleLibrary;
using SimpleLibrary.Controllers;
using SimpleLibrary.DtoS;
using SimpleLibrary.Services.Author.Interfaces;
using AuthorModel = SimpleLibrary.Models.Author;

namespace Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthorController(ILogger<AuthorController> logger, IAuthorService service, ApplicationDbContext context)
        : BaseController<IAuthorService, AuthorModel, AuthorDto>(logger, service, context)
    {
        [HttpGet("Get/{Pseudonym}")]
        public async Task<List<AuthorDto>> GetRecordPseudonym(string Pseudonym)
        {
            return await _service.GetDto(null, Pseudonym);
        }
    }
}