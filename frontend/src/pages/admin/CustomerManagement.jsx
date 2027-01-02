import { formatAdminPhone } from "./adminPhone";
import AdminCityFilter, { matchesCity } from "./AdminCityFilter";
import AdminDateFilter, { useAdminDateRange } from "./AdminDateFilter";
import AdminPagination from "./AdminPagination";
import { useMemo, useState } from "react";
import { Download, Eye, MessageSquare, Search, UserPlus, Users, X } from "lucide-react";

function fmtDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function verifyLabel(v) { return v ? "Verified" : "Not verified"; }

const LEAD_STATUS_TONE = {
  Converted: "is-approved",
  Accepted: "is-approved",
  Contacted: "is-approved",
  Assigned: "is-pending",
  New: "is-pending",
  Pending: "is-pending",
  "Follow-up Required": "is-pending",
  Lost: "is-rejected",
  Cancelled: "is-rejected",
  Rejected: "is-rejected",
};

function leadTone(status) { return LEAD_STATUS_TONE[status] || "is-pending"; }
function enquiryVendorIds(lead, assignments) {
  const legacyIds = (lead.assignedVendors || []).map((vendor) => {
    if (typeof vendor === "object" && vendor) return vendor.vendorId;
    return String(vendor || "").match(/^([a-z]+[0-9][a-z0-9_-]*)(?:\s|$)/i)?.[1];
  });
  return [...new Set([lead.vendorId, ...assignments.filter((a) => a.leadId === lead.id).map((a) => a.vendorId), ...legacyIds].filter(Boolean))];
}
export default function CustomerManagement(props) {
  const range = useAdminDateRange();
  const { customers, leads = [] } = props;
  const filteredCustomers = customers.filter((c) => range.includes(c.registrationDate));
  const filteredLeads = leads.filter((l) => range.includes(l.receivedAt));
  return <>
    <CustomerManagementContent {...props} dateRange={range} customers={filteredCustomers} leads={filteredLeads} allLeads={leads} />
  </>;
}

