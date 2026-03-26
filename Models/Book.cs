using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

namespace SimpleLibrary.Models
{
    [Index(nameof(ISBN), IsUnique = true)]
    public class Book : BaseEntity
    {
        public string ISBN { get; set; } = "";
        public string Title { get; set; } = "";
        public GenreTypes Genre { get; set; } = 0;
        public virtual List<Author> Authors { get; set; } = new();
    }
}