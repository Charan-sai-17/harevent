import { readDemoSetting, writeDemoSetting } from "../../services/marketplaceDemoStore";
import AdminPagination from "./AdminPagination";
import { useMemo, useState } from "react";
import { getEventCategorySlug } from "../../data/eventCategories";
import { getVendorCategoriesForEvent, saveEventVendorCategories } from "../../data/eventVendorCategories";
import { vendorCategoryNames } from "../../data/vendorCategories";
import { readServiceCatalog, saveServiceCatalog } from "../../data/dashboardServices";
import { Pencil, Plus, Trash2, X, Search, Image as ImageIcon, Upload } from "lucide-react";

function emptyEvent() { return { id: "", name: "", image: "", description: "", displayOrder: 1, active: true }; }
function emptyVendor() { return { id: "", name: "", image: "", description: "", displayOrder: 1, active: true }; }
function emptySub() { return { id: "", name: "", vendorCategoryId: "", vendorCategoryName: "", active: true }; }

export default function CategoryManagement({ activeSub, eventCategories, setEventCategories, vendorCategories, setVendorCategories, subcategories, setSubcategories, vendors = [] }) {
  const [type, setType] = useState("event");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [parent, setParent] = useState("all");
  const [formType, setFormType] = useState(null); // event|vendor|sub
  const [draft, setDraft] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailTab, setDetailTab] = useState("details");
  const [previousEvent, setPreviousEvent] = useState(null);
  const [links, setLinks] = useState([]);
  const [linkNotice, setLinkNotice] = useState("");
  const [sortOrder, setSortOrder] = useState("az");
  const [imageError, setImageError] = useState("");
  const [detailActive, setDetailActive] = useState(true);
  const [serviceCatalog, setServiceCatalog] = useState(readServiceCatalog);
  const [vendorServices, setVendorServices] = useState(() => readDemoSetting("vendor_services", {}));
  const [serviceError, setServiceError] = useState("");

  function openDetail(item) {
    setPreviousEvent(null);
    setDetailTab("details");
    setDetail({ type, item });
    setDetailActive(Boolean(item.active));
    setLinkNotice("");
    if (type === "event") setLinks(getVendorCategoriesForEvent(getEventCategorySlug(item.name)));
  }
  function addSubcategory(category) {
    setFormType("sub");
    setEditingId(null);
    setDraft({ ...emptySub(), vendorCategoryId: category.id });
  }
  function renderDetail() {
    if (!detail) return null;
    const { item, type: detailType } = detail;
    const categoryNames = detailType === "event" ? links : [item.name];
    const matchingVendors = vendors.filter((v) => categoryNames.includes(v.category));
    const options = [...new Set([...vendorCategoryNames, ...vendorCategories.map((v) => v.name), ...links])].sort();
    const children = subcategories.filter((s) => s.vendorCategoryId === item.id);
    function saveDetail() {
      const setter = detailType === "event" ? setEventCategories : setVendorCategories;
      if (detailType === "event" && !saveEventVendorCategories(getEventCategorySlug(item.name), links)) {
        setLinkNotice("Unable to save category associations.");
        return;
      }
      setter((previous) => previous.map((category) => category.id === item.id ? { ...category, active: detailActive } : category));
      setDetail({ type: detailType, item: { ...item, active: detailActive } });
      setLinkNotice("Changes saved.");
    }
    return <div className="vm-modal-wrap" role="dialog" aria-modal="true" aria-label={`Manage ${item.name}`}>
      <button type="button" className="vm-modal-backdrop" aria-label="Close category details" onClick={() => setDetail(null)} />
      <div className="vm-modal category-manage-modal">
        <div className="vm-modal-head category-manage-head"><div><span className="category-manage-kicker">{detailType === "event" ? "Event category" : "Vendor category"}</span><h3>{item.name}</h3><p>{detailType === "event" ? "Manage associated vendor categories and view matching vendors." : "Manage services and view vendors in this category."}</p></div>
          <button className="ad-icon-btn" onClick={() => setDetail(null)} aria-label="Close"><X size={18} /></button></div>
        <div className="category-manage-controls">
          <label>Status <select className="ad-filter" value={detailActive ? "active" : "inactive"} onChange={(event) => { setDetailActive(event.target.value === "active"); setLinkNotice(""); }}>
            <option value="active">Active</option><option value="inactive">Inactive</option>
          </select></label>
          <button type="button" className="ad-btn ad-btn-primary" onClick={saveDetail}>Save</button>
        </div>
        {linkNotice && <p role="status">{linkNotice}</p>}
        {previousEvent && detailType === "vendor" && <button className="ad-text-btn" onClick={() => { setDetail({ type: "event", item: previousEvent }); setDetailActive(Boolean(previousEvent.active)); setLinkNotice(""); setDetailTab("details"); setPreviousEvent(null); }}>← Back to {previousEvent.name}</button>}
        <div className="ad-workspace-tabs category-manage-tabs" role="tablist" aria-label="Category details">
          <button role="tab" aria-selected={detailTab === "details"} className={detailTab === "details" ? "is-active" : ""} onClick={() => setDetailTab("details")}>{detailType === "event" ? "Associations" : "Subcategories"}</button>
          <button role="tab" aria-selected={detailTab === "vendors"} className={detailTab === "vendors" ? "is-active" : ""} onClick={() => setDetailTab("vendors")}>Vendors · {matchingVendors.length}</button>
        </div>
        {detailTab === "details" && (detailType === "event" ? <section className="ad-section-stack">
          <div className="ad-panel-head"><h4>Associated vendor categories</h4></div>
          <div className="ad-permission-checks">{options.map((name) => <label className="ad-check-label" key={name}>
            <input type="checkbox" checked={links.includes(name)} onChange={(e) => { setLinks((prev) => e.target.checked ? [...prev, name] : prev.filter((n) => n !== name)); setLinkNotice(""); }} />{name}
          </label>)}</div>
          <div className="ad-section-stack">
            {links.map((name) => {
              const category = vendorCategories.find((v) => v.name === name);
              return <div className="ad-review-item" key={name}><span className="ad-review-copy">{name}</span>
                {category && <button className="ad-btn ad-btn-ghost" onClick={() => { setPreviousEvent(item); setDetailTab("details"); setDetailActive(Boolean(category.active)); setLinkNotice(""); setDetail({ type: "vendor", item: category }); }}>Manage services</button>}
              </div>;
            })}
          </div>
        </section> : <section className="ad-section-stack">
          <div className="ad-panel-head"><h4>Subcategories</h4><button className="ad-btn ad-btn-primary" onClick={() => addSubcategory(item)}><Plus size={14} /> Add subcategory</button></div>
          {children.length ? children.map((child) => <div className="ad-review-item" key={child.id}><span className="ad-review-copy">{child.name}</span><button className="ad-btn ad-btn-ghost" onClick={() => openEdit("sub", child)}><Pencil size={14} /> Edit</button></div>) : <p>No subcategories yet.</p>}
        </section>)}
        {detailTab === "vendors" && <section className="ad-section-stack"><h4>Vendors in {detailType === "event" ? "associated categories" : "this category"} · {matchingVendors.length}</h4>
          <AdminPagination items={matchingVendors} pageSize={8} resetKey={item.id}>{(pageItems) => matchingVendors.length ? pageItems.map((v) => <div className="ad-review-item" key={v.vendorId}><div><p className="ad-vendor-name">{v.businessName}</p><p className="ad-vendor-meta">{v.category} · {v.city}</p></div></div>) : <p>No matching vendors in the admin directory.</p>}</AdminPagination>
        </section>}
      </div>
    </div>;
  }

  const sortByName = (items) => [...items].sort((a, b) => (sortOrder === "az" ? 1 : -1) * a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
  const sortedEvents = useMemo(() => sortByName(eventCategories), [eventCategories, sortOrder]);
  const sortedVendors = useMemo(() => sortByName(vendorCategories), [vendorCategories, sortOrder]);

  function openNew(type) {
    setFormType(type);
    setEditingId(null);
    setDraft(type === "event" ? { ...emptyEvent(), displayOrder: eventCategories.length + 1 } : type === "vendor" ? { ...emptyVendor(), displayOrder: vendorCategories.length + 1 } : emptySub());
  }
  function openEdit(type, item) { setFormType(type); setEditingId(item.id); setDraft({ ...item }); }
  function closeForm() { setImageError(""); setServiceError(""); setFormType(null); setDraft(null); setEditingId(null); }

  function updateVendorServices(next) {
    setVendorServices(next);
    writeDemoSetting("vendor_services", next);
  }
  function updateCatalog(next) {
    const changed = serviceCatalog.filter((old) => {
      const updated = next.find((entry) => entry.id === old.id);
      return !updated || updated.name !== old.name || updated.category !== old.category;
    });
    if (changed.length) {
      const selections = structuredClone(vendorServices);
      for (const groups of Object.values(selections)) {
        for (const old of changed) {
          const updated = next.find((entry) => entry.id === old.id);
          const matching = (groups[old.category] || []).filter((entry) => !entry.isCustom && entry.name === old.name);
          groups[old.category] = (groups[old.category] || []).filter((entry) => entry.isCustom || entry.name !== old.name);
          if (updated) groups[updated.category] = [...(groups[updated.category] || []), ...matching.map((entry) => ({ ...entry, name: updated.name }))];
        }
      }
      updateVendorServices(selections);
    }
    setServiceCatalog(next);
    saveServiceCatalog(next);
  }

  function save() {
    if (!draft?.name?.trim() || (["sub", "service"].includes(formType) && !draft.vendorCategoryId)) return;
    if (formType === "event") {
      setEventCategories((prev) => editingId ? prev.map((x) => x.id === editingId ? { ...draft, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || 1 } : x) : [...prev, { ...draft, id: `evt-${Date.now()}`, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || prev.length + 1 }]);
    } else if (formType === "vendor") {
      if (editingId) {
        const old = vendorCategories.find((v) => v.id === editingId);
        if (old && detail?.type === "vendor" && detail.item.id === editingId) setDetail({ type: "vendor", item: { ...draft, name: draft.name.trim() } });
      }
      if (editingId) setSubcategories((prev) => prev.map((sub) => sub.vendorCategoryId === editingId ? { ...sub, vendorCategoryName: draft.name.trim() } : sub));
      setVendorCategories((prev) => editingId ? prev.map((x) => x.id === editingId ? { ...draft, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || 1 } : x) : [...prev, { ...draft, id: `vc-${Date.now()}`, name: draft.name.trim(), displayOrder: Number(draft.displayOrder) || prev.length + 1 }]);
    } else if (formType === "service") {
      const category = vendorCategories.find((v) => v.id === draft.vendorCategoryId)?.name;
      const name = draft.name.trim();
      if (!category) return;
      if (serviceCatalog.some((entry) => entry.id !== editingId && entry.category === category && entry.name.toLowerCase() === name.toLowerCase())) {
        setServiceError("This service already exists in the selected category.");
        return;
      }
      if (draft.vendorId) {
        const next = structuredClone(vendorServices);
        const oldGroup = next[draft.vendorId]?.[draft.vendorCategoryName] || [];
        const entry = oldGroup.find((service) => service.id === draft.serviceId);
        if (!entry) return;
        next[draft.vendorId][draft.vendorCategoryName] = oldGroup.filter((service) => service.id !== draft.serviceId);
        next[draft.vendorId][category] = [...(next[draft.vendorId][category] || []), { ...entry, name }];
        updateVendorServices(next);
      } else {
        const entry = { id: editingId || `service-${Date.now()}`, name, category, active: draft.active !== false };
        updateCatalog(editingId ? serviceCatalog.map((item) => item.id === editingId ? entry : item) : [...serviceCatalog, entry]);
      }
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
    if (type === "services") {
      const row = serviceRows.find((service) => service.id === id);
      if (row?.vendorId) {
        const next = structuredClone(vendorServices);
        next[row.vendorId][row.vendorCategoryName] = (next[row.vendorId][row.vendorCategoryName] || []).filter((service) => service.id !== row.serviceId);
        updateVendorServices(next);
      } else updateCatalog(serviceCatalog.filter((entry) => entry.id !== id));
    }
  }

  function toggleCategoryStatus(type, id) {
    const setter = type === "vendor" ? setVendorCategories : setSubcategories;
    setter((previous) => previous.map((item) => item.id === id ? { ...item, active: !item.active } : item));
    if (detail?.type === type && detail.item.id === id) {
      setDetail((previous) => ({ ...previous, item: { ...previous.item, active: !previous.item.active } }));
      setDetailActive(!detail.item.active);
    }
  }

  function toggleServiceStatus(id) {
    const row = serviceRows.find((service) => service.id === id);
    if (!row) return;
    if (row.vendorId) {
      const next = structuredClone(vendorServices);
      next[row.vendorId][row.vendorCategoryName] = next[row.vendorId][row.vendorCategoryName].map((service) =>
        service.id === row.serviceId ? { ...service, active: service.active === false } : service);
      updateVendorServices(next);
    } else {
      updateCatalog(serviceCatalog.map((service) => service.id === id ? { ...service, active: service.active === false } : service));
    }
  }

  function renderForm() {
    if (!draft) return null;
    const title = `${editingId ? "Edit" : "Add"} ${formType === "event" ? "Event Category" : formType === "vendor" ? "Vendor Category" : formType === "service" ? "Service" : "Subcategory"}`;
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

            {isCat && <div style={{ gridColumn: "1 / -1", display: "grid", gap: 8 }}>
              <label style={field}>
                <span style={label}>Category image URL</span>
                <input type="url" value={draft.image?.startsWith("data:") ? "" : draft.image || ""} placeholder="https://..." style={control}
                  onChange={(event) => setDraft((prev) => ({ ...prev, image: event.target.value }))} />
              </label>
              <label className="ad-btn ad-btn-ghost category-upload-button">
                <Upload size={16} /> Upload image
                <input type="file" accept="image/*" onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (!file.type.startsWith("image/") || file.size > 1024 * 1024) {
                    setImageError("Choose an image smaller than 1 MB.");
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => { setDraft((prev) => ({ ...prev, image: String(reader.result) })); setImageError(""); };
                  reader.onerror = () => setImageError("Unable to read this image.");
                  reader.readAsDataURL(file);
                }} />
              </label>
              {imageError && <p role="alert">{imageError}</p>}
              {draft.image && <img src={draft.image} alt="Category preview" style={{ width: 80, height: 60, objectFit: "cover", borderRadius: 8 }} />}
            </div>}

            {["sub", "service"].includes(formType) && (
              <label style={field}>
                <span style={label}>Assign to vendor category</span>
                <select value={draft.vendorCategoryId} onChange={(e) => setDraft((p) => ({ ...p, vendorCategoryId: e.target.value }))} style={control}>
                  <option value="">Select category</option>
                  {vendorCategories.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </label>
            )}

            {serviceError && <p role="alert">{serviceError}</p>}
          </div>
          <div className="vm-modal-actions">
            <button type="button" className="ad-btn ad-btn-ghost" onClick={closeForm}>Cancel</button>
            <button type="button" className="ad-btn ad-btn-primary" onClick={save} disabled={!draft.name.trim() || (["sub", "service"].includes(formType) && !draft.vendorCategoryId)}>Save changes</button>
          </div>
        </div>
      </div>
    );
  }

  const savedServiceSelections = Object.values(vendorServices).flatMap((groups) =>
    Object.entries(groups).flatMap(([category, services]) => services.map((service) => ({ ...service, category })))
  );
  const serviceRows = [
    ...serviceCatalog.map((entry) => ({
      ...entry, vendorCategoryName: entry.category,
      vendorCategoryId: vendorCategories.find((category) => category.name === entry.category)?.id,
      source: "Default service", active: entry.active !== false,
      selectedCount: savedServiceSelections.filter((service) => !service.isCustom &&
        service.category === entry.category && service.name === entry.name && service.showOnCustomerPage).length,
    })),
    ...Object.entries(vendorServices).flatMap(([vendorId, groups]) => Object.entries(groups).flatMap(([category, services]) =>
      services.filter((service) => service.isCustom).map((service) => ({
        ...service, id: vendorId + "-" + service.id, serviceId: service.id, vendorCategoryName: category,
        vendorCategoryId: vendorCategories.find((item) => item.name === category)?.id,
        source: "Vendor added", vendorId, active: service.active !== false,
        selectedCount: service.showOnCustomerPage ? 1 : 0,
      }))
    )),
  ];
  const items = type === "event" ? sortedEvents : type === "vendor" ? sortedVendors : type === "services" ? sortByName(serviceRows) : sortByName(subcategories);
  const title = type === "event" ? "Event categories" : type === "vendor" ? "Vendor categories" : type === "sub" ? "Subcategories" : "Services";
  const singular = type === "event" ? "Event category" : type === "vendor" ? "Vendor category" : type === "services" ? "Service" : "Subcategory";
  const filtered = items.filter((item) => {
    const parentName = vendorCategories.find((v) => v.id === item.vendorCategoryId)?.name || "";
    return (!query.trim() || [item.name, parentName, item.vendorCategoryName, item.source].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
      && (status === "all" || item.active === (status === "active"))
      && (!["sub", "services"].includes(type) || parent === "all" || item.vendorCategoryId === parent || (type === "services" && item.vendorCategoryName === vendorCategories.find((v) => v.id === parent)?.name));
  });

  return (
    <div className="ad-section-stack">
      <div className="ad-workspace-tabs" role="tablist" aria-label="Category types">
        {[["event", "Event categories"], ["vendor", "Vendor categories"], ["sub", "Subcategories"], ["services", "Services"]].map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={type === id} className={type === id ? "is-active" : ""} onClick={() => { setType(id); setQuery(""); setStatus("all"); setParent("all"); }}>{label}</button>)}
      </div>
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div><h2 className="ad-panel-title">{title}</h2><p className="ad-panel-sub">{type === "services" ? "Services available in the vendor dashboard, including vendor-added services." : type === "sub" ? "Manage subcategories under each vendor category." : type === "event" ? "Manage the events customers can discover." : "Manage the services vendors offer."}</p></div>
          {<button type="button" className="ad-btn ad-btn-primary" onClick={() => openNew(type === "services" ? "service" : type)}><Plus size={16} /> Add {singular.toLowerCase()}</button>}
        </div>
        <div className="ad-toolbar">
          <div className="ad-search"><Search size={16} /><input aria-label="Search categories" placeholder="Search categories..." value={query} onChange={(e) => { setQuery(e.target.value); }} /></div>
          <select className="ad-filter" aria-label="Filter status" value={status} onChange={(e) => { setStatus(e.target.value); }}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
          {(type === "sub" || type === "services") && <select className="ad-filter" aria-label="Filter vendor category" value={parent} onChange={(e) => { setParent(e.target.value); }}><option value="all">All vendor categories</option>{vendorCategories.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select>}
          <select className="ad-filter" aria-label="Sort categories" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
            <option value="az">A to Z</option><option value="za">Z to A</option>
          </select>
          <span className="ad-result-count">{filtered.length} of {items.length}</span>
        </div>
        <AdminPagination items={filtered} pageSize={12} resetKey={JSON.stringify([type, query, status, parent])}>{(pageItems) => filtered.length === 0 ? <div className="ad-empty">No categories found.</div> : (
          <div className="ad-category-grid">
            {pageItems.map((item) => (
              <article className={`ad-category-card category-card-polished ${["event", "vendor"].includes(type) ? "category-with-image" : ""}`} key={item.id}
              >
                {["event", "vendor"].includes(type) && <div className="category-card-image">
                  {item.image ? <img src={item.image} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <ImageIcon size={24} />}
                </div>}
                <div className="ad-category-card-top">
                  {["event", "vendor"].includes(type) && <h3>{item.name}</h3>}
                  <span className={`ad-badge ${item.active === false ? "is-neutral" : "is-approved"}`}>{item.active === false ? "Inactive" : "Active"}</span>
                </div>
                {!["event", "vendor"].includes(type) && <h3>{item.name}</h3>}
                {type === "sub" && <p>{item.vendorCategoryName}</p>}
                {type === "services" && <><p>{item.vendorCategoryName} · {item.source}{item.vendorId ? " · " + item.vendorId : ""}</p>
                  <p>{item.selectedCount} vendor{item.selectedCount === 1 ? "" : "s"} selected for customer pages</p></>}
                <div className="ad-category-card-foot">
                  <div className="ad-actions">
                    {["event", "vendor"].includes(type) && <button type="button" className="ad-btn ad-btn-primary" onClick={() => openDetail(item)}>Manage</button>}
                    {["vendor", "sub"].includes(type) && <button type="button" className="ad-btn ad-btn-ghost"
                      aria-label={`${item.active ? "Deactivate" : "Activate"} ${item.name}`}
                      onClick={() => toggleCategoryStatus(type, item.id)}>{item.active ? "Deactivate" : "Activate"}</button>}
                    {type === "services" && <button type="button" className="ad-btn ad-btn-ghost"
                      aria-label={`${item.active ? "Deactivate" : "Activate"} ${item.name}`}
                      onClick={() => toggleServiceStatus(item.id)}>{item.active ? "Deactivate" : "Activate"}</button>}
                    <><button type="button" className="ad-icon-action" aria-label={`Edit ${item.name}`} onClick={() => openEdit(type === "services" ? "service" : type, item)}><Pencil size={15} /></button>
                    <button type="button" className="ad-icon-action" aria-label={`Delete ${item.name}`} onClick={() => remove(type, item.id)}><Trash2 size={15} /></button></>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}</AdminPagination>
      </section>
      {renderDetail()}
      {renderForm()}
    </div>
  );
}
