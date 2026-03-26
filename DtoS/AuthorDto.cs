namespace SimpleLibrary.DtoS
{
    public class AuthorDto : BaseAuthorDto
    {
        public virtual List<BaseBookDto> Books { get; set; } = new();
    }
}