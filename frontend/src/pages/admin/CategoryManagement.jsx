import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X, Search, Layers, Image as ImageIcon } from "lucide-react";

function emptyEvent() { return { id: "", name: "", image: "", description: "", displayOrder: 1, active: true }; }
function emptyVendor() { return { id: "", name: "", image: "", description: "", displayOrder: 1, active: true }; }
function emptySub() { return { id: "", name: "", vendorCategoryId: "", vendorCategoryName: "", active: true }; }

export default function CategoryManagement({ activeSub, eventCategories, setEventCategories, vendorCategories, setVendorCategories, subcategories, setSubcategories }) {
  const [type, setType] = useState("event");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(9);
  const [status, setStatus] = useState("all");
  const [parent, setParent] = useState("all");
  const [formType, setFormType] = useState(null); // event|vendor|sub
  const [draft, setDraft] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const sortedEvents = useMemo(() => [...eventCategories].sort((a, b) => a.displayOrder - b.displayOrder), [eventCategories]);
  const sortedVendors = useMemo(() => [...vendorCategories].sort((a, b) => a.displayOrder - b.displayOrder), [vendorCategories]);

  function openNew(type) {
    setFormType(type);
    setEditingId(null);
    setDraft(type === "event" ? { ...emptyEvent(), displayOrder: eventCategories.length + 1 } : type === "vendor" ? { ...emptyVendor(), displayOrder: vendorCategories.length + 1 } : emptySub());
  }
  function openEdit(type, item) { setFormType(type); setEditingId(item.id); setDraft({ ...item }); }
  function closeForm() { setFormType(null); setDraft(null); setEditingId(null); }

  function save() {
    if (!draft?.name?.trim() || (formType === "sub" && !draft.vendorCategoryId)) return;
    if (formType === "event") {
      setEventCategories((prev) => editingId ? prev.map((x) => x.id === editingId ? { ...draft, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || 1 } : x) : [...prev, { ...draft, id: `evt-${Date.now()}`, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || prev.length + 1 }]);
    } else if (formType === "vendor") {
      if (editingId) setSubcategories((prev) => prev.map((sub) => sub.vendorCategoryId === editingId ? { ...sub, vendorCategoryName: draft.name.trim() } : sub));
      setVendorCategories((prev) => editingId ? prev.map((x) => x.id === editingId ? { ...draft, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || 1 } : x) : [...prev, { ...draft, id: `vc-${Date.now()}`, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || prev.length + 1 }]);
    } else if (formType === "sub") {
      const vc = vendorCategories.find((v) => v.id === draft.vendorCategoryId);
      const payload = { ...draft, name: draft.name.trim(), vendorCategoryName: vc?.name || draft.vendorCategoryName || "" };
      setSubcategories((prev) => editingId ? prev.map((x) => x.id === editingId ? payload : x) : [...prev, { ...payload, id: `sc-${Date.now()}` }]);
    }
    closeForm();
  }

  function remove(type, id) {
    if (!window.confirm("Delete this item?")) return;
    if (type === "event") setEventCategories((prev) => prev.filter((x) => x.id !== id));
    if (type === "vendor") { setVendorCategories((prev) => prev.filter((x) => x.id !== id)); setSubcategories((prev) => prev.filter((s) => s.vendorCategoryId !== id)); }
    if (type === "sub") setSubcategories((prev) => prev.filter((x) => x.id !== id));
  }

  function renderForm() {
    if (!draft) return null;
    const title = `${editingId ? "Edit" : "Add"} ${formType === "event" ? "Event Category" : formType === "vendor" ? "Vendor Category" : "Subcategory"}`;
    const field = { display: "grid", gap: 6, minWidth: 0 };
    const label = { fontSize: 12, fontWeight: 600, color: "#615555" };
    const control = { height: 44, border: "1px solid #d8d9d4", borderRadius: 10, padding: "0 12px", font: "inherit", width: "100%", minWidth: 0, boxSizing: "border-box", background: "#fff", color: "#2c0b1e" };
    const isCat = formType === "event" || formType === "vendor";
    return (
      <div className="vm-modal-wrap" role="dialog" aria-modal="true" aria-label={title}>
        <button type="button" className="vm-modal-backdrop" aria-label="Close form" onClick={closeForm} />
        <div className="vm-modal" style={{ width: "min(720px, 100%)" }}>
          <div className="vm-modal-head">
            <div><h3>{title}</h3><p>Update the details for this category.</p></div>
            <button type="button" className="ad-icon-btn" onClick={closeForm} aria-label="Close"><X size={18} /></button>
          </div>
          <div className="ad-form-grid-2">
            <label style={{ ...field, gridColumn: isCat ? "span 1" : "span 2" }}>
              <span style={label}>Name <span style={{ color: "#b4424f" }}>*</span></span>
              <input value={draft.name} onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))} placeholder={formType === "sub" ? "e.g. Candid Photography" : "Category name"} style={control} />
            </label>

            {isCat && (
              <label style={field}>
                <span style={label}>Display order</span>
                <input type="number" min="1" value={draft.displayOrder} onChange={(e) => setDraft((p) => ({ ...p, displayOrder: e.target.value }))} style={control} />
              </label>
            )}

            {isCat && (
              <label style={{ ...field, gridColumn: "1 / -1" }}>
                <span style={label}>Image / Icon URL</span>
                <input value={draft.image || ""} onChange={(e) => setDraft((p) => ({ ...p, image: e.target.value }))} placeholder="https://... or /images/categories/..." style={control} />
              </label>
            )}

            {formType === "sub" && (
              <label style={field}>
                <span style={label}>Assign to vendor category</span>
                <select value={draft.vendorCategoryId} onChange={(e) => setDraft((p) => ({ ...p, vendorCategoryId: e.target.value }))} style={control}>
                  <option value="">Select category</option>
                  {vendorCategories.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </label>
            )}

            <label style={field}>
              <span style={label}>Status</span>
              <select value={draft.active ? "active" : "inactive"} onChange={(e) => setDraft((p) => ({ ...p, active: e.target.value === "active" }))} style={control}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>

            {isCat && (
              <label style={{ ...field, gridColumn: "1 / -1" }}>
                <span style={label}>Description</span>
                <textarea value={draft.description || ""} onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))} rows={3} placeholder="Short description shown in admin/reference" style={{ ...control, height: "auto", minHeight: 88, padding: "10px 12px", resize: "vertical" }} />
              </label>
            )}
          </div>
          <div className="vm-modal-actions">
            <button type="button" className="ad-btn ad-btn-ghost" onClick={closeForm}>Cancel</button>
            <button type="button" className="ad-btn ad-btn-primary" onClick={save} disabled={!draft.name.trim() || (formType === "sub" && !draft.vendorCategoryId)}>Save changes</button>
          </div>
        </div>
      </div>
    );
  }

  const items = type === "event" ? sortedEvents : type === "vendor" ? sortedVendors : subcategories;
  const title = type === "event" ? "Event categories" : type === "vendor" ? "Vendor categories" : "Subcategories";
  const singular = type === "event" ? "Event category" : type === "vendor" ? "Vendor category" : "Subcategory";
  const filtered = items.filter((item) => {
    const parentName = vendorCategories.find((v) => v.id === item.vendorCategoryId)?.name || "";
    return (!query.trim() || [item.name, item.description, parentName].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
      && (status === "all" || item.active === (status === "active"))
      && (type !== "sub" || parent === "all" || item.vendorCategoryId === parent);
  });

  return (
    <div className="ad-section-stack">
      <div className="ad-workspace-tabs" role="tablist" aria-label="Category types">
        {[["event", "Event categories"], ["vendor", "Vendor categories"], ["sub", "Subcategories"]].map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={type === id} className={type === id ? "is-active" : ""} onClick={() => { setType(id); setQuery(""); setStatus("all"); setParent("all"); setVisibleCount(9); }}>{label}</button>)}
      </div>
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div><h2 className="ad-panel-title">{title}</h2><p className="ad-panel-sub">{type === "sub" ? "Organize services under their vendor categories." : type === "event" ? "Manage the events customers can discover." : "Manage the services vendors offer."}</p></div>
          <button type="button" className="ad-btn ad-btn-primary" onClick={() => openNew(type)}><Plus size={16} /> Add {singular.toLowerCase()}</button>
        </div>
        <div className="ad-toolbar">
          <div className="ad-search"><Search size={16} /><input aria-label="Search categories" placeholder="Search categories..." value={query} onChange={(e) => { setQuery(e.target.value); setVisibleCount(9); }} /></div>
          <select className="ad-filter" aria-label="Filter status" value={status} onChange={(e) => { setStatus(e.target.value); setVisibleCount(9); }}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
          {type === "sub" && <select className="ad-filter" aria-label="Filter vendor category" value={parent} onChange={(e) => { setParent(e.target.value); setVisibleCount(9); }}><option value="all">All vendor categories</option>{vendorCategories.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select>}
          <span className="ad-result-count">{filtered.length} of {items.length}</span>
        </div>
        {filtered.length === 0 ? <div className="ad-empty">No categories found.</div> : (
          <div className="ad-category-grid">
            {filtered.slice(0, visibleCount).map((item) => (
              <article className="ad-category-card" key={item.id}>
                <div className="ad-category-card-top">
                  <span className="ad-category-thumb">{type === "sub" ? <Layers size={20} /> : <><ImageIcon size={20} />{item.image && <img src={item.image} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} />}</>}</span>
                  <span className={`ad-badge ${item.active ? "is-approved" : "is-neutral"}`}>{item.active ? "Active" : "Inactive"}</span>
                </div>
                <h3>{item.name}</h3>
                <p>{type === "sub" ? vendorCategories.find((v) => v.id === item.vendorCategoryId)?.name || "No category assigned" : item.description || "No description added."}</p>
                <div className="ad-category-card-foot">
                  <span>{type === "sub" ? "Subcategory" : `Display order · ${item.displayOrder}`}</span>
                  <div className="ad-actions">
                    <button type="button" className="ad-btn ad-btn-ghost" onClick={() => openEdit(type, item)}><Pencil size={14} /> Edit</button>
                    <button type="button" className="ad-icon-action" aria-label={`Delete ${item.name}`} onClick={() => remove(type, item.id)}><Trash2 size={15} /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {visibleCount < filtered.length && <div className="ad-load-more"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setVisibleCount((n) => n + 9)}>Show more categories</button></div>}
      </section>
      {formType === type && renderForm()}
    </div>
  );
}
