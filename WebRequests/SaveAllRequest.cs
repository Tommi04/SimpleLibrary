using System.Text.Json;

namespace SimpleLibrary.WebRequests
{
    public class SaveAllRequest
    {
        public List<EntityRecord> ToSave { get; set; } = [];
        public List<EntityRecord> ToDelete { get; set; } = [];
    }

    public class EntityRecord
    {
        public const string ENTITY_BOOK = "BOOK";
        public const string ENTITY_AUTHOR = "AUTHOR";

        public string EntityType { get; set; } = string.Empty;
        public JsonElement Entity { get; set; }
    }
}
