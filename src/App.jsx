import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
  ShoppingCart,
  Car,
  Pill,
  MoreHorizontal,
  Trash2,
  History,
  Download,
  Upload,
  X,
  Calendar,
  Check,
  RotateCcw,
} from "lucide-react";

// Lógica de mapeamento de Emojis
const getEmoji = (name) => {
  const n = name.toLowerCase();
  if (n.includes("leite")) return "🥛";
  if (n.includes("pão") || n.includes("pao")) return "🍞";
  if (n.includes("carne") || n.includes("frango")) return "🥩";
  if (n.includes("arroz") || n.includes("feijao")) return "🍚";
  if (n.includes("remédio") || n.includes("remedio") || n.includes("pilula")) return "💊";
  if (n.includes("uber") || n.includes("corrida") || n.includes("carro")) return "🚗";
  if (n.includes("fruta") || n.includes("maçã") || n.includes("banana")) return "🍎";
  if (n.includes("limpeza") || n.includes("sabão")) return "🧼";
  if (n.includes("cerveja") || n.includes("vinho") || n.includes("drink")) return "🍺";
  if (n.includes("doce") || n.includes("chocolate")) return "🍫";
  if (n.includes("ovo")) return "🥚";
  if (n.includes("café") || n.includes("cafe")) return "☕";
  if (n.includes("pizza")) return "🍕";
  if (n.includes("hamburguer")) return "🍔";
  return "📦";
};

const CATEGORIES = [
  { id: "mercado", label: "Mercado", icon: <ShoppingCart className="w-4 h-4" />, color: "emerald" },
  { id: "farmacia", label: "Farmácia", icon: <Pill className="w-4 h-4" />, color: "rose" },
  { id: "uber", label: "Uber", icon: <Car className="w-4 h-4" />, color: "gray" },
  { id: "outros", label: "Outros", icon: <MoreHorizontal className="w-4 h-4" />, color: "blue" },
];

const COLOR = {
  emerald: {
    wash: "bg-emerald-100/70",
    ring: "ring-emerald-300",
    badge: "bg-emerald-600",
    badgeText: "text-emerald-50",
    softText: "text-emerald-700",
  },
  rose: {
    wash: "bg-rose-100/70",
    ring: "ring-rose-300",
    badge: "bg-rose-600",
    badgeText: "text-rose-50",
    softText: "text-rose-700",
  },
  gray: {
    wash: "bg-gray-100/70",
    ring: "ring-gray-300",
    badge: "bg-gray-700",
    badgeText: "text-gray-50",
    softText: "text-gray-700",
  },
  blue: {
    wash: "bg-blue-100/70",
    ring: "ring-blue-300",
    badge: "bg-blue-600",
    badgeText: "text-blue-50",
    softText: "text-blue-700",
  },
};

