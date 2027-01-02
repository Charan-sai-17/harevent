import AdminDateFilter, { useAdminDateRange } from "./AdminDateFilter";
import AdminPagination from "./AdminPagination";
import { getCatalog, loadSubscriptions, subscriptionStatus } from "../../services/subscriptionWorkspace";
import { packagesForVendor } from "../../services/marketplaceDemoStore";
import { useMemo, useState } from "react";
import {
  AlertTriangle, BadgeCheck, Check, Clipboard, ExternalLink, Eye, FileText, Image,
  MapPin, MessageSquare, Pause, Play, RotateCcw, Search, ShieldCheck, Store, X, UserRound, Files, Images, History, ClipboardCheck,
} from "lucide-react";

const STAGE_LABELS = {
  pending: "Pending review",
  under_review: "Under review",
  request_changes: "Changes requested",
  resubmitted: "Resubmitted",
  approved: "Approved",
  rejected: "Rejected",
};

const DOC_LABELS = {
  pan: "PAN",
  aadhaar: "Aadhaar",
  gst: "GST certificate",
  businessLicense: "Trade licence / MSME",
};

const DOC_COLORS = {
  pan: ["#621421", "#f8f2f2"],
  aadhaar: ["#621421", "#f8f2f2"],
  gst: ["#2c0b1e", "#f4f0f3"],
  businessLicense: ["#5f7268", "#f1f5f2"],
};

const fmtMoney = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const fmtDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
const stamp = () => new Date().toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const reference = (vendor) => vendor?.publicVendorId || vendor?.applicationId || vendor?.vendorId || "—";
const submissionDate = (vendor) => (vendor.workflowStage === "resubmitted" && vendor.resubmittedAt) || vendor.submittedAt || vendor.registrationDate;

