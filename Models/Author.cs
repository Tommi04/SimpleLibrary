using Microsoft.EntityFrameworkCore;

namespace SimpleLibrary.Models
{
    [Index(nameof(Pseudonym), IsUnique = true)]
    public class Author : BaseEntity
    {
        public string Pseudonym { get; set; } = "";
        public string Name { get; set; } = "";
        public string Surname { get; set; } = "";
        public virtual List<Book> Books { get; set; } = new();
    }
}