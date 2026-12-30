import { useMemo, useState } from "react";
import { Bell, CheckCheck, Settings, Inbox } from "lucide-react";
import { readDemoSetting, writeDemoSetting } from "../../services/marketplaceDemoStore";
import { loadSubscriptions, subscriptionStatus, today } from "../../services/subscriptionWorkspace";
import { Metrics } from "./AdminInsights";
import AdminPagination from "./AdminPagination";

const TYPES = {
  "Registrations": ["New vendor", "Approval request", "Profile updated", "New customer", "New admin staff", "KYC update"],
  "Customer & enquiries": ["New customer enquiry", "Customer account issue", "Customer feedback"],
  "Payment & finance": ["Subscription purchased", "Payment successful", "Payment failed", "Refund request", "Vendor payout request", "Payment dispute"],
  "Subscriptions": ["Subscription activated", "Subscription expiring", "Subscription expired", "Subscription upgrade request"],
};
const descriptions = {
  "New vendor": "Vendor registration received", "Approval request": "Vendor profile awaiting review",
  "Profile updated": "Vendor submitted profile changes", "New customer": "Customer registration received",
  "New admin staff": "Staff assignment added", "KYC update": "Verification documents submitted",
  "New customer enquiry": "Customer submitted an enquiry", "Customer account issue": "Customer account issue reported",
  "Customer feedback": "Customer feedback received", "Subscription purchased": "Paid subscription purchase recorded",
  "Payment successful": "Payment marked paid", "Payment failed": "Payment marked failed",
  "Refund request": "Refund requested", "Vendor payout request": "Payout requested", "Payment dispute": "Payment dispute received",
  "Subscription activated": "Subscription is active", "Subscription expiring": "Subscription expires within seven days",
  "Subscription expired": "Subscription validity ended", "Subscription upgrade request": "Upgrade requested",
};
const routes = {
  Registrations: ["vendors", "Approval Center"], "Customer & enquiries": ["leads", "All Leads"],
  "Payment & finance": ["payments", "Transactions"], Subscriptions: ["subscriptions", "Subscriptions & Packages"],
};
function buildAlerts(vendors, customers, leads, changes) {
  const alerts = [];
  const add = (type, id, subject, date, group) => alerts.push({ id: type + ":" + id, type, subject, date: String(date || "").slice(0, 10), group });
  vendors.forEach((v) => {
    add("New vendor", v.vendorId, v.businessName, v.registrationDate, "Registrations");
    if (v.approval === "Pending" || ["pending", "under_review", "resubmitted"].includes(v.workflowStage))
      add("Approval request", v.vendorId, v.businessName, v.submittedAt || v.registrationDate, "Registrations");
    if (Object.values(v.docs || {}).some((d) => ["Submitted", "Pending"].includes(d)) && Object.values(v.docs || {}).includes("Submitted"))
      add("KYC update", v.vendorId, v.businessName, v.submittedAt || v.registrationDate, "Registrations");
  });
  changes.forEach((c) => add("Profile updated", c.id, c.businessName, c.submittedAt, "Registrations"));
  customers.forEach((c) => add("New customer", c.customerId, c.name, c.registrationDate, "Registrations"));
  readDemoSetting("staff", []).filter((s) => s.email).forEach((s) => add("New admin staff", s.id, s.name, s.createdAt, "Registrations"));
  leads.forEach((l) => add("New customer enquiry", l.id, l.customerName, l.receivedAt, "Customer & enquiries"));
  const current = today();
  const horizon = new Date(); horizon.setUTCDate(horizon.getUTCDate() + 7);
  const soon = horizon.toISOString().slice(0, 10);
  loadSubscriptions(vendors).forEach((s) => {
    const name = vendors.find((v) => v.vendorId === s.vendorId)?.businessName || s.vendorId;
    (s.events || []).forEach((e, i) => {
      const id = s.id + ":" + i;
      if (e.paymentStatus === "Paid") {
        add("Payment successful", id, name, e.date, "Payment & finance");
        if (e.type === "Purchase") add("Subscription purchased", id, name, e.date, "Payment & finance");
      }
      if (e.paymentStatus === "Failed") add("Payment failed", id, name, e.date, "Payment & finance");
    });
    const status = subscriptionStatus(s);
    if (status === "Active" && s.startDate) add("Subscription activated", s.id + ":" + s.startDate, name, s.startDate, "Subscriptions");
    if (status === "Expired") add("Subscription expired", s.id + ":" + s.expiryDate, name, s.expiryDate, "Subscriptions");
    else if (status === "Active" && s.expiryDate && s.expiryDate >= current && s.expiryDate <= soon)
      add("Subscription expiring", s.id + ":" + s.expiryDate, name, s.expiryDate, "Subscriptions");
  });
  // Additional events can be recorded by workspace actions using the same shape.
  const extra = readDemoSetting("admin_notification_events", []);
  return [...new Map([...alerts, ...extra.filter((a) => TYPES[a.group]?.includes(a.type))].map((a) => [a.id, a])).values()]
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export default function NotificationManagement({ activeSub, vendors, customers, leads, profileChanges, onNavigate }) {
  const [settings, setSettings] = useState(() => readDemoSetting("notification_settings", {}));
  const [read, setRead] = useState(() => readDemoSetting("notification_read", []));
  const [group, setGroup] = useState("All");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const alerts = useMemo(() => buildAlerts(vendors, customers, leads, profileChanges), [vendors, customers, leads, profileChanges]);
  const enabled = alerts.filter((a) => settings[a.type] !== false);
  const unread = enabled.filter((a) => !read.includes(a.id));
  const filtered = enabled.filter((a) => (group === "All" || a.group === group) && (!unreadOnly || !read.includes(a.id)));
  function saveRead(next) { setRead(next); writeDemoSetting("notification_read", next); }
  function toggle(type) {
    const next = { ...settings, [type]: settings[type] === false };
    setSettings(next); writeDemoSetting("notification_settings", next);
  }
  return <div className="ad-section-stack">
    <div className="ad-workspace-intro"><span className="ad-workspace-icon"><Bell size={21} /></span><div><h2>Notification Management</h2><p>Review activity and control the alerts shown in your inbox.</p></div></div>
    <p className="ad-demo-note">Alerts are derived from workspace records. Read status and preferences are saved in this browser.</p>
    {activeSub === "Notification Settings" ? Object.entries(TYPES).map(([category, types]) =>
      <section className="ad-panel" key={category}><div className="ad-panel-head"><h3 className="ad-panel-title">{category}</h3></div>
        {types.map((type) => <div className="insight-setting" key={type}><div><strong>{type}</strong><p>{descriptions[type]}</p></div>
          <button type="button" role="switch" aria-checked={settings[type] !== false} aria-label={type}
            className={"insight-switch " + (settings[type] !== false ? "is-on" : "")} onClick={() => toggle(type)}><span />{settings[type] !== false ? "On" : "Off"}</button>
        </div>)}
      </section>) : <>
      <Metrics items={[["Unread alerts", unread.length, Bell, "Enabled notifications"], ["All alerts", enabled.length, Inbox, "Across enabled types"],
        ["Registration alerts", enabled.filter((a) => a.group === "Registrations").length, Settings, "Account activity"], ["Read alerts", enabled.length - unread.length, CheckCheck, "Reviewed"]]} />
      <section className="ad-panel"><div className="ad-panel-head"><div><h3 className="ad-panel-title">Notification inbox</h3><p className="ad-panel-sub">Activity from the available workspace records.</p></div>
        <button className="ad-btn ad-btn-ghost" disabled={!unread.length} onClick={() => saveRead([...new Set([...read, ...unread.map((a) => a.id)])])}><CheckCheck size={15} /> Mark all read</button></div>
        <div className="ad-toolbar"><select className="ad-filter" aria-label="Alert category" value={group} onChange={(e) => setGroup(e.target.value)}>{["All", ...Object.keys(TYPES)].map((g) => <option key={g}>{g}</option>)}</select>
          <label className="ad-check-label"><input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} /> Unread only</label></div>
        <AdminPagination items={filtered} resetKey={JSON.stringify([group, unreadOnly])}>{(page) => page.length ? page.map((a) =>
          <article className={"insight-alert " + (!read.includes(a.id) ? "is-unread" : "")} key={a.id}>
            <div><span className="ad-badge is-neutral">{a.group}</span><h4>{a.type} · {a.subject}</h4><p>{descriptions[a.type]} · {a.date || "Date unavailable"}</p></div>
            <div className="insight-alert-actions">
              <button className="ad-btn ad-btn-ghost" onClick={() => { if (!read.includes(a.id)) saveRead([...read, a.id]); onNavigate(...routes[a.group]); }}>View section</button>
              <button className="ad-btn ad-btn-ghost" onClick={() => saveRead(read.includes(a.id) ? read.filter((id) => id !== a.id) : [...read, a.id])}>{read.includes(a.id) ? "Mark unread" : "Mark read"}</button>
            </div>
          </article>) : <div className="ad-empty">No alerts match these settings.</div>}</AdminPagination>
      </section>
    </>}
  </div>;
}
