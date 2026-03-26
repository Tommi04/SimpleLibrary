namespace SimpleLibrary.DtoS
{
    public class BookDto : BaseBookDto
    {
        public virtual List<BaseAuthorDto> Authors { get; set; } = new();
    }
}