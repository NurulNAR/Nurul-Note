import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import ChatPanel from "./components/ChatPanel";

export default function App() {
  const defaultNotes = {
    //Work: { icon: "💼", color: "bg-yellow-100", notes: [] },
    //Personal: { icon: "🏠", color: "bg-green-100", notes: [] },
    //Study: { icon: "📚", color: "bg-purple-100", notes: [] },
  };

  const migrateData = (raw) => {
    if (!raw) return defaultNotes;
    try {
      const parsed = JSON.parse(raw);
      // If old format: { Work: [note, ...] }
      if (Array.isArray(Object.values(parsed)[0])) {
        return Object.fromEntries(
          Object.entries(parsed).map(([k, arr]) => [
            k,
            { icon: "📝", color: "bg-blue-100", notes: arr },
          ])
        );
      }
      return parsed; // already new format
    } catch {
      return defaultNotes;
    }
  };

  const [notes, setNotes] = useState(() =>
    migrateData(localStorage.getItem("notes-app-data"))
  );


  const [selectedNotebook, setSelectedNotebook] = useState("All");
  const [collapsed, setCollapsed] = useState(false); // ✅ new

  useEffect(() => {
    localStorage.setItem("notes-app-data", JSON.stringify(notes));
  }, [notes]);

  const allNotes = Object.entries(notes).flatMap(([category, data]) =>
    (data?.notes || []).map((n) => ({
      ...n,
      category,
      color: data?.color || "bg-blue-100",
    }))
  );

  const addNote = (text, category) => {
    const newNote = {
      id: Date.now(),
      text,
      timestamp: new Date().toLocaleString(),
    };
    setNotes((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        notes: [...(prev[category]?.notes || []), newNote],
      },
    }));
  };

  const editNote = (id, category, newText) => {
    setNotes((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        notes: prev[category].notes.map((note) =>
          note.id === id
            ? { ...note, text: newText, timestamp: new Date().toLocaleString() }
            : note
        ),
      },
    }));
  };

  const deleteNote = (id, category) => {
    setNotes((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        notes: prev[category].notes.filter((note) => note.id !== id),
      },
    }));
  };

  const clearAllNotes = () => {
    if (confirm("Are you sure you want to clear all notes?")) {
      setNotes(defaultNotes);
      localStorage.removeItem("notes-app-data");
    }
  };

  const addCategory = (name, icon, color) => {
    if (!name.trim() || notes[name]) return;
    setNotes((prev) => ({
      ...prev,
      [name]: { icon, color, notes: [] },
    }));
  };

  const editCategory = (oldName, newName, newIcon, newColor) => {
    if (!newName.trim()) return;
    setNotes((prev) => {
      const updated = { ...prev };
      if (!updated[oldName]) return prev;

      // Copy old notes into new category
      updated[newName] = {
        icon: newIcon,
        color: newColor,
        notes: updated[oldName].notes,
      };

      // Delete old category if name changed
      if (newName !== oldName) {
        delete updated[oldName];
      }

      return updated;
    });

    // If currently viewing old category, switch to new one
    if (selectedNotebook === oldName) {
      setSelectedNotebook(newName);
    }
  };

  const deleteCategory = (name) => {
    if (confirm(`Delete category "${name}" and all its notes?`)) {
      setNotes((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
      if (selectedNotebook === name) {
        setSelectedNotebook("All");
      }
    }
  };

  return (
    <div className="h-screen flex">
      {/* Sidebar */}
      <div
        className={`${
          collapsed ? "w-16" : "w-64"
        } bg-gray-100 border-r flex flex-col transition-all duration-300`}
      >
        {/* Collapse toggle */}
        <div className="p-2 flex justify-end">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-xs bg-gray-300 px-2 py-1 rounded hover:bg-gray-400"
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>

        {/* Sidebar content */}
        <div className="flex-1 overflow-y-auto overflow-x-visible">
          <Sidebar
            notebooks={["All", ...Object.keys(notes)]}
            selected={selectedNotebook}
            onSelect={setSelectedNotebook}
            onAddCategory={addCategory}
            onEditCategory={editCategory}
            onDeleteCategory={deleteCategory}
            categories={notes}
            collapsed={collapsed}
          />
        </div>

        {/* Clear Button */}
        {!collapsed && (
          <div className="p-4">
            <button
              onClick={clearAllNotes}
              className="w-full bg-red-500 text-white py-2 rounded hover:bg-red-600"
            >
              Clear All Notes
            </button>
          </div>
        )}
      </div>

      {/* Chat Panel */}
      <div className="flex-1 bg-white">
        <ChatPanel
          notes={
            selectedNotebook === "All"
              ? allNotes // already normalized
              : (notes[selectedNotebook]?.notes || []).map((n) => ({
                  ...n,
                  category: selectedNotebook,
                  color: notes[selectedNotebook]?.color || "bg-blue-100",
                }))
          }
          notebook={selectedNotebook}
          categories={notes}
          onAddNote={addNote}
          onEditNote={editNote}
          onDeleteNote={deleteNote}
        />
      </div>
    </div>
  );
}
