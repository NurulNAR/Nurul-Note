import { useState } from "react";

export default function ChatPanel({
  notes,
  notebook,
  categories,
  onAddNote,
  onEditNote,
  onDeleteNote,
}) {
  const [input, setInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    Object.keys(categories)[0] || ""
  );
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("current"); // ✅ "current" or "all"

  const handleAdd = () => {
    if (!input.trim()) return;
    const category = notebook === "All" ? selectedCategory : notebook;
    onAddNote(input, category);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleAdd();
  };

  const handleEditSave = (note) => {
    if (!editText.trim()) return;
    onEditNote(note.id, note.category || notebook, editText);
    setEditingId(null);
    setEditText("");
  };

  // Helper: highlights matching search text
    const highlightText = (text, query) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-yellow-200">{part}</mark>
        ) : (
        part
        )
    );
    };


  // Apply search + filter
  const filteredNotes = notes.filter((note) => {
    const matchText = note.text.toLowerCase().includes(search.toLowerCase());

    if (filterMode === "all") {
      // If searching across all categories, just check text
      return matchText;
    } else {
      // Only match within the current notebook (default behavior)
      return matchText && (note.category === notebook || notebook === "All");
    }
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header with search + filter */}
      <div className="p-4 border-b flex items-center gap-2">
        <span className="font-bold flex-1">{notebook} Notes</span>

        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded px-2 py-1 text-sm"
        />

        <select
          value={filterMode}
          onChange={(e) => setFilterMode(e.target.value)}
          className="border rounded px-2 py-1 text-sm"
        >
          <option value="current">This notebook</option>
          <option value="all">All notebooks</option>
        </select>
      </div>

      {/* Notes list */}
      <div className="flex-1 p-4 overflow-y-auto overflow-x-visible space-y-2">
        {filteredNotes.length > 0 ? (
          filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`p-2 rounded max-w-md flex justify-between items-start ${
                note.color || categories[note.category || notebook]?.color
              }`}
            >
              <div className="flex-1">
                {editingId === note.id ? (
                  <input
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleEditSave(note)}
                    className="w-full border rounded p-1"
                  />
                ) : (
                  <p>{highlightText(note.text, search)}</p>
                )}
                <small className="text-gray-500 text-xs">
                  {note.timestamp}
                  {note.category ? ` • ${note.category}` : ""}
                </small>
              </div>

              <div className="ml-2 flex gap-1">
                {editingId === note.id ? (
                  <button
                    onClick={() => handleEditSave(note)}
                    className="text-green-600 text-xs"
                  >
                    Save
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setEditingId(note.id);
                      setEditText(note.text);
                    }}
                    className="text-blue-600 text-xs"
                  >
                    ✎
                  </button>
                )}
                <button
                  onClick={() =>
                    onDeleteNote(note.id, note.category || notebook)
                  }
                  className="text-red-600 text-xs"
                >
                  🗑
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-400 italic">No notes found</p>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t flex gap-2">
        {notebook === "All" && (
          <select
            className="border rounded p-2"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {Object.keys(categories).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        )}

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 border rounded p-2"
          placeholder={`Write a ${notebook} note...`}
        />
        <button
          onClick={handleAdd}
          className="bg-blue-500 text-white px-4 rounded"
        >
          Add
        </button>
      </div>
    </div>
  );
}
