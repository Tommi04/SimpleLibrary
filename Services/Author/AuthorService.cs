using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SimpleLibrary.DtoS;
using SimpleLibrary.Services.Author.Interfaces;
using AuthorModel = SimpleLibrary.Models.Author;

namespace SimpleLibrary.Services.Author
{
    public class AuthorService(IMapper mapper, ApplicationDbContext context) : BaseService<AuthorModel, AuthorDto, IAuthorService>(mapper, context), IAuthorService
    {
        protected override IQueryable<AuthorModel> ImplementQueryGet(IQueryable<AuthorModel> query, string? cod = null)
        {
            query = query.Include(a => a.Books);
            if (!string.IsNullOrEmpty(cod))
            {
                query = query.Where(a => a.Pseudonym == cod);
            }
            return query;
        }

        public override async Task SaveRecsDto(List<AuthorDto> authorDtos)
        {
            foreach (AuthorDto authorToModify in authorDtos.Where(a => a.Id > 0))
            {
                //riprendo l'autore da db per popolare i libri dell'autore modificato
                AuthorModel author = _context.Authors.Find(authorToModify.Id) ?? throw new Exception($"Autore con id {authorToModify.Id} non trovato");
                _mapper.Map(authorToModify, author);
                _context.Authors.Update(author); //il profile esclude i libri dal mapping
            }
        }
    }
}