import { readDemoSetting, writeDemoSetting } from "../services/marketplaceDemoStore";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BadgeCheck, BarChart3, Bell, Calendar, ChevronDown, FileCheck2, Layers, Megaphone, Menu, PanelLeftClose, PanelLeftOpen, Shield, Store, Users, Wallet, X } from "lucide-react";
import VendorManagement from "./admin/VendorManagement";
import CustomerManagement from "./admin/CustomerManagement";
import CategoryManagement from "./admin/CategoryManagement";
import LeadManagement from "./admin/LeadManagement";
import SubscriptionPackages from "./admin/SubscriptionPackages";
import PaymentFinance from "./admin/PaymentFinance";
import AdvertiseManagement from "./admin/AdvertiseManagement";
import NotificationManagement from "./admin/NotificationManagement";
import ReportsAnalytics from "./admin/ReportsAnalytics";
import AdminRoles, { loadRoles } from "./admin/AdminRoles";
import AdminPlaceholder from "./admin/AdminPlaceholder";
import { INITIAL_ADMIN_VENDORS, INITIAL_PROFILE_CHANGES, INITIAL_ADMIN_CUSTOMERS, INITIAL_EVENT_CATEGORIES, INITIAL_VENDOR_CATEGORIES, INITIAL_SUBCATEGORIES, INITIAL_LEADS, INITIAL_LEAD_ASSIGNMENTS, ANANYA_SAMPLE_LEADS } from "./admin/adminData";
import "./AdminDashboard.css";
import "./AdminConsole.css";

const NAV = [
  { id: "vendors", label: "Vendor Management", icon: Store, items: ["Overview", "Approval Center", "All Vendors", "Location Wise Data"] },
  { id: "customers", label: "Customer Management", icon: Users, items: [] },
  { id: "categories", label: "Category Management", icon: Layers, items: ["Category Management"] },
  { id: "leads", label: "Lead Management", icon: FileCheck2, items: ["Overview", "All Leads", "Vendor Assignment", "Follow-ups", "Analytics"] },
  { id: "subscriptions", label: "Subscriptions & Packages", icon: BadgeCheck, items: ["Subscriptions & Packages"] },
  { id: "payments", label: "Payment & Finance", icon: Wallet, items: ["Finance Overview", "Transactions", "Subscription Payments", "Reports & Tax"] },
  { id: "advertise", label: "Advertise Management", icon: Megaphone, items: ["Advertise Management"] },
  { id: "notifications", label: "Notification Management", icon: Bell, items: ["Notification Inbox", "Notification Settings"] },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3, items: ["Reports Dashboard", "Vendor Reports", "Customer Reports", "Booking Reports", "Financial Reports"] },
  { id: "roles", label: "Admin Roles", icon: Shield, items: ["Admin Roles"] },
];

const MODULE_PERMISSIONS = {
  vendors: "vendors.read", customers: "customers.read", categories: "categories.read",
  leads: "leads.read", subscriptions: "subscriptions.read", payments: "finance.read",
  advertise: "advertising.manage", notifications: "leads.manage", reports: "reports.read", roles: "roles.manage",
};

function readConsoleUser() {
  try { return JSON.parse(localStorage.getItem("harevent_admin_user")) || { roleId: "owner", name: "Admin" }; }
  catch { return { roleId: "owner", name: "Admin" }; }
}

