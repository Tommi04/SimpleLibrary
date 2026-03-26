using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SimpleLibrary.Models;

namespace SimpleLibrary.Mapping
{
    public class BookMapping : BaseEntityMapping<Book>
    {
        protected override void ConfigureInner(EntityTypeBuilder<Book> builder)
        {
            base.ConfigureInner(builder);

            builder.HasMany(b => b.Authors).WithMany(a => a.Books);
        }
    }
}