import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";

function emptyEvent() { return { id: "", name: "", image: "", description: "", displayOrder: 1, active: true }; }
function emptyVendor() { return { id: "", name: "", image: "", description: "", displayOrder: 1, active: true }; }
function emptySub() { return { id: "", name: "", vendorCategoryId: "", vendorCategoryName: "", active: true }; }

export default function CategoryManagement({ activeSub, eventCategories, setEventCategories, vendorCategories, setVendorCategories, subcategories, setSubcategories }) {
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
    if (!draft?.name?.trim()) return;
    if (formType === "event") {
      setEventCategories((prev) => editingId ? prev.map((x) => x.id === editingId ? { ...draft, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || 1 } : x) : [...prev, { ...draft, id: `evt-${Date.now()}`, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || prev.length + 1 }]);
    } else if (formType === "vendor") {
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
            <div><h3>{title}</h3><p>Fill details and save. Changes apply in this admin view (frontend-only).</p></div>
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
            <button type="button" className="ad-btn ad-btn-primary" onClick={save}>Save</button>
          </div>
        </div>
      </div>
    );
  }

  if (activeSub === "Event Category Management") {
    return (<div style={{ display: "grid", gap: 20 }}>
      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Event Category Management</h2><p className="ad-panel-sub">Manage event categories shown to customers (add, edit, delete, order, active/inactive).</p></div><button type="button" className="ad-btn ad-btn-primary" onClick={() => openNew("event")}><Plus size={14} /> Add Event Category</button></div>
        <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Order</th><th>Category</th><th>Image/Icon</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead><tbody>{sortedEvents.map((c) => (<tr key={c.id}><td>{c.displayOrder}</td><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{c.name}</td><td style={{ color: "#615555" }}>{c.image || "—"}</td><td style={{ color: "#615555", maxWidth: 320 }}>{c.description}</td><td><span className={`ad-badge ${c.active ? "is-approved" : "is-pending"}`}>{c.active ? "Active" : "Inactive"}</span></td><td><div className="ad-actions"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => openEdit("event", c)}><Pencil size={14} /> Edit</button><button type="button" className="ad-btn ad-btn-reject" onClick={() => remove("event", c.id)}><Trash2 size={14} /> Delete</button></div></td></tr>))}</tbody></table></div></section>
      {formType === "event" && renderForm()}
    </div>);
  }

  if (activeSub === "Vendor Category Management") {
    return (<div style={{ display: "grid", gap: 20 }}>
      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Vendor Category Management</h2><p className="ad-panel-sub">Manage vendor service categories (add, edit, delete, order, active/inactive).</p></div><button type="button" className="ad-btn ad-btn-primary" onClick={() => openNew("vendor")}><Plus size={14} /> Add Vendor Category</button></div>
        <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Order</th><th>Category</th><th>Image/Icon</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead><tbody>{sortedVendors.map((c) => (<tr key={c.id}><td>{c.displayOrder}</td><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{c.name}</td><td style={{ color: "#615555" }}>{c.image || "—"}</td><td style={{ color: "#615555", maxWidth: 320 }}>{c.description}</td><td><span className={`ad-badge ${c.active ? "is-approved" : "is-pending"}`}>{c.active ? "Active" : "Inactive"}</span></td><td><div className="ad-actions"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => openEdit("vendor", c)}><Pencil size={14} /> Edit</button><button type="button" className="ad-btn ad-btn-reject" onClick={() => remove("vendor", c.id)}><Trash2 size={14} /> Delete</button></div></td></tr>))}</tbody></table></div></section>
      {formType === "vendor" && renderForm()}
    </div>);
  }

  // Subcategory Management
  return (<div style={{ display: "grid", gap: 20 }}>
    <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Subcategory Management</h2><p className="ad-panel-sub">Manage subcategories and assign them to vendor categories.</p></div><button type="button" className="ad-btn ad-btn-primary" onClick={() => openNew("sub")}><Plus size={14} /> Add Subcategory</button></div>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Subcategory</th><th>Vendor Category</th><th>Status</th><th>Actions</th></tr></thead><tbody>{subcategories.map((s) => (<tr key={s.id}><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{s.name}</td><td>{s.vendorCategoryName || vendorCategories.find((v)=>v.id===s.vendorCategoryId)?.name || "—"}</td><td><span className={`ad-badge ${s.active ? "is-approved" : "is-pending"}`}>{s.active ? "Active" : "Inactive"}</span></td><td><div className="ad-actions"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => openEdit("sub", s)}><Pencil size={14} /> Edit</button><button type="button" className="ad-btn ad-btn-reject" onClick={() => remove("sub", s.id)}><Trash2 size={14} /> Delete</button></div></td></tr>))}</tbody></table></div></section>
    {formType === "sub" && renderForm()}
  </div>);
}
