using SimpleLibrary.Models;

namespace SimpleLibrary.DtoS
{
    public class BaseBookDto : BaseDto
    {
        public string ISBN { get; set; } = "";
        public string Title { get; set; } = "";
        public GenreTypes Genre { get; set; } = 0;
    }
}