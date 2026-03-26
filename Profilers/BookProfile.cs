using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SimpleLibrary.DtoS;
using SimpleLibrary.Models;

namespace SimpleLibrary.Profilers
{
    public class BookProfile : Profile
    {
        public BookProfile()
        {
            CreateMap<BookDto, Book>().ForMember(b => b.Authors, opt => opt.Ignore());
            CreateMap<Book, BookDto>();
            CreateMap<BaseBookDto, Book>().ReverseMap();
        }
    }
}