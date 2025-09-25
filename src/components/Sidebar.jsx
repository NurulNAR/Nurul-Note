import { useState, useRef } from "react";
import { createPortal } from "react-dom";

export default function Sidebar({
  notebooks,
  selected,
  onSelect,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  categories,
  collapsed,
}) {
  const [newCategory, setNewCategory] = useState("");
  const [icon, setIcon] = useState("📝");
  const [color, setColor] = useState("bg-blue-100");

  // Edit mode state
  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState("");
  const [editIcon, setEditIcon] = useState("");
  const [editColor, setEditColor] = useState("bg-blue-100");

  // Tooltip state
  const [tooltip, setTooltip] = useState({ visible: false, text: "", x: 0, y: 0 });

  const handleAdd = () => {
    if (!newCategory.trim()) return;
    onAddCategory(newCategory, icon, color);
    setNewCategory("");
  };

  const handleEditSave = (oldName) => {
    onEditCategory(oldName, editName, editIcon, editColor);
    setEditing(null);
  };

  return (
    <>
      <div className="p-2 flex flex-col gap-2">
        {!collapsed && <h2 className="font-bold mb-2">Notebooks</h2>}

        {notebooks.map((book) => (
          <div
            key={book}
            className={`relative group flex items-center justify-between p-2 mb-1 rounded cursor-pointer ${
              selected === book
                ? "bg-blue-500 text-white"
                : "bg-white hover:bg-blue-100"
            } ${collapsed ? "w-16" : ""}`}
            onMouseEnter={(e) => {
              if (collapsed) {
                const rect = e.currentTarget.getBoundingClientRect();
                setTooltip({
                  visible: true,
                  text: book,
                  x: rect.right + 8, // position to the right
                  y: rect.top + rect.height / 2, // center vertically
                });
              }
            }}
            onMouseLeave={() => setTooltip({ visible: false, text: "", x: 0, y: 0 })}
          >
            {/* Normal display OR Edit mode */}
            {editing === book ? (
              <div className="flex flex-col gap-1 w-full">
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="border rounded p-1 text-sm"
                  placeholder="Category name"
                />
                <input
                  value={editIcon}
                  onChange={(e) => setEditIcon(e.target.value)}
                  className="border rounded p-1 text-sm"
                  placeholder="Emoji icon"
                />
                <select
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                  className="border rounded p-1 text-sm"
                >
                  <option value="bg-blue-100">Blue</option>
                  <option value="bg-yellow-100">Yellow</option>
                  <option value="bg-green-100">Green</option>
                  <option value="bg-purple-100">Purple</option>
                  <option value="bg-pink-100">Pink</option>
                </select>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleEditSave(book)}
                    className="flex-1 bg-green-500 text-white text-xs py-1 rounded"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditing(null)}
                    className="flex-1 bg-gray-400 text-white text-xs py-1 rounded"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div
                  onClick={() => onSelect(book)}
                  className="flex items-center gap-2 flex-1"
                >
                  <span>{categories[book]?.icon || "📒"}</span>
                  {!collapsed && <span>{book}</span>}
                </div>

                {/* Action buttons */}
                {!collapsed &&
                  book !== "All" &&
                  ![].includes(book) && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditing(book);
                          setEditName(book);
                          setEditIcon(categories[book]?.icon || "📝");
                          setEditColor(categories[book]?.color || "bg-blue-100");
                        }}
                        className="text-blue-600 text-xs"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => onDeleteCategory(book)}
                        className="text-red-600 text-xs"
                      >
                        ✖
                      </button>
                    </div>
                  )}
              </>
            )}
          </div>
        ))}

        {/* Add new category */}
        {!collapsed && (
          <div className="flex flex-col gap-2 mt-4">
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="border rounded p-2 text-sm"
              placeholder="Category name..."
            />
            <input
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="border rounded p-2 text-sm"
              placeholder="Emoji icon (e.g. ✈️)"
            />
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="border rounded p-2 text-sm"
            >
              <option value="bg-blue-100">Blue</option>
              <option value="bg-yellow-100">Yellow</option>
              <option value="bg-green-100">Green</option>
              <option value="bg-purple-100">Purple</option>
              <option value="bg-pink-100">Pink</option>
            </select>
            <button
              onClick={handleAdd}
              className="bg-green-500 text-white py-1 rounded text-sm"
            >
              Add Category
            </button>
          </div>
        )}
      </div>

      {/* Tooltip Portal */}
      {tooltip.visible &&
        createPortal(
          <div
            className="fixed bg-gray-800 text-white text-xs px-2 py-1 rounded shadow z-50 pointer-events-none"
            style={{
              top: `${tooltip.y}px`,
              left: `${tooltip.x}px`,
              transform: "translateY(-50%)",
            }}
          >
            {tooltip.text}
          </div>,
          document.body
        )}
    </>
  );
}
