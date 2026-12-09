// Makes a colourful "book cover" from the title, so no images are needed
const palettes = [
["#4338ca", "#6366f1"],
["#0f766e", "#14b8a6"],
["#b45309", "#f59e0b"],
["#be123c", "#fb7185"],
["#7c3aed", "#a78bfa"],
["#0369a1", "#38bdf8"],
["#15803d", "#4ade80"],
["#9a3412", "#fb923c"],
];
const pick = (text = "") => {
let hash = 0;
for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
return palettes[hash % palettes.length];
};
export default function BookCover({ title, author, size = "md" }) {
const [from, to] = pick(title);
return (
<div
className={`book-cover cover-${size}`}
style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}
>
<div className="cover-spine" />
<div className="cover-title">{title}</div>
{size !== "sm" && <div className="cover-author">{author}</div>}
</div>
);
}