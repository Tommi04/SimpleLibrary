using SimpleLibrary.DtoS;
using SimpleLibrary.Services.Interfaces;
using AuthorModel = SimpleLibrary.Models.Author;

namespace SimpleLibrary.Services.Author.Interfaces
{
    public interface IAuthorService : IBaseService<AuthorModel, AuthorDto>
    { }
}