using Microsoft.EntityFrameworkCore;
using SimpleLibrary;
using SimpleLibrary.Services.Author;
using SimpleLibrary.Services.Author.Interfaces;
using SimpleLibrary.Services.Book;
using SimpleLibrary.Services.Book.Interfaces;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
    });
builder.Services.AddSwaggerGen();

// Configure CORS to allow only localhost
builder.Services.AddCors(options =>
{
    options.AddPolicy("LocalhostOnly", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddAutoMapper(cfg => { cfg.AddMaps(typeof(Program).Assembly); });

builder.Services.AddScoped<IBookService, BookService>();
builder.Services.AddScoped<IAuthorService, AuthorService>();

//configura un nuovo dbContext che usi sqlite
DirectoryInfo sqlitPath = Directory.CreateDirectory(Directory.GetCurrentDirectory() + "\\Sqlite");
var dbPath = Path.Combine(sqlitPath.FullName, "library.db");
builder.Services.AddDbContext<ApplicationDbContext>(options => options.UseSqlite($"Data Source={dbPath}"));
// builder.Services.AddDbContext<ApplicationDbContext>(options => options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

// Crea il database automaticamente se non esiste
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
}
Console.WriteLine($"✅ Database created/verified: {File.Exists(dbPath)}");

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("LocalhostOnly");
app.UseHttpsRedirection();
app.MapControllers();


app.Run();