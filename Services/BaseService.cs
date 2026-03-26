using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SimpleLibrary.DtoS.Interface;
using SimpleLibrary.Models.Interfaces;
using SimpleLibrary.Services.Interfaces;

namespace SimpleLibrary.Services
{
    public class BaseService<T, TDto, TInterface>(IMapper mapper, ApplicationDbContext context) : IBaseService<T, TDto>
        where T : class, IBaseEntity, new()
        where TDto : IBaseDto
        where TInterface : IBaseService<T, TDto>
    {
        protected readonly IMapper _mapper = mapper;
        protected readonly ApplicationDbContext _context = context;

        public virtual async Task SaveRecsDto(List<TDto> recsDto) { }

        public virtual async Task<List<TDto>> GetDto(int? id = null, string? cod = null)
        {
            var query = _context.Set<T>().AsQueryable();
            if (id.HasValue)
            {
                query.Where(rec => rec.Id == id.Value);
            }
            query = ImplementQueryGet(query, cod);
            List<T> recs = await query.ToListAsync();
            if (recs != null && recs.Count > 0)
            {
                return _mapper.Map<List<TDto>>(recs);
            }
            return [];
        }

        public virtual async Task<bool> RemoveRecs(List<int> ids)
        {
            List<T>? recsToRemove = await _context.Set<T>().Where(r => ids.Contains(r.Id)).ToListAsync();
            if (recsToRemove?.Count > 0 && await ValidateRemove(recsToRemove))
            {
                _context.Set<T>().RemoveRange(recsToRemove);
            }
            return true;
        }

        protected async virtual Task<bool> ValidateAdd(List<TDto> recDto)
        {
            return true;
        }

        protected async virtual Task<bool> ValidateRemove(List<T> recsDto)
        {
            return true;
        }

        protected virtual IQueryable<T> ImplementQueryGet(IQueryable<T> query, string? cod = null)
        {
            return query;
        }

        protected virtual async Task<List<T>> GetOldRecs(List<int> ids)
        {
            return await _context.Set<T>()
                .Where(e => ids.Contains(e.Id))
                .ToListAsync();
        }
    }
}