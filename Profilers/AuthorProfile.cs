using AutoMapper;
using SimpleLibrary.DtoS;
using SimpleLibrary.Models;

namespace SimpleLibrary.Profilers
{
    public class AuthorProfile : Profile
    {
        public AuthorProfile()
        {
            CreateMap<AuthorDto, Author>().ForMember(a => a.Books, opt => opt.Ignore());
            CreateMap<Author, AuthorDto>();
            CreateMap<BaseAuthorDto, Author>().ReverseMap();
        }
    }

}