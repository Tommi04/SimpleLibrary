using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SimpleLibrary.Models;

namespace SimpleLibrary.Mapping
{
    public class BaseEntityMapping<T> : IEntityTypeConfiguration<T>
        where T : BaseEntity
    {
        public void Configure(EntityTypeBuilder<T> builder)
        {
            ConfigureInner(builder);
        }

        protected virtual void ConfigureInner(EntityTypeBuilder<T> builder)
        { }
    }
}