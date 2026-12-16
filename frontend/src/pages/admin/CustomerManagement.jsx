import { useMemo, useState } from "react";
import { CheckCircle2, Download, Eye, Pencil, Search, Shield, UserCheck, Users, X } from "lucide-react";

function badge(s) { return s === "Active" || s === true || s === "Verified" ? "is-approved" : s === "Blocked" ? "is-rejected" : "is-pending"; }

export default function CustomerManagement({ activeSub, customers, setCustomers }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(customers[0]?.customerId || null);
  const [editId, setEditId] = useState(null);
  const [editDraft, setEditDraft] = useState({});


  const selected = customers.find((c) => c.customerId === selectedId) || customers[0] || null;
  const cities = useMemo(() => ["All", ...Array.from(new Set(customers.map((c) => c.city)))], [customers]);
  const counts = useMemo(() => ({ total: customers.length, active: customers.filter((c) => c.accountStatus === "Active").length, newCustomers: customers.filter((c) => c.registrationDate >= "2026-12-10").length, blocked: customers.filter((c) => c.accountStatus === "Blocked").length }), [customers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      const matchQ = !q || [c.customerId, c.name, c.phone, c.email, c.city, c.accountStatus].join(" ").toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || c.accountStatus === statusFilter;
      const matchCity = cityFilter === "All" || c.city === cityFilter;
      return matchQ && matchStatus && matchCity;
    });
  }, [customers, query, statusFilter, cityFilter]);

  function patch(id, changes) { setCustomers((prev) => prev.map((c) => c.customerId === id ? { ...c, ...changes } : c)); }
  function startEdit(c) { setEditId(c.customerId); setEditDraft({ name: c.name, phone: c.phone, email: c.email, city: c.city }); }
  function saveEdit() { if (!editId) return; patch(editId, editDraft); setEditId(null); }

  function exportCsv() {
    const header = ["Customer ID", "Name", "Mobile Number", "Email", "City", "Registration Date", "Account Status", "Mobile Verified"];
    const rows = filtered.map((c) => [c.customerId, c.name, c.phone, c.email, c.city, c.registrationDate, c.accountStatus, c.mobileVerified ? "Yes" : "No"]);
    const csv = [header, ...rows].map((r) => r.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "harevent-customers.csv"; a.click(); URL.revokeObjectURL(a.href);
  }

  const cityStats = useMemo(() => {
    const map = {};
    customers.forEach((c) => { map[c.city] = map[c.city] || { city: c.city, total: 0, active: 0, blocked: 0 }; map[c.city].total += 1; if (c.accountStatus === "Active") map[c.city].active += 1; if (c.accountStatus === "Blocked") map[c.city].blocked += 1; });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [customers]);

  function renderTable(list, showActions = true) {
    return (
    <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Customer</th><th>Mobile</th><th>Email</th><th>City</th><th>Registration Date</th><th>Account Status</th><th>Mobile Verified</th>{showActions && <th>Actions</th>}</tr></thead><tbody>
      {list.length === 0 ? <tr><td colSpan={showActions ? 8 : 7}><div className="ad-empty">No customers found.</div></td></tr> : list.map((c) => (
        <tr key={c.customerId}>
          <td><div className="ad-vendor-cell"><span className="ad-vendor-avatar">{c.name.split(" ").filter(Boolean).slice(0,2).map((p)=>p[0]).join("")}</span><div><p className="ad-vendor-name">{c.name}</p><p className="ad-vendor-meta">{c.customerId}</p></div></div></td>
          <td>+91 {c.phone}</td><td>{c.email}</td><td>{c.city}</td><td>{c.registrationDate}</td>
          <td><span className={`ad-badge ${badge(c.accountStatus)}`}>{c.accountStatus}</span></td>
          <td><span className={`ad-badge ${badge(c.mobileVerified)}`}>{c.mobileVerified ? "Verified" : "Not Verified"}</span></td>
          {showActions && <td><div className="ad-actions"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setSelectedId(c.customerId)}><Eye size={14} /> View</button><button type="button" className="ad-btn ad-btn-ghost" onClick={() => startEdit(c)}><Pencil size={14} /> Edit</button></div></td>}
        </tr>
      ))}
    </tbody></table></div>
    );
  }

  function renderProfile() {
    if (!selected) return null;
    return (
    <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Customer Profile Details</h2><p className="ad-panel-sub">Complete information for the selected customer.</p></div><span className={`ad-badge ${badge(selected.accountStatus)}`}>{selected.accountStatus}</span></div>
      <div style={{ padding: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {[ ["Customer ID", selected.customerId], ["Name", selected.name], ["Mobile Number", `+91 ${selected.phone}`], ["Email", selected.email], ["City / Location", selected.city], ["Registration Date", selected.registrationDate], ["Account Status", selected.accountStatus], ["Mobile Verification", selected.mobileVerified ? "Verified" : "Not Verified"] ].map(([k, v]) => (<div key={k}><p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>{k}</p><p style={{ margin: "6px 0 0", fontSize: 14, color: "#2c0b1e", fontWeight: 500 }}>{v}</p></div>))}
      </div>
      <div style={{ padding: "0 22px 22px", display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="ad-btn ad-btn-approve" onClick={() => patch(selected.customerId, { accountStatus: "Active" })}>Activate</button>
        <button type="button" className="ad-btn ad-btn-ghost" onClick={() => patch(selected.customerId, { accountStatus: "Inactive" })}>Deactivate</button>
        <button type="button" className="ad-btn ad-btn-reject" onClick={() => patch(selected.customerId, { accountStatus: "Blocked" })}>Block</button>
        <button type="button" className="ad-btn ad-btn-ghost" onClick={() => patch(selected.customerId, { accountStatus: "Active" })}>Unblock</button>
      </div>
    </section>
    );
  }

  if (activeSub === "Customer Dashboard") {
    return (<>
      <section className="ad-kpi-grid">
        {[ ["Total Customers", counts.total, Users, "is-plum", "All registered customers"], ["Active Customers", counts.active, UserCheck, "is-sage", "Accounts currently active"], ["New Customers", counts.newCustomers, CheckCircle2, "is-maroon", "Recently registered"], ["Blocked/Inactive", customers.length - counts.active, Shield, "is-stone", "Needs admin attention"] ].map(([label, value, Icon, tone, note]) => (
          <article className="ad-kpi" key={label}><div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div><p className="ad-kpi-value">{value}</p><p className="ad-kpi-note">{note}</p></article>
        ))}
      </section>
      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Recent customers</h2><p className="ad-panel-sub">Newly registered customers.</p></div></div>{renderTable([...customers].sort((a,b)=>b.registrationDate.localeCompare(a.registrationDate)).slice(0,5))}</section>
    </>);
  }

  if (activeSub === "Location-wise Customer Details") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Location-wise Customer Details</h2><p className="ad-panel-sub">Customer distribution and registration info by city.</p></div></div>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>City</th><th>Total Customers</th><th>Active</th><th>Blocked</th><th>Customers</th></tr></thead><tbody>{cityStats.map((c) => (<tr key={c.city}><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{c.city}</td><td>{c.total}</td><td>{c.active}</td><td>{c.blocked}</td><td style={{ color: "#615555" }}>{customers.filter((x)=>x.city===c.city).map((x)=>x.name).join(", ")}</td></tr>))}</tbody></table></div></section>);
  }

  if (activeSub === "Customer Account Management") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Customer Account Management</h2><p className="ad-panel-sub">Activate, deactivate, block or unblock customer accounts.</p></div></div>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Customer</th><th>City</th><th>Status</th><th>Actions</th></tr></thead><tbody>{customers.map((c) => (<tr key={c.customerId}><td><div className="ad-vendor-cell"><span className="ad-vendor-avatar">{c.name.split(" ").filter(Boolean).slice(0,2).map((p)=>p[0]).join("")}</span><div><p className="ad-vendor-name">{c.name}</p><p className="ad-vendor-meta">{c.customerId} · {c.email}</p></div></div></td><td>{c.city}</td><td><span className={`ad-badge ${badge(c.accountStatus)}`}>{c.accountStatus}</span></td><td><div className="ad-actions"><button type="button" className="ad-btn ad-btn-approve" onClick={() => patch(c.customerId, { accountStatus: "Active" })}>Activate</button><button type="button" className="ad-btn ad-btn-ghost" onClick={() => patch(c.customerId, { accountStatus: "Inactive" })}>Deactivate</button><button type="button" className="ad-btn ad-btn-reject" onClick={() => patch(c.customerId, { accountStatus: "Blocked" })}>Block</button><button type="button" className="ad-btn ad-btn-ghost" onClick={() => patch(c.customerId, { accountStatus: "Active" })}>Unblock</button></div></td></tr>))}</tbody></table></div></section>);
  }

  // All Customers / Profile Details / Search & Filter / Export
  return (<div style={{ display: "grid", gap: 20 }}>
    <section className="ad-panel">
      <div className="ad-panel-head"><div><h2 className="ad-panel-title">{activeSub}</h2><p className="ad-panel-sub">View, search, edit and export customer records.</p></div><div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, ID, phone, email, city..." aria-label="Search customers" /></div><button type="button" className="ad-btn ad-btn-primary" onClick={exportCsv}><Download size={14} /> Export CSV</button></div></div>
      <div className="ad-panel-head" style={{ paddingTop: 14, paddingBottom: 14 }}><div className="ad-filters">{["All", "Active", "Inactive", "Blocked"].map((s) => <button key={s} type="button" className={`ad-filter ${statusFilter === s ? "is-active" : ""}`} onClick={() => setStatusFilter(s)}>{s}</button>)}<select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="ad-filter" style={{ padding: "8px 12px" }}>{cities.map((c) => <option key={c} value={c}>{c === "All" ? "All cities" : c}</option>)}</select></div></div>
      {renderTable(filtered)}
    </section>

    {editId && <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Edit Customer Details</h2><p className="ad-panel-sub">Update available profile information for {editId}.</p></div><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setEditId(null)}><X size={14} /> Close</button></div>
      <div style={{ padding: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
        {[ ["Name", "name"], ["Mobile Number", "phone"], ["Email", "email"], ["City / Location", "city"] ].map(([label, key]) => (<label key={key} style={{ display: "grid", gap: 6 }}><span style={{ fontSize: 12, fontWeight: 600, color: "#615555" }}>{label}</span><input value={editDraft[key] || ""} onChange={(e) => setEditDraft((p) => ({ ...p, [key]: e.target.value }))} style={{ height: 42, border: "1px solid #d8d9d4", borderRadius: 10, padding: "0 12px", font: "inherit" }} /></label>))}
      </div>
      <div style={{ padding: "0 22px 22px" }}><button type="button" className="ad-btn ad-btn-primary" onClick={saveEdit}>Save Changes</button></div>
    </section>}

    {activeSub !== "Export Customer List" && renderProfile()}
    {activeSub === "Export Customer List" && <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Export Customer List</h2><p className="ad-panel-sub">Download the filtered customer list for reporting and record-keeping.</p></div><button type="button" className="ad-btn ad-btn-primary" onClick={exportCsv}><Download size={14} /> Download CSV</button></div><div className="ad-empty" style={{ textAlign: "left", padding: 22 }}>Current export will include <strong>{filtered.length}</strong> customer record(s) based on active filters.</div></section>}
  </div>);
}
