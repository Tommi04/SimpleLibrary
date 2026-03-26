using Microsoft.AspNetCore.Mvc;
using SimpleLibrary.DtoS.Interface;
using SimpleLibrary.Models.Interfaces;
using SimpleLibrary.Services.Interfaces;

namespace SimpleLibrary.Controllers
{
    [Route("[controller]")]
    public class BaseController<TService, T, TDto>(ILogger<BaseController<TService, T, TDto>> logger, TService service, ApplicationDbContext context) : Controller
        where TService : IBaseService<T, TDto>
        where T : IBaseEntity
        where TDto : IBaseDto, new()
    {
        protected readonly TService _service = service;
        protected readonly ILogger<BaseController<TService, T, TDto>> _logger = logger;
        protected readonly ApplicationDbContext _context = context;

        [HttpGet("Get/{id:int}")]
        public async Task<List<TDto>> Get(int? id)
        {
            try
            {
                return await _service.GetDto(id);
            }
            catch (Exception ex)
            {
                throw new Exception($"Errore in recupero record con id {id}: {ex.Message}");
            }
        }

        [HttpGet("GetAll")]
        public async Task<List<TDto>> GetAll()
        {
            try
            {
                return await _service.GetDto();
            }
            catch (Exception ex)
            {
                throw new Exception($"Errore in recupero di tutti i record di tipo {typeof(TDto)}: {ex.Message}");
            }
        }

        protected async Task<List<TDto>> RunOpTransaction(Func<TService, Task<List<TDto>>> predicate)
        {
            using var trx = await _context.Database.BeginTransactionAsync();

            try
            {
                List<TDto> dtoS = await predicate(_service);
                _context.SaveChanges();
                await trx.CommitAsync();
                return dtoS;
            }
            catch (Exception ex)
            {
                await trx.RollbackAsync();

                //impostare i log
                throw;
            }
        }

        protected async Task RunOpTransaction(Func<TService, Task> predicate)
        {
            using var trx = await _context.Database.BeginTransactionAsync();

            try
            {
                await predicate(_service);
                _context.SaveChanges();
                await trx.CommitAsync();
            }
            catch (Exception ex)
            {
                await trx.RollbackAsync();

                //impostare i log
                throw;
            }
        }
    }
}