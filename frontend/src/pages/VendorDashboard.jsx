import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Calendar as CalendarIcon,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Crown,
  FileCheck2,
  FileText,
  Globe,
  Headphones,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Layers,
  Lightbulb,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Send,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  Upload,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import "./VendorDashboard.css";

/**
 * VendorDashboard
 * ---------------------------------------------------------------------------
 * Reference studio architecture (sidebar accordion, dark hero banner, quick
 * actions bento grid, and clean workspace panels) themed exclusively with the
 * 5-color palette: #0D1B2A, #1B263B, #415A77, #778DA9, #E0E1DD.
 */

const ACCOUNT_SUB_ITEMS = [
  { id: "details", label: "Account Details", icon: Store },
  { id: "services", label: "Services", icon: Layers },
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "brochures", label: "Brochures", icon: FileText },
];

const NAV_GROUPS = [
  {
    title: "WORKSPACE",
    items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "MANAGE",
    items: [
      {
        id: "account",
        label: "Account Manage",
        icon: Store,
        hasSubmenu: true,
      },
      { id: "leads", label: "Leads and Inquiry", icon: MessageSquare },
      { id: "bookings", label: "Bookings and Calendar", icon: CalendarIcon },
      { id: "plans", label: "Membership and Plans", icon: Crown },
    ],
  },
  {
    title: "GROWTH & INSIGHTS",
    items: [
      { id: "analytics", label: "Analytics", icon: BarChart3 },
      { id: "ads", label: "Ad Management", icon: Megaphone },
    ],
  },
  {
    title: "SYSTEM",
    items: [{ id: "settings", label: "Settings", icon: SettingsIcon }],
  },
];

const PAGE_TITLES = {
  dashboard: "Dashboard",
  account: "Account Manage",
  leads: "Leads and Inquiry",
  plans: "Membership and Plans",
  bookings: "Bookings and Calendar",
  analytics: "Analytics",
  ads: "Ad Management",
  settings: "Settings",
};

const STATUS_BADGE_CLASS = {
  Pending: "vd-badge-pending",
  Viewed: "vd-badge-viewed",
  Accepted: "vd-badge-accepted",
  Rejected: "vd-badge-rejected",
};

const SUPPORT_INFO = {
  mobile: "+91 74481 81396",
  whatsapp: "917448181396",
  email: "harevent2020@gmail.com",
};

const INITIAL_ENQUIRIES = [
  {
    id: "INQ-204",
    clientName: "Ananya Deshmukh",
    phone: "+91 98204 51230",
    email: "ananya.d@example.com",
    eventType: "Wedding & Mandap",
    eventDate: "2026-12-18",
    city: "Pune",
    guests: "220 guests",
    budget: "₹1.4L – ₹1.8L",
    status: "Pending",
    receivedAt: "2h ago",
    notes:
      "Looking for an ivory & marigold outdoor mandap setup at Koregaon Park lawn along with entrance floral arch and evening varmala lighting.",
    replies: [],
  },
  {
    id: "INQ-203",
    clientName: "Rohan & Eisha Kulkarni",
    phone: "+91 97650 88412",
    email: "rohan.k@example.com",
    eventType: "Engagement Ceremony",
    eventDate: "2026-12-27",
    city: "Pune",
    guests: "120 guests",
    budget: "₹85,000 – ₹1.1L",
    status: "Viewed",
    receivedAt: "Yesterday",
    notes:
      "Intimate afternoon ring ceremony. Interested in minimal pastel floral backdrop, welcome signage, and dining table centrepieces.",
    replies: [],
  },
  {
    id: "INQ-199",
    clientName: "Vikramaditya Nair",
    phone: "+91 99102 33490",
    email: "vikram.nair@example.com",
    eventType: "Anniversary Dinner",
    eventDate: "2027-01-09",
    city: "Mumbai",
    guests: "65 guests",
    budget: "₹75,000",
    status: "Accepted",
    receivedAt: "4d ago",
    notes:
      "Parents' 25th anniversary terrace dinner. Candlelight canopy, fresh jasmine runners, and acoustic stage backdrop confirmed.",
    replies: [
      {
        id: "r1",
        text: "Shared revised floral canopy layout and ₹72,000 quote. Date confirmed on calendar.",
        timestamp: "3d ago",
      },
    ],
  },
];

const INITIAL_SERVICES = [
  {
    id: "srv-1",
    name: "Mandap Styling & Floral Canopy",
    category: "Main Service",
    price: "₹1,20,000 onwards",
    showOnCustomerPage: true,
    isCustom: false,
  },
  {
    id: "srv-2",
    name: "Reception Stage & Lighting Design",
    category: "Main Service",
    price: "₹85,000 onwards",
    showOnCustomerPage: true,
    isCustom: false,
  },
  {
    id: "srv-3",
    name: "Haldi & Mehndi Courtyard Setup",
    category: "Main Service",
    price: "₹45,000 onwards",
    showOnCustomerPage: true,
    isCustom: false,
  },
  {
    id: "srv-4",
    name: "Entrance Arch & Walkway Installations",
    category: "Main Service",
    price: "₹35,000 onwards",
    showOnCustomerPage: false,
    isCustom: false,
  },
  {
    id: "srv-5",
    name: "Table Centrepieces & Dining Styling",
    category: "Main Service",
    price: "₹28,000 onwards",
    showOnCustomerPage: false,
    isCustom: false,
  },
];

const INITIAL_MEDIA = [
  {
    id: "m1",
    title: "Waterfront Floral Canopy",
    type: "Photo",
    url: "/Waterfront Romance Under a Floral Canopy.png",
  },
  {
    id: "m2",
    title: "Garden Courtyard Mandap",
    type: "Photo",
    url: "/Opulent Indian Garden Wedding Mandap.png",
  },
  {
    id: "m3",
    title: "Golden Marigold Ceremony",
    type: "Photo",
    url: "/Golden Mandap Wedding Ceremony.png",
  },
  {
    id: "m4",
    title: "Ivory Reception Stage",
    type: "Photo",
    url: "/Luxurious Ivory Floral Wedding Stage.png",
  },
];

const SAMPLE_MEDIA_POOL = [
  {
    title: "Pastel Engagement Backdrop",
    type: "Photo",
    url: "/Rohan and Eisha’s Floral Engagement.png",
  },
  {
    title: "Evening Canopy Lighting",
    type: "Photo",
    url: "/Lavish Nighttime Wedding Canopy.png",
  },
];

const INITIAL_BROCHURES = [
  {
    id: "b1",
    title: "Wedding Mandap & Floral Rate Card 2026–27",
    fileName: "Mayur-Wedding-Brochure-2026.pdf",
    size: "2.4 MB",
    fileUrl: "",
  },
];

const MEMBERSHIP_PLANS = [
  {
    id: "Basic",
    name: "Basic Package",
    badge: "FREE",
    price: "Essential Listing",
    cadence: "Get discovered on HarEvent",
    summary:
      "Essential listing features to get your business live across your city and category.",
    features: [
      "Basic Business Listing – Get your business listed on HarEvent.",
      "Portfolio Photos – Upload up to 5 portfolio photos.",
      "Business Video – Upload 1 business video.",
      "Customer Inquiries – Receive up to 3 customer inquiries per month.",
      "Standard Search Placement – Get standard placement in search results.",
      "City & Category Visibility – Appear in search results based on your city and business category.",
      "Email & Call Support – Get assistance through email and phone support.",
    ],
  },
  {
    id: "Gold",
    name: "Gold Package",
    badge: "ENHANCED",
    price: "Enhanced Visibility",
    cadence: "Priority showcase & direct leads",
    summary:
      "Built for growing businesses seeking priority placement, brochures, and direct WhatsApp inquiries.",
    features: [
      "Personalized Company Webpage – Get a dedicated webpage for your business.",
      "Show Inquiry Form in Profile & WhatsApp – Let customers enquire directly.",
      "Photo Albums – Upload up to 10 photo albums.",
      "Digital / Price Brochures – Upload up to 5 digital or price brochures.",
      "Blog Feature – Get 1 blog published per year.",
      "WhatsApp Details – Display your WhatsApp contact details on your profile.",
      "Priority Visibility – Get priority visibility across HarEvent.",
      "Showcase Business Packages – Display your service packages to customers.",
      "Profile Optimization Guidance – Receive proper guidance to optimize your business profile.",
      "Customer Inquiries – Receive up to 50 inquiries per year.",
      "Direct Customer Contact Details – Access direct customer contact details.",
    ],
  },
  {
    id: "Platinum",
    name: "Platinum Package",
    badge: "PREMIUM",
    price: "Premium Visibility",
    cadence: "Maximum exposure across city & state",
    summary:
      "All-access flagship tier with unlimited inquiries, analytics, multi-channel visibility & Trust Brand Stamp.",
    features: [
      "Personalized Company Webpage – Get a dedicated webpage for your business.",
      "Show Inquiry Form, WhatsApp & Mobile Number in Profile.",
      "Photo Albums – Upload up to 50 photo albums.",
      "Digital / Price Brochures – Upload up to 5 digital or price brochures.",
      "Blog Feature – Get up to 5 blogs published per year.",
      "Multiple Contact Channels – Display WhatsApp, phone number, and social media channels on your profile.",
      "Premium Visibility – Enhanced exposure across your city and state, including top search positions.",
      "Showcase Business Packages – Display your service packages to customers.",
      "Profile Optimization – Get professional profile optimization directly from the HarEvent team.",
      "Unlimited Customer Inquiries – Receive unlimited inquiries per year.",
      "Direct HarEvent Support – Get dedicated support from the HarEvent team.",
      "Analytics Dashboard – Track your business performance through an analytics dashboard.",
      "HarEvent Kit – Receive the exclusive HarEvent Kit.",
      "Website Visibility – Display your business website on your profile.",
      "Trust Brand Stamp – Get a HarEvent Trust Brand Stamp displayed on your profile.",
    ],
  },
];

const INITIAL_CAMPAIGNS = [
  {
    id: "ad-1",
    name: "Pune Wedding Decor Spotlight",
    placement: "Category Top Slot",
    budget: 3000,
    spent: 1850,
    duration: "30 Days · Dec 01 – Dec 31",
    daysRemaining: 14,
    impressions: 2840,
    clicks: 142,
    status: "Active",
  },
  {
    id: "ad-2",
    name: "Koregaon Park Floral Mandap Boost",
    placement: "Home Featured Vendor",
    budget: 2500,
    spent: 1120,
    duration: "15 Days · Nov 24 – Dec 09",
    daysRemaining: 8,
    impressions: 1620,
    clicks: 74,
    status: "Active",
  },
  {
    id: "ad-3",
    name: "Mumbai Reception Showcase",
    placement: "City Search Banner",
    budget: 2000,
    spent: 640,
    duration: "14 Days · Paused",
    daysRemaining: 9,
    impressions: 890,
    clicks: 29,
    status: "Paused",
  },
];

const PRO_TIPS = [
  {
    title: "Keep your typical response time under 6 hours",
    detail:
      "Couples and planners shortlist faster when they know they will receive a quote within a few hours.",
  },
  {
    title: "Publish at least 4 event photos & 1 PDF brochure",
    detail:
      "Profiles with authentic work photos and transparent rate cards convert more browsing visitors into direct enquiries.",
  },
  {
    title: "Highlight clear main services for customer pages",
    detail:
      "Select your core offerings under Account Manage → Services so hosts find exact matches quickly.",
  },
  {
    title: "Update booked & blocked dates across the next 3 months",
    detail:
      "An accurate availability calendar prevents date clashes and improves enquiry quality.",
  },
];