function CustomerManagementContent({ customers, setCustomers, leads = [], allLeads = [], assignments = [], dateRange }) {
  const [query, setQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("All");
  const [blockFilter, setBlockFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);

  const selected = customers.find((c) => c.customerId === selectedId) || null;
  const cities = useMemo(() => ["All", ...Array.from(new Set(customers.map((c) => c.city).filter(Boolean)))], [customers]);
  const customerLeads = useMemo(() => {
    const map = {};
    allLeads.forEach((l) => {
      const key = (l.email || l.phone || l.customerName || "").toLowerCase();
      if (!key) return;
      map[key] = map[key] || [];
      map[key].push(l);
    });
    return map;
  }, [allLeads]);

  function leadsForCustomer(c) {
    const keys = [c.email, c.phone, c.name].filter(Boolean).map((v) => String(v).toLowerCase());
    const found = [];
    const seen = new Set();
    keys.forEach((k) => (customerLeads[k] || []).forEach((l) => { if (!seen.has(l.id)) { seen.add(l.id); found.push(l); } }));
    return found.sort((a, b) => String(b.receivedAt || "").localeCompare(String(a.receivedAt || "")));
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      const matchQ = !q || [c.customerId, c.name, c.phone, c.email, c.city, c.district, c.state, c.accountStatus].join(" ").toLowerCase().includes(q);
      const matchCity = matchesCity(c.city, cityFilter);
      const matchBlock = blockFilter === "All" || (blockFilter === "Blocked" ? c.accountStatus === "Blocked" : c.accountStatus !== "Blocked");
      return matchQ && matchCity && matchBlock;
    });
  }, [customers, query, cityFilter, blockFilter]);

  const metrics = useMemo(() => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const newSignups = customers.filter((c) => {
      if (!c.registrationDate) return false;
      const date = new Date(String(c.registrationDate).slice(0, 10) + "T00:00:00");
      return date >= start && date < end;
    }).length;
    return [
      ["Total customers", customers.length, Users, "Registered customers", "is-plum"],
      ["New signups", newSignups, UserPlus, "Last 7 days", "is-sage"],
      ["Customer enquiries", leads.length, MessageSquare, "Enquiries received", "is-maroon"],
    ];
  }, [customers, leads]);

  function patch(id, changes) { setCustomers((prev) => prev.map((c) => (c.customerId === id ? { ...c, ...changes } : c))); }

  function exportCsv() {
    const header = ["Customer ID", "Name", "Mobile Number", "Email", "City", "District", "State", "Registration Date", "Last Login", "Account Status", "Mobile Verification", "Enquiries"];
    const rows = filtered.map((c) => [c.customerId, c.name, formatAdminPhone(c.phone), c.email, c.city, c.district || "", c.state || "", c.registrationDate, c.lastLoginAt || "", c.accountStatus, verifyLabel(c.mobileVerified), c.enquiries || 0]);
    const csv = [header, ...rows].map((r) => r.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "harevent-customers.csv"; a.click(); URL.revokeObjectURL(a.href);
  }


  function renderTable(list, showActions = true) {
    return <AdminPagination items={list} resetKey={JSON.stringify([query, cityFilter, blockFilter])}>
      {(pageItems) => renderTableRows(pageItems, showActions)}
    </AdminPagination>;
  }
  function renderTableRows(list, showActions = true) {
    return (
      <div className="ad-table-wrap">
        <table className="ad-table ad-mobile-cards">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact</th>
              <th>City</th>
              <th>Registered</th>
              {showActions && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr><td colSpan={showActions ? 5 : 4}><div className="ad-empty">No customers found.</div></td></tr>
            ) : list.map((c) => (
              <tr key={c.customerId}>
                <td data-label="Customer"><div className="ad-person-cell ad-customer-cell"><div><p className="ad-vendor-name ad-customer-name">{c.name}</p><p className="ad-vendor-meta">{c.customerId}</p></div></div></td>
                <td data-label="Contact"><p className="ad-cell-main">{c.email}</p><p className="ad-vendor-meta">{formatAdminPhone(c.phone)}</p></td>
                <td data-label="City">{c.city}</td>
                <td data-label="Registered">{fmtDate(c.registrationDate)}</td>
                {showActions && (
                  <td data-label="Action">
                    <div className="ad-actions">
                      <button type="button" className="ad-btn ad-btn-ghost" onClick={() => setSelectedId(c.customerId)}><Eye size={14} /> View</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderProfile() {
    if (!selected) return null;
    const history = leadsForCustomer(selected);
    const rows = [
      ["Customer ID", selected.customerId],
      ["Name", selected.name],
      ["Mobile", formatAdminPhone(selected.phone)],
      ["Email", selected.email],
      ["City", selected.city],
      ["District", selected.district || "—"],
      ["State", selected.state || "—"],
      ["Registered", fmtDate(selected.registrationDate)],
      ["Last login", fmtDate(selected.lastLoginAt)],
      ["Enquiries", String(history.length || selected.enquiries || 0)],
    ];
    return (
      <div className="vm-drawer-wrap" role="dialog" aria-modal="true" aria-label="Customer details">
        <button type="button" className="vm-drawer-backdrop" aria-label="Close profile" onClick={() => setSelectedId(null)} />
        <aside className="vm-drawer customer-profile-drawer" style={{ width: "min(720px, 100%)" }}>
          <div className="vm-drawer-head">
            <div className="vm-drawer-title">
              <div>
                <p className="ad-page-eyebrow">Customer Details</p>
                <h2>{selected.name}</h2>
                <p>{selected.customerId} · {selected.city}</p>
              </div>
            </div>
            <div className="ad-actions">
              <button type="button" className="ad-icon-btn" onClick={() => setSelectedId(null)} aria-label="Close"><X size={18} /></button>
            </div>
          </div>
          <div className="vm-drawer-body" tabIndex={0} aria-label="Customer profile details and enquiry history">
            <section className="ad-panel" style={{ boxShadow: "none" }}>
              <div className="ad-panel-head"><div><h2 className="ad-panel-title">Customer details</h2><p className="ad-panel-sub">Customer ID is read-only.</p></div></div>
              <div style={{ padding: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                {rows.map(([k, v]) => (
                  <div key={k}>
                    <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#828d85", textTransform: "uppercase", letterSpacing: ".08em" }}>{k}</p>
                    <p style={{ margin: "6px 0 0", fontSize: 14, color: "#2c0b1e", fontWeight: 500, wordBreak: "break-word" }}>{v}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="ad-panel" style={{ boxShadow: "none" }}>
              <div className="ad-panel-head"><div><h2 className="ad-panel-title">Enquiry history</h2><p className="ad-panel-sub">{history.length} enquiries raised by this customer.</p></div></div>
              <div style={{ padding: "0 22px 22px" }}>
                {history.length === 0 ? <div className="ad-empty" style={{ padding: "16px 0", textAlign: "left" }}>No enquiries found for this customer.</div> : (
                  <AdminPagination items={history} pageSize={5} resetKey={selected.customerId}>{(page) =>
                    <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Lead ID</th><th>Vendor ID</th><th>City</th><th>Date</th><th>Status</th></tr></thead><tbody>
                      {page.map((l) => <tr key={l.id}><td><span className="vm-ref" style={{ cursor: "default" }}>{l.id}</span></td><td>{enquiryVendorIds(l, assignments).join(", ") || "Not assigned"}</td><td>{l.city}</td><td>{fmtDate(l.eventDate)}</td><td><span className={`ad-badge ${String(l.status).toLowerCase() === "viewed" || l.viewedAt ? "is-approved" : "is-pending"}`}>{String(l.status).toLowerCase() === "viewed" || l.viewedAt ? "Viewed" : "Pending"}</span></td></tr>)}
                    </tbody></table></div>
                  }</AdminPagination>
                )}
              </div>
            </section>
          </div>
          <div className="vm-drawer-foot">
            <button type="button" className="ad-btn ad-btn-reject" disabled={selected.accountStatus === "Blocked"} onClick={() => patch(selected.customerId, { accountStatus: "Blocked" })}>{selected.accountStatus === "Blocked" ? "Blocked" : "Block"}</button>
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="ad-kpi-grid ad-kpi-row" aria-label="Customer summary">
        {metrics.map(([label, value, Icon, note, tone]) => <article className="ad-kpi" key={label}>
          <div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div>
          <p className="ad-kpi-value">{value.toLocaleString("en-IN")}</p>
          <p className="ad-kpi-note">{note}</p>
        </article>)}
      </section>
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div><h2 className="ad-panel-title">All Customers</h2><p className="ad-panel-sub">Search, filter and export customer records.</p></div>
          <div className="ad-header-tools">
            <div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, ID, phone, email, city..." aria-label="Search customers" /></div>
            <button type="button" className="ad-btn ad-btn-primary" onClick={exportCsv}><Download size={14} /> Export CSV</button>
          </div>
        </div>
        <div className="ad-panel-head" style={{ paddingTop: 14, paddingBottom: 14 }}>
          <div className="ad-filters customer-list-filters">
            <AdminCityFilter cities={cities} value={cityFilter} onChange={setCityFilter} />
            <select className="ad-filter" aria-label="Filter by blocked status" value={blockFilter} onChange={(event) => setBlockFilter(event.target.value)}>
              {["All", "Blocked", "Unblocked"].map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <AdminDateFilter range={dateRange} label="Registration date" iconOnly />
        </div>
        {renderTable(filtered)}
      </section>


      {renderProfile()}
    </div>
  );
}
