using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SimpleLibrary.Models;

namespace SimpleLibrary.Mapping
{
    public class AuthorMapping : BaseEntityMapping<Author>
    {
        protected override void ConfigureInner(EntityTypeBuilder<Author> builder)
        {
            base.ConfigureInner(builder);

            //La relazione many-to-many è configurata nel mapping dei Books
        }
    }
}