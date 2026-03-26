using SimpleLibrary.DtoS.Interface;
using SimpleLibrary.Models.Interfaces;

namespace SimpleLibrary.Services.Interfaces
{
    public interface IBaseService<T, TDto>
        where T : IBaseEntity
        where TDto : IBaseDto
    {
        Task SaveRecsDto(List<TDto> recDto);
        Task<List<TDto>> GetDto(int? id = null, string? cod = null);
        Task<bool> RemoveRecs(List<int> idsToRemove);
    }
}