import { useState } from "react";
import { BarChart3, CalendarDays, Download, Store, Users, Wallet } from "lucide-react";
import { INITIAL_BOOKING_HISTORY } from "../../data/workspaceActivity";
import { loadSubscriptions, subscriptionStatus } from "../../services/subscriptionWorkspace";
import { Breakdown, exportReport, groupCounts, Metrics, money, ReportTable } from "./AdminInsights";

const reportInfo = {
  "Vendor Reports": ["Vendor registration and account status", ["Vendor ID", "Business", "Category", "City", "Registered", "Status"], ["vendorId", "businessName", "category", "city", "registrationDate", "status"]],
  "Customer Reports": ["Customer registrations and account status", ["Customer ID", "Name", "City", "Registered", "Status"], ["customerId", "name", "city", "registrationDate", "accountStatus"]],
  "Booking Reports": ["Recorded booking activity by event date", ["Booking ID", "Client", "Event", "City", "Event date", "Status"], ["id", "clientName", "eventType", "city", "eventDate", "status"]],
  "Financial Reports": ["Subscription payment activity", ["Reference", "Vendor", "Plan", "Date", "Amount (INR)", "Status"], ["id", "vendor", "plan", "date", "amount", "status"]],
};
function localDay(date) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function rangeFor(preset) {
  const end = new Date(), start = new Date(end);
  if (preset === "This week") start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  if (preset === "This month") start.setDate(1);
  if (preset === "This year") start.setMonth(0, 1);
  return [localDay(start), localDay(end)];
}
export default function ReportsAnalytics({ activeSub, vendors, customers }) {
  const [preset, setPreset] = useState("All time");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [query, setQuery] = useState("");
  function changePreset(value) {
    setPreset(value);
    if (value === "All time") { setFrom(""); setTo(""); }
    else if (value !== "Custom") { const [a, b] = rangeFor(value); setFrom(a); setTo(b); }
  }
  const within = (date) => (!from && !to) || (!!date && (!from || date.slice(0, 10) >= from) && (!to || date.slice(0, 10) <= to));
  const vendorRows = vendors.filter((v) => within(v.registrationDate));
  const customerRows = customers.filter((c) => within(c.registrationDate));
  const bookingRows = INITIAL_BOOKING_HISTORY.filter((b) => within(b.eventDate));
  const subscriptions = loadSubscriptions(vendors);
  const planName = (id) => String(id || "Unknown");
  const paymentRows = subscriptions.flatMap((s) => (s.events || []).map((e, i) => ({
    id: s.id + "-" + (i + 1), vendor: vendors.find((v) => v.vendorId === s.vendorId)?.businessName || s.vendorId,
    plan: planName(e.planId || s.planId), date: e.date || s.purchaseDate, amount: Number(e.amount || 0), status: e.paymentStatus || "Unknown",
  }))).filter((p) => within(p.date));
  const paid = paymentRows.filter((p) => p.status === "Paid");
  const revenue = paid.reduce((n, p) => n + p.amount, 0);
  const datasets = { "Vendor Reports": vendorRows, "Customer Reports": customerRows, "Booking Reports": bookingRows, "Financial Reports": paymentRows };
  const monthly = new Map();
  paid.forEach((p) => { const month = p.date?.slice(0, 7) || "Unknown"; monthly.set(month, (monthly.get(month) || 0) + p.amount); });
  const info = reportInfo[activeSub];
  const filtered = info ? datasets[activeSub].filter((row) => info[2].some((key) => String(row[key] ?? "").toLowerCase().includes(query.toLowerCase().trim()))) : [];
  const rawRows = info ? filtered.map((row) => info[2].map((key) => row[key] ?? "—")) : [];
  const displayRows = info ? rawRows.map((row) => activeSub === "Financial Reports" ? row.map((cell, i) => i === 4 ? money(cell) : cell) : row) : [];
  return <div className="ad-section-stack">
    <div className="ad-workspace-intro"><span className="ad-workspace-icon"><BarChart3 size={21} /></span><div><h2>Reports & Analytics</h2><p>Review platform activity across available workspace records.</p></div></div>
    <p className="ad-demo-note">Reports use the records available in this workspace. Booking examples and subscription payment records are provided by the existing demo workspace.</p>
    <section className="ad-panel"><div className="ad-toolbar insight-report-filters">
      <CalendarDays size={18} /><label>Period <select className="ad-filter" value={preset} onChange={(e) => changePreset(e.target.value)}>{["All time", "This week", "This month", "This year", "Custom"].map((p) => <option key={p}>{p}</option>)}</select></label>
      {preset === "Custom" && <><label>From <input className="ad-filter" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>To <input className="ad-filter" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} /></label></>}
    </div></section>
    {activeSub === "Reports Dashboard" ? <>
      <Metrics items={[["Vendor registrations", vendorRows.length, Store, "By registration date"], ["Customer registrations", customerRows.length, Users, "By registration date"],
        ["Bookings", bookingRows.length, CalendarDays, "By event date"], ["Recorded revenue", money(revenue), Wallet, "Paid subscription events"]]} />
      <div className="ad-grid-2">
        <Breakdown title="Vendors by status" entries={groupCounts(vendorRows, "status")} />
        <Breakdown title="Customers by city" entries={groupCounts(customerRows, "city").slice(0, 3)} />
      </div>
      <div className="ad-grid-2"><Breakdown title="Booking status" entries={groupCounts(bookingRows, "status")} />
        <Breakdown title="Revenue by month" entries={[...monthly].sort(([a], [b]) => a.localeCompare(b))} format={money} /></div>
    </> : info && <>
      <Metrics items={[[ "Matching records", filtered.length, BarChart3, info[0] ],
        ...(activeSub === "Financial Reports" ? [["Paid revenue", money(revenue), Wallet, "Within selected period"]] : [])]} />
      <section className="ad-panel"><div className="ad-panel-head"><div><h3 className="ad-panel-title">{activeSub}</h3><p className="ad-panel-sub">{info[0]}</p></div>
        <button className="ad-btn ad-btn-ghost" onClick={() => exportReport(activeSub.toLowerCase().replaceAll(" ", "-"), info[1], rawRows)}><Download size={15} /> Export CSV</button></div>
        <div className="ad-toolbar"><div className="ad-search"><input aria-label="Search report" placeholder="Search report records" value={query} onChange={(e) => setQuery(e.target.value)} /></div></div>
        <ReportTable headers={info[1]} rows={displayRows} resetKey={JSON.stringify([query, from, to])} />
      </section>
      <div className="ad-grid-2"><Breakdown title="Status distribution" entries={groupCounts(filtered, activeSub === "Customer Reports" ? "accountStatus" : "status")} />
        {activeSub === "Financial Reports" ? <Breakdown title="Paid revenue by month" entries={[...monthly]} format={money} /> :
          <Breakdown title="City distribution" entries={groupCounts(filtered, "city").slice(0, 3)} />}</div>
    </>}
  </div>;
}