const INITIAL_DOCUMENTS = [
  {
    id: "doc-gst",
    label: "GST / Business Registration Certificate",
    requiredNote: "Recommended for KYC verification badge",
    fileName: "",
    status: "Pending Upload",
  },
  {
    id: "doc-pan",
    label: "Owner PAN / Identity Proof",
    requiredNote: "Required for business verification",
    fileName: "Mayur-Joshi-PAN-Verified.pdf",
    status: "Uploaded",
  },
  {
    id: "doc-trade",
    label: "Trade License / MSME Udyam Certificate",
    requiredNote: "Optional business credibility document",
    fileName: "",
    status: "Pending Upload",
  },
];

function readVendorSession(locationState) {
  if (locationState && typeof locationState === "object") {
    return locationState;
  }
  try {
    const raw = sessionStorage.getItem("harevent_vendor_demo");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getNextThreeMonths() {
  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonth = now.getMonth();
  return [0, 1, 2].map((offset) => {
    const date = new Date(baseYear, baseMonth + offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      year: date.getFullYear(),
      monthIndex: date.getMonth(),
      label: date.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
      shortLabel: date.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      }),
    };
  });
}

function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let day = 1; day <= totalDays; day += 1) cells.push(day);
  return cells;
}

export default function VendorDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const session = useMemo(
    () => readVendorSession(location.state),
    [location.state],
  );

  const nextThreeMonths = useMemo(() => getNextThreeMonths(), []);

  // Navigation & UI state
  const [activeNav, setActiveNav] = useState("dashboard");
  const [accountTab, setAccountTab] = useState("details");
  const [accountMenuOpen, setAccountMenuOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifPopoverOpen, setNotifPopoverOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Account Manage — Details, Profile Photo, Customer Contact Channels & Business Documents
  const [account, setAccount] = useState(() => ({
    businessName: session?.businessName || "Mayur Mandap & Floral",
    ownerName: session?.fullName || "Mayur Joshi",
    category: session?.serviceCategory || "Wedding & Event Decor",
    profilePhoto: "/Golden Mandap Wedding Ceremony.png",
    typicalResponseTime: "Within 6 hours",
    mobile: session?.identifier || "+91 98230 44110",
    whatsapp: session?.identifier || "+91 98230 44110",
    email: session?.email || "studio@mayurmandap.in",
    website: "https://mayurmandap.in",
    instagram: "https://instagram.com/mayurmandap.floral",
    facebook: "https://facebook.com/mayurmandapfloral",
    address: "Lane 7, Koregaon Park, Pune, Maharashtra 411001",
    cities: session?.city ? [session.city] : ["Pune", "Mumbai"],
    startingPrice: "120000",
    experienceYears: "6",
    gstNumber: "",
    description:
      "Architectural mandap design, bespoke fresh-floral installations, and intimate courtyard styling across Pune and Mumbai.",
  }));
  const [cityDraft, setCityDraft] = useState("");
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);

  // Account Manage — Services (Main + Custom)
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [customServiceForm, setCustomServiceForm] = useState({
    name: "",
    price: "",
  });

  // Account Manage — Media & Brochures
  const [mediaItems, setMediaItems] = useState(INITIAL_MEDIA);
  const [mediaCursor, setMediaCursor] = useState(0);
  const [brochures, setBrochures] = useState(INITIAL_BROCHURES);
  const [brochureTitle, setBrochureTitle] = useState("");
  const [brochureFile, setBrochureFile] = useState(null);

  // Leads & Inquiry
  const [enquiries, setEnquiries] = useState(INITIAL_ENQUIRIES);
  const [leadFilter, setLeadFilter] = useState("All");
  const [leadSearch, setLeadSearch] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState(INITIAL_ENQUIRIES[0].id);
  const [quoteDraft, setQuoteDraft] = useState("");
  const [replyDraft, setReplyDraft] = useState("");

  // Membership Plans (3 plans: Basic, Gold, Platinum)
  const [selectedPlanId, setSelectedPlanId] = useState("Basic");

  // Bookings & 3-Month Calendar
  const [activeMonthKey, setActiveMonthKey] = useState(nextThreeMonths[0].key);
  const [calendarMap, setCalendarMap] = useState(() => ({
    [nextThreeMonths[0].key]: {
      9: { state: "booked", note: "Anniversary Dinner — Mumbai" },
      18: { state: "booked", note: "Deshmukh Wedding Mandap — Pune" },
      22: { state: "blocked", note: "Warehouse inventory check" },
    },
    [nextThreeMonths[1].key]: {
      9: { state: "booked", note: "Nair 25th Anniversary (Confirmed)" },
      14: { state: "blocked", note: "Team holiday" },
    },
    [nextThreeMonths[2].key]: {
      6: { state: "booked", note: "Kulkarni Reception Decor" },
    },
  }));
  const [blockDateInput, setBlockDateInput] = useState("");
  const [blockReasonInput, setBlockReasonInput] = useState("");

  // Ad Management
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [newAdForm, setNewAdForm] = useState({
    name: "",
    placement: "Category Top Slot",
    budget: "2500",
    days: "30",
  });

  // Settings — Notification preferences & Password change
  const [notifications, setNotifications] = useState({
    newEnquiries: true,
    bookingUpdates: true,
    scheduleChanges: true,
    membershipAlerts: false,
    adAlerts: true,
  });
  const [passwordForm, setPasswordForm] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  useEffect(() => {
    document.title = `${account.businessName} · HarEvent Vendor Panel`;
  }, [account.businessName]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Dynamic Profile Completion Breakdown (shows WHAT is needed and HOW)
  const completionChecklist = useMemo(() => {
    const detailsComplete = Boolean(
      account.businessName.trim() &&
        account.profilePhoto &&
        account.typicalResponseTime &&
        account.address.trim() &&
        account.description.trim().length > 20,
    );
    const contactComplete = Boolean(
      account.email.trim() && account.mobile.trim() && account.whatsapp.trim(),
    );
    const docsComplete =
      documents.some((d) => d.id === "doc-gst" && d.status === "Uploaded") ||
      Boolean(account.gstNumber.trim());
    const servicesComplete =
      services.filter((s) => s.showOnCustomerPage).length >= 2;
    const mediaComplete = mediaItems.length >= 4;
    const brochureComplete = brochures.length >= 1;

    return [
      {
        id: "details",
        label: "Profile Photo, Response Time & About Business",
        done: detailsComplete,
        how: "Upload a profile photo, choose typical response time, and fill About Our Business.",
        targetNav: "account",
        targetSubTab: "details",
      },
      {
        id: "contacts",
        label: "Customer Contact Channels",
        done: contactComplete,
        how: "Add email, contact number, WhatsApp, website, Instagram & Facebook links.",
        targetNav: "account",
        targetSubTab: "details",
      },
      {
        id: "services",
        label: "Customer-Facing Main Services",
        done: servicesComplete,
        how: "Select at least 2 main services to display on customer pages.",
        targetNav: "account",
        targetSubTab: "services",
      },
      {
        id: "media",
        label: "Portfolio Media Photos",
        done: mediaComplete,
        how: "Upload at least 4 high-resolution event work samples.",
        targetNav: "account",
        targetSubTab: "media",
      },
      {
        id: "brochures",
        label: "Digital Brochures / Rate Card",
        done: brochureComplete,
        how: "Add a PDF brochure or rate sheet so clients can review packages.",
        targetNav: "account",
        targetSubTab: "brochures",
      },
      {
        id: "docs",
        label: "Business Documents & KYC",
        done: docsComplete,
        how: "Upload GST certificate or enter GST/Reg ID under Business Documents.",
        targetNav: "account",
        targetSubTab: "details",
      },
    ];
  }, [account, documents, services, mediaItems.length, brochures.length]);

  const completionPercent = useMemo(() => {
    const doneCount = completionChecklist.filter((c) => c.done).length;
    return Math.round((doneCount / completionChecklist.length) * 100);
  }, [completionChecklist]);

  const kycVerified =
    Boolean(account.gstNumber.trim()) ||
    documents.some((d) => d.id === "doc-gst" && d.status === "Uploaded");

  const pendingEnquiryCount = useMemo(
    () => enquiries.filter((item) => item.status === "Pending").length,
    [enquiries],
  );

  const visibleCustomerServices = useMemo(
    () => services.filter((s) => s.showOnCustomerPage),
    [services],
  );

  const activePlan = useMemo(
    () =>
      MEMBERSHIP_PLANS.find((p) => p.id === selectedPlanId) ||
      MEMBERSHIP_PLANS[0],
    [selectedPlanId],
  );

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const statusOk = leadFilter === "All" || item.status === leadFilter;
      const q = leadSearch.trim().toLowerCase();
      const queryOk =
        !q ||
        item.clientName.toLowerCase().includes(q) ||
        item.eventType.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [enquiries, leadFilter, leadSearch]);

  const activeLead = useMemo(
    () =>
      enquiries.find((item) => item.id === selectedLeadId) ||
      filteredEnquiries[0] ||
      null,
    [enquiries, selectedLeadId, filteredEnquiries],
  );

  function goToSection(navId, subTab) {
    setActiveNav(navId);
    if (navId === "account") {
      setAccountMenuOpen(true);
      if (subTab) setAccountTab(subTab);
    }
    setMobileMenuOpen(false);
  }

  function handleSelectLead(item) {
    setSelectedLeadId(item.id);
    if (item.status === "Pending") {
      setEnquiries((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, status: "Viewed" } : entry,
        ),
      );
    }
  }

  function handleUpdateLeadStatus(id, nextStatus) {
    setEnquiries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, status: nextStatus } : entry,
      ),
    );
    setToast(`Inquiry ${id} updated to ${nextStatus}.`);
  }

  function handleSimulateIncomingInquiry() {
    const newId = `INQ-${205 + enquiries.length}`;
    const incoming = {
      id: newId,
      clientName: "Neha & Kabir Malhotra",
      phone: "+91 98112 45901",
      email: "neha.malhotra@example.com",
      eventType: "Sangeet & Cocktail",
      eventDate: `${nextThreeMonths[1].key}-20`,
      city: account.cities[0] || "Pune",
      guests: "180 guests",
      budget: "₹1.1L – ₹1.4L",
      status: "Pending",
      receivedAt: "Just now",
      notes:
        "Need modern warm-lighting canopy, floral photo-op wall, and cocktail bar styling.",
      replies: [],
    };
    setEnquiries((prev) => [incoming, ...prev]);
    setSelectedLeadId(newId);
    setLeadFilter("All");
    setToast(`New inquiry received from ${incoming.clientName}.`);
  }

  function handleSendQuoteReply(event) {
    event.preventDefault();
    if (!activeLead) return;
    const note = replyDraft.trim();
    const quote = quoteDraft.trim();
    if (!note && !quote) return;

    const text = [quote ? `Quote: ₹${quote}` : "", note]
      .filter(Boolean)
      .join(" — ");

    setEnquiries((prev) =>
      prev.map((entry) =>
        entry.id === activeLead.id
          ? {
              ...entry,
              status:
                entry.status === "Pending" || entry.status === "Viewed"
                  ? "Accepted"
                  : entry.status,
              replies: [
                ...entry.replies,
                { id: `r-${Date.now()}`, text, timestamp: "Just now" },
              ],
            }
          : entry,
      ),
    );
    setQuoteDraft("");
    setReplyDraft("");
    setToast("Quote sent and logged to inquiry.");
  }

  function handleToggleService(id) {
    setServices((prev) =>
      prev.map((srv) =>
        srv.id === id
          ? { ...srv, showOnCustomerPage: !srv.showOnCustomerPage }
          : srv,
      ),
    );
  }

  function handleAddCustomService(event) {
    event.preventDefault();
    if (!customServiceForm.name.trim()) return;
    setServices((prev) => [
      ...prev,
      {
        id: `srv-${Date.now()}`,
        name: customServiceForm.name.trim(),
        category: "Custom Service",
        price: customServiceForm.price.trim() || "Custom quote",
        showOnCustomerPage: true,
        isCustom: true,
      },
    ]);
    setCustomServiceForm({ name: "", price: "" });
    setToast("Custom service added and enabled for customer pages.");
  }

  function handleAddMediaSample() {
    const sample =
      SAMPLE_MEDIA_POOL[mediaCursor % SAMPLE_MEDIA_POOL.length];
    setMediaItems((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, ...sample },
    ]);
    setMediaCursor((c) => c + 1);
    setToast("Photo added under Account Manage → Media.");
  }

  function handleSelectBrochurePdf(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBrochureFile({
      name: file.name,
      size: `${Math.max(file.size / (1024 * 1024), 0.1).toFixed(1)} MB`,
      url: URL.createObjectURL(file),
    });
    if (!brochureTitle.trim()) {
      setBrochureTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "));
    }
  }

  function handleAddBrochure(event) {
    event.preventDefault();
    if (!brochureTitle.trim() && !brochureFile) {
      setToast("Choose a PDF file or enter a brochure title.");
      return;
    }
    const title = brochureTitle.trim() || brochureFile.name;
    const cleanSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    setBrochures((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        title,
        fileName: brochureFile?.name || `${cleanSlug}.pdf`,
        size: brochureFile?.size || "1.8 MB",
        fileUrl: brochureFile?.url || "",
      },
    ]);
    setBrochureTitle("");
    setBrochureFile(null);
    setToast("PDF brochure uploaded and published.");
  }

  function handleCycleCalendarDay(monthKey, day) {
    if (!day) return;
    setCalendarMap((prev) => {
      const monthEntries = prev[monthKey] || {};
      const current = monthEntries[day]?.state || "available";
      const nextState =
        current === "available"
          ? "blocked"
          : current === "blocked"
            ? "booked"
            : "available";

      const nextMonth = { ...monthEntries };
      if (nextState === "available") {
        delete nextMonth[day];
      } else {
        nextMonth[day] = {
          state: nextState,
          note:
            nextState === "blocked"
              ? "Blocked by vendor"
              : "Booked event reservation",
        };
      }
      return { ...prev, [monthKey]: nextMonth };
    });
  }

  function handleBlockSpecificDate(event) {
    event.preventDefault();
    if (!blockDateInput) return;
    const [yr, mo, dy] = blockDateInput.split("-");
    const monthKey = `${yr}-${mo}`;
    const dayNum = Number(dy);

    if (!nextThreeMonths.some((m) => m.key === monthKey)) {
      setToast("Select a date within the next 3 upcoming months.");
      return;
    }

    setCalendarMap((prev) => ({
      ...prev,
      [monthKey]: {
        ...(prev[monthKey] || {}),
        [dayNum]: {
          state: "blocked",
          note: blockReasonInput.trim() || "Blocked by vendor",
        },
      },
    }));
    setActiveMonthKey(monthKey);
    setBlockDateInput("");
    setBlockReasonInput("");
    setToast(`Blocked ${blockDateInput} on your availability calendar.`);
  }

  function handleCreateAd(event) {
    event.preventDefault();
    if (!newAdForm.name.trim()) return;
    const numericBudget = Math.max(Number(newAdForm.budget) || 2500, 500);
    const days = Math.max(Number(newAdForm.days) || 30, 7);
    setCampaigns((prev) => [
      {
        id: `ad-${Date.now()}`,
        name: newAdForm.name.trim(),
        placement: newAdForm.placement,
        budget: numericBudget,
        spent: 0,
        duration: `${days} Days · Active Now`,
        daysRemaining: days,
        impressions: 0,
        clicks: 0,
        status: "Active",
      },
      ...prev,
    ]);
    setNewAdForm({
      name: "",
      placement: "Category Top Slot",
      budget: "2500",
      days: "30",
    });
    setToast("Ad campaign launched.");
  }

  function handlePasswordUpdate(event) {
    event.preventDefault();
    if (!passwordForm.current || passwordForm.next.length < 8) {
      setToast("New password must be at least 8 characters.");
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      setToast("New passwords do not match.");
      return;
    }
    setPasswordForm({ current: "", next: "", confirm: "" });
    setToast("Password updated successfully.");
  }

  function handleLogout() {
    try {
      sessionStorage.removeItem("harevent_vendor_demo");
    } catch {
      // Ignore storage failures
    }
    navigate("/");
  }

  const activeMonthMeta =
    nextThreeMonths.find((m) => m.key === activeMonthKey) || nextThreeMonths[0];
  const monthGridCells = getMonthGrid(
    activeMonthMeta.year,
    activeMonthMeta.monthIndex,
  );
  const currentMonthSchedule = calendarMap[activeMonthMeta.key] || {};

  const upcomingThreeMonthEvents = useMemo(() => {
    const list = [];
    nextThreeMonths.forEach((m) => {
      const entries = calendarMap[m.key] || {};
      Object.entries(entries).forEach(([day, info]) => {
        list.push({
          monthKey: m.key,
          monthShort: m.shortLabel,
          day: Number(day),
          ...info,
        });
      });
    });
    return list;
  }, [nextThreeMonths, calendarMap]);

  return (
    <div className="vd-shell">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="vd-mobile-only fixed inset-0 z-40 bg-black/50"
        />
      )}

      {/* ================================================================= */}
      {/* LEFT DARK SIDEBAR (#0D1B2A) — Reference Structure & Accordion     */}
      {/* ================================================================= */}
      <aside className={`vd-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        {/* Top Business Identity Card */}
        <div className="p-3">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#415A77]/35 bg-[#1B263B]/80 p-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#415A77]/50 bg-[#0D1B2A] text-[13px] font-bold text-[#E0E1DD]">
                {account.businessName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-white">
                  {account.businessName}
                </p>
                <p className="truncate text-[11px] text-[#778DA9]">
                  {account.category}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="vd-mobile-only rounded p-1 text-[#778DA9] hover:text-white"
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Grouped Navigation with Expandable Account Manage */}
        <nav className="vd-rail-scroll px-2.5 pb-3" aria-label="Vendor Menu">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="mb-1">
              <p className="vd-rail-section-label">{group.title}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;

                  if (item.hasSubmenu) {
                    return (
                      <div key={item.id} className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen((o) => !o);
                            setActiveNav("account");
                          }}
                          className={`vd-nav-item ${isActive ? "is-active" : ""}`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon size={15} className="shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ChevronDown
                            size={14}
                            className={`shrink-0 transition-transform ${
                              accountMenuOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {accountMenuOpen && (
                          <div className="ml-3 space-y-0.5 border-l border-[#1B263B] pl-2.5 pt-0.5">
                            {ACCOUNT_SUB_ITEMS.map((sub) => {
                              const SubIcon = sub.icon;
                              const subActive =
                                activeNav === "account" &&
                                accountTab === sub.id;
                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => goToSection("account", sub.id)}
                                  className={`vd-subnav-item ${
                                    subActive ? "is-active" : ""
                                  }`}
                                >
                                  <SubIcon size={13} className="shrink-0" />
                                  <span className="truncate">{sub.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goToSection(item.id)}
                      className={`vd-nav-item ${isActive ? "is-active" : ""}`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon size={15} className="shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === "leads" && pendingEnquiryCount > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                            isActive
                              ? "bg-[#0D1B2A] text-[#E0E1DD]"
                              : "bg-[#415A77] text-white"
                          }`}
                        >
                          {pendingEnquiryCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Vendor Support Directly Inside the Side Panel */}
        <div className="vd-support-box">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#E0E1DD]">
              <Headphones size={12} className="text-[#778DA9]" />
              Vendor Support
            </span>
          </div>
          <div className="mt-2 space-y-1 text-[11.5px] text-[#B8C4D4]">
            <a
              href={`tel:${SUPPORT_INFO.mobile.replace(/\s+/g, "")}`}
              className="flex items-center gap-2 rounded px-1 py-0.5 transition hover:bg-white/5 hover:text-white"
            >
              <Phone size={12} className="shrink-0 text-[#778DA9]" />
              <span>{SUPPORT_INFO.mobile}</span>
            </a>
            <a
              href={`https://wa.me/${SUPPORT_INFO.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded px-1 py-0.5 transition hover:bg-white/5 hover:text-white"
            >
              <MessageSquare size={12} className="shrink-0 text-[#E0E1DD]" />
              <span>WhatsApp Support</span>
            </a>
            <a
              href={`mailto:${SUPPORT_INFO.email}`}
              className="flex items-center gap-2 truncate rounded px-1 py-0.5 transition hover:bg-white/5 hover:text-white"
            >
              <Mail size={12} className="shrink-0 text-[#778DA9]" />
              <span className="truncate">{SUPPORT_INFO.email}</span>
            </a>
          </div>
        </div>

        {/* Logout */}
        <div className="border-t border-[#1B263B] p-2.5">
          <button
            type="button"
            onClick={handleLogout}
            className="vd-nav-item text-[#B8C4D4] hover:bg-[#1B263B] hover:text-white"
          >
            <span className="flex items-center gap-2.5">
              <LogOut size={15} />
              <span>Logout</span>
            </span>
          </button>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MAIN WORKSPACE COLUMN                                             */}
      {/* ================================================================= */}
      <div className="vd-main">
        {/* Top Bar (Reference Style) */}
        <header className="vd-topbar">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="vd-mobile-only vd-btn-secondary h-9 w-9 p-0"
              aria-label="Open menu"
            >
              <Menu size={16} />
            </button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                VENDOR PANEL
              </p>
              <h1 className="text-[19px] font-bold leading-tight tracking-tight text-[#0D1B2A]">
                {PAGE_TITLES[activeNav] || "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Notification Inbox Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifPopoverOpen((o) => !o)}
                className="vd-btn-secondary relative h-9 w-9 p-0"
                aria-label="Inbox notifications"
              >
                <Bell size={15} />
                {pendingEnquiryCount > 0 && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#415A77]" />
                )}
              </button>

              {notifPopoverOpen && (
                <div className="vd-card absolute right-0 mt-2 w-72 p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between border-b border-[#E0E1DD] pb-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Inbox Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        goToSection("settings");
                        setNotifPopoverOpen(false);
                      }}
                      className="text-[11px] font-semibold text-[#415A77] hover:text-[#0D1B2A]"
                    >
                      Preferences
                    </button>
                  </div>
                  <div className="space-y-2 text-[12px]">
                    {notifications.newEnquiries && (
                      <button
                        type="button"
                        onClick={() => {
                          goToSection("leads");
                          setNotifPopoverOpen(false);
                        }}
                        className="block w-full rounded-lg bg-[#F4F5F3] p-2.5 text-left transition hover:bg-[#E0E1DD]/60"
                      >
                        <p className="font-semibold text-[#0D1B2A]">
                          {pendingEnquiryCount} Pending Enquiry Alert
                        </p>
                        <p className="text-[11px] text-[#415A77]">
                          Tap to view client event requirements.
                        </p>
                      </button>
                    )}
                    {notifications.bookingUpdates && (
                      <div className="rounded-lg p-2 text-[#415A77]">
                        <p className="font-medium text-[#0D1B2A]">
                          3-Month Calendar Active
                        </p>
                        <p className="text-[11px] text-[#778DA9]">
                          Bookings and blocked dates synced.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => goToSection("account", "details")}
              className="vd-btn-primary h-9 px-3.5 text-[12px]"
            >
              <Store size={13} />
              <span>Profile</span>
            </button>
          </div>
        </header>

        {/* Inline Toast Banner */}
        {toast && (
          <div
            role="status"
            className="mx-4 mt-4 flex items-center justify-between rounded-xl border border-[#778DA9]/40 bg-[#1B263B] px-4 py-2.5 text-[12.5px] font-medium text-[#E0E1DD] sm:mx-6"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-[#E0E1DD]" /> {toast}
            </span>
            <button
              type="button"
              onClick={() => setToast("")}
              className="text-[#778DA9] hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Workspace Content */}
        <main className="vd-content">
          {/* =============================================================== */}
          {/* 1. DASHBOARD                                                    */}
          {/* =============================================================== */}
          {activeNav === "dashboard" && (
            <div className="space-y-6">
              {/* Asymmetric Split Executive Header */}
              <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left: Clean Vendor Identity & Action Strip */}
                <div className="vd-hero-identity-card lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E0E1DD] bg-[#1B263B]">
                          {account.profilePhoto ? (
                            <img
                              src={account.profilePhoto}
                              alt={account.businessName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[18px] font-bold text-[#E0E1DD]">
                              {account.businessName.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                            {account.category}
                          </p>
                          <h2 className="mt-0.5 text-[22px] font-bold leading-snug tracking-tight text-[#0D1B2A] sm:text-[25px]">
                            {account.businessName}
                          </h2>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                          kycVerified
                            ? "vd-badge-accepted"
                            : "border border-[#778DA9]/45 bg-[#F4F5F3] text-[#1B263B]"
                        }`}
                      >
                        <ShieldCheck size={12} />
                        {kycVerified ? "Verified Listing" : "KYC Pending"}
                      </span>
                    </div>

                    <p className="mt-3.5 text-[13px] leading-relaxed text-[#415A77]">
                      {account.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11.5px] font-medium text-[#778DA9]">
                      <span className="inline-flex items-center gap-1 text-[#1B263B]">
                        <MapPin size={12} className="text-[#415A77]" />
                        {account.cities.join(", ")}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-[#1B263B]">
                        <Clock size={12} className="text-[#415A77]" />
                        Replies {account.typicalResponseTime.toLowerCase()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#E0E1DD] pt-4">
                    <button
                      type="button"
                      onClick={() => goToSection("account", "details")}
                      className="vd-btn-primary h-9 px-4 text-[12.5px]"
                    >
                      <Store size={14} />
                      <span>Account Manage</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToSection("leads")}
                      className="vd-btn-secondary h-9 px-4 text-[12.5px]"
                    >
                      <MessageSquare size={14} className="text-[#415A77]" />
                      <span>Inquiries ({enquiries.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToSection("bookings")}
                      className="vd-btn-secondary h-9 px-4 text-[12.5px]"
                    >
                      <CalendarIcon size={14} className="text-[#415A77]" />
                      <span>Calendar</span>
                    </button>
                  </div>
                </div>

                {/* Right: Navy Readiness & Membership Snapshot Card */}
                <div className="vd-hero-plan-card lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#415A77] text-white">
                          <Crown size={14} />
                        </span>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#778DA9]">
                            Current Plan
                          </p>
                          <p className="text-[14px] font-bold text-white">
                            {activePlan.name}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => goToSection("plans")}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#778DA9]/40 bg-[#0D1B2A]/70 px-3 py-1.5 text-[11.5px] font-semibold text-[#E0E1DD] transition hover:border-[#E0E1DD] hover:text-white"
                      >
                        <span>View Plans</span>
                        <ArrowUpRight size={13} />
                      </button>
                    </div>

                    {/* Profile Readiness Progress */}
                    <div className="mt-5 rounded-xl border border-[#415A77]/35 bg-[#0D1B2A]/55 p-3.5">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-[#E0E1DD]">
                          Profile Readiness
                        </span>
                        <a
                          href="#profile-completion-guide"
                          className="font-bold tabular-nums text-white hover:underline"
                        >
                          {completionPercent}% →
                        </a>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#415A77]/35">
                        <div
                          className="h-full rounded-full bg-[#E0E1DD] transition-all duration-300"
                          style={{ width: `${completionPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3 Crisp Studio Counters */}
                  <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#415A77]/35 pt-4">
                    <div className="vd-hero-stat-cell">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#778DA9]">
                        Pending
                      </p>
                      <p className="mt-0.5 text-[18px] font-bold tabular-nums text-white">
                        {pendingEnquiryCount}
                      </p>
                    </div>
                    <div className="vd-hero-stat-cell">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#778DA9]">
                        Booked (90d)
                      </p>
                      <p className="mt-0.5 text-[18px] font-bold tabular-nums text-white">
                        {
                          upcomingThreeMonthEvents.filter(
                            (ev) => ev.state === "booked",
                          ).length
                        }
                      </p>
                    </div>
                    <div className="vd-hero-stat-cell">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#778DA9]">
                        Services
                      </p>
                      <p className="mt-0.5 text-[18px] font-bold tabular-nums text-white">
                        {visibleCustomerServices.length}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* QUICK ACTIONS — Reference Bento Grid */}
              <section className="vd-card p-5 sm:p-6">
                <div className="mb-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                    <span className="h-[1px] w-4 bg-[#778DA9]" />
                    <span>QUICK ACTIONS</span>
                  </div>
                  <h3 className="mt-1 text-[18px] font-bold tracking-tight text-[#0D1B2A]">
                    Move faster across your workspace
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      title: "Account Manage",
                      desc: "Update profile details, cities, and pricing.",
                      icon: Store,
                      nav: "account",
                      sub: "details",
                      tinted: false,
                    },
                    {
                      title: "Leads & Inquiry",
                      desc: "Track enquiries and send customer quotes.",
                      icon: MessageSquare,
                      nav: "leads",
                      tinted: false,
                    },
                    {
                      title: "Services Setup",
                      desc: "Choose main customer services or add custom.",
                      icon: Layers,
                      nav: "account",
                      sub: "services",
                      tinted: true,
                    },
                    {
                      title: "Media & Brochures",
                      desc: "Upload photos, video, and PDF rate cards.",
                      icon: ImageIcon,
                      nav: "account",
                      sub: "media",
                      tinted: false,
                    },
                    {
                      title: "Bookings & Calendar",
                      desc: "Manage next 3 months and block dates.",
                      icon: CalendarIcon,
                      nav: "bookings",
                      tinted: false,
                    },
                    {
                      title: "Membership Plans",
                      desc: "Review our 3 membership plan options.",
                      icon: Crown,
                      nav: "plans",
                      tinted: true,
                    },
                    {
                      title: "Analytics & Ads",
                      desc: "Check profile visibility and run boosts.",
                      icon: BarChart3,
                      nav: "analytics",
                      tinted: false,
                    },
                    {
                      title: "Settings & Security",
                      desc: "Manage inbox notifications, password & logout.",
                      icon: SettingsIcon,
                      nav: "settings",
                      tinted: false,
                    },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.title}
                        type="button"
                        onClick={() => goToSection(card.nav, card.sub)}
                        className={`vd-quick-card ${card.tinted ? "is-tinted" : ""}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="vd-quick-icon">
                            <Icon size={17} />
                          </div>
                          <div>
                            <p className="text-[13.5px] font-semibold text-[#0D1B2A]">
                              {card.title}
                            </p>
                            <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#778DA9]">
                              {card.desc}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight
                          size={14}
                          className="mt-0.5 shrink-0 text-[#778DA9]"
                        />
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Profile Completion Checklist + All Inquiries Table */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Profile Completion Bar + What Info Needed & How */}
                <section
                  id="profile-completion-guide"
                  className="vd-card p-5 lg:col-span-5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Profile Readiness
                      </p>
                      <h3 className="mt-0.5 text-[16px] font-bold text-[#0D1B2A]">
                        Completion Guide ({completionPercent}%)
                      </h3>
                    </div>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E0E1DD]">
                    <div
                      className="h-full rounded-full bg-[#415A77] transition-all duration-300"
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {completionChecklist.map((step) => (
                      <div
                        key={step.id}
                        className="vd-card-soft flex items-start justify-between gap-2.5 p-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                              step.done
                                ? "bg-[#1B263B] text-[#E0E1DD]"
                                : "border border-[#778DA9] bg-white text-[#415A77]"
                            }`}
                          >
                            {step.done ? <Check size={11} /> : "!"}
                          </span>
                          <div>
                            <p className="text-[12.5px] font-semibold text-[#0D1B2A]">
                              {step.label}
                            </p>
                            <p className="text-[11px] text-[#415A77]">
                              {step.how}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            goToSection(step.targetNav, step.targetSubTab)
                          }
                          className="shrink-0 text-[11.5px] font-semibold text-[#1B263B] hover:underline"
                        >
                          {step.done ? "Edit" : "Fill"} →
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* All Customer Inquiries on Dashboard */}
                <section className="vd-card flex flex-col lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#E0E1DD] px-5 py-4">
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#778DA9]">
                        Customer Enquiries ({enquiries.length})
                      </p>
                      <h3 className="mt-0.5 text-[16px] font-bold text-[#0D1B2A]">
                        All Inquiries
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToSection("leads")}
                      className="vd-btn-primary h-8 px-3 text-[12px]"
                    >
                      Open Inbox →
                    </button>
                  </div>

                  <div className="divide-y divide-[#E0E1DD]">
                    {enquiries.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 px-5 py-4 hover:bg-[#F8F9F8] sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-[13.5px] font-semibold text-[#0D1B2A]">
                              {item.clientName}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10.5px] font-semibold ${STATUS_BADGE_CLASS[item.status]}`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-[#415A77]">
                            {item.eventType} · {item.city} ·{" "}
                            <span className="tabular-nums">{item.eventDate}</span>{" "}
                            · {item.budget}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            handleSelectLead(item);
                            goToSection("leads");
                          }}
                          className="vd-btn-secondary h-8 shrink-0 px-3 text-[12px]"
                        >
                          Review Brief
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              {/* Pro Tips for Best Customer Inquiries */}
              <section className="vd-card p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#778DA9]">
                      <Lightbulb size={13} className="text-[#415A77]" />
                      <span>PRO TIPS</span>
                    </div>
                    <h3 className="mt-1 text-[17px] font-bold tracking-tight text-[#0D1B2A]">
                      How to get better customer inquiries
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToSection("account", "details")}
                    className="text-[12px] font-semibold text-[#1B263B] hover:underline"
                  >
                    Optimize Profile →
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-4">
                  {PRO_TIPS.map((tip, idx) => (
                    <div
                      key={tip.title}
                      className="vd-card-soft flex flex-col justify-between p-4"
                    >
                      <div>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1B263B] text-[11px] font-bold tabular-nums text-[#E0E1DD]">
                          0{idx + 1}
                        </span>
                        <h4 className="mt-2.5 text-[13px] font-semibold leading-snug text-[#0D1B2A]">
                          {tip.title}
                        </h4>
                        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#415A77]">
                          {tip.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* =============================================================== */}
          {/* 2. ACCOUNT MANAGE (Details | Services | Media | Brochures)      */}
          {/* =============================================================== */}
          {activeNav === "account" && (
            <div className="space-y-5">
              {/* Sub-tab Strip */}
              <div className="flex flex-wrap gap-2 border-b border-[#E0E1DD] pb-3">
                {ACCOUNT_SUB_ITEMS.map((tab) => {
                  const Icon = tab.icon;
                  const active = accountTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAccountTab(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-medium transition ${
                        active
                          ? "bg-[#1B263B] text-white"
                          : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9] hover:text-[#0D1B2A]"
                      }`}
                    >
                      <Icon size={14} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* SUB-TAB A: ACCOUNT DETAILS */}
              {accountTab === "details" && (
                <div className="space-y-6">
                  {/* Profile Completion Percentage Bar */}
                  <div className="vd-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#778DA9]">
                          Profile Completion
                        </p>
                        <h2 className="mt-0.5 text-[16px] font-bold text-[#0D1B2A]">
                          {completionPercent}% Complete
                        </h2>
                      </div>
                      <span className="rounded-full border border-[#E0E1DD] bg-[#F4F5F3] px-3 py-1 text-[11.5px] font-semibold text-[#1B263B]">
                        {kycVerified ? "KYC Documents Ready" : "KYC Pending"}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E0E1DD]">
                      <div
                        className="h-full rounded-full bg-[#415A77] transition-all duration-300"
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[11.5px] text-[#415A77]">
                      Fill your business details, profile photo, customer contact
                      channels, and upload business documents to reach 100%.
                    </p>
                  </div>

                  {/* Core Business Details + Profile Photo + Response Time + About Our Business */}
                  <div className="vd-card p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                      <div>
                        <h2 className="text-[16px] font-bold text-[#0D1B2A]">
                          Account &amp; Business Details
                        </h2>
                        <p className="text-[12.5px] text-[#778DA9]">
                          Core identity, profile photo, response commitment, and
                          about our business.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setToast("Account details saved.")}
                        className="vd-btn-primary h-9 px-4 text-[12.5px]"
                      >
                        <Check size={14} /> Save Details
                      </button>
                    </div>

                    {/* Profile Photo Row */}
                    <div className="vd-card-soft mb-6 flex flex-col items-start justify-between gap-4 p-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-4">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#778DA9]/40 bg-[#1B263B]">
                          {account.profilePhoto ? (
                            <img
                              src={account.profilePhoto}
                              alt={account.businessName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-white">
                              <Camera size={20} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[13.5px] font-semibold text-[#0D1B2A]">
                            Business Profile Photo
                          </p>
                          <p className="text-[11.5px] text-[#778DA9]">
                            Shown as your primary brand cover across HarEvent
                            listings.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="vd-btn-secondary h-8.5 cursor-pointer px-3 text-[12px]">
                          <Upload size={13} />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const previewUrl = URL.createObjectURL(file);
                              setAccount((prev) => ({
                                ...prev,
                                profilePhoto: previewUrl,
                              }));
                              setToast(`Profile photo updated: ${file.name}`);
                            }}
                          />
                        </label>
                        {account.profilePhoto && (
                          <button
                            type="button"
                            onClick={() =>
                              setAccount((prev) => ({
                                ...prev,
                                profilePhoto: "",
                              }))
                            }
                            className="rounded-lg border border-[#E0E1DD] bg-white px-3 py-1.5 text-[12px] font-medium text-[#415A77] hover:text-[#0D1B2A]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Business Name
                        </span>
                        <input
                          type="text"
                          value={account.businessName}
                          onChange={(e) =>
                            setAccount({
                              ...account,
                              businessName: e.target.value,
                            })
                          }
                          className="vd-input mt-1.5 h-9.5 px-3"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Owner / Contact Name
                        </span>
                        <input
                          type="text"
                          value={account.ownerName}
                          onChange={(e) =>
                            setAccount({ ...account, ownerName: e.target.value })
                          }
                          className="vd-input mt-1.5 h-9.5 px-3"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Primary Vendor Category
                        </span>
                        <select
                          value={account.category}
                          onChange={(e) =>
                            setAccount({ ...account, category: e.target.value })
                          }
                          className="vd-input mt-1.5 h-9.5 px-3"
                        >
                          <option>Wedding &amp; Event Decor</option>
                          <option>Photography &amp; Videography</option>
                          <option>Venues &amp; Banquets</option>
                          <option>Catering Services</option>
                          <option>Makeup &amp; Styling</option>
                          <option>DJ &amp; Entertainment</option>
                          <option>Event Planners</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Typical Response Time
                        </span>
                        <div className="relative mt-1.5">
                          <Clock
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#778DA9]"
                          />
                          <select
                            value={account.typicalResponseTime}
                            onChange={(e) =>
                              setAccount({
                                ...account,
                                typicalResponseTime: e.target.value,
                              })
                            }
                            className="vd-input h-9.5 pl-8.5 pr-3"
                          >
                            <option>Within 1 hour</option>
                            <option>Within 3 hours</option>
                            <option>Within 6 hours</option>
                            <option>Within 12 hours</option>
                            <option>Within 24 hours</option>
                            <option>Within 48 hours</option>
                          </select>
                        </div>
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Starting Price (₹)
                        </span>
                        <input
                          type="number"
                          value={account.startingPrice}
                          onChange={(e) =>
                            setAccount({
                              ...account,
                              startingPrice: e.target.value,
                            })
                          }
                          className="vd-input mt-1.5 h-9.5 px-3 tabular-nums"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Years of Experience
                        </span>
                        <input
                          type="number"
                          value={account.experienceYears}
                          onChange={(e) =>
                            setAccount({
                              ...account,
                              experienceYears: e.target.value,
                            })
                          }
                          className="vd-input mt-1.5 h-9.5 px-3 tabular-nums"
                        />
                      </label>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Registered Business Address
                        </span>
                        <input
                          type="text"
                          value={account.address}
                          onChange={(e) =>
                            setAccount({ ...account, address: e.target.value })
                          }
                          className="vd-input mt-1.5 h-9.5 px-3"
                        />
                      </label>

                      <div>
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Service Cities
                        </span>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {account.cities.map((c) => (
                            <span
                              key={c}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E0E1DD] bg-[#F4F5F3] px-2.5 py-1 text-[12px] font-medium text-[#0D1B2A]"
                            >
                              <MapPin size={12} className="text-[#415A77]" />
                              {c}
                              {account.cities.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAccount((prev) => ({
                                      ...prev,
                                      cities: prev.cities.filter(
                                        (x) => x !== c,
                                      ),
                                    }))
                                  }
                                  className="text-[#778DA9] hover:text-[#0D1B2A]"
                                >
                                  <X size={12} />
                                </button>
                              )}
                            </span>
                          ))}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const trimmed = cityDraft.trim();
                              if (!trimmed || account.cities.includes(trimmed))
                                return;
                              setAccount((prev) => ({
                                ...prev,
                                cities: [...prev.cities, trimmed],
                              }));
                              setCityDraft("");
                            }}
                          >
                            <input
                              type="text"
                              value={cityDraft}
                              onChange={(e) => setCityDraft(e.target.value)}
                              placeholder="+ Add city"
                              className="vd-input h-8 w-28 px-2.5 text-[12px]"
                            />
                          </form>
                        </div>
                      </div>
                    </div>

                    <label className="mt-4 block">
                      <span className="text-[11.5px] font-semibold text-[#415A77]">
                        About Our Business
                      </span>
                      <textarea
                        rows={3}
                        placeholder="Describe your specialty, team experience, and event style..."
                        value={account.description}
                        onChange={(e) =>
                          setAccount({
                            ...account,
                            description: e.target.value,
                          })
                        }
                        className="vd-input mt-1.5 p-3 leading-relaxed"
                      />
                    </label>
                  </div>

                  {/* SECTION 1 ADDED: CUSTOMER CONTACT CHANNELS */}
                  <div className="vd-card p-6">
                    <div className="mb-5 border-b border-[#E0E1DD] pb-4">
                      <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                        Customer Contact Channels
                      </h3>
                      <p className="mt-0.5 text-[12.5px] text-[#778DA9]">
                        Direct phone, WhatsApp, website, and social links
                        customers can use to reach your business.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Contact Email
                        </span>
                        <div className="relative mt-1.5">
                          <Mail
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#778DA9]"
                          />
                          <input
                            type="email"
                            value={account.email}
                            onChange={(e) =>
                              setAccount({ ...account, email: e.target.value })
                            }
                            className="vd-input h-9.5 pl-8.5 pr-3"
                          />
                        </div>
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Contact Number
                        </span>
                        <div className="relative mt-1.5">
                          <Phone
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#778DA9]"
                          />
                          <input
                            type="text"
                            value={account.mobile}
                            onChange={(e) =>
                              setAccount({ ...account, mobile: e.target.value })
                            }
                            className="vd-input h-9.5 pl-8.5 pr-3"
                          />
                        </div>
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          WhatsApp Number
                        </span>
                        <div className="relative mt-1.5">
                          <MessageSquare
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#778DA9]"
                          />
                          <input
                            type="text"
                            value={account.whatsapp}
                            onChange={(e) =>
                              setAccount({
                                ...account,
                                whatsapp: e.target.value,
                              })
                            }
                            className="vd-input h-9.5 pl-8.5 pr-3"
                          />
                        </div>
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Business Website
                        </span>
                        <div className="relative mt-1.5">
                          <Globe
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#778DA9]"
                          />
                          <input
                            type="url"
                            placeholder="https://yourbusiness.in"
                            value={account.website}
                            onChange={(e) =>
                              setAccount({
                                ...account,
                                website: e.target.value,
                              })
                            }
                            className="vd-input h-9.5 pl-8.5 pr-3"
                          />
                        </div>
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Instagram Profile
                        </span>
                        <input
                          type="text"
                          placeholder="https://instagram.com/yourhandle"
                          value={account.instagram}
                          onChange={(e) =>
                            setAccount({
                              ...account,
                              instagram: e.target.value,
                            })
                          }
                          className="vd-input mt-1.5 h-9.5 px-3"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11.5px] font-semibold text-[#415A77]">
                          Facebook Profile
                        </span>
                        <input
                          type="text"
                          placeholder="https://facebook.com/yourpage"
                          value={account.facebook}
                          onChange={(e) =>
                            setAccount({
                              ...account,
                              facebook: e.target.value,
                            })
                          }
                          className="vd-input mt-1.5 h-9.5 px-3"
                        />
                      </label>
                    </div>
                  </div>

                  {/* SECTION 2 ADDED: BUSINESS DOCUMENTS */}
                  <div className="vd-card p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                      <div>
                        <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                          Business Documents
                        </h3>
                        <p className="mt-0.5 text-[12.5px] text-[#778DA9]">
                          Submit verification records for KYC approval and
                          verified vendor trust badge.
                        </p>
                      </div>
                      <label className="block w-full sm:w-64">
                        <input
                          type="text"
                          placeholder="GST / Registration Number"
                          value={account.gstNumber}
                          onChange={(e) =>
                            setAccount({
                              ...account,
                              gstNumber: e.target.value,
                            })
                          }
                          className="vd-input h-9 px-3"
                        />
                      </label>
                    </div>

                    <div className="divide-y divide-[#E0E1DD]">
                      {documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E0E1DD]/70 text-[#1B263B]">
                              <FileCheck2 size={16} />
                            </span>
                            <div>
                              <p className="text-[13.5px] font-semibold text-[#0D1B2A]">
                                {doc.label}
                              </p>
                              <p className="text-[11.5px] text-[#778DA9]">
                                {doc.fileName
                                  ? `Uploaded file: ${doc.fileName}`
                                  : doc.requiredNote}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span
                              className={`rounded px-2.5 py-0.5 text-[10.5px] font-semibold ${
                                doc.status === "Uploaded"
                                  ? "vd-badge-accepted"
                                  : "vd-badge-pending"
                              }`}
                            >
                              {doc.status}
                            </span>

                            <label className="vd-btn-secondary h-8 cursor-pointer px-3 text-[12px]">
                              <Upload size={13} />
                              <span>
                                {doc.status === "Uploaded"
                                  ? "Replace"
                                  : "Upload"}
                              </span>
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  setDocuments((prev) =>
                                    prev.map((item) =>
                                      item.id === doc.id
                                        ? {
                                            ...item,
                                            fileName: file.name,
                                            status: "Uploaded",
                                          }
                                        : item,
                                    ),
                                  );
                                  setToast(`Uploaded ${file.name}`);
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB B: SERVICES (MAIN + CUSTOM) */}
              {accountTab === "services" && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="vd-card p-6 lg:col-span-8">
                    <div className="mb-4 border-b border-[#E0E1DD] pb-4">
                      <h2 className="text-[16px] font-bold text-[#0D1B2A]">
                        Services &amp; Customer Display Selection
                      </h2>
                      <p className="mt-0.5 text-[12.5px] text-[#778DA9]">
                        Select the main services shown on customer pages, or add
                        your own custom services below.
                      </p>
                    </div>

                    <div className="divide-y divide-[#E0E1DD]">
                      {services.map((srv) => (
                        <div
                          key={srv.id}
                          className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                        >
                          <label className="flex cursor-pointer items-start gap-3">
                            <input
                              type="checkbox"
                              checked={srv.showOnCustomerPage}
                              onChange={() => handleToggleService(srv.id)}
                              className="mt-1 h-4 w-4 rounded accent-[#1B263B]"
                            />
                            <div>
                              <p className="text-[13.5px] font-semibold text-[#0D1B2A]">
                                {srv.name}
                              </p>
                              <p className="text-[11.5px] text-[#778DA9]">
                                {srv.category} · {srv.price}
                              </p>
                            </div>
                          </label>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded px-2 py-0.5 text-[10.5px] font-semibold ${
                                srv.showOnCustomerPage
                                  ? "vd-badge-accepted"
                                  : "vd-badge-rejected"
                              }`}
                            >
                              {srv.showOnCustomerPage
                                ? "Shown to Customers"
                                : "Hidden"}
                            </span>
                            {srv.isCustom && (
                              <button
                                type="button"
                                onClick={() =>
                                  setServices((prev) =>
                                    prev.filter((item) => item.id !== srv.id),
                                  )
                                }
                                className="rounded p-1 text-[#778DA9] hover:text-[#0D1B2A]"
                                aria-label={`Remove ${srv.name}`}
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={handleAddCustomService}
                      className="vd-card-soft mt-5 p-4"
                    >
                      <p className="text-[12px] font-semibold text-[#0D1B2A]">
                        Add Another Service
                      </p>
                      <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <input
                          type="text"
                          required
                          placeholder="Service name (e.g. Floral Chadar & Varmala)"
                          value={customServiceForm.name}
                          onChange={(e) =>
                            setCustomServiceForm({
                              ...customServiceForm,
                              name: e.target.value,
                            })
                          }
                          className="vd-input h-9 px-3 sm:col-span-6"
                        />
                        <input
                          type="text"
                          placeholder="Starting price (optional)"
                          value={customServiceForm.price}
                          onChange={(e) =>
                            setCustomServiceForm({
                              ...customServiceForm,
                              price: e.target.value,
                            })
                          }
                          className="vd-input h-9 px-3 sm:col-span-3"
                        />
                        <button
                          type="submit"
                          className="vd-btn-primary h-9 px-3 text-[12px] sm:col-span-3"
                        >
                          <Plus size={14} /> Add Service
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="vd-card h-fit p-5 lg:col-span-4">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#415A77]">
                      Customer Page Preview
                    </p>
                    <h3 className="mt-1 text-[15px] font-bold text-[#0D1B2A]">
                      Selected Services ({visibleCustomerServices.length})
                    </h3>
                    <p className="mt-1 text-[12px] text-[#778DA9]">
                      These services appear on your public vendor listing.
                    </p>

                    <ul className="mt-4 space-y-2">
                      {visibleCustomerServices.map((srv) => (
                        <li
                          key={srv.id}
                          className="flex items-center justify-between rounded-lg border border-[#E0E1DD] bg-[#F8F9F8] px-3 py-2 text-[12px]"
                        >
                          <span className="font-medium text-[#0D1B2A]">
                            {srv.name}
                          </span>
                          <span className="text-[11px] text-[#415A77]">
                            {srv.price}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* SUB-TAB C: MEDIA (UNDER ACCOUNT MANAGE) */}
              {accountTab === "media" && (
                <div className="vd-card p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                    <div>
                      <h2 className="text-[16px] font-bold text-[#0D1B2A]">
                        Portfolio Media &amp; Video
                      </h2>
                      <p className="text-[12.5px] text-[#778DA9]">
                        Manage photos and highlight video displayed on your
                        profile.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddMediaSample}
                      className="vd-btn-primary h-9 px-4 text-[12.5px]"
                    >
                      <Plus size={14} /> Upload Photo
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {mediaItems.map((item) => (
                      <div
                        key={item.id}
                        className="group overflow-hidden rounded-xl border border-[#E0E1DD] bg-[#F8F9F8]"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#E0E1DD]">
                          <img
                            src={item.url}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setMediaItems((prev) =>
                                prev.filter((m) => m.id !== item.id),
                              )
                            }
                            className="absolute right-2 top-2 rounded-md bg-white/95 p-1.5 text-[#0D1B2A] opacity-0 shadow-xs transition group-hover:opacity-100"
                            aria-label={`Remove ${item.title}`}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <div className="p-3">
                          <p className="truncate text-[13px] font-semibold text-[#0D1B2A]">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#778DA9]">
                            {item.type}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="vd-card-soft mt-5 flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <Video size={18} className="text-[#415A77]" />
                      <div>
                        <p className="text-[13px] font-semibold text-[#0D1B2A]">
                          Highlight Reel Video
                        </p>
                        <p className="text-[11.5px] text-[#778DA9]">
                          1 highlight reel slot active (MP4 / YouTube link)
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setToast("Video link modal preview ready.")}
                      className="vd-btn-secondary h-8 px-3 text-[12px]"
                    >
                      Update Video
                    </button>
                  </div>
                </div>
              )}

              {/* SUB-TAB D: BROCHURES */}
              {accountTab === "brochures" && (
                <div className="vd-card p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                    <div>
                      <h2 className="text-[16px] font-bold text-[#0D1B2A]">
                        Digital Brochures &amp; Price Lists
                      </h2>
                      <p className="text-[12.5px] text-[#778DA9]">
                        Upload PDF brochures and rate cards for prospective
                        clients ({brochures.length} /{" "}
                        {selectedPlanId === "Basic" ? "0 (Gold/Platinum)" : "5"}{" "}
                        uploaded).
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleAddBrochure}
                    className="vd-card-soft mb-5 space-y-3 p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Brochure title (e.g. Destination Wedding Packages 2027)"
                        value={brochureTitle}
                        onChange={(e) => setBrochureTitle(e.target.value)}
                        className="vd-input h-9.5 px-3 sm:col-span-6"
                      />

                      <label className="vd-btn-secondary h-9.5 cursor-pointer px-3 text-[12px] sm:col-span-3">
                        <Upload size={14} />
                        <span className="truncate">
                          {brochureFile ? brochureFile.name : "Choose PDF File"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={handleSelectBrochurePdf}
                        />
                      </label>

                      <button
                        type="submit"
                        className="vd-btn-primary h-9.5 px-4 text-[12.5px] sm:col-span-3"
                      >
                        <Upload size={14} /> Upload PDF
                      </button>
                    </div>
                    {brochureFile && (
                      <p className="text-[11.5px] font-medium text-[#1B263B]">
                        Selected file: {brochureFile.name} ({brochureFile.size})
                      </p>
                    )}
                  </form>

                  <div className="divide-y divide-[#E0E1DD]">
                    {brochures.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E0E1DD]/70 text-[#1B263B]">
                            <FileText size={16} />
                          </span>
                          <div>
                            <p className="text-[13.5px] font-semibold text-[#0D1B2A]">
                              {doc.title}
                            </p>
                            <p className="text-[11.5px] text-[#778DA9]">
                              {doc.fileName} · {doc.size}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {doc.fileUrl && (
                            <a
                              href={doc.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="vd-btn-secondary h-7.5 px-2.5 text-[11px]"
                            >
                              View PDF
                            </a>
                          )}
                          <span className="vd-badge-accepted rounded px-2 py-0.5 text-[10.5px] font-medium">
                            Published
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setBrochures((prev) =>
                                prev.filter((b) => b.id !== doc.id),
                              )
                            }
                            className="rounded p-1.5 text-[#778DA9] hover:text-[#0D1B2A]"
                            aria-label={`Remove ${doc.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* 3. LEADS AND INQUIRY                                            */}
          {/* =============================================================== */}
          {activeNav === "leads" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13px] text-[#415A77]">
                  All new and active customer enquiries appear here in real time.
                </p>
                <button
                  type="button"
                  onClick={handleSimulateIncomingInquiry}
                  className="vd-btn-secondary h-8 px-3 text-[12px]"
                >
                  <Sparkles size={13} className="text-[#415A77]" /> Simulate New
                  Inquiry
                </button>
              </div>

              <div className="vd-card grid min-h-[580px] grid-cols-1 overflow-hidden lg:grid-cols-12">
                <div className="flex flex-col border-b border-[#E0E1DD] lg:col-span-5 lg:border-b-0 lg:border-r">
                  <div className="space-y-3 border-b border-[#E0E1DD] p-4">
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#778DA9]"
                      />
                      <input
                        type="text"
                        value={leadSearch}
                        onChange={(e) => setLeadSearch(e.target.value)}
                        placeholder="Search client, event, or city..."
                        className="vd-input h-9 pl-8 pr-3"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["All", "Pending", "Viewed", "Accepted", "Rejected"].map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setLeadFilter(st)}
                            className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition ${
                              leadFilter === st
                                ? "bg-[#0D1B2A] text-white"
                                : "bg-[#E0E1DD]/55 text-[#415A77] hover:bg-[#E0E1DD]"
                            }`}
                          >
                            {st}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="flex-1 divide-y divide-[#E0E1DD] overflow-y-auto">
                    {filteredEnquiries.map((item) => {
                      const active = activeLead?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectLead(item)}
                          className={`block w-full border-l-3 p-4 text-left transition ${
                            active
                              ? "border-l-[#1B263B] bg-[#F4F5F3]"
                              : "border-l-transparent hover:bg-[#F8F9F8]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[13.5px] font-semibold text-[#0D1B2A]">
                              {item.clientName}
                            </span>
                            <span className="text-[11px] text-[#778DA9]">
                              {item.receivedAt}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-[#415A77]">
                            {item.eventType} · {item.city}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[11.5px] font-medium tabular-nums text-[#778DA9]">
                              {item.eventDate} · {item.budget}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10.5px] font-semibold ${STATUS_BADGE_CLASS[item.status]}`}
                            >
                              {item.status}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-5 sm:p-6 lg:col-span-7">
                  {activeLead ? (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E0E1DD] pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                              {activeLead.id}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10.5px] font-semibold ${STATUS_BADGE_CLASS[activeLead.status]}`}
                            >
                              {activeLead.status}
                            </span>
                          </div>
                          <h2 className="mt-1 text-[19px] font-bold text-[#0D1B2A]">
                            {activeLead.clientName}
                          </h2>
                          <p className="text-[12.5px] text-[#415A77]">
                            {activeLead.phone} · {activeLead.email}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <a
                            href={`tel:${activeLead.phone.replace(/\s+/g, "")}`}
                            className="vd-btn-secondary h-8 px-3 text-[12px]"
                          >
                            <Phone size={13} /> Call
                          </a>
                          <a
                            href={`https://wa.me/${activeLead.phone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="vd-btn-primary h-8 px-3 text-[12px]"
                          >
                            <MessageSquare size={13} /> WhatsApp
                          </a>
                        </div>
                      </div>

                      <div className="vd-card-soft grid grid-cols-2 gap-4 p-4 sm:grid-cols-4">
                        <div>
                          <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                            Event Date
                          </p>
                          <p className="mt-1 text-[13px] font-semibold tabular-nums">
                            {activeLead.eventDate}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                            City
                          </p>
                          <p className="mt-1 text-[13px] font-semibold">
                            {activeLead.city}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                            Guests
                          </p>
                          <p className="mt-1 text-[13px] font-semibold">
                            {activeLead.guests}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                            Budget
                          </p>
                          <p className="mt-1 text-[13px] font-semibold tabular-nums">
                            {activeLead.budget}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                          Customer Requirements
                        </p>
                        <p className="mt-1.5 rounded-lg border border-[#E0E1DD] p-3.5 text-[13px] leading-relaxed text-[#1B263B]">
                          {activeLead.notes}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                          Lead Status
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {["Pending", "Viewed", "Accepted", "Rejected"].map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  handleUpdateLeadStatus(activeLead.id, st)
                                }
                                className={`rounded-lg border px-3 py-1.5 text-[12px] font-medium transition ${
                                  activeLead.status === st
                                    ? "border-[#0D1B2A] bg-[#0D1B2A] text-white"
                                    : "border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                                }`}
                              >
                                {st}
                              </button>
                            ),
                          )}
                        </div>
                      </div>

                      {activeLead.replies.length > 0 && (
                        <div className="space-y-2">
                          {activeLead.replies.map((r) => (
                            <div
                              key={r.id}
                              className="rounded-lg border border-[#778DA9]/40 bg-[#F4F5F3] p-3 text-[12.5px]"
                            >
                              <p className="text-[#0D1B2A]">{r.text}</p>
                              <span className="mt-1 block text-[11px] text-[#415A77]">
                                Sent {r.timestamp}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={handleSendQuoteReply}
                        className="vd-card-soft space-y-3 p-4"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row">
                          <input
                            type="text"
                            value={quoteDraft}
                            onChange={(e) => setQuoteDraft(e.target.value)}
                            placeholder="Quote ₹ (e.g. 1,45,000)"
                            className="vd-input h-9 px-3 sm:w-44"
                          />
                          <input
                            type="text"
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="Message or inclusions..."
                            className="vd-input h-9 flex-1 px-3"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="vd-btn-primary h-8 px-4 text-[12px]"
                          >
                            <Send size={13} /> Send Quote
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 4. MEMBERSHIP AND PLANS (BASIC, GOLD & PLATINUM PACKAGES)       */}
          {/* =============================================================== */}
          {activeNav === "plans" && (
            <div className="space-y-5">
              <div className="vd-card p-5">
                <h2 className="text-[16px] font-bold text-[#0D1B2A]">
                  Membership &amp; Plans
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#778DA9]">
                  Compare Basic, Gold, and Platinum vendor packages on HarEvent.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {MEMBERSHIP_PLANS.map((plan) => {
                  const isCurrent = selectedPlanId === plan.id;
                  return (
                    <div
                      key={plan.id}
                      className={`vd-card flex flex-col justify-between p-6 ${
                        isCurrent ? "ring-2 ring-[#1B263B]" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#415A77]">
                            {plan.id} Tier
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                              isCurrent
                                ? "bg-[#0D1B2A] text-[#E0E1DD]"
                                : "bg-[#E0E1DD]/70 text-[#415A77]"
                            }`}
                          >
                            {isCurrent ? "Active" : plan.badge}
                          </span>
                        </div>
                        <h3 className="mt-2 text-[19px] font-bold text-[#0D1B2A]">
                          {plan.name}
                        </h3>
                        <p className="mt-1 text-[16px] font-bold text-[#415A77]">
                          {plan.price}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-[#778DA9]">
                          {plan.cadence}
                        </p>
                        <p className="mt-3 text-[12.5px] text-[#415A77]">
                          {plan.summary}
                        </p>

                        <ul className="mt-4 space-y-2.5 border-t border-[#E0E1DD] pt-4 text-[12px] leading-relaxed text-[#1B263B]">
                          {plan.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <Check
                                size={14}
                                className="mt-0.5 shrink-0 text-[#415A77]"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          setToast(`Switched preview to ${plan.name}.`);
                        }}
                        disabled={isCurrent}
                        className={`mt-6 h-9.5 w-full text-[12.5px] ${
                          isCurrent
                            ? "rounded-lg border border-[#E0E1DD] bg-[#F4F5F3] font-medium text-[#778DA9]"
                            : "vd-btn-primary"
                        }`}
                      >
                        {isCurrent ? "Current Plan" : `Choose ${plan.name}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 5. BOOKINGS AND CALENDAR (NEXT 3 MONTHS + BLOCK DATES)          */}
          {/* =============================================================== */}
          {activeNav === "bookings" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="vd-card p-5 sm:p-6 lg:col-span-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[16px] font-bold text-[#0D1B2A]">
                      Next 3 Months Availability
                    </h2>
                    <p className="text-[12px] text-[#778DA9]">
                      View booked dates and click any date to block or unblock.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {nextThreeMonths.map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => setActiveMonthKey(m.key)}
                        className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition ${
                          activeMonthKey === m.key
                            ? "bg-[#1B263B] text-white"
                            : "border border-[#E0E1DD] bg-white text-[#415A77] hover:border-[#778DA9]"
                        }`}
                      >
                        {m.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-3 flex flex-wrap gap-4 text-[11.5px] text-[#415A77]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-[#0D1B2A] bg-[#1B263B]" />
                    Booked Date
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-[#778DA9] bg-[#E0E1DD]" />
                    Blocked Date
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded border border-[#E0E1DD] bg-white" />
                    Available
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (d) => (
                      <div key={d} className="py-1">
                        {d}
                      </div>
                    ),
                  )}
                </div>

                <div className="mt-1 grid grid-cols-7 gap-2">
                  {monthGridCells.map((day, idx) => {
                    if (!day) return <div key={`e-${idx}`} className="h-14" />;
                    const info = currentMonthSchedule[day];
                    const state = info?.state || "available";
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          handleCycleCalendarDay(activeMonthMeta.key, day)
                        }
                        className={`vd-cal-day ${
                          state === "booked"
                            ? "is-booked"
                            : state === "blocked"
                              ? "is-blocked"
                              : ""
                        }`}
                      >
                        <span className="text-[12.5px] font-semibold tabular-nums">
                          {day}
                        </span>
                        {state !== "available" && (
                          <span className="w-full truncate text-[10px] font-medium capitalize">
                            {state}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-5 lg:col-span-4">
                <form
                  onSubmit={handleBlockSpecificDate}
                  className="vd-card space-y-3 p-5"
                >
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#0D1B2A]">
                    Block a Date
                  </p>
                  <input
                    type="date"
                    required
                    value={blockDateInput}
                    onChange={(e) => setBlockDateInput(e.target.value)}
                    className="vd-input h-9 px-3"
                  />
                  <input
                    type="text"
                    placeholder="Reason (optional, e.g. Private family event)"
                    value={blockReasonInput}
                    onChange={(e) => setBlockReasonInput(e.target.value)}
                    className="vd-input h-9 px-3"
                  />
                  <button
                    type="submit"
                    className="vd-btn-primary h-9 w-full text-[12.5px]"
                  >
                    Block Selected Date
                  </button>
                </form>

                <div className="vd-card p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                    Next 3 Months Schedule
                  </p>
                  <div className="mt-3 max-h-[320px] space-y-2.5 overflow-y-auto">
                    {upcomingThreeMonthEvents.map((ev, i) => (
                      <div
                        key={`${ev.monthKey}-${ev.day}-${i}`}
                        className="flex items-start justify-between gap-2 rounded-lg border border-[#E0E1DD] p-2.5 text-[12px]"
                      >
                        <div>
                          <p className="font-semibold tabular-nums text-[#0D1B2A]">
                            {ev.day} {ev.monthShort}
                          </p>
                          <p className="text-[11.5px] text-[#415A77]">
                            {ev.note}
                          </p>
                        </div>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            ev.state === "booked"
                              ? "vd-badge-accepted"
                              : "vd-badge-rejected"
                          }`}
                        >
                          {ev.state}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 6. ANALYTICS                                                    */}
          {/* =============================================================== */}
          {activeNav === "analytics" && (
            <div className="space-y-6">
              <div className="vd-kpi-grid">
                {[
                  { label: "Profile Views", val: "148", sub: "Last 30 days" },
                  {
                    label: "Search Impressions",
                    val: "620",
                    sub: "Pune & Mumbai categories",
                  },
                  {
                    label: "Enquiry Conversion",
                    val: "4.1%",
                    sub: "Views to enquiry ratio",
                  },
                  {
                    label: "Avg. Reply Time",
                    val: "2.4h",
                    sub: "Faster replies convert higher",
                  },
                ].map((m) => (
                  <div key={m.label} className="vd-kpi-cell">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                      {m.label}
                    </p>
                    <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                      {m.val}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#415A77]">
                      {m.sub}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="vd-card p-6 lg:col-span-7">
                  <h3 className="text-[15px] font-bold text-[#0D1B2A]">
                    Monthly Profile Visibility
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#778DA9]">
                    Baseline activity overview ready to connect to live analytics.
                  </p>

                  <div className="mt-8 flex h-44 items-end justify-between gap-3 border-b border-[#E0E1DD] pb-3">
                    {[
                      { m: "Jul", h: 32 },
                      { m: "Aug", h: 45 },
                      { m: "Sep", h: 52 },
                      { m: "Oct", h: 68 },
                      { m: "Nov", h: 82 },
                      { m: "Dec", h: 95 },
                    ].map((bar) => (
                      <div
                        key={bar.m}
                        className="flex flex-1 flex-col items-center gap-2"
                      >
                        <div className="flex h-36 w-full max-w-[44px] items-end rounded-t-md bg-[#E0E1DD]/50">
                          <div
                            className="w-full rounded-t-md bg-[#415A77]"
                            style={{ height: `${bar.h}%` }}
                          />
                        </div>
                        <span className="text-[11.5px] font-medium text-[#415A77]">
                          {bar.m}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="vd-card p-6 lg:col-span-5">
                  <h3 className="text-[15px] font-bold text-[#0D1B2A]">
                    Top Viewed Services
                  </h3>
                  <div className="mt-4 space-y-3">
                    {visibleCustomerServices.map((srv, idx) => (
                      <div key={srv.id} className="space-y-1.5">
                        <div className="flex justify-between text-[12.5px]">
                          <span className="font-medium text-[#0D1B2A]">
                            {srv.name}
                          </span>
                          <span className="tabular-nums text-[#415A77]">
                            {Math.max(85 - idx * 18, 22)}%
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#E0E1DD]">
                          <div
                            className="h-full rounded-full bg-[#1B263B]"
                            style={{
                              width: `${Math.max(85 - idx * 18, 22)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* 7. AD MANAGEMENT (KPI LEDGER + CAMPAIGN RUNNINGS + LAUNCHER)    */}
          {/* =============================================================== */}
          {activeNav === "ads" && (() => {
            const activeCount = campaigns.filter(
              (c) => c.status === "Active",
            ).length;
            const totalSpent = campaigns.reduce((sum, c) => sum + c.spent, 0);
            const totalImpressions = campaigns.reduce(
              (sum, c) => sum + c.impressions,
              0,
            );
            const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
            const overallCtr = totalImpressions
              ? ((totalClicks / totalImpressions) * 100).toFixed(2)
              : "0.00";

            return (
              <div className="space-y-6">
                {/* 4-Cell Ad Performance Summary */}
                <div className="vd-kpi-grid">
                  <div className="vd-kpi-cell">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Active Campaigns
                    </p>
                    <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                      {activeCount}
                      <span className="ml-1 text-[13px] font-normal text-[#778DA9]">
                        / {campaigns.length}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#415A77]">
                      Currently running promotions
                    </p>
                  </div>

                  <div className="vd-kpi-cell">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Total Spent
                    </p>
                    <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                      ₹{totalSpent.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#415A77]">
                      Across all campaigns
                    </p>
                  </div>

                  <div className="vd-kpi-cell">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Click-Through Rate (CTR)
                    </p>
                    <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                      {overallCtr}%
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#415A77]">
                      {totalClicks.toLocaleString("en-IN")} total ad clicks
                    </p>
                  </div>

                  <div className="vd-kpi-cell">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#778DA9]">
                      Total Impressions
                    </p>
                    <p className="mt-1.5 text-[24px] font-bold tabular-nums text-[#0D1B2A]">
                      {totalImpressions.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#415A77]">
                      City &amp; category views
                    </p>
                  </div>
                </div>

                {/* Launch New Campaign */}
                <form
                  onSubmit={handleCreateAd}
                  className="vd-card grid grid-cols-1 gap-3 p-5 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    required
                    placeholder="Campaign title (e.g. Festive Decor Boost)"
                    value={newAdForm.name}
                    onChange={(e) =>
                      setNewAdForm({ ...newAdForm, name: e.target.value })
                    }
                    className="vd-input h-9.5 px-3 sm:col-span-4"
                  />
                  <select
                    value={newAdForm.placement}
                    onChange={(e) =>
                      setNewAdForm({ ...newAdForm, placement: e.target.value })
                    }
                    className="vd-input h-9.5 px-3 sm:col-span-3"
                  >
                    <option>Category Top Slot</option>
                    <option>City Search Banner</option>
                    <option>Home Featured Vendor</option>
                  </select>
                  <input
                    type="number"
                    min={500}
                    placeholder="Budget (₹)"
                    value={newAdForm.budget}
                    onChange={(e) =>
                      setNewAdForm({ ...newAdForm, budget: e.target.value })
                    }
                    className="vd-input h-9.5 px-3 tabular-nums sm:col-span-2"
                  />
                  <select
                    value={newAdForm.days}
                    onChange={(e) =>
                      setNewAdForm({ ...newAdForm, days: e.target.value })
                    }
                    className="vd-input h-9.5 px-3 sm:col-span-1"
                  >
                    <option value="7">7d</option>
                    <option value="15">15d</option>
                    <option value="30">30d</option>
                  </select>
                  <button
                    type="submit"
                    className="vd-btn-primary h-9.5 px-4 text-[12.5px] sm:col-span-2"
                  >
                    <Plus size={14} /> Launch Ad
                  </button>
                </form>

                {/* Campaign Runnings Breakdown */}
                <div className="vd-card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#E0E1DD] px-5 py-4">
                    <div>
                      <h2 className="text-[15px] font-bold text-[#0D1B2A]">
                        Campaign Runnings
                      </h2>
                      <p className="text-[12px] text-[#778DA9]">
                        Live spend, impressions, clicks, and CTR for every ad
                        campaign.
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-[#E0E1DD]">
                    {campaigns.map((ad) => {
                      const ctr = ad.impressions
                        ? ((ad.clicks / ad.impressions) * 100).toFixed(2)
                        : "0.00";
                      const spendPercent = Math.min(
                        Math.round((ad.spent / Math.max(ad.budget, 1)) * 100),
                        100,
                      );

                      return (
                        <div key={ad.id} className="space-y-4 p-5">
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h3 className="text-[14.5px] font-bold text-[#0D1B2A]">
                                  {ad.name}
                                </h3>
                                <span
                                  className={`rounded px-2 py-0.5 text-[10.5px] font-semibold ${
                                    ad.status === "Active"
                                      ? "vd-badge-accepted"
                                      : "vd-badge-rejected"
                                  }`}
                                >
                                  {ad.status}
                                </span>
                              </div>
                              <p className="mt-1 text-[12px] text-[#415A77]">
                                {ad.placement} · {ad.duration} ·{" "}
                                <span className="font-medium text-[#0D1B2A]">
                                  {ad.daysRemaining} days left
                                </span>
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setCampaigns((prev) =>
                                  prev.map((c) =>
                                    c.id === ad.id
                                      ? {
                                          ...c,
                                          status:
                                            c.status === "Active"
                                              ? "Paused"
                                              : "Active",
                                        }
                                      : c,
                                  ),
                                )
                              }
                              className="vd-btn-secondary h-8 shrink-0 px-3.5 text-[12px]"
                            >
                              {ad.status === "Active"
                                ? "Pause Campaign"
                                : "Resume Campaign"}
                            </button>
                          </div>

                          {/* Metrics Grid Inside Each Campaign */}
                          <div className="vd-card-soft grid grid-cols-2 gap-4 p-3.5 sm:grid-cols-5">
                            <div>
                              <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                                Budget
                              </p>
                              <p className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#0D1B2A]">
                                ₹{ad.budget.toLocaleString("en-IN")}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                                Total Spent
                              </p>
                              <p className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#0D1B2A]">
                                ₹{ad.spent.toLocaleString("en-IN")}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                                Impressions
                              </p>
                              <p className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#0D1B2A]">
                                {ad.impressions.toLocaleString("en-IN")}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                                Clicks
                              </p>
                              <p className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#0D1B2A]">
                                {ad.clicks.toLocaleString("en-IN")}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10.5px] font-bold uppercase text-[#778DA9]">
                                CTR
                              </p>
                              <p className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#415A77]">
                                {ctr}%
                              </p>
                            </div>
                          </div>

                          {/* Spend Progress Bar */}
                          <div>
                            <div className="flex justify-between text-[11px] text-[#778DA9]">
                              <span>Budget utilization</span>
                              <span className="tabular-nums font-medium text-[#1B263B]">
                                {spendPercent}% spent
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#E0E1DD]">
                              <div
                                className="h-full rounded-full bg-[#415A77]"
                                style={{ width: `${spendPercent}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* =============================================================== */}
          {/* 8. SETTINGS (NOTIFICATIONS + CHANGE PASSWORD + LOGOUT)          */}
          {/* =============================================================== */}
          {activeNav === "settings" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="vd-card p-6 lg:col-span-7">
                <h2 className="text-[16px] font-bold text-[#0D1B2A]">
                  Inbox &amp; Notification Preferences
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#778DA9]">
                  Choose which notifications appear in your vendor inbox and
                  alerts.
                </p>

                <div className="mt-5 divide-y divide-[#E0E1DD]">
                  {[
                    {
                      key: "newEnquiries",
                      title: "New Customer Enquiries",
                      desc: "Instant alert when a customer sends an enquiry or quote request.",
                    },
                    {
                      key: "bookingUpdates",
                      title: "Booking Confirmations & Reminders",
                      desc: "Alerts for confirmed booking dates and upcoming 3-month holds.",
                    },
                    {
                      key: "scheduleChanges",
                      title: "Date Blocks & Profile Change Updates",
                      desc: "Notifications when calendar dates or profile details are changed.",
                    },
                    {
                      key: "membershipAlerts",
                      title: "Membership & Plan Updates",
                      desc: "Plan renewals, quota alerts, and package status notices.",
                    },
                    {
                      key: "adAlerts",
                      title: "Ad Management Activity",
                      desc: "Campaign status updates and weekly impression summaries.",
                    },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex cursor-pointer items-center justify-between gap-4 py-3.5"
                    >
                      <div>
                        <p className="text-[13.5px] font-semibold text-[#0D1B2A]">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-[#778DA9]">
                          {item.desc}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={() => {
                          setNotifications((prev) => ({
                            ...prev,
                            [item.key]: !prev[item.key],
                          }));
                          setToast("Notification preference updated.");
                        }}
                        className="h-4 w-4 shrink-0 rounded accent-[#1B263B]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-6 lg:col-span-5">
                <form
                  onSubmit={handlePasswordUpdate}
                  className="vd-card space-y-3.5 p-6"
                >
                  <div className="flex items-center gap-2">
                    <KeyRound size={16} className="text-[#415A77]" />
                    <h3 className="text-[15px] font-bold text-[#0D1B2A]">
                      Change Password
                    </h3>
                  </div>

                  <input
                    type="password"
                    required
                    placeholder="Current password"
                    value={passwordForm.current}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        current: e.target.value,
                      })
                    }
                    className="vd-input h-9.5 px-3"
                  />
                  <input
                    type="password"
                    required
                    placeholder="New password (min 8 characters)"
                    value={passwordForm.next}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, next: e.target.value })
                    }
                    className="vd-input h-9.5 px-3"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Confirm new password"
                    value={passwordForm.confirm}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirm: e.target.value,
                      })
                    }
                    className="vd-input h-9.5 px-3"
                  />
                  <button
                    type="submit"
                    className="vd-btn-primary h-9.5 w-full text-[12.5px]"
                  >
                    Update Password
                  </button>
                </form>

                <div className="vd-card p-6">
                  <div className="flex items-center gap-2">
                    <UserCheck size={16} className="text-[#415A77]" />
                    <h3 className="text-[15px] font-bold text-[#0D1B2A]">
                      Account Session
                    </h3>
                  </div>
                  <p className="mt-1 text-[12.5px] text-[#778DA9]">
                    Sign out of the HarEvent Vendor Panel on this browser.
                  </p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="vd-btn-slate mt-4 h-9.5 w-full text-[12.5px]"
                  >
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