function makeDocumentPreview(name, title) {
  const safeTitle = String(title || "Document").replace(/[<&>]/g, "");
  const safeName = String(name || "uploaded file").replace(/[<&>]/g, "");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'>
  <rect width='100%' height='100%' fill='#f6f5f2'/>
  <rect x='70' y='70' width='1060' height='660' rx='26' fill='white' stroke='#d8d9d4'/>
  <rect x='70' y='70' width='1060' height='120' rx='26' fill='#2c0b1e'/>
  <text x='120' y='145' fill='white' font-size='42' font-family='Poppins, Arial, sans-serif' font-weight='700'>HarEvent Vendor Document</text>
  <text x='120' y='260' fill='#2c0b1e' font-size='30' font-family='Poppins, Arial, sans-serif' font-weight='700'>${safeTitle}</text>
  <text x='120' y='320' fill='#615555' font-size='24' font-family='Poppins, Arial, sans-serif'>File: ${safeName}</text>
  <text x='120' y='390' fill='#615555' font-size='22' font-family='Poppins, Arial, sans-serif'>This is a frontend demo preview for admin review.</text>
  <text x='120' y='430' fill='#615555' font-size='22' font-family='Poppins, Arial, sans-serif'>When backend is ready, this button can open the real uploaded file URL.</text>
  <rect x='120' y='500' width='420' height='58' rx='10' fill='#f3e7e8'/>
  <text x='150' y='538' fill='#621421' font-size='20' font-family='Poppins, Arial, sans-serif' font-weight='700'>Status: Uploaded for review</text>
</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function stageTone(stage) {
  if (stage === "approved" || stage === "verified") return "is-approved";
  if (stage === "rejected") return "is-rejected";
  return "is-pending";
}

function normalizeKycStatus(status) {
  const s = String(status || "").trim().toLowerCase();
  if (s === "verified") return "Verified";
  if (s === "uploaded" || s === "pending" || s === "under_review" || s === "submitted" || s === "needs review") return "Pending";
  if (s === "rejected") return "Rejected";
  // Keep labels uniform across admin (Verified/Pending/Rejected/Missing)
  if (s === "not_applicable" || s === "na" || s === "n/a") return "N/A";
  return "Missing";
}

function docTone(status) {
  const s = normalizeKycStatus(status);
  if (s === "Verified" || s === "N/A") return "is-approved";
  if (s === "Rejected" || s === "Missing") return "is-rejected";
  return "is-pending";
}

function docLabel(status) {
  return normalizeKycStatus(status);
}

function identityVerified(vendor) {
  return ["pan", "aadhaar"].some((key) => vendor.documents?.[key]?.status === "verified");
}
function identityUploaded(vendor) {
  return ["pan", "aadhaar"].some((key) => vendor.documents?.[key]?.file || ["uploaded", "verified"].includes(vendor.documents?.[key]?.status));
}
function identityStatus(vendor) {
  if (identityVerified(vendor)) return "Verified";
  const states = ["pan", "aadhaar"].map((key) => normalizeKycStatus(vendor.documents?.[key]?.status));
  return states.includes("Pending") ? "Pending" : states.includes("Rejected") ? "Rejected" : "Missing";
}
function isLive(vendor) {
  return vendor.workflowStage === "approved" && vendor.approval === "Approved" &&
    vendor.status === "Active" && vendor.listingPublished === true && identityVerified(vendor);
}
function canReview(stage) {
  return ["pending", "under_review", "resubmitted"].includes(stage);
}
function formatPhone(value) {
  if (!value) return "—";
  return String(value).trim();
}

function getCompletion(vendor) {
  const checks = [
    ["Profile photo", Boolean(vendor.profilePhoto)],
    ["Business details", Boolean(vendor.businessName && vendor.about)],
    ["Owner + contact", Boolean(vendor.owner && vendor.phone && vendor.email)],
    ["Full address", Boolean(vendor.addressLine && vendor.city && vendor.state && vendor.pincode)],
    ["At least 2 services", (vendor.services || []).filter(Boolean).length >= 2],
    ["At least 4 photos", Number(vendor.mediaCount || 0) >= 4],
    ["At least 1 brochure", Number(vendor.brochureCount || 0) >= 1],
    ["PAN or Aadhaar uploaded", identityUploaded(vendor)],
  ];
  const done = checks.filter(([, ok]) => ok).length;
  return { percent: Math.round((done / checks.length) * 100), done, total: checks.length, missing: checks.filter(([, ok]) => !ok).map(([label]) => label) };
}

function getBlockers(vendor) {
  const blockers = [];
  if (!vendor.owner || !vendor.phone || !vendor.email) blockers.push("Owner name, phone and email are required.");
  if (!vendor.businessName) blockers.push("Business name is missing.");
  if (!vendor.category) blockers.push("Primary category is missing.");
  if (!vendor.city || !vendor.state) blockers.push("City and state are required.");
  if (!identityVerified(vendor)) blockers.push("Verify either PAN or Aadhaar before approval.");
  return blockers;
}

function getWarnings(vendor) {
  const warnings = [];
  if (!vendor.addressLine || !vendor.pincode) warnings.push("Full address / PIN code is incomplete.");
  if (!vendor.profilePhoto) warnings.push("Profile photo is missing.");
  if ((vendor.services || []).filter(Boolean).length < 2) warnings.push("Fewer than 2 customer-facing services.");
  if (Number(vendor.mediaCount || 0) < 4) warnings.push("Fewer than 4 portfolio photos.");
  if (!vendor.brochureCount) warnings.push("No brochure / rate card uploaded.");
  if (vendor.documents?.gst?.status === "not_submitted") warnings.push("GST certificate not submitted.");
  if (vendor.documents?.businessLicense?.status === "not_submitted") warnings.push("Trade licence / MSME not submitted.");
  if (!packagesForVendor(vendor).some((pkg) => pkg.published)) warnings.push("No published package.");
  return warnings;
}

function getChangeLabel(field) {
  const labels = {
    businessName: "Business name", ownerName: "Owner name", mobile: "Phone", email: "Email",
    whatsapp: "WhatsApp", addressLine: "Address line", addressCity: "City", district: "District",
    state: "State", pincode: "PIN code", startingPrice: "Starting price", experienceYears: "Experience",
    description: "About business", website: "Website", instagram: "Instagram", facebook: "Facebook",
    category: "Category", typicalResponseTime: "Response time", cities: "Service cities",
  };
  return labels[field] || field;
}

function getCurrentValue(vendor, field) {
  const map = {
    businessName: vendor.businessName, ownerName: vendor.ownerName || vendor.owner, mobile: vendor.phone,
    email: vendor.email, whatsapp: vendor.whatsapp, addressLine: vendor.addressLine, addressCity: vendor.city,
    district: vendor.district, state: vendor.state, pincode: vendor.pincode, startingPrice: vendor.startingPrice,
    experienceYears: vendor.experienceYears, description: vendor.about, website: vendor.website,
    instagram: vendor.instagram, facebook: vendor.facebook, category: vendor.category,
    typicalResponseTime: vendor.typicalResponseTime, cities: (vendor.serviceAreas || []).join(", "),
  };
  return map[field] ?? "—";
}

export default function VendorManagement({ activeSub, onNavigate, vendors: allVendors, setVendors, profileChanges: allChanges, setProfileChanges }) {
  const dateRange = useAdminDateRange();
  const vendors = allVendors.filter((v) => dateRange.includes(activeSub === "Approval Center" ? submissionDate(v) : v.registrationDate));
  const profileChanges = allChanges.filter((c) => dateRange.includes(c.submittedAt));
  const [query, setQuery] = useState("");
  const [queueFilter, setQueueFilter] = useState("All");
  const [queueStatus, setQueueStatus] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [locationQuery, setLocationQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [kycFilter, setKycFilter] = useState("All");
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [selectedChangeId, setSelectedChangeId] = useState(null);
  const [drawerSection, setDrawerSection] = useState("decision");
  const [action, setAction] = useState(null);
  const [note, setNote] = useState("");
  const [requestedFields, setRequestedFields] = useState("");
  const [toast, setToast] = useState("");
  const [previewDoc, setPreviewDoc] = useState(null);
  const [identitySelection, setIdentitySelection] = useState(null);

  const selectedVendor = allVendors.find((vendor) => vendor.vendorId === selectedVendorId) || null;
  const selectedChange = allChanges.find((change) => change.id === selectedChangeId) || null;
  const drawerOpen = Boolean(selectedVendor || selectedChange);

  const cities = useMemo(() => ["All", ...Array.from(new Set(vendors.map((vendor) => vendor.city)))], [vendors]);
  const categories = useMemo(() => ["All", ...Array.from(new Set(vendors.map((vendor) => vendor.category)))], [vendors]);

  const counts = useMemo(() => ({
    total: vendors.length,
    newApplications: vendors.filter((vendor) => vendor.workflowStage === "pending").length,
    profileChanges: profileChanges.filter((change) => change.status === "pending").length,
    changesRequested: vendors.filter((vendor) => vendor.workflowStage === "request_changes").length + profileChanges.filter((change) => change.status === "request_changes").length,
    resubmitted: vendors.filter((vendor) => vendor.workflowStage === "resubmitted").length,
    approved: vendors.filter((vendor) => vendor.workflowStage === "approved").length,
    rejected: vendors.filter((vendor) => vendor.workflowStage === "rejected").length,
    suspended: vendors.filter((vendor) => vendor.status === "Suspended").length,
    active: vendors.filter(isLive).length,
  }), [vendors, profileChanges]);

  const queue = useMemo(() => {
    const vendorCases = vendors
      .filter((vendor) => ["pending", "under_review", "request_changes", "resubmitted"].includes(vendor.workflowStage))
      .map((vendor) => ({
        key: `vendor-${vendor.vendorId}`,
        type: "New application",
        reference: reference(vendor),
        vendor,
        businessName: vendor.businessName,
        owner: vendor.owner,
        city: vendor.city,
        category: vendor.category,
        submittedAt: submissionDate(vendor),
        stage: STAGE_LABELS[vendor.workflowStage] || vendor.workflowStage,
        kyc: vendor.documents?.pan?.status || "not_submitted",
        open: () => openVendor(vendor.vendorId),
      }));
    const changeCases = profileChanges
      .filter((change) => ["pending", "under_review", "request_changes", "resubmitted"].includes(change.status))
      .map((change) => {
        const vendor = allVendors.find((item) => item.vendorId === change.vendorId);
        return {
          key: `change-${change.id}`,
          type: "Profile change",
          reference: change.id,
          vendor,
          change,
          businessName: change.businessName,
          owner: change.owner,
          city: vendor?.city || "—",
          category: vendor?.category || "—",
          submittedAt: change.submittedAt,
          stage: STAGE_LABELS[change.status] || change.status,
          kyc: vendor?.documents?.pan?.status || "not_submitted",
          open: () => openChange(change.id),
        };
      });
    return [...vendorCases, ...changeCases].sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));
  }, [vendors, profileChanges, allVendors]);

  const filteredQueue = useMemo(() => {
    const text = query.trim().toLowerCase();
    return queue.filter((item) => {
      const matchesText = !text || [item.reference, item.businessName, item.owner, item.city, item.category, item.stage].join(" ").toLowerCase().includes(text);
      const matchesType = queueFilter === "All" || (queueFilter === "Resubmitted" ? item.stage === "Resubmitted" : item.type === queueFilter);
      return matchesText && matchesType && (queueStatus === "All" || item.stage === queueStatus);
    });
  }, [queue, query, queueFilter, queueStatus]);

  const filteredVendors = useMemo(() => {
    const text = query.trim().toLowerCase();
    return vendors.filter((vendor) => {
      const matchesText = !text || [reference(vendor), vendor.businessName, vendor.owner, vendor.category, vendor.city, vendor.phone, vendor.email].join(" ").toLowerCase().includes(text);
      const matchesStatus = statusFilter === "All" || vendor.status === statusFilter || (statusFilter === "Pending" && ["pending", "resubmitted"].includes(vendor.workflowStage));
      const matchesCity = cityFilter === "All" || vendor.city === cityFilter;
      const matchesCategory = categoryFilter === "All" || vendor.category === categoryFilter;
      const matchesKyc = kycFilter === "All" ||
        (kycFilter === "Verified" ? identityVerified(vendor) :
          kycFilter === "Missing" ? !identityUploaded(vendor) :
            !identityVerified(vendor) && ["pan", "aadhaar"].some((key) => normalizeKycStatus(vendor.documents?.[key]?.status) === kycFilter));
      return matchesText && matchesStatus && matchesCity && matchesCategory && matchesKyc;
    });
  }, [vendors, query, statusFilter, cityFilter, categoryFilter, kycFilter]);

  function openVendor(vendorId, section = "decision") {
    setSelectedChangeId(null);
    setSelectedVendorId(vendorId);
    setDrawerSection(section);
    setAction(null);
    setNote("");
    setRequestedFields("");
    setToast("");
  }

  function openChange(changeId) {
    setSelectedVendorId(null);
    setSelectedChangeId(changeId);
    setDrawerSection("changes");
    setAction(null);
    setNote("");
    setRequestedFields("");
    setToast("");
  }

  function closeDrawer() {
    setSelectedVendorId(null);
    setSelectedChangeId(null);
    setAction(null);
    setNote("");
    setRequestedFields("");
  }

  function patchVendor(vendorId, changes) {
    setVendors((previous) => previous.map((vendor) => (vendor.vendorId === vendorId ? { ...vendor, ...changes } : vendor)));
  }

  function patchChange(changeId, changes) {
    setProfileChanges((previous) => previous.map((change) => (change.id === changeId ? { ...change, ...changes } : change)));
  }

  // Vendor ID is read-only in the UI (no copy action).

  function viewDocument(vendor, key) {
    const doc = vendor.documents?.[key];
    if (!doc?.file || doc.status === "not_submitted") {
      setToast("No document uploaded yet.");
      return;
    }
    setPreviewDoc({
      title: DOC_LABELS[key],
      file: doc.file,
      status: doc.status,
      uploadedAt: doc.uploadedAt,
      vendor: vendor.businessName,
      url: makeDocumentPreview(doc.file, `${vendor.businessName} — ${DOC_LABELS[key]}`),
    });
  }

  function applyVendorDecision(type) {
    if (!selectedVendor) return;
    if (!canReview(selectedVendor.workflowStage)) {
      setAction(null);
      setToast("This application has already been reviewed.");
      return;
    }
    if (type !== "approve" && !note.trim()) {
      setToast("Please enter a reason before continuing.");
      return;
    }
    if (type === "approve" && getBlockers(selectedVendor).length) {
      setToast("Approve is blocked. Clear the hard checks first.");
      return;
    }
    const now = stamp();
    const timeline = [...(selectedVendor.timeline || [])];
    if (type === "approve") {
      timeline.push({ label: "Vendor approved by Admin", at: now, tone: "sage" });
      patchVendor(selectedVendor.vendorId, {
        workflowStage: "approved", status: "Inactive", approval: "Approved", kycStatus: "Verified", listingPublished: false,
        isNew: false, rejectionReason: "", requestNotes: "", requestedFields: [], updatedAt: now, timeline,
      });
      setToast("Vendor approved. Publish the listing when it is ready.");
    } else if (type === "reject") {
      timeline.push({ label: `Application rejected — ${note.trim()}`, at: now, tone: "maroon" });
      patchVendor(selectedVendor.vendorId, {
        workflowStage: "rejected", status: "Rejected", approval: "Rejected", listingPublished: false,
        rejectionReason: note.trim(), isNew: false, updatedAt: now, timeline,
      });
      setToast("Vendor rejected.");
    } else {
      timeline.push({ label: `Changes requested — ${note.trim()}`, at: now, tone: "maroon" });
      patchVendor(selectedVendor.vendorId, {
        workflowStage: "request_changes", status: "Changes Requested", approval: "Pending",
        requestNotes: note.trim(),
        requestedFields: requestedFields.split(",").map((field) => field.trim()).filter(Boolean),
        updatedAt: now, timeline,
      });
      setToast("Change request sent to vendor.");
    }
    setAction(null);
    setNote("");
    setRequestedFields("");
  }

  function applyChangeDecision(type) {
    if (!selectedChange) return;
    if (!canReview(selectedChange.status)) {
      setAction(null);
      setToast("This profile change has already been reviewed.");
      return;
    }
    if (type !== "approve" && !note.trim()) {
      setToast("Please enter a reason before continuing.");
      return;
    }
    const vendor = allVendors.find((item) => item.vendorId === selectedChange.vendorId);
    const now = stamp();
    if (type === "approve") {
      if (vendor) {
        const changes = selectedChange.changes || {};
        const nextVendor = {
          ...vendor,
          businessName: changes.businessName ?? vendor.businessName,
          ownerName: changes.ownerName ?? vendor.ownerName ?? vendor.owner,
          owner: changes.ownerName ?? vendor.owner,
          phone: changes.mobile ?? vendor.phone,
          email: changes.email ?? vendor.email,
          whatsapp: changes.whatsapp ?? vendor.whatsapp,
          addressLine: changes.addressLine ?? vendor.addressLine,
          city: changes.addressCity ?? vendor.city,
          district: changes.district ?? vendor.district,
          state: changes.state ?? vendor.state,
          pincode: changes.pincode ?? vendor.pincode,
          startingPrice: changes.startingPrice ?? vendor.startingPrice,
          experienceYears: changes.experienceYears ?? vendor.experienceYears,
          about: changes.description ?? vendor.about,
          website: changes.website ?? vendor.website,
          instagram: changes.instagram ?? vendor.instagram,
          facebook: changes.facebook ?? vendor.facebook,
          serviceAreas: changes.cities ?? vendor.serviceAreas,
          updatedAt: now,
          timeline: [...(vendor.timeline || []), { label: "Profile changes approved by Admin", at: now, tone: "sage" }],
        };
        patchVendor(vendor.vendorId, nextVendor);
      }
      patchChange(selectedChange.id, { status: "approved", reviewedAt: now, reviewNote: "Approved by Admin" });
      setToast("Profile changes approved and applied.");
    } else if (type === "reject") {
      patchChange(selectedChange.id, { status: "rejected", reviewedAt: now, rejectionReason: note.trim() });
      setToast("Profile change request rejected.");
    } else {
      patchChange(selectedChange.id, { status: "request_changes", reviewedAt: now, requestNotes: note.trim() });
      setToast("Change request sent to vendor.");
    }
    setAction(null);
    setNote("");
  }

  function reviewDocument(key, status) {
    if (!selectedVendor) return;
    if (!selectedVendor.documents?.[key]?.file) {
      setToast("Upload a document before reviewing it.");
      return;
    }
    const now = stamp();
    const documents = {
      ...(selectedVendor.documents || {}),
      [key]: { ...(selectedVendor.documents?.[key] || {}), status, reviewedAt: now },
    };
    const kycReady = ["pan", "aadhaar"].some((docKey) => documents[docKey]?.status === "verified");
    patchVendor(selectedVendor.vendorId, {
      documents,
      kycStatus: kycReady ? "Verified" : "Pending",
      ...(!kycReady && selectedVendor.workflowStage === "approved" && selectedVendor.listingPublished ? { listingPublished: false, status: selectedVendor.status === "Suspended" ? "Suspended" : "Inactive" } : {}),
      updatedAt: now,
      timeline: [...(selectedVendor.timeline || []), { label: `${DOC_LABELS[key]} marked ${docLabel(status)}`, at: now, tone: normalizeKycStatus(status) === "Verified" ? "sage" : "maroon" }],
    });
    setToast(`${DOC_LABELS[key]} updated.`);
  }

  function toggleAccountStatus(vendor) {
    const now = stamp();
    const suspending = vendor.status !== "Suspended";
    patchVendor(vendor.vendorId, {
      status: suspending ? "Suspended" : vendor.listingPublished ? "Active" : "Inactive",
      updatedAt: now,
      suspensionReason: suspending ? "Suspended by Admin" : "",
      timeline: [...(vendor.timeline || []), { label: suspending ? "Account suspended by Admin" : "Account reactivated by Admin", at: now, tone: suspending ? "maroon" : "sage" }],
    });
    setToast(suspending ? "Vendor suspended." : "Vendor reactivated.");
  }

  function togglePublication(vendor) {
    if (vendor.workflowStage !== "approved" || vendor.approval !== "Approved" || !identityVerified(vendor) || vendor.status === "Suspended") return;
    const listingPublished = !vendor.listingPublished;
    patchVendor(vendor.vendorId, {
      listingPublished, status: listingPublished ? "Active" : "Inactive", updatedAt: stamp(),
      timeline: [...(vendor.timeline || []), { label: listingPublished ? "Listing published" : "Listing unpublished", at: stamp(), tone: listingPublished ? "sage" : "maroon" }],
    });
    setToast(listingPublished ? "Listing published in the admin workspace." : "Listing unpublished.");
  }

  function exportVendors() {
    const header = ["Vendor ID", "Public Vendor ID", "Business Name", "Owner", "Category", "City", "Phone", "Email", "Approval", "Account Status", "KYC"];
    const rows = filteredVendors.map((vendor) => [reference(vendor), vendor.publicVendorId || "Not assigned", vendor.businessName, vendor.owner, vendor.category, vendor.city, vendor.phone, vendor.email, STAGE_LABELS[vendor.workflowStage] || vendor.workflowStage, vendor.status, normalizeKycStatus(vendor.kycStatus)]);
    const csv = [header, ...rows].map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = "harevent-vendors.csv";
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  }

  function renderKpi() {
    const cards = [
      ["New applications", counts.newApplications, Store, "is-maroon", "Awaiting first review"],
      ["Vendor updates", counts.profileChanges + counts.changesRequested, Clipboard, "is-plum", "Profile edits and requested corrections"],
      ["Resubmitted", counts.resubmitted, RotateCcw, "is-sage", "Ready for re-review"],
      ["Approved", counts.approved, BadgeCheck, "is-sage", "Approved applications"],
      ["Rejected", counts.rejected, X, "is-stone", "Applications rejected during review"],
    ];
    return (
      <section className="ad-kpi-grid vm-kpi-row">
        {cards.map(([label, value, Icon, tone, note]) => (
          <article className="ad-kpi" key={label}>
            <div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div>
            <p className="ad-kpi-value">{value}</p>
            <p className="ad-kpi-note">{note}</p>
          </article>
        ))}
      </section>
    );
  }

  function renderQueueTable() {
    return (
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div><h2 className="ad-panel-title">Approval Center</h2><p className="ad-panel-sub">New vendor applications and profile change requests that need admin action.</p></div>
          <div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search vendor, owner, ID..." aria-label="Search approval center" /></div>
        </div>
        <div className="ad-panel-head vm-filter-bar"><div className="ad-filters">{["All", "New application", "Profile change", "Resubmitted"].map((filter) => <button key={filter} type="button" className={`ad-filter ${queueFilter === filter ? "is-active" : ""}`} onClick={() => { setQueueFilter(filter); if (filter === "Resubmitted") setQueueStatus("All"); }}>{filter}</button>)}</div><div className="ad-review-filters"><select className="ad-filter" aria-label="Filter review status" value={queueStatus} onChange={(e) => { setQueueStatus(e.target.value); if (e.target.value !== "All" && queueFilter === "Resubmitted") setQueueFilter("All"); }}>{["All", "Pending review", "Under review"].map((status) => <option key={status} value={status}>{status === "All" ? "Status" : status}</option>)}</select>
          <AdminDateFilter range={dateRange} label="Submission date" compact />
          </div>
        </div>
        <AdminPagination items={filteredQueue} resetKey={JSON.stringify([query, queueFilter, queueStatus])}>{(pageItems) => (
          <div className="ad-table-wrap">
          <table className="ad-table ad-mobile-cards">
            <thead><tr><th>Vendor</th><th>Submission type</th><th>Category</th><th>Submitted</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {pageItems.length === 0 ? <tr><td colSpan={6}><div className="ad-empty">
                {dateRange.period !== "all" ? <>No review submissions match this date range. <button type="button" className="ad-text-btn" onClick={() => dateRange.setPeriod("all")}>Show all dates</button></> : "No review submissions match the current filters."}
              </div></td></tr> : pageItems.map((item) => (
                <tr key={item.key}>
                  <td data-label="Vendor"><div className="ad-person-cell"><div><p className="ad-vendor-name">{item.businessName}</p><p className="ad-vendor-meta">{item.vendor ? reference(item.vendor) : item.reference} · {item.owner}</p></div></div></td>
                  <td data-label="Submission type"><span className={`ad-badge ${item.type === "Profile change" ? "is-pending" : "is-neutral"}`}>{item.type}</span></td>
                  <td data-label="Category">{item.category}<p className="ad-vendor-meta">{item.city}</p></td>
                  <td data-label="Submitted">{fmtDate(item.submittedAt)}</td>
                  <td data-label="Status"><span className={`ad-badge ${stageTone(item.stage === "Approved" ? "approved" : item.stage === "Rejected" ? "rejected" : "pending")}`}>{item.stage}</span></td>
                  <td data-label="Action"><button type="button" className="ad-btn ad-btn-ghost" onClick={item.open}><Eye size={14} /> Review</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}</AdminPagination>
      </section>
    );
  }

  function renderAllVendors() {
    return (
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div><h2 className="ad-panel-title">All Vendors</h2><p className="ad-panel-sub">Master directory. Vendor ID is always read-only.</p></div>
          <div className="ad-header-tools">
            <div className="ad-search"><Search size={15} color="#828D85" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, ID, phone..." aria-label="Search all vendors" /></div>
            <button type="button" className="ad-btn ad-btn-ghost" onClick={exportVendors}>Export CSV</button>
          </div>
        </div>
        <div className="ad-panel-head vm-filter-bar">
          <div className="ad-filters">
            <select className="ad-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="All">All statuses</option><option value="Pending">Pending</option><option value="Active">Active</option><option value="Changes Requested">Changes requested</option><option value="Rejected">Rejected</option><option value="Suspended">Suspended</option><option value="Inactive">Inactive</option></select>
            <select className="ad-filter" value={cityFilter} onChange={(event) => setCityFilter(event.target.value)} aria-label="Filter by city">{cities.map((city) => <option key={city} value={city}>{city === "All" ? "All cities" : city}</option>)}</select>
            <select className="ad-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category">{categories.map((category) => <option key={category} value={category}>{category === "All" ? "All categories" : category}</option>)}</select>
            <select className="ad-filter" value={kycFilter} onChange={(event) => setKycFilter(event.target.value)} aria-label="Filter by KYC"><option value="All">All KYC</option><option value="Verified">Verified</option><option value="Pending">Pending</option><option value="Rejected">Rejected</option><option value="Missing">Missing</option></select>
          </div>
          <AdminDateFilter range={dateRange} label="Registered" />
        </div>
        <AdminPagination items={filteredVendors} resetKey={JSON.stringify([query, statusFilter, cityFilter, categoryFilter, kycFilter])}>{(pageItems) => (
          <div className="ad-table-wrap">
          <table className="ad-table ad-mobile-cards">
            <thead><tr><th>Vendor</th><th>Category</th><th>Location</th><th>Verification</th><th>Account</th><th>Action</th></tr></thead>
            <tbody>
              {pageItems.length === 0 ? <tr><td colSpan={6}><div className="ad-empty">No vendors found.</div></td></tr> : pageItems.map((vendor) => (
                <tr key={vendor.vendorId}>
                  <td data-label="Vendor"><div className="ad-person-cell"><div><p className="ad-vendor-name">{vendor.businessName}</p><p className="ad-vendor-meta">{reference(vendor)} · {vendor.owner}</p></div></div></td>
                  <td data-label="Category">{vendor.category}</td>
                  <td data-label="Location">{vendor.city}</td>
                  <td data-label="Verification"><span className={`ad-badge ${docTone(identityStatus(vendor))}`}>{identityStatus(vendor)}</span></td>
                  <td data-label="Account"><span className={`ad-badge ${vendor.status === "Active" ? "is-approved" : vendor.status === "Suspended" || vendor.status === "Rejected" ? "is-rejected" : "is-pending"}`}>{vendor.status}</span></td>
                  <td data-label="Action"><button type="button" className="ad-btn ad-btn-ghost" onClick={() => openVendor(vendor.vendorId)}><Eye size={14} /> View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}</AdminPagination>
      </section>
    );
  }

  function renderDecisionSection(vendor) {
    const blockers = getBlockers(vendor);
    const warnings = getWarnings(vendor);
    const completion = getCompletion(vendor);
    return (
      <div className="vm-section vm-decision">
        <div className="vm-section-head"><div><p className="vm-section-kicker">Profile completeness</p><h3>Decision checklist</h3><p>Complete the required checks before approving this vendor.</p></div><span className="vm-progress-value">{completion.percent}%</span></div>
        <div className="vm-progress-track" role="progressbar" aria-label="Application completeness" aria-valuenow={completion.percent} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${completion.percent}%` }} /></div>
        <div className="vm-check-grid">
          <div className="vm-check-card">
            <h4><ShieldCheck size={16} /> Required checks</h4>
            {blockers.length === 0 ? <p className="vm-check-ok"><Check size={14} /> All required checks passed.</p> : blockers.map((item) => <p className="vm-check-bad" key={item}><AlertTriangle size={14} /> {item}</p>)}
          </div>
          <div className="vm-check-card">
            <h4><ClipboardCheck size={16} /> Quality checks</h4>
            {warnings.length === 0 ? <p className="vm-check-ok"><Check size={14} /> No quality warnings.</p> : warnings.map((item) => <p className="vm-check-warn" key={item}><AlertTriangle size={14} /> {item}</p>)}
          </div>
        </div>
        <div className="vm-review-tip"><ShieldCheck size={18} /><div><strong>Verify documents</strong><p>Uploaded documents need verification before approval.</p></div><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setDrawerSection("documents")}>Documents</button></div>
        <div className="vm-review-tip vm-profile-tip"><Store size={18} /><div><strong>Business profile</strong><p>{vendor.owner} · {vendor.category} · {vendor.city}</p></div><button type="button" className="ad-btn ad-btn-ghost" onClick={() => setDrawerSection("profile")}>View profile</button></div>
        {vendor.requestNotes && <div className="vm-request-note"><MessageSquare size={16} /><div><strong>Last change request</strong><p>{vendor.requestNotes}</p>{Boolean(vendor.requestedFields?.length) && <p className="ad-vendor-meta">Fields: {vendor.requestedFields.join(", ")}</p>}</div></div>}
      </div>
    );
  }

  function renderKeyValue(title, rows) {
    return (
      <div className="vm-section">
        <div className="vm-section-head"><div><h3>{title}</h3></div></div>
        <div className="vm-kv-grid">
          {rows.map(([label, value]) => <div className="vm-kv" key={label}><span>{label}</span><strong>{value || "—"}</strong></div>)}
        </div>
      </div>
    );
  }

  function renderProfileSection(vendor) {
    return (
      <>
        {renderKeyValue("Registration & identity", [
          ["Vendor ID", reference(vendor)],
          ["Owner", vendor.owner], ["Phone", formatPhone(vendor.phone)], ["Email", vendor.email],
          ["Mobile verified", vendor.mobileVerified ? "Yes" : "No"], ["Submitted", fmtDate(vendor.submittedAt)],
          ["Last updated", fmtDate(vendor.updatedAt)],
        ])}
        {renderKeyValue("Business profile", [
          ["Business name", vendor.businessName], ["Primary category", vendor.category], ["Service type", vendor.serviceType],
          ["Experience", vendor.experienceYears ? `${vendor.experienceYears} years` : ""], ["Starting price", fmtMoney(vendor.startingPrice)],
          ["Response time", vendor.typicalResponseTime], ["Service areas", (vendor.serviceAreas || []).join(", ")],
        ])}
        <div className="vm-section">
          <div className="vm-section-head"><div><h3>About business</h3></div></div>
          <p className="vm-copy">{vendor.about || "Not provided."}</p>
        </div>
        {renderKeyValue("Contact & address", [
          ["Business phone", formatPhone(vendor.phone)], ["WhatsApp", formatPhone(vendor.whatsapp)],
          ["Website", vendor.website], ["Instagram", vendor.instagram], ["Facebook", vendor.facebook],
          ["Address", vendor.addressLine], ["City", vendor.city], ["District", vendor.district],
          ["State", vendor.state], ["PIN code", vendor.pincode], ["Full address", vendor.fullAddress],
        ])}
        <div className="vm-section">
          <div className="vm-section-head"><div><h3>Services</h3><p>Customer-facing services submitted by the vendor.</p></div></div>
          <div className="vm-chip-list">{(vendor.services || []).map((service) => <span className="ad-badge is-pending" key={service}>{service}</span>)}{!vendor.services?.length && <span className="vm-copy">No services submitted.</span>}</div>
        </div>
      </>
    );
  }

  function renderDocumentsSection(vendor) {
    const identityKeys = ["pan", "aadhaar"];
    const available = identityKeys.filter((key) => vendor.documents?.[key]?.file);
    const preferred = available.find((key) => vendor.documents[key].status === "verified") || available[0] || "pan";
    const identityKey = identitySelection?.vendorId === vendor.vendorId && available.includes(identitySelection.key)
      ? identitySelection.key : preferred;
    const cards = [
      { key: identityKey, label: "PAN / ID proof", identity: true },
      { key: "gst", label: DOC_LABELS.gst },
      { key: "businessLicense", label: DOC_LABELS.businessLicense },
    ];
    return (
      <div className="vm-section">
        <div className="vm-section-head"><div><h3>KYC & documents</h3><p>Verify either PAN or Aadhaar to complete identity verification.</p></div><span className={`ad-badge ${identityVerified(vendor) ? "is-approved" : "is-pending"}`}>{identityVerified(vendor) ? "Verified" : "Pending"}</span></div>
        <div className="vm-doc-grid">
          {cards.map(({ key, label, identity }) => {
            const doc = vendor.documents?.[key] || {};
            const [ink, bg] = DOC_COLORS[key] || ["#621421", "#f8f2f2"];
            return (
              <div className="vm-doc-card" key={key}>
                <div className="vm-doc-head"><FileText size={18} /><strong>{label} {identity && <span aria-label="One identity proof required">*</span>}</strong></div>
                {identity && available.length > 1 && <select className="ad-filter" aria-label="Select identity document" value={key} onChange={(event) => setIdentitySelection({ vendorId: vendor.vendorId, key: event.target.value })}>
                  {available.map((item) => <option key={item} value={item}>{DOC_LABELS[item]}</option>)}
                </select>}
                {identity && available.length === 1 && <small>{DOC_LABELS[key]}</small>}
                <span className={`ad-badge ${docTone(doc.status)}`}>{docLabel(doc.status)}</span>
                <p className="vm-doc-file">{doc.file || "No file uploaded"}</p>
                <div className="ad-actions vm-doc-actions">
                  <button type="button" className="ad-btn ad-btn-ghost" aria-label={"View " + DOC_LABELS[key]} title="View document" onClick={() => viewDocument(vendor, key)} disabled={!doc.file || doc.status === "not_submitted"} style={doc.file && doc.status !== "not_submitted" ? { background: bg, color: ink, borderColor: "transparent" } : undefined}><Eye size={15} /></button>
                  <button type="button" className="ad-btn ad-btn-approve" disabled={!doc.file || doc.status === "verified" || doc.status === "not_submitted"} onClick={() => reviewDocument(key, "verified")}><Check size={13} /> Verify</button>
                  <button type="button" className="ad-btn ad-btn-reject" disabled={!doc.file || doc.status === "rejected" || doc.status === "not_submitted"} onClick={() => reviewDocument(key, "rejected")}><X size={13} /> Reject</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderMediaSection(vendor) {
    const mediaItems = (vendor.media || []).length
      ? vendor.media
      : Array.from({ length: Number(vendor.mediaCount || 0) }, (_, i) => ({
          name: `Portfolio ${i + 1}`,
          url: makeDocumentPreview(`portfolio-${i + 1}.jpg`, `${vendor.businessName} — Portfolio photo ${i + 1}`),
        }));
    const brochureItems = (vendor.brochures || []).map((item) => (typeof item === "string" ? { name: item, file: `${item}.pdf` } : item));
    const profilePhoto = vendor.profilePhotoUrl || (vendor.profilePhoto ? makeDocumentPreview("profile-photo.jpg", `${vendor.businessName} — Profile photo`) : "");
    return (
      <>
        <div className="vm-section">
          <div className="vm-section-head"><div><h3>Packages</h3></div></div>
          {packagesForVendor(vendor).length ? <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Package</th><th>Price</th><th>Status</th></tr></thead><tbody>{packagesForVendor(vendor).map((pkg) => <tr key={pkg.name}><td>{pkg.name}</td><td>{fmtMoney(pkg.price)}</td><td><span className={`ad-badge ${pkg.status === "Published" ? "is-approved" : "is-pending"}`}>{pkg.published ? "Published" : "Draft"}</span></td></tr>)}</tbody></table></div> : <p className="vm-copy">No packages created.</p>}
        </div>
        <div className="vm-section">
          <div className="vm-section-head"><div><h3>Media & brochures</h3><p>Review actual uploaded photos and files before approval.</p></div></div>
          <div className="vm-media-grid">
            <div><Image size={18} /><strong>{mediaItems.length}</strong><span>Portfolio items</span></div>
            <div><Image size={18} /><strong>{profilePhoto ? 1 : 0}</strong><span>Profile photo</span></div>
            <div><FileText size={18} /><strong>{brochureItems.length || vendor.brochureCount || 0}</strong><span>Brochures</span></div>
          </div>
          {profilePhoto && (
            <div style={{ marginTop: 14 }}>
              <p className="ad-vendor-meta" style={{ margin: "0 0 8px", fontWeight: 600, color: "#2c0b1e" }}>Profile photo</p>
              <button type="button" className="vm-photo-card" style={{ width: 160 }} onClick={() => setPreviewDoc({ title: "Profile photo", file: "profile-photo.jpg", status: "uploaded", uploadedAt: vendor.updatedAt, vendor: vendor.businessName, url: profilePhoto })}>
                <img src={profilePhoto} alt={`${vendor.businessName} profile`} style={{ aspectRatio: "1 / 1" }} />
                <span>Profile photo</span>
              </button>
            </div>
          )}
          {mediaItems.length > 0 ? (
            <div className="vm-photo-grid">
              {mediaItems.map((item, index) => (
                <button
                  key={`${item.name}-${index}`}
                  type="button"
                  className="vm-photo-card"
                  onClick={() => setPreviewDoc({ title: item.name || `Portfolio ${index + 1}`, file: item.file || `${item.name || "portfolio"}.jpg`, status: "uploaded", uploadedAt: item.uploadedAt || vendor.updatedAt, vendor: vendor.businessName, url: item.url || makeDocumentPreview(item.name, `${vendor.businessName} — ${item.name}`) })}
                >
                  <img src={item.url || makeDocumentPreview(item.name, `${vendor.businessName} — ${item.name}`)} alt={item.name || `Portfolio ${index + 1}`} />
                  <span>{item.name || `Photo ${index + 1}`}</span>
                </button>
              ))}
            </div>
          ) : <p className="vm-copy">No portfolio photos uploaded.</p>}
          <div className="vm-chip-list" style={{ marginTop: 12 }}>
            {brochureItems.map((item) => (
              <button type="button" className="ad-badge is-approved" key={item.name} style={{ cursor: "pointer", border: "none" }} onClick={() => setPreviewDoc({ title: item.name, file: item.file || `${item.name}.pdf`, status: "uploaded", uploadedAt: vendor.updatedAt, vendor: vendor.businessName, url: makeDocumentPreview(item.file || item.name, `${vendor.businessName} — ${item.name}`) })}>
                <FileText size={12} /> {item.name}
              </button>
            ))}
            {!brochureItems.length && <span className="vm-copy">No brochures uploaded.</span>}
          </div>
        </div>
      </>
    );
  }

  function renderAuditSection(vendor) {
    return (
      <div className="vm-section">
        <div className="vm-section-head"><div><h3>Audit trail</h3><p>Latest review activity for this vendor.</p></div></div>
        <ul className="vm-timeline">
          {(vendor.timeline || []).map((entry, index) => <li key={`${entry.at}-${index}`}><span className={`ad-activity-dot ${entry.tone === "maroon" ? "is-maroon" : entry.tone === "plum" ? "is-plum" : ""}`} /><div><p className="ad-activity-text">{entry.label}</p><p className="ad-activity-time">{entry.at}</p></div></li>)}
          {!vendor.timeline?.length && <li><span className="ad-activity-dot" /><div><p className="ad-activity-text">No review activity recorded.</p></div></li>}
        </ul>
        {vendor.rejectionReason && <div className="vm-request-note"><AlertTriangle size={16} /><div><strong>Rejection reason</strong><p>{vendor.rejectionReason}</p></div></div>}
        {vendor.suspensionReason && <div className="vm-request-note"><Pause size={16} /><div><strong>Account note</strong><p>{vendor.suspensionReason}</p></div></div>}
      </div>
    );
  }

  function renderLocationWise() {
    const rows = cities.filter((city) => city !== "All").map((city) => {
      const list = vendors.filter((vendor) => vendor.city === city);
      return {
        city,
        total: list.length,
        active: list.filter(isLive).length,
        pending: list.filter((vendor) => ["pending", "resubmitted", "under_review"].includes(vendor.workflowStage)).length,
        suspended: list.filter((vendor) => vendor.status === "Suspended").length,
      };
    }).sort((a, b) => b.total - a.total);
    const matchingRows = rows.filter((row) => row.city.toLowerCase().includes(locationQuery.trim().toLowerCase()));

    return (
      <>
        <section className="ad-kpi-grid">
          {[
            ["Cities covered", rows.length, MapPin, "is-plum", "Cities with registered vendors"],
            ["Active vendors", rows.reduce((sum, row) => sum + row.active, 0), Store, "is-sage", "Live active vendor accounts"],
            ["Pending vendors", rows.reduce((sum, row) => sum + row.pending, 0), Clipboard, "is-maroon", "Waiting for admin review"],
          ].map(([label, value, Icon, tone, note]) => (
            <article className="ad-kpi" key={label}><div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div><p className="ad-kpi-value">{value}</p><p className="ad-kpi-note">{note}</p></article>
          ))}
        </section>
        <section className="ad-panel">
          <div className="ad-panel-head"><div><h2 className="ad-panel-title">Location Wise Data</h2><p className="ad-panel-sub">Vendor counts and account status by city.</p></div>
            <div className="ad-search"><Search size={15} /><input aria-label="Search cities" placeholder="Search city..." value={locationQuery} onChange={(e) => setLocationQuery(e.target.value)} /></div>
          </div>
          <AdminPagination items={matchingRows} resetKey={locationQuery}>{(pageItems) => (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>City</th><th>Total Vendors</th><th>Active</th><th>Pending</th><th>Suspended</th></tr></thead>
              <tbody>
                {!pageItems.length && <tr><td colSpan={5}><div className="ad-empty">No cities match your search.</div></td></tr>}
                {pageItems.map((row) => (
                  <tr key={row.city}>
                    <td><span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600, color: "#2c0b1e" }}><MapPin size={14} color="#828D85" />{row.city}</span></td>
                    <td>{row.total}</td>
                    <td>{row.active}</td>
                    <td>{row.pending}</td>
                    <td>{row.suspended}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}</AdminPagination>
        </section>
      </>
    );
  }

  function renderChangeDrawer(change) {
    const vendor = allVendors.find((item) => item.vendorId === change.vendorId);
    return (
      <>
        <div className="vm-drawer-head">
          <div className="vm-drawer-title"><div><p className="ad-page-eyebrow">Profile change · {change.id}</p><h2>{change.businessName}</h2><p>{change.owner} · Submitted {fmtDate(change.submittedAt)}</p></div></div>
          <button type="button" className="ad-icon-btn" onClick={closeDrawer} aria-label="Close review panel"><X size={18} /></button>
        </div>
        {toast && <div className="vm-toast"><Check size={14} /> {toast}<button type="button" onClick={() => setToast("")} aria-label="Dismiss message"><X size={13} /></button></div>}
        <div className="vm-drawer-body">
          <div className="vm-section">
            <div className="vm-section-head"><div><h3>Approved value vs proposed value</h3><p>Approve applies only the fields shown below.</p></div><span className={`ad-badge ${stageTone(change.status)}`}>{STAGE_LABELS[change.status] || change.status}</span></div>
            <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>Field</th><th>Current</th><th>Proposed</th></tr></thead><tbody>{Object.entries(change.changes || {}).map(([field, value]) => <tr key={field}><td><strong>{getChangeLabel(field)}</strong></td><td>{String(getCurrentValue(vendor || {}, field))}</td><td><strong style={{ color: "#621421" }}>{field === "startingPrice" ? fmtMoney(value) : String(value ?? "—")}</strong></td></tr>)}</tbody></table></div>
          </div>
          {vendor && renderKeyValue("Linked vendor", [["Vendor ID", reference(vendor)], ["Category", vendor.category], ["City", vendor.city], ["KYC", normalizeKycStatus(vendor.kycStatus)]])}
          {change.rejectionReason && <div className="vm-request-note"><AlertTriangle size={16} /><div><strong>Last decision note</strong><p>{change.rejectionReason}</p></div></div>}
        </div>
        <div className="vm-drawer-foot">
          {canReview(change.status) && <>
          <button type="button" className="ad-btn ad-btn-approve" onClick={() => setAction("approve")}><Check size={14} /> Approve changes</button>
          <button type="button" className="ad-btn ad-btn-reject" onClick={() => setAction("reject")}><X size={14} /> Reject</button>
          <button type="button" className="ad-btn ad-btn-warning" onClick={() => setAction("request_changes")}><MessageSquare size={14} /> Request Changes</button>
          </>}
        </div>
      </>
    );
  }

  function renderDrawer() {
    if (!drawerOpen) return null;
    return (
      <div className="vm-drawer-wrap">
        <div className="vm-drawer-backdrop" onClick={closeDrawer} aria-hidden="true" />
        <aside className="vm-drawer" role="dialog" aria-modal="true" aria-label="Vendor review panel">
          {selectedChange ? renderChangeDrawer(selectedChange) : selectedVendor ? (
            <>
              <div className="vm-drawer-head">
                <div className="vm-drawer-title">
                  <div><p className="ad-page-eyebrow">Vendor review · {reference(selectedVendor)}</p><h2>{selectedVendor.businessName}</h2><p>{selectedVendor.owner} · {selectedVendor.category} · {selectedVendor.city}</p></div>
                </div>
                <button type="button" className="ad-icon-btn" onClick={closeDrawer} aria-label="Close review panel"><X size={18} /></button>
              </div>
              <div className="vm-id-strip vm-review-strip">
                <div><span>Approval</span><span className={`ad-badge ${stageTone(selectedVendor.workflowStage)}`}>{STAGE_LABELS[selectedVendor.workflowStage] || selectedVendor.workflowStage}</span></div>
                <div><span>Account</span><span className={`ad-badge ${selectedVendor.status === "Active" ? "is-approved" : selectedVendor.status === "Suspended" ? "is-rejected" : "is-pending"}`}>{selectedVendor.status}</span></div>
                <div><span>Plan</span><strong>{selectedVendor.plan || "—"}</strong></div>
                <div><span>KYC</span><span className={`ad-badge ${identityVerified(selectedVendor) ? "is-approved" : "is-pending"}`}>{identityVerified(selectedVendor) ? "Verified" : "Pending"}</span></div>
              </div>
              {toast && <div className="vm-toast"><Check size={14} /> {toast}<button type="button" onClick={() => setToast("")} aria-label="Dismiss message"><X size={13} /></button></div>}
              <div className="vm-tabs">
                {[["decision", "Decision", ClipboardCheck], ["profile", "Profile", UserRound], ["documents", "Documents", Files], ["media", "Services & Media", Images], ["audit", "Audit", History]].map(([id, label, Icon]) => <button key={id} type="button" aria-current={drawerSection === id ? "page" : undefined} className={drawerSection === id ? "is-active" : ""} onClick={() => setDrawerSection(id)}><Icon size={15} />{label}{id === "documents" && <span>{identityVerified(selectedVendor) ? "ID verified" : "ID pending"}</span>}</button>)}
              </div>
              <div className="vm-drawer-body">
                {drawerSection === "decision" && renderDecisionSection(selectedVendor)}
                {drawerSection === "profile" && renderProfileSection(selectedVendor)}
                {drawerSection === "documents" && renderDocumentsSection(selectedVendor)}
                {drawerSection === "media" && renderMediaSection(selectedVendor)}
                {drawerSection === "audit" && renderAuditSection(selectedVendor)}
              </div>
              <div className="vm-drawer-foot">
                {canReview(selectedVendor.workflowStage) && <>
                <button type="button" className="ad-btn ad-btn-approve" onClick={() => setAction("approve")} disabled={Boolean(getBlockers(selectedVendor).length)} title={getBlockers(selectedVendor).length ? "Clear hard checks first" : "Approve vendor"}><Check size={14} /> Approve</button>
                <button type="button" className="ad-btn ad-btn-reject" onClick={() => setAction("reject")}><X size={14} /> Reject</button>
                <button type="button" className="ad-btn ad-btn-warning" onClick={() => setAction("request_changes")}><MessageSquare size={14} /> Request Changes</button>
                </>}
                {selectedVendor.workflowStage === "approved" && selectedVendor.status !== "Suspended" && <button type="button" className="ad-btn ad-btn-ghost" disabled={!selectedVendor.listingPublished && !identityVerified(selectedVendor)} onClick={() => togglePublication(selectedVendor)}>{selectedVendor.listingPublished ? "Unpublish listing" : "Publish listing"}</button>}
                {selectedVendor.workflowStage === "approved" && <button type="button" className={`ad-btn ${selectedVendor.status === "Suspended" ? "ad-btn-approve" : "ad-btn-reject"}`} onClick={() => toggleAccountStatus(selectedVendor)}>{selectedVendor.status === "Suspended" ? <Play size={14} /> : <Pause size={14} />}{selectedVendor.status === "Suspended" ? "Activate" : "Suspend"}</button>}
              </div>
            </>
          ) : null}
        </aside>
      </div>
    );
  }

  function renderActionModal() {
    if (!action) return null;
    const isApprove = action === "approve";
    const title = isApprove ? "Approve vendor?" : action === "reject" ? "Reject vendor?" : "Request changes?";
    const subtitle = isApprove
      ? "The application will be approved. Publish the listing separately when it is ready."
      : action === "reject"
        ? "This decision needs a clear reason."
        : "Tell the vendor exactly what to fix and resubmit.";
    return (
      <div className="vm-modal-wrap">
        <div className="vm-modal-backdrop" onClick={() => setAction(null)} aria-hidden="true" />
        <div className="vm-modal" role="dialog" aria-modal="true" aria-label={title}>
          <div className="vm-modal-head"><div><h3>{title}</h3><p>{subtitle}</p></div><button type="button" className="ad-icon-btn" onClick={() => setAction(null)} aria-label="Close"><X size={18} /></button></div>
          {!isApprove && (
            <label className="vm-field"><span>Reason / instructions <b>*</b></span><textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} placeholder={action === "reject" ? "Write the rejection reason..." : "Example: PAN is not clear. Upload a fresh copy and add one brochure."} /></label>
          )}
          {action === "request_changes" && <label className="vm-field"><span>Affected fields <small>comma separated</small></span><input value={requestedFields} onChange={(event) => setRequestedFields(event.target.value)} placeholder="PAN, Address, Brochure" /></label>}
          {selectedChange && isApprove && <div className="vm-note">This will apply every proposed field shown in the diff.</div>}
          <div className="vm-modal-actions">
            <button type="button" className="ad-btn ad-btn-ghost" onClick={() => setAction(null)}>Cancel</button>
            <button type="button" className={`ad-btn ${isApprove ? "ad-btn-approve" : action === "reject" ? "ad-btn-reject" : "ad-btn-warning"}`} onClick={() => selectedChange ? applyChangeDecision(action) : applyVendorDecision(action)}>{isApprove ? "Confirm Approve" : action === "reject" ? "Confirm Reject" : "Send Request"}</button>
          </div>
        </div>
      </div>
    );
  }

  function renderDocPreview() {
    if (!previewDoc) return null;
    return (
      <div className="vm-modal-wrap" style={{ zIndex: 100 }}>
        <div className="vm-modal-backdrop" onClick={() => setPreviewDoc(null)} aria-hidden="true" />
        <div className="vm-modal vm-doc-preview" role="dialog" aria-modal="true" aria-label="Document preview">
          <div className="vm-modal-head">
            <div>
              <h3>{previewDoc.title}</h3>
              <p>{previewDoc.vendor} · {previewDoc.file} · {docLabel(previewDoc.status)}</p>
            </div>
            <button type="button" className="ad-icon-btn" onClick={() => setPreviewDoc(null)} aria-label="Close preview"><X size={18} /></button>
          </div>
          <div className="vm-doc-preview-frame">
            <img src={previewDoc.url} alt={`${previewDoc.title} preview`} />
          </div>
          <div className="vm-modal-actions">
            <a className="ad-btn ad-btn-ghost" href={previewDoc.url} download={previewDoc.file.replace(/\.[^.]+$/, "") + "-preview.svg"}><ExternalLink size={14} /> Download preview</a>
            <button type="button" className="ad-btn ad-btn-approve" onClick={() => setPreviewDoc(null)}>Close</button>
          </div>
        </div>
      </div>
    );
  }

  function renderOverview() {
    const catalog = getCatalog();
    const today = new Date().toISOString().slice(0, 10);
    const subscriptions = loadSubscriptions(vendors);
    const planFor = (record) => catalog.find((p) => p.id === record.planId);
    const isFree = (record) => {
      const plan = planFor(record);
      return Boolean(plan && (plan.badge === "FREE" || Number(plan.price) === 0));
    };
    const valid = (record) => subscriptionStatus(record) === "Active" &&
      (!record.startDate || record.startDate <= today) &&
      (!record.expiryDate || record.expiryDate >= today);
    const registeredIds = new Set(vendors.filter((v) => v.vendorId).map((v) => v.vendorId));
    const paid = (record) => Boolean(planFor(record) && !isFree(record) && record.paymentStatus === "Paid");
    const validPaidIds = new Set(subscriptions.filter((r) => registeredIds.has(r.vendorId) && valid(r) && paid(r)).map((r) => r.vendorId));
    const freeIds = new Set(subscriptions.filter((r) => registeredIds.has(r.vendorId) && valid(r) && isFree(r)).map((r) => r.vendorId));
    const expiredIds = new Set(subscriptions.filter((r) => registeredIds.has(r.vendorId) && paid(r) &&
      subscriptionStatus(r) === "Expired" && !validPaidIds.has(r.vendorId)).map((r) => r.vendorId));
    const newApplications = vendors.filter((v) => ["pending", "under_review"].includes(v.workflowStage));
    const kycPending = vendors.filter((v) => !identityVerified(v) && identityUploaded(v) &&
      ["pan", "aadhaar"].some((key) => ["uploaded", "submitted", "pending", "under_review"].includes(v.documents?.[key]?.status))).length;
    const kycMissing = vendors.filter((v) => !identityUploaded(v)).length;
    const reviewVendorIds = new Set([
      ...vendors.filter((v) => canReview(v.workflowStage)).map((v) => v.vendorId),
      ...vendors.filter((v) => !identityVerified(v) && identityUploaded(v) &&
        ["pan", "aadhaar"].some((key) => ["uploaded", "submitted", "pending", "under_review"].includes(v.documents?.[key]?.status))).map((v) => v.vendorId),
      ...profileChanges.filter((c) => canReview(c.status)).map((c) => c.vendorId),
    ]);
    const needsAction = vendors
      .filter((v) => ["pending", "resubmitted", "request_changes", "under_review"].includes(v.workflowStage))
      .map((v) => ({ vendor: v, missing: getCompletion(v).missing.slice(0, 2), reason: v.requestNotes || (v.documents?.pan?.status === "uploaded" ? "PAN uploaded, needs verification" : "Application waiting for review") }))
      .slice(0, 6);
    const categoryRows = Object.values(vendors.reduce((acc, v) => {
      const key = v.category || "Other";
      acc[key] = acc[key] || { category: key, total: 0, active: 0, pending: 0 };
      acc[key].total += 1;
      if (isLive(v)) acc[key].active += 1;
      if (["pending", "resubmitted", "under_review"].includes(v.workflowStage)) acc[key].pending += 1;
      return acc;
    }, {})).sort((a, b) => b.total - a.total).slice(0, 6);
    const kycRows = [
      ["Identity verified", vendors.filter(identityVerified).length, "is-approved"],
      ["Identity to review", kycPending, "is-pending"],
      ["Identity missing", kycMissing, "is-rejected"],
      ["GST verified", vendors.filter((v) => v.documents?.gst?.status === "verified").length, "is-approved"],
      ["Business proof verified", vendors.filter((v) => v.documents?.businessLicense?.status === "verified").length, "is-approved"],
    ];
    return (
      <>
        <section className="ad-kpi-grid">
          {[
            ["Total vendors", registeredIds.size, Store, "is-plum", "Registered vendor accounts"],
            ["Needs review", reviewVendorIds.size, Clipboard, "is-maroon", newApplications.length + " applications · " + kycPending + " KYC pending"],
            ["Active / live", vendors.filter(isLive).length, BadgeCheck, "is-sage", "Approved and published listings"],
            ["Paid vendors", validPaidIds.size, ShieldCheck, "is-plum", "Valid paid subscriptions"],
            ["Free vendors", vendors.filter((v) => isLive(v) && freeIds.has(v.vendorId)).length, Store, "is-stone", "Live vendors on free plans"],
            ["Expired vendors", expiredIds.size, Pause, "is-maroon", "Paid subscriptions that expired"],
          ].map(([label, value, Icon, tone, note]) => (
            <article className="ad-kpi" key={label}>
              <div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={`ad-kpi-icon ${tone}`}><Icon size={18} /></span></div>
              <p className="ad-kpi-value" style={typeof value === "string" && value.startsWith("₹") ? { fontSize: 28 } : undefined}>{value}</p>
              <p className="ad-kpi-note">{note}</p>
            </article>
          ))}
        </section>

        <div className="ad-grid-2">
          <section className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Needs admin action</h2><p className="ad-panel-sub">Vendors waiting for review or verification.</p></div><span className="ad-badge is-pending">{needsAction.length} items</span></div>
            <div className="ad-review-list">
              {needsAction.length === 0 ? <div className="ad-empty">No pending actions.</div> : needsAction.map(({ vendor, missing, reason }) => (
                <article className="ad-review-item" key={vendor.vendorId}>
                  <div className="ad-review-copy">
                    <p className="ad-vendor-name">{vendor.businessName}</p>
                    <p className="ad-vendor-meta">{reference(vendor)} · {vendor.city}</p>
                    <p className="ad-review-reason">{reason}</p>
                    {missing.length > 0 && <p className="ad-vendor-meta">Missing: {missing.join(", ")}</p>}
                  </div>
                  <button type="button" className="ad-btn ad-btn-ghost" onClick={() => openVendor(vendor.vendorId)}>Review</button>
                </article>
              ))}
            </div>
            <div className="ad-panel-footer"><button type="button" className="ad-text-btn" onClick={() => onNavigate("Approval Center")}>Open approval center <span aria-hidden="true">→</span></button></div>
          </section>

          <section className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">KYC document status</h2><p className="ad-panel-sub">Document verification across vendors.</p></div></div>
            <div style={{ padding: "14px 20px", display: "grid", gap: 10 }}>
              {kycRows.map(([label, value, tone]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: "1px solid #ececea" }}>
                  <span style={{ fontSize: 13, color: "#3f3a39" }}>{label}</span>
                  <span className={`ad-badge ${tone}`}>{value}</span>
                </div>
              ))}
            </div>
            <div className="ad-panel-head" style={{ borderTop: "1px solid #e6e6e2", borderBottom: 0, paddingTop: 14, paddingBottom: 14 }}>
              <div><p className="ad-vendor-name" style={{ fontSize: 13 }}>Profile changes pending</p><p className="ad-panel-sub">Vendor edits waiting for admin decision.</p></div>
              <span className={`ad-badge ${counts.profileChanges ? "is-pending" : "is-approved"}`}>{counts.profileChanges}</span>
            </div>
          </section>
        </div>

        <section className="ad-panel">
          <div className="ad-panel-head"><div><h2 className="ad-panel-title">Category-wise vendor summary</h2><p className="ad-panel-sub">Where vendors are registered and how many are active/pending.</p></div></div>
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>Category</th><th>Total vendors</th><th>Active</th><th>Pending review</th><th>Action</th></tr></thead>
              <tbody>
                {categoryRows.map((row) => (
                  <tr key={row.category}>
                    <td style={{ fontWeight: 600, color: "#2c0b1e" }}>{row.category}</td>
                    <td>{row.total}</td>
                    <td><span className="ad-badge is-approved">{row.active}</span></td>
                    <td><span className={`ad-badge ${row.pending ? "is-pending" : "is-approved"}`}>{row.pending}</span></td>
                    <td style={{ color: "#615555", fontSize: 13 }}>{row.pending ? "Needs review" : "All clear"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {activeSub === "Overview" ? renderOverview() : activeSub === "All Vendors" ? renderAllVendors() : activeSub === "Location Wise Data" ? renderLocationWise() : (
        <>
          {renderKpi()}
          {renderQueueTable()}
        </>
      )}
      {renderDrawer()}
      {renderActionModal()}
      {renderDocPreview()}
    </>
  );
}
