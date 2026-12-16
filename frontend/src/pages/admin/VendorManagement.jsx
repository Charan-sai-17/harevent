import { useMemo, useState } from "react";
import { BadgeCheck, Building2, Check, Clock3, Eye, MapPin, Search, Store, UserCheck, Users, X } from "lucide-react";

function initials(name) { return name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join(""); }
const fmt = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const statusBadge = (s) => s === "Active" || s === "Approved" || s === "Verified" ? "is-approved" : s === "Rejected" || s === "Suspended" || s === "Blocked" || s === "Missing" ? "is-rejected" : "is-pending";

export default function VendorManagement({ activeSub, vendors, setVendors }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(vendors[0]?.vendorId || null);


  const selected = vendors.find((v) => v.vendorId === selectedId) || vendors[0] || null;
  const cities = useMemo(() => ["All", ...Array.from(new Set(vendors.map((v) => v.city)))], [vendors]);

  const counts = useMemo(() => ({
    total: vendors.length,
    active: vendors.filter((v) => v.status === "Active").length,
    pending: vendors.filter((v) => v.status === "Pending" || v.approval === "Pending").length,
    rejected: vendors.filter((v) => v.status === "Rejected" || v.approval === "Rejected").length,
    suspended: vendors.filter((v) => v.status === "Suspended").length,
    inactive: vendors.filter((v) => v.status === "Inactive").length,
    paid: vendors.filter((v) => v.planType === "Paid").length,
    free: vendors.filter((v) => v.planType === "Free").length,
    newRegs: vendors.filter((v) => v.isNew).length,
  }), [vendors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vendors.filter((v) => {
      const matchQ = !q || [v.vendorId, v.businessName, v.owner, v.category, v.city, v.phone, v.email].join(" ").toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || v.status === statusFilter || (statusFilter === "Pending Approval" && (v.status === "Pending" || v.approval === "Pending"));
      const matchCity = cityFilter === "All" || v.city === cityFilter;
      return matchQ && matchStatus && matchCity;
    });
  }, [vendors, query, statusFilter, cityFilter]);

  const cityStats = useMemo(() => {
    const map = {};
    vendors.forEach((v) => {
      map[v.city] = map[v.city] || { city: v.city, total: 0, active: 0, pending: 0, leads: 0, converted: 0, revenue: 0 };
      map[v.city].total += 1;
      if (v.status === "Active") map[v.city].active += 1;
      if (v.status === "Pending") map[v.city].pending += 1;
      map[v.city].leads += v.leadsReceived || 0;
      map[v.city].converted += v.convertedLeads || 0;
      map[v.city].revenue += v.revenue || 0;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [vendors]);

  function patch(id, changes) { setVendors((prev) => prev.map((v) => v.vendorId === id ? { ...v, ...changes } : v)); }
  function approve(id) { patch(id, { status: "Active", approval: "Approved", kycStatus: "Verified", isNew: false }); }
  function reject(id) { patch(id, { status: "Rejected", approval: "Rejected", isNew: false }); }
  function activate(id) { patch(id, { status: "Active" }); }
  function deactivate(id) { patch(id, { status: "Inactive" }); }
  function suspend(id) { patch(id, { status: "Suspended" }); }

  function exportVendors() {
    const header = ["Vendor ID", "Business Name", "Owner", "Category", "City", "Phone", "Email", "Status", "Approval", "Plan", "KYC"];
    const rows = filtered.map((v) => [v.vendorId, v.businessName, v.owner, v.category, v.city, v.phone, v.email, v.status, v.approval, v.plan, v.kycStatus]);
    const csv = [header, ...rows].map((r) => r.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "harevent-vendors.csv"; a.click(); URL.revokeObjectURL(a.href);
  }

  function renderVendorTable(list, { showApproval = false, showAccount = false, compact = false } = {}) {
    return (
    <div className="ad-table-wrap">
      <table className="ad-table">
        <thead><tr>
          <th>Vendor</th><th>Category</th><th>City</th><th>Plan</th><th>Status</th><th>{showApproval ? "Approval / Action" : showAccount ? "Account Action" : "Contact"}</th>
        </tr></thead>
        <tbody>
          {list.length === 0 ? <tr><td colSpan={6}><div className="ad-empty">No vendors found.</div></td></tr> : list.map((v) => (
            <tr key={v.vendorId}>
              <td><div className="ad-vendor-cell"><span className="ad-vendor-avatar">{initials(v.businessName)}</span><div><p className="ad-vendor-name">{v.businessName}</p><p className="ad-vendor-meta">{v.owner} · {v.vendorId}</p></div></div></td>
              <td>{v.category}</td>
              <td>{v.city}</td>
              <td><span className={`ad-badge ${v.planType === "Paid" ? "is-approved" : "is-pending"}`}>{v.plan} ({v.planType})</span></td>
              <td><span className={`ad-badge ${statusBadge(v.status)}`}>{v.status}</span></td>
              <td>
                {showApproval ? (
                  <div className="ad-actions">
                    {v.approval === "Pending" ? (<>
                      <button type="button" className="ad-btn ad-btn-approve" onClick={() => approve(v.vendorId)}><Check size={14} /> Approve</button>
                      <button type="button" className="ad-btn ad-btn-reject" onClick={() => reject(v.vendorId)}><X size={14} /> Reject</button>
                    </>) : <button type="button" className="ad-btn ad-btn-ghost" onClick={() => { setSelectedId(v.vendorId); }}>View</button>}
                  </div>
                ) : showAccount ? (
                  <div className="ad-actions">
                    <button type="button" className="ad-btn ad-btn-approve" onClick={() => activate(v.vendorId)}>Activate</button>
                    <button type="button" className="ad-btn ad-btn-ghost" onClick={() => deactivate(v.vendorId)}>Deactivate</button>
                    <button type="button" className="ad-btn ad-btn-reject" onClick={() => suspend(v.vendorId)}>Suspend</button>
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {!compact && <span style={{ fontSize: 12, color: "#615555" }}>+91 {v.phone}</span>}
                    <button type="button" className="ad-btn ad-btn-ghost" onClick={() => setSelectedId(v.vendorId)}><Eye size={14} /> View</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    );
  }

  function renderProfilePanel() {
    if (!selected) return null;
    return (
    <section className="ad-panel">
      <div className="ad-panel-head"><div><h2 className="ad-panel-title">Vendor Profile Details</h2><p className="ad-panel-sub">Complete information for the selected vendor.</p></div><span className={`ad-badge ${statusBadge(selected.status)}`}>{selected.status}</span></div>
      <div style={{ padding: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {[ ["Vendor ID", selected.vendorId], ["Business Name", selected.businessName], ["Owner Name", selected.owner], ["Category", selected.category], ["Service Type", selected.serviceType], ["City / Location", `${selected.city} (${selected.location})`], ["Phone", `+91 ${selected.phone}`], ["Email", selected.email], ["Registration Date", selected.registrationDate], ["Plan", `${selected.plan} (${selected.planType})`], ["Approval", selected.approval], ["KYC Status", selected.kycStatus], ["Mobile Verified", selected.mobileVerified ? "Yes" : "No"] ].map(([k, val]) => (
          <div key={k}><p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>{k}</p><p style={{ margin: "6px 0 0", fontSize: 14, color: "#2c0b1e", fontWeight: 500 }}>{val}</p></div>
        ))}
        <div style={{ gridColumn: "1 / -1" }}><p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>Subcategories / Services</p><div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>{(selected.subcategories || []).map((s) => <span key={s} className="ad-badge is-pending">{s}</span>)}</div></div>
        <div style={{ gridColumn: "1 / -1" }}><p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>Full Address</p><p style={{ margin: "6px 0 0", fontSize: 14, color: "#3f3a39" }}>{selected.fullAddress}</p></div>
      </div>
    </section>
    );
  }

  if (activeSub === "Vendor Dashboard") {
    const kpis = [
      ["Total Vendors", counts.total, Store, "is-plum", "All registered vendors"],
      ["Active Vendors", counts.active, UserCheck, "is-sage", "Currently active on platform"],
      ["Pending Approval", counts.pending, Clock3, "is-maroon", "Awaiting verification"],
      ["Rejected Vendors", counts.rejected, X, "is-stone", "Rejected applications"],
      ["Suspended Vendors", counts.suspended, BadgeCheck, "is-maroon", "Suspended by admin"],
      ["Inactive Vendors", counts.inactive, Building2, "is-stone", "Deactivated accounts"],
      ["Paid Vendors", counts.paid, BadgeCheck, "is-sage", "Basic/Gold/Platinum plans"],
      ["Free Vendors", counts.free, Users, "is-plum", "Using free plan"],
    ];
    return (<>
      <section className="ad-kpi-grid">{kpis.map(([label, value, Icon, tone, note]) => (<article className="ad-kpi" key={label}><div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div><p className="ad-kpi-value">{value}</p><p className="ad-kpi-note">{note}</p></article>))}</section>
      <div className="ad-grid-2">
        <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">New registrations</h2><p className="ad-panel-sub">Recently registered vendors awaiting review/monitoring.</p></div></div>{renderVendorTable(vendors.filter((v) => v.isNew || v.approval === "Pending").slice(0, 5), { showApproval: true, compact: true })}</section>
        <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Plan distribution</h2><p className="ad-panel-sub">Paid vs free vendor subscriptions.</p></div></div>
          <div style={{ padding: 20, display: "grid", gap: 12 }}>
            {[ ["Paid Vendors (Basic/Gold/Platinum)", counts.paid, counts.total], ["Free Vendors", counts.free, counts.total], ["New Registrations", counts.newRegs, counts.total] ].map(([label, val, total]) => (
              <div key={label}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}><span style={{ color: "#615555" }}>{label}</span><strong style={{ color: "#2c0b1e" }}>{val}</strong></div><div style={{ height: 8, background: "#ececea", borderRadius: 999 }}><div style={{ width: `${total ? (val / total) * 100 : 0}%`, height: "100%", background: "#621421", borderRadius: 999 }} /></div></div>
            ))}
          </div>
        </section>
      </div>
    </>);
  }

  if (activeSub === "All Vendors") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">All Vendors</h2><p className="ad-panel-sub">Complete vendor list. Open a profile from the action column.</p></div><div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search vendor, owner, city..." aria-label="Search vendors" /></div><button type="button" className="ad-btn ad-btn-ghost" onClick={exportVendors}>Export CSV</button></div></div>
      <div className="ad-panel-head" style={{ paddingTop: 14, paddingBottom: 14 }}><div className="ad-filters">{["All", "Active", "Pending Approval", "Rejected", "Suspended", "Inactive"].map((s) => <button key={s} type="button" className={`ad-filter ${statusFilter === s ? "is-active" : ""}`} onClick={() => setStatusFilter(s)}>{s}</button>)}</div></div>
      {renderVendorTable(filtered)}</section>);
  }

  if (activeSub === "Vendor Profile Details") {
    return (<div style={{ display: "grid", gap: 20 }}>
      <section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Vendor Profile Details</h2><p className="ad-panel-sub">Select a vendor to view complete registration/profile details.</p></div><div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search vendor..." aria-label="Search vendor" /></div></div>
        <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Vendor ID</th><th>Business</th><th>Category</th><th>City</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map((v) => (<tr key={v.vendorId} style={selectedId === v.vendorId ? { background: "#fcf8f8" } : undefined}><td style={{ fontWeight: 700, color: "#621421" }}>{v.vendorId}</td><td>{v.businessName}</td><td>{v.category}</td><td>{v.city}</td><td><span className={`ad-badge ${statusBadge(v.status)}`}>{v.status}</span></td><td><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setSelectedId(v.vendorId)}>Open</button></td></tr>))}</tbody></table></div></section>
      {renderProfilePanel()}
    </div>);
  }

  if (activeSub === "Vendor Approval & Rejection") {
    const pending = vendors.filter((v) => v.approval === "Pending" || v.status === "Pending");
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Vendor Approval & Rejection</h2><p className="ad-panel-sub">Review registrations and approve or reject vendor applications.</p></div><span className="ad-badge is-pending">{pending.length} pending</span></div>
      {renderVendorTable(vendors.filter((v) => statusFilter === "All" ? true : statusFilter === "Pending" ? (v.approval === "Pending" || v.status === "Pending") : v.approval === statusFilter), { showApproval: true })}
      <div className="ad-panel-head" style={{ borderTop: "1px solid #e6e6e2", borderBottom: 0 }}><div className="ad-filters">{["Pending", "Approved", "Rejected", "All"].map((s) => <button key={s} type="button" className={`ad-filter ${statusFilter === s ? "is-active" : ""}`} onClick={() => setStatusFilter(s)}>{s}</button>)}</div></div></section>);
  }

  if (activeSub === "Account Management") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Vendor Account Management</h2><p className="ad-panel-sub">Activate, deactivate or suspend vendor accounts.</p></div><div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search vendor..." aria-label="Search vendor" /></div></div>{renderVendorTable(filtered, { showAccount: true })}</section>);
  }

  if (activeSub === "Location-wise Vendor Data") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Location-wise Vendor Data</h2><p className="ad-panel-sub">Vendor distribution by registered city/location.</p></div><div className="ad-search"><Search size={15} color="#828D85" /><select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} style={{ border: 0, background: "transparent", font: "inherit", color: "#2c0b1e", width: "100%" }}>{cities.map((c) => <option key={c} value={c}>{c === "All" ? "All cities" : c}</option>)}</select></div></div>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>City</th><th>Total Vendors</th><th>Active</th><th>Pending</th><th>Vendor Names</th></tr></thead><tbody>{cityStats.filter((c) => cityFilter === "All" || c.city === cityFilter).map((c) => (<tr key={c.city}><td style={{ fontWeight: 600, color: "#2c0b1e" }}><span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><MapPin size={14} color="#828D85" />{c.city}</span></td><td>{c.total}</td><td>{c.active}</td><td>{c.pending}</td><td style={{ color: "#615555" }}>{vendors.filter((v) => v.city === c.city).map((v) => v.businessName).join(", ")}</td></tr>))}</tbody></table></div></section>);
  }

  if (activeSub === "City-wise Performance") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">City-wise Performance</h2><p className="ad-panel-sub">Vendor activity and performance across cities.</p></div></div>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>City</th><th>Vendors</th><th>Active</th><th>Leads Received</th><th>Converted</th><th>Conversion</th><th>Revenue</th></tr></thead><tbody>{cityStats.map((c) => { const conv = c.leads ? Math.round((c.converted / c.leads) * 100) : 0; return (<tr key={c.city}><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{c.city}</td><td>{c.total}</td><td>{c.active}</td><td>{c.leads}</td><td>{c.converted}</td><td><span className={`ad-badge ${conv >= 35 ? "is-approved" : "is-pending"}`}>{conv}%</span></td><td>{fmt(c.revenue)}</td></tr>); })}</tbody></table></div></section>);
  }

  if (activeSub === "KYC & Document Verification") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">KYC & Document Verification</h2><p className="ad-panel-sub">Review submitted vendor KYC documents and verification status.</p></div></div>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Vendor</th><th>PAN</th><th>Aadhaar</th><th>GST</th><th>Business Proof</th><th>KYC Status</th><th>Action</th></tr></thead><tbody>{vendors.map((v) => (<tr key={v.vendorId}><td><div className="ad-vendor-cell"><span className="ad-vendor-avatar">{initials(v.businessName)}</span><div><p className="ad-vendor-name">{v.businessName}</p><p className="ad-vendor-meta">{v.vendorId}</p></div></div></td>
        {["pan", "aadhaar", "gst", "businessProof"].map((d) => <td key={d}><span className={`ad-badge ${statusBadge(v.docs?.[d])}`}>{v.docs?.[d] || "Missing"}</span></td>)}
        <td><span className={`ad-badge ${statusBadge(v.kycStatus)}`}>{v.kycStatus}</span></td>
        <td><div className="ad-actions"><button type="button" className="ad-btn ad-btn-approve" onClick={() => patch(v.vendorId, { kycStatus: "Verified", docs: { pan: "Verified", aadhaar: "Verified", gst: v.docs?.gst || "Verified", businessProof: "Verified" } })}>Verify</button><button type="button" className="ad-btn ad-btn-reject" onClick={() => patch(v.vendorId, { kycStatus: "Rejected" })}>Reject</button></div></td>
      </tr>))}</tbody></table></div></section>);
  }

  if (activeSub === "Vendor Complaints & Reports") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Vendor Complaints & Reports</h2><p className="ad-panel-sub">Monitor complaints and take action on vendor accounts.</p></div></div>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Vendor</th><th>City</th><th>Complaints</th><th>Status</th><th>Note</th><th>Action</th></tr></thead><tbody>{vendors.map((v) => (<tr key={v.vendorId}><td><div className="ad-vendor-cell"><span className="ad-vendor-avatar">{initials(v.businessName)}</span><div><p className="ad-vendor-name">{v.businessName}</p><p className="ad-vendor-meta">{v.vendorId}</p></div></div></td><td>{v.city}</td><td><span className={`ad-badge ${v.complaints > 0 ? "is-rejected" : "is-approved"}`}>{v.complaints}</span></td><td><span className={`ad-badge ${statusBadge(v.status)}`}>{v.status}</span></td><td style={{ color: "#615555" }}>{v.suspensionReason || v.rejectionReason || (v.complaints > 0 ? "Review required" : "No issues reported")}</td><td><div className="ad-actions"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => suspend(v.vendorId)}>Suspend</button><button type="button" className="ad-btn ad-btn-approve" onClick={() => activate(v.vendorId)}>Resolve/Activate</button></div></td></tr>))}</tbody></table></div></section>);
  }

  if (activeSub === "Vendor ID Management") {
    return (<section className="ad-panel"><div className="ad-panel-head"><div><h2 className="ad-panel-title">Vendor ID Management</h2><p className="ad-panel-sub">Unique Vendor ID assigned to every registered vendor (HEV-01 sequence).</p></div></div>
      <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Vendor ID</th><th>Business Name</th><th>Owner</th><th>Category</th><th>City</th><th>Registration Date</th><th>Status</th></tr></thead><tbody>{vendors.map((v) => (<tr key={v.vendorId}><td><span style={{ fontWeight: 700, color: "#621421", fontVariantNumeric: "tabular-nums" }}>{v.vendorId}</span></td><td style={{ fontWeight: 600, color: "#2c0b1e" }}>{v.businessName}</td><td>{v.owner}</td><td>{v.category}</td><td>{v.city}</td><td>{v.registrationDate}</td><td><span className={`ad-badge ${statusBadge(v.status)}`}>{v.status}</span></td></tr>))}</tbody></table></div></section>);
  }

  return renderVendorTable(filtered);
}