function formatDate(date) { return date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [consoleUser] = useState(readConsoleUser);
  const [visibleNav] = useState(() => {
    const role = loadRoles().find((r) => r.id === (consoleUser.roleId || "owner"));
    return NAV.filter((group) => role?.permissions.includes(MODULE_PERMISSIONS[group.id]));
  });
  const firstModule = visibleNav[0] || { id: "", items: ["No access"] };
  const [activeModule, setActiveModule] = useState(firstModule.id);
  const [activeSub, setActiveSub] = useState(firstModule.items[0] || firstModule.label);
  const [openModules, setOpenModules] = useState(() => new Set([firstModule.id]));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [vendors, setVendors] = useState(() => {
    const saved = readDemoSetting("admin_vendors", INITIAL_ADMIN_VENDORS);
    return saved.map((v) => ({ ...v, listingPublished: v.listingPublished ?? (v.workflowStage === "approved" && v.status === "Active") }));
  });
  const [profileChanges, setProfileChanges] = useState(() => readDemoSetting("admin_profile_changes", INITIAL_PROFILE_CHANGES));
  useEffect(() => {
    writeDemoSetting("admin_vendors", vendors);
    writeDemoSetting("admin_profile_changes", profileChanges);
  }, [vendors, profileChanges]);
  const [customers, setCustomers] = useState(() => readDemoSetting("admin_customers", INITIAL_ADMIN_CUSTOMERS));
  useEffect(() => { writeDemoSetting("admin_customers", customers); }, [customers]);
  const [eventCategories, setEventCategories] = useState(() => readDemoSetting("admin_event_categories", INITIAL_EVENT_CATEGORIES));
  const [vendorCategories, setVendorCategories] = useState(() => readDemoSetting("admin_vendor_categories", INITIAL_VENDOR_CATEGORIES));
  const [subcategories, setSubcategories] = useState(() => readDemoSetting("admin_subcategories", INITIAL_SUBCATEGORIES));
  const [leads, setLeads] = useState(() => {
    const saved = readDemoSetting("admin_leads", INITIAL_LEADS);
    if (readDemoSetting("ananya_samples_added", false)) return saved;
    const ids = new Set(saved.map((lead) => lead.id));
    return [...ANANYA_SAMPLE_LEADS.filter((lead) => !ids.has(lead.id)), ...saved];
  });
  const [leadAssignments, setLeadAssignments] = useState(() => readDemoSetting("lead_assignments", INITIAL_LEAD_ASSIGNMENTS));
  useEffect(() => {
    writeDemoSetting("admin_leads", leads);
    writeDemoSetting("ananya_samples_added", true);
  }, [leads]);
  useEffect(() => { writeDemoSetting("lead_assignments", leadAssignments); }, [leadAssignments]);
  useEffect(() => {
    const refreshLeads = () => {
      setLeads(readDemoSetting("admin_leads", INITIAL_LEADS));
      setLeadAssignments(readDemoSetting("lead_assignments", INITIAL_LEAD_ASSIGNMENTS));
    };
    const onStorage = (event) => {
      if (["harevent_demo_admin_leads", "harevent_demo_lead_assignments"].includes(event.key)) refreshLeads();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const authed = localStorage.getItem("harevent_admin_auth") === "1";
    if (!authed) navigate("/admin/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    writeDemoSetting("admin_event_categories", eventCategories);
    writeDemoSetting("admin_vendor_categories", vendorCategories);
    writeDemoSetting("admin_subcategories", subcategories);
  }, [eventCategories, vendorCategories, subcategories]);

  const pendingCount = useMemo(() => vendors.filter((v) => ["pending", "under_review", "request_changes", "resubmitted"].includes(v.workflowStage)).length + profileChanges.filter((change) => change.status === "pending").length, [vendors, profileChanges]);
  const activeModuleLabel = NAV.find((n) => n.id === activeModule)?.label || "";

  function toggleModule(id) {
    setOpenModules((prev) => (prev.has(id) ? new Set() : new Set([id])));
  }
  function openSub(moduleId, sub) {
    setActiveModule(moduleId);
    setActiveSub(sub);
    setOpenModules(new Set([moduleId]));
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderContent() {
    if (!activeModule) return <div className="ad-empty">Your role has no available workspace sections.</div>;
    const key = `${activeModule}-${activeSub}`;
    if (activeModule === "vendors") return <VendorManagement key={key} activeSub={activeSub} onNavigate={(sub) => openSub("vendors", sub)} vendors={vendors} setVendors={setVendors} profileChanges={profileChanges} setProfileChanges={setProfileChanges} />;
    if (activeModule === "customers") return <CustomerManagement key={key} customers={customers} setCustomers={setCustomers} leads={leads} assignments={leadAssignments} />;
    if (activeModule === "categories") return <CategoryManagement key={key} activeSub={activeSub} eventCategories={eventCategories} setEventCategories={setEventCategories} vendorCategories={vendorCategories} setVendorCategories={setVendorCategories} subcategories={subcategories} setSubcategories={setSubcategories} vendors={vendors} />;
    if (activeModule === "leads") return <LeadManagement key={key} activeSub={activeSub} leads={leads} setLeads={setLeads} vendors={vendors} assignments={leadAssignments} setAssignments={setLeadAssignments} />;
    if (activeModule === "subscriptions") return <SubscriptionPackages key={key} vendors={vendors} categories={vendorCategories} />;
    if (activeModule === "payments") return <PaymentFinance key={key} activeSub={activeSub} vendors={vendors} />;
    if (activeModule === "advertise") return <AdvertiseManagement key={key} vendors={vendors} />;
    if (activeModule === "notifications") return <NotificationManagement key={key} activeSub={activeSub} vendors={vendors} customers={customers} leads={leads} profileChanges={profileChanges} onNavigate={openSub} />;
    if (activeModule === "reports") return <ReportsAnalytics key={key} activeSub={activeSub} vendors={vendors} customers={customers} />;
    if (activeModule === "roles") return <AdminRoles key={key} activeSub={activeSub} moduleLabel={activeModuleLabel} />;
    return <AdminPlaceholder key={key} title={activeSub} moduleLabel={activeModuleLabel} />;
  }

  return (
    <div className={`ad-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      {mobileMenuOpen && <div className="ad-overlay ad-mobile-only" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />}
      <aside className={`ad-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className="ad-sidebar-head">
          <Link to="/" className="ad-brand-mark" aria-label="HarEvent home" onClick={() => setMobileMenuOpen(false)}><span className="ad-brand-icon">H</span><span className="ad-brand-copy"><span className="ad-brand-name">HarEvent</span><span className="ad-brand-sub">Admin Console</span></span></Link>
          <div className="ad-sidebar-head-actions">
            <button type="button" className="ad-icon-btn ad-desktop-only" onClick={() => setSidebarCollapsed((v) => !v)} aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}>{sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button>
            <button type="button" className="ad-icon-btn ad-mobile-only" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
          </div>
        </div>
        <nav className="ad-nav" aria-label="Admin navigation">
          <p className="ad-nav-label">Main Navigation</p>
          {visibleNav.map((group) => {
            const Icon = group.icon;
            const isOpen = openModules.has(group.id);
            const isActiveModule = activeModule === group.id;
            const badge = group.id === "vendors" ? pendingCount : 0;
            return (
              <div key={group.id} className="ad-nav-group">
                <button type="button" className={`ad-nav-item ${isActiveModule ? "is-active" : ""}`} aria-label={group.label} onClick={() => { if (sidebarCollapsed) setSidebarCollapsed(false); if (group.items.length <= 1) { openSub(group.id, group.items[0] || group.label); } else { toggleModule(group.id); if (!isActiveModule) openSub(group.id, group.items[0]); } }} title={sidebarCollapsed ? group.label : undefined}>
                  <Icon size={18} className="ad-nav-icon" />
                  <span className="ad-nav-text">{group.label}</span>
                  {badge > 0 && <span className="ad-nav-count">{badge}</span>}
                  {group.items.length > 1 && <ChevronDown size={15} className={`ad-nav-caret ${isOpen ? "is-open" : ""}`} />}
                </button>
                {isOpen && group.items.length > 1 && <div className="ad-subnav">{group.items.map((sub) => { const active = activeModule === group.id && activeSub === sub; return <button key={sub} type="button" className={`ad-subnav-item ${active ? "is-active" : ""}`} onClick={() => openSub(group.id, sub)}>{sub}</button>; })}</div>}
              </div>
            );
          })}
        </nav>
        <div className="ad-sidebar-foot">
          <div className="ad-admin-card"><div className="ad-admin-avatar">AD</div><div style={{ minWidth: 0 }}><p className="ad-admin-name">{consoleUser.name || "Admin"}</p><p className="ad-admin-role">{consoleUser.roleId === "owner" ? "Super Admin" : "Staff"}</p></div></div>
          <button type="button" className="ad-logout-btn" onClick={() => { localStorage.removeItem("harevent_admin_auth"); localStorage.removeItem("harevent_admin_user"); navigate("/admin/login", { replace: true }); }}>Logout</button>
        </div>
      </aside>
      <div className="ad-main">
        <header className="ad-topbar">
          <div className="ad-topbar-left">
            <button type="button" className="ad-menu-btn ad-mobile-only" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu"><Menu size={18} /></button>
            <div className="ad-topbar-titles"><p className="ad-page-eyebrow">Workspace / {activeModuleLabel}</p><h1 className="ad-page-title">{activeSub === "Overview" ? `${activeModule === "vendors" ? "Vendor" : "Customer"} overview` : activeSub}</h1></div>
          </div>
          <div className="ad-topbar-right"><span className="ad-date-pill"><Calendar size={15} />{formatDate(new Date())}</span></div>
        </header>
        <main className="ad-content">{renderContent()}</main>
      </div>
    </div>
  );
}