const normalizeName = (s) =>
  (s || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export default function App() {
  const [items, setItems] = useState([]);
  const [history, setHistory] = useState([]);

  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("mercado");

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // modal de arquivar (opcional)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [blockDays, setBlockDays] = useState(0);

  // Carregar dados
  useEffect(() => {
    try {
      const savedItems = localStorage.getItem("shoprun_items");
      const savedHistory = localStorage.getItem("shoprun_history");
      if (savedItems) setItems(JSON.parse(savedItems));
      if (savedHistory) setHistory(JSON.parse(savedHistory));
    } catch (e) {
      console.error("Erro ao carregar do localStorage", e);
    }
  }, []);

  // Salvar automaticamente
  useEffect(() => {
    try {
      localStorage.setItem("shoprun_items", JSON.stringify(items));
      localStorage.setItem("shoprun_history", JSON.stringify(history));
    } catch (e) {
      console.error("Erro ao salvar no localStorage", e);
    }
  }, [items, history]);

  const addItem = (e) => {
    e.preventDefault();
    const name = itemName.trim();
    if (!name) return;

    // Se estiver bloqueado no histórico, não deixa adicionar
    const key = normalizeName(name);
    const blocked = history.find(
      (h) => normalizeName(h.name) === key && h.blockUntil && new Date(h.blockUntil) > new Date()
    );
    if (blocked) {
      const until = new Date(blocked.blockUntil).toLocaleDateString("pt-BR");
      alert(`Esse item está bloqueado até ${until}.`);
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      name,
      emoji: getEmoji(name),
      category,
      createdAt: new Date().toISOString(),
      purchased: false,
      purchasedAt: null,
    };

    setItems([newItem, ...items]);
    setItemName("");
  };

  const deleteItem = (id) => setItems(items.filter((i) => i.id !== id));

  // "Pintar" = marcar como comprado (sem barra)
  const paintItem = (id) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (item.purchased) return item; // evita desfazer por clique acidental
        return { ...item, purchased: true, purchasedAt: new Date().toISOString() };
      })
    );
  };

  const undoPaint = (id) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, purchased: false, purchasedAt: null } : item)));
  };

  const openArchiveModal = (item) => {
    setSelectedItem(item);
    setBlockDays(0);
    setIsModalOpen(true);
  };

  const archiveToHistory = () => {
    if (!selectedItem) return;

    const completedAt = selectedItem.purchasedAt || new Date().toISOString();
    const blockUntil = blockDays > 0 ? new Date(Date.now() + blockDays * 24 * 60 * 60 * 1000).toISOString() : null;

    const historyItem = {
      ...selectedItem,
      completedAt,
      blockDays,
      blockUntil,
    };

    setHistory([historyItem, ...history]);
    setItems(items.filter((i) => i.id !== selectedItem.id));
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  const downloadJSON = () => {
    const data = { items, history };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shoprun-backup.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const uploadJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (Array.isArray(data.items)) setItems(data.items);
        if (Array.isArray(data.history)) setHistory(data.history);
      } catch (err) {
        console.error("Erro ao importar JSON", err);
        alert("Erro ao importar JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const groupedItems = useMemo(() => {
    return CATEGORIES.reduce((acc, cat) => {
      acc[cat.id] = items.filter((i) => i.category === cat.id);
      return acc;
    }, {});
  }, [items]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex overflow-hidden">
      {/* Conteúdo Principal */}
      <main className="flex-1 flex flex-col max-w-2xl mx-auto w-full p-4 md:p-6 h-screen overflow-y-auto pb-24">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-indigo-600 uppercase">ShopRun</h1>
            <p className="text-slate-500 text-xs font-bold">Pinte o item para dizer que comprou</p>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200"
              title="Histórico"
            >
              <History className="w-5 h-5 text-slate-600" />
            </button>
            <button
              onClick={downloadJSON}
              className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200"
              title="Baixar backup"
            >
              <Download className="w-5 h-5 text-slate-600" />
            </button>
            <label
              className="p-2 hover:bg-white rounded-xl cursor-pointer transition-all border border-transparent hover:border-slate-200"
              title="Importar backup"
            >
              <Upload className="w-5 h-5 text-slate-600" />
              <input type="file" className="hidden" accept=".json" onChange={uploadJSON} />
            </label>
          </div>
        </header>

        {/* Formulário de Adição */}
        <form
          onSubmit={addItem}
          className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col gap-3"
        >
          <div className="relative">
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Nome do item ou corrida..."
              className="w-full pl-4 pr-12 py-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl">
              {itemName ? getEmoji(itemName) : "❓"}
            </div>
          </div>

          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 bg-slate-50 px-3 py-3 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer font-bold text-xs uppercase"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 font-bold shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" /> ADICIONAR
            </button>
          </div>
        </form>

        {/* Lista de Itens: pintura no CARD (sem barra) */}
        <div className="space-y-6">
          {CATEGORIES.map((cat) => {
            const catItems = groupedItems[cat.id];
            if (!catItems || catItems.length === 0) return null;

            const c = COLOR[cat.color];

            return (
              <div key={cat.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <h2 className="font-black text-xs text-slate-400 uppercase tracking-widest">{cat.label}</h2>
                  <div className="h-[1px] flex-1 bg-slate-200"></div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => paintItem(item.id)}
                      className={[
                        "relative overflow-hidden group bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-pointer select-none active:scale-[0.98] transition-all",
                        item.purchased ? `ring-2 ${c.ring}` : "",
                      ].join(" ")}
                    >
                      {/* “Pintura” real: camada cobrindo o card inteiro */}
                      <div
                        className={[
                          "absolute inset-0 pointer-events-none transition-opacity duration-300",
                          c.wash,
                          item.purchased ? "opacity-100" : "opacity-0",
                        ].join(" ")}
                      />
                      <div
                        className={[
                          "absolute inset-0 pointer-events-none transition-opacity duration-300",
                          "bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.7),transparent_60%)]",
                          item.purchased ? "opacity-100" : "opacity-0",
                        ].join(" ")}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={[
                              "text-3xl transition-all",
                              item.purchased ? "grayscale-0 saturate-150" : "grayscale",
                            ].join(" ")}
                          >
                            {item.emoji}
                          </span>

                          <div>
                            <p
                              className={[
                                "font-bold",
                                item.purchased ? "text-slate-700 line-through opacity-70" : "text-slate-800",
                              ].join(" ")}
                            >
                              {item.name}
                            </p>

                            <p className="text-[10px] font-bold uppercase">
                              {item.purchased ? (
                                <span className={c.softText}>COMPRADO ✅</span>
                              ) : (
                                <span className="text-slate-400">TOQUE PARA PINTAR</span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {/* Desfazer pintura */}
                          {item.purchased && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  undoPaint(item.id);
                                }}
                                className="p-2 text-slate-300 hover:text-slate-600 transition-colors"
                                title="Desfazer compra"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>

                              {/* Arquivar no histórico (opcional) */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openArchiveModal(item);
                                }}
                                className={["p-2 rounded-lg transition-colors", c.badge, c.badgeText, "hover:opacityLogbase0)\n          }\n          ")}]}\n                      >\n                        {/* “Pintura” real: camada cobrindo o card inteiro */}\n                        <div\n                          className={[\n                            "absolute inset-0 pointer-events-none transition-opacity duration-300",\n                            c.wash,\n                            item.purchased ? "opacity-100" : "opacity-0",\n                          ].join(" ")}\n                        />\n                        <div\n                          className={[\n                            "absolute inset-0 pointer-events-none transition-opacity duration-300",\n                            "bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.7),transparent_60%)]",\n                            item.purchased ? "opacity-100" : "opacity-0",\n                          ].join(" ")}\n                        />\n\n                        <div className="relative z-10 flex items-center justify-between gap-3">\n                          <div className="flex items-center gap-3">\n                            <span\n                              className={[\n                                "text-3xl transition-all",\n                                item.purchased ? "grayscale-0 saturate-150" : "grayscale",\n                              ].join(" ")}\n                            >\n                              {item.emoji}\n                            </span>\n\n                            <div>\n                              <p\n                                className={[\n                                  "font-bold",\n                                  item.purchased ? "text-slate-700 line-through opacity-70" : "text-slate-800",\n                                ].join(" ")}\n                              >\n                                {item.name}\n                              </p>\n\n                              <p className="text-[10px] font-bold uppercase">\n                                {item.purchased ? (\n                                  <span className={c.softText}>COMPRADO ✅</span>\n                                ) : (\n                                  <span className="text-slate-400">TOQUE PARA PINTAR</span>\n                                )}\n                              </p>\n                            </div>\n                          </div>\n\n                          <div className="flex items-center gap-1">\n                            {/* Desfazer pintura */}\n                            {item.purchased && (\n                              <>\n                                <button\n                                  onClick={(e) => {\n                                    e.stopPropagation();\n                                    undoPaint(item.id);\n                                  }}\n                                  className="p-2 text-slate-300 hover:text-slate-600 transition-colors"\n                                  title="Desfazer compra"\n                                >\n                                  <RotateCcw className="w-4 h-4" />\n                                </button>\n\n                                {/* Arquivar no histórico (opcional) */}\n                                <button\n                                  onClick={(e) => {\n                                    e.stopPropagation();\n                                    openArchiveModal(item);\n                                  }}\n                                  className={[\n                                    "p-2 rounded-lg transition-colors",\n                                    c.badge,\n                                    c.badgeText,\n                                    "hover:opacity-90",\n                                  ].join(" ")}\n                                  title="Salvar no histórico"\n                                >\n                                  <Check className="w-4 h-4" />\n                                </button>\n                              </>\n                            )}\n\n                            {/* Excluir */}\n                            <button\n                              onClick={(e) => {\n                                e.stopPropagation();\n                                deleteItem(item.id);\n                              }}\n                              className="p-2 text-slate-300 hover:text-rose-500 transition-colors"\n                              title="Excluir"\n                            >\n                              <Trash2 className="w-4 h-4" />\n                            </button>\n                          </div>\n                        </div>\n                      </div>\n                    ))}\n                  </div>\n                </div>\n              </div>\n            );\n          })}\n\n          {items.length === 0 && (\n            <div className="text-center py-16 opacity-30">\n              <ShoppingCart className="w-12 h-12 mx-auto mb-2" />\n              <p className="font-black text-xs uppercase tracking-tighter">Sua lista está limpa</p>\n            </div>\n          )}\n        </div>\n      </main>\n\n      {/* Menu Retrátil - Histórico */}\n      <aside\n        className={[\n          "fixed inset-y-0 right-0 w-full max-w-sm bg-slate-900 text-white shadow-2xl z-50 transform transition-transform duration-500 ease-in-out flex flex-col",\n          isHistoryOpen ? "translate-x-0" : "translate-x-full",\n        ].join(" ")}\n      >\n        <div className="p-6 border-b border-slate-800 flex items-center justify-between">\n          <div className="flex items-center gap-3">\n            <History className="w-5 h-5 text-indigo-400" />\n            <h2 className="text-lg font-black uppercase tracking-tight">Histórico</h2>\n          </div>\n          <button onClick={() => setIsHistoryOpen(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors">\n            <X className="w-6 h-6" />\n          </button>\n        </div>\n\n        <div className="flex-1 overflow-y-auto p-4 space-y-4">\n          {history.length === 0 ? (\n            <p className="text-center text-slate-600 py-10 text-xs font-bold uppercase">Nenhum registro</p>\n          ) : (\n            history.map((hItem, idx) => {\n              const isBlocked = hItem.blockUntil && new Date(hItem.blockUntil) > new Date();\n              const diffDays = isBlocked\n                ? Math.ceil((new Date(hItem.blockUntil) - new Date()) / (1000 * 60 * 60 * 24))\n                : 0;\n\n              return (\n                <div key={hItem.id + idx} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 relative overflow-hidden group">\n                  <div className="flex items-center gap-3">\n                    <span className="text-2xl">{hItem.emoji}</span>\n                    <div className="flex-1">\n                      <h4 className="font-bold text-sm">{hItem.name}</h4>\n                      <p className="text-[10px] text-slate-500 font-bold uppercase">\n                        Comprado em {new Date(hItem.completedAt).toLocaleDateString("pt-BR")}\n                      </p>\n                    </div>\n                    {isBlocked && (\n                      <div className="bg-orange-500/10 text-orange-500 text-[10px] px-2 py-1 rounded font-black border border-orange-500/20">\n                        {diffDays}D RESTANTES\n                      </div>\n                    )}\n                  </div>\n\n                  {isBlocked && (\n                    <div className="mt-3 pt-3 border-t border-slate-700 flex items-center gap-2 text-[10px] text-orange-400 font-bold italic">\n                      <Calendar className="w-3 h-3" /> BLOQUEADO ATÉ {new Date(hItem.blockUntil).toLocaleDateString("pt-BR")}\n                    </div>\n                  )}\n                </div>\n              );\n            })\n          )}\n        </div>\n\n        <div className="p-4 bg-slate-950">\n          <button\n            onClick={() => {\n              if (confirm("Limpar histórico?")) setHistory([]);\n            }}\n            className="w-full py-3 text-slate-500 text-[10px] font-black uppercase hover:text-rose-500 transition-colors flex items-center justify-center gap-2"\n          >\n            Limpar Tudo\n          </button>\n        </div>\n      </aside>\n\n      {/* Modal (opcional): arquivar no histórico + bloquear re-add */}\n      {isModalOpen && (\n        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">\n          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />\n          <div className="bg-white rounded-[32px] p-8 max-w-sm w-full relative z-10 shadow-2xl border border-slate-100 text-center">\n            <div className="text-7xl mb-4">{selectedItem?.emoji}</div>\n            <h3 className="text-2xl font-black mb-2 uppercase tracking-tighter italic">Salvar no histórico</h3>\n            <p className="text-slate-400 mb-6 text-xs font-bold uppercase tracking-wide">\n              Bloquear re-adição por quantos dias?\n            </p>\n\n            <div className="flex items-center justify-center gap-6 mb-8">\n              <button\n                onClick={() => setBlockDays(Math.max(0, blockDays - 1))}\n                className="w-14 h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-2xl font-black transition-colors"\n              >\n                -\n              </button>\n              <div className="text-5xl font-black w-20 text-indigo-600">{blockDays}</div>\n              <button\n                onClick={() => setBlockDays(blockDays + 1)}\n                className="w-14 h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-2xl font-black transition-colors"\n              >\n                +\n              </button>\n            </div>\n\n            <div className="flex flex-col gap-2">\n              <button\n                onClick={archiveToHistory}\n                className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95 flex items-center justify-center gap-2"\n              >\n                <Check className="w-5 h-5" /> SALVAR\n              </button>\n              <button\n                onClick={() => setIsModalOpen(false)}\n                className="w-full py-3 text-slate-400 font-bold text-xs uppercase hover:text-slate-600 transition-colors"\n              >\n                Cancelar\n              </button>\n            </div>\n          </div>\n        </div>\n      )}\n\n      {/* Overlay para fechar o menu retrátil ao clicar fora */}\n      {isHistoryOpen && (\n        <div\n          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 transition-opacity"\n          onClick={() => setIsHistoryOpen(false)}\n        />\n      )}\n    </div>\n  );\n}\nJSX

# The above file got corrupted by an accidental paste; rewrite cleanly from a stored heredoc to avoid escape issues
cat > "$PROJECT/src/App.jsx" <<'JSX'
import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
  ShoppingCart,
  Car,
  Pill,
  MoreHorizontal,
  Trash2,
  History,
  Download,
  Upload,
  X,
  Calendar,
  Check,
  RotateCcw,
} from "lucide-react";

// Lógica de mapeamento de Emojis
const getEmoji = (name) => {
  const n = name.toLowerCase();
  if (n.includes("leite")) return "🥛";
  if (n.includes("pão") || n.includes("pao")) return "🍞";
  if (n.includes("carne") || n.includes("frango")) return "🥩";
  if (n.includes("arroz") || n.includes("feijao")) return "🍚";
  if (n.includes("remédio") || n.includes("remedio") || n.includes("pilula")) return "💊";
  if (n.includes("uber") || n.includes("corrida") || n.includes("carro")) return "🚗";
  if (n.includes("fruta") || n.includes("maçã") || n.includes("banana")) return "🍎";
  if (n.includes("limpeza") || n.includes("sabão")) return "🧼";
  if (n.includes("cerveja") || n.includes("vinho") || n.includes("drink")) return "🍺";
  if (n.includes("doce") || n.includes("chocolate")) return "🍫";
  if (n.includes("ovo")) return "🥚";
  if (n.includes("café") || n.includes("cafe")) return "☕";
  if (n.includes("pizza")) return "🍕";
  if (n.includes("hamburguer")) return "🍔";
  return "📦";
};

const CATEGORIES = [
  {
    id: "mercado",
    label: "Mercado",
    icon: <ShoppingCart className="w-4 h-4" />,
    color: "emerald",
  },
  {
    id: "farmacia",
    label: "Farmácia",
    icon: <Pill className="w-4 h-4" />,
    color: "rose",
  },
  {
    id: "uber",
    label: "Uber",
    icon: <Car className="w-4 h-4" />,
    color: "gray",
  },
  {
    id: "outros",
    label: "Outros",
    icon: <MoreHorizontal className="w-4 h-4" />,
    color: "blue",
  },
];

const COLOR = {
  emerald: {
    wash: "bg-emerald-100/70",
    ring: "ring-emerald-300",
    badge: "bg-emerald-600",
    badgeText: "text-emerald-50",
    softText: "text-emerald-700",
  },
  rose: {
    wash: "bg-rose-100/70",
    ring: "ring-rose-300",
    badge: "bg-rose-600",
    badgeText: "text-rose-50",
    softText: "text-rose-700",
  },
  gray: {
    wash: "bg-gray-100/70",
    ring: "ring-gray-300",
    badge: "bg-gray-700",
    badgeText: "text-gray-50",
    softText: "text-gray-700",
  },
  blue: {
    wash: "bg-blue-100/70",
    ring: "ring-blue-300",
    badge: "bg-blue-600",
    badgeText: "text-blue-50",
    softText: "text-blue-700",
  },
};

const normalizeName = (s) =>
  (s || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export default function App() {
  const [items, setItems] = useState([]);
  const [history, setHistory] = useState([]);

  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("mercado");

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // modal de arquivar (opcional)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [blockDays, setBlockDays] = useState(0);

  // Carregar dados
  useEffect(() => {
    try {
      const savedItems = localStorage.getItem("shoprun_items");
      const savedHistory = localStorage.getItem("shoprun_history");
      if (savedItems) setItems(JSON.parse(savedItems));
      if (savedHistory) setHistory(JSON.parse(savedHistory));
    } catch (e) {
      console.error("Erro ao carregar do localStorage", e);
    }
  }, []);

  // Salvar automaticamente
  useEffect(() => {
    try {
      localStorage.setItem("shoprun_items", JSON.stringify(items));
      localStorage.setItem("shoprun_history", JSON.stringify(history));
    } catch (e) {
      console.error("Erro ao salvar no localStorage", e);
    }
  }, [items, history]);

  const addItem = (e) => {
    e.preventDefault();
    const name = itemName.trim();
    if (!name) return;

    // Se estiver bloqueado no histórico, não deixa adicionar
    const key = normalizeName(name);
    const blocked = history.find(
      (h) => normalizeName(h.name) === key && h.blockUntil && new Date(h.blockUntil) > new Date()
    );
    if (blocked) {
      const until = new Date(blocked.blockUntil).toLocaleDateString("pt-BR");
      alert(`Esse item está bloqueado até ${until}.`);
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      name,
      emoji: getEmoji(name),
      category,
      createdAt: new Date().toISOString(),
      purchased: false,
      purchasedAt: null,
    };

    setItems([newItem, ...items]);
    setItemName("");
  };

  const deleteItem = (id) => setItems(items.filter((i) => i.id !== id));

  // "Pintar" = marcar como comprado (sem barra)
  const paintItem = (id) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (item.purchased) return item; // evita desfazer por clique acidental
        return { ...item, purchased: true, purchasedAt: new Date().toISOString() };
      })
    );
  };

  const undoPaint = (id) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, purchased: false, purchasedAt: null } : item))
    );
  };

  const openArchiveModal = (item) => {
    setSelectedItem(item);
    setBlockDays(0);
    setIsModalOpen(true);
  };

  const archiveToHistory = () => {
    if (!selectedItem) return;

    const completedAt = selectedItem.purchasedAt || new Date().toISOString();
    const blockUntil =
      blockDays > 0 ? new Date(Date.now() + blockDays * 24 * 60 * 60 * 1000).toISOString() : null;

    const historyItem = {
      ...selectedItem,
      completedAt,
      blockDays,
      blockUntil,
    };

    setHistory([historyItem, ...history]);
    setItems(items.filter((i) => i.id !== selectedItem.id));
    setIsModalOpen(false);
    setSelectedItem(null);
  };

  const downloadJSON = () => {
    const data = { items, history };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shoprun-backup.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const uploadJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (Array.isArray(data.items)) setItems(data.items);
        if (Array.isArray(data.history)) setHistory(data.history);
      } catch (err) {
        console.error("Erro ao importar JSON", err);
        alert("Erro ao importar JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const groupedItems = useMemo(() => {
    return CATEGORIES.reduce((acc, cat) => {
      acc[cat.id] = items.filter((i) => i.category === cat.id);
      return acc;
    }, {});
  }, [items]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex overflow-hidden">
      {/* Conteúdo Principal */}
      <main className="flex-1 flex flex-col max-w-2xl mx-auto w-full p-4 md:p-6 h-screen overflow-y-auto pb-24">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-indigo-600 uppercase">ShopRun</h1>
            <p className="text-slate-500 text-xs font-bold">Pinte o item para dizer que comprou</p>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200"
              title="Histórico"
            >
              <History className="w-5 h-5 text-slate-600" />
            </button>
            <button
              onClick={downloadJSON}
              className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200"
              title="Baixar backup"
            >
              <Download className="w-5 h-5 text-slate-600" />
            </button>
            <label
              className="p-2 hover:bg-white rounded-xl cursor-pointer transition-all border border-transparent hover:border-slate-200"
              title="Importar backup"
            >
              <Upload className="w-5 h-5 text-slate-600" />
              <input type="file" className="hidden" accept=".json" onChange={uploadJSON} />
            </label>
          </div>
        </header>

        {/* Formulário de Adição */}
        <form
          onSubmit={addItem}
          className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col gap-3"
        >
          <div className="relative">
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Nome do item ou corrida..."
              className="w-full pl-4 pr-12 py-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl">
              {itemName ? getEmoji(itemName) : "❓"}
            </div>
          </div>

          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 bg-slate-50 px-3 py-3 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer font-bold text-xs uppercase"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 font-bold shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" /> ADICIONAR
            </button>
          </div>
        </form>

        {/* Lista de Itens: pintura no CARD (sem barra) */}
        <div className="space-y-6">
          {CATEGORIES.map((cat) => {
            const catItems = groupedItems[cat.id];
            if (!catItems || catItems.length === 0) return null;

            const c = COLOR[cat.color];

            return (
              <div key={cat.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <h2 className="font-black text-xs text-slate-400 uppercase tracking-widest">{cat.label}</h2>
                  <div className="h-[1px] flex-1 bg-slate-200"></div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => paintItem(item.id)}
                      className={[
                        "relative overflow-hidden group bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-pointer select-none active:scale-[0.98] transition-all",
                        item.purchased ? `ring-2 ${c.ring}` : "",
                      ].join(" ")}
                    >
                      {/* “Pintura” real: camada cobrindo o card inteiro */}
                      <div
                        className={[
                          "absolute inset-0 pointer-events-none transition-opacity duration-300",
                          c.wash,
                          item.purchased ? "opacity-100" : "opacity-0",
                        ].join(" ")}
                      />
                      <div
                        className={[
                          "absolute inset-0 pointer-events-none transition-opacity duration-300",
                          "bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.7),transparent_60%)]",
                          item.purchased ? "opacity-100" : "opacity-0",
                        ].join(" ")}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={[
                              "text-3xl transition-all",
                              item.purchased ? "grayscale-0 saturate-150" : "grayscale",
                            ].join(" ")}
                          >
                            {item.emoji}
                          </span>

                          <div>
                            <p
                              className={[
                                "font-bold",
                                item.purchased ? "text-slate-700 line-through opacity-70" : "text-slate-800",
                              ].join(" ")}
                            >
                              {item.name}
                            </p>

                            <p className="text-[10px] font-bold uppercase">
                              {item.purchased ? (
                                <span className={c.softText}>COMPRADO ✅</span>
                              ) : (
                                <span className="text-slate-400">TOQUE PARA PINTAR</span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {/* Desfazer pintura */}
                          {item.purchased && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  undoPaint(item.id);
                                }}
                                className="p-2 text-slate-300 hover:text-slate-600 transition-colors"
                                title="Desfazer compra"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>

                              {/* Arquivar no histórico (opcional) */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openArchiveModal(item);
                                }}
                                className={["p-2 rounded-lg transition-colors", c.badge, c.badgeText, "hover:opacity-90"].join(
                                  " "
                                )}
                                title="Salvar no histórico"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            </>
                          )}

                          {/* Excluir */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteItem(item.id);
                            }}
                            className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {items.length === 0 && (
            <div className="text-center py-16 opacity-30">
              <ShoppingCart className="w-12 h-12 mx-auto mb-2" />
              <p className="font-black text-xs uppercase tracking-tighter">Sua lista está limpa</p>
            </div>
          )}
        </div>
      </main>

      {/* Menu Retrátil - Histórico */}
      <aside
        className={[
          "fixed inset-y-0 right-0 w-full max-w-sm bg-slate-900 text-white shadow-2xl z-50 transform transition-transform duration-500 ease-in-out flex flex-col",
          isHistoryOpen ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
      >
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <History className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-black uppercase tracking-tight">Histórico</h2>
          </div>
          <button
            onClick={() => setIsHistoryOpen(false)}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {history.length === 0 ? (
            <p className="text-center text-slate-600 py-10 text-xs font-bold uppercase">Nenhum registro</p>
          ) : (
            history.map((hItem, idx) => {
              const isBlocked = hItem.blockUntil && new Date(hItem.blockUntil) > new Date();
              const diffDays = isBlocked
                ? Math.ceil((new Date(hItem.blockUntil) - new Date()) / (1000 * 60 * 60 * 24))
                : 0;

              return (
                <div
                  key={hItem.id + idx}
                  className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 relative overflow-hidden group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{hItem.emoji}</span>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm">{hItem.name}</h4>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">
                        Comprado em {new Date(hItem.completedAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    {isBlocked && (
                      <div className="bg-orange-500/10 text-orange-500 text-[10px] px-2 py-1 rounded font-black border border-orange-500/20">
                        {diffDays}D RESTANTES
                      </div>
                    )}
                  </div>

                  {isBlocked && (
                    <div className="mt-3 pt-3 border-t border-slate-700 flex items-center gap-2 text-[10px] text-orange-400 font-bold italic">
                      <Calendar className="w-3 h-3" /> BLOQUEADO ATÉ{" "}
                      {new Date(hItem.blockUntil).toLocaleDateString("pt-BR")}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 bg-slate-950">
          <button
            onClick={() => {
              if (confirm("Limpar histórico?")) setHistory([]);
            }}
            className="w-full py-3 text-slate-500 text-[10px] font-black uppercase hover:text-rose-500 transition-colors flex items-center justify-center gap-2"
          >
            Limpar Tudo
          </button>
        </div>
      </aside>

      {/* Modal (opcional): arquivar no histórico + bloquear re-add */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
          <div className="bg-white rounded-[32px] p-8 max-w-sm w-full relative z-10 shadow-2xl border border-slate-100 text-center">
            <div className="text-7xl mb-4">{selectedItem?.emoji}</div>
            <h3 className="text-2xl font-black mb-2 uppercase tracking-tighter italic">Salvar no histórico</h3>
            <p className="text-slate-400 mb-6 text-xs font-bold uppercase tracking-wide">
              Bloquear re-adição por quantos dias?
            </p>

            <div className="flex items-center justify-center gap-6 mb-8">
              <button
                onClick={() => setBlockDays(Math.max(0, blockDays - 1))}
                className="w-14 h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-2xl font-black transition-colors"
              >
                -
              </button>
              <div className="text-5xl font-black w-20 text-indigo-600">{blockDays}</div>
              <button
                onClick={() => setBlockDays(blockDays + 1)}
                className="w-14 h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-2xl font-black transition-colors"
              >
                +
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={archiveToHistory}
                className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" /> SALVAR
              </button>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-full py-3 text-slate-400 font-bold text-xs uppercase hover:text-slate-600 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay para fechar o menu retrátil ao clicar fora */}
      {isHistoryOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 transition-opacity"
          onClick={() => setIsHistoryOpen(false)}
        />
      )}
    </div>
  );
}
