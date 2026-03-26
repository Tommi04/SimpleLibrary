using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using SimpleLibrary.Models.Interfaces;

namespace SimpleLibrary.Models
{
    public class BaseEntity : IBaseEntity
    {
        [Key]
        public int Id { get; set; }
    }
}