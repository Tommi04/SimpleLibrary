namespace SimpleLibrary.DtoS
{
    public class BaseAuthorDto : BaseDto
    {
        public string Name { get; set; } = "";
        public string Surname { get; set; } = "";
        public string Pseudonym { get; set; } = "";
    }
}