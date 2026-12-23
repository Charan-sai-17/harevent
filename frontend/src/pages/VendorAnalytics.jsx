import { useId, useMemo, useState } from "react";
import { BarChart3, Calendar, Eye, MessageSquare, MousePointer, TrendingUp } from "lucide-react";
import "./VendorAnalytics.css";

const COLORS = ["#415a77", "#1b263b", "#778da9", "#829389", "#b08a68", "#a7adb7"];
const count = (rows, field) => {
  const groups = new Map();
  rows.forEach((row) => {
    const key = row[field] || "Unknown";
    groups.set(key, (groups.get(key) || 0) + 1);
  });
  return [...groups].sort((a, b) => b[1] - a[1]);
};
const dateKey = (date) => {
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const daysAgo = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return dateKey(d);
};
const money = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;
const percent = (part, total) => total ? (part / total * 100).toFixed(1) + "%" : "—";
const compactGroups = (groups) => groups.length <= 5 ? groups : [...groups.slice(0, 5), ["Other", groups.slice(5).reduce((sum, [, n]) => sum + n, 0)]];

const PALETTES = {
  status: ["#16866a", "#e5a13c", "#647ac3", "#d05c68", "#8b67b5", "#a4aab4"],
  sources: ["#3879c5", "#35a2b5", "#7065c4", "#89a9cb", "#a08acb", "#b7c6d8"],
  cities: ["#dc7654", "#e9a540", "#b95c79", "#d390a6", "#ae865b", "#d4b9a5"],
  types: ["#7356ad", "#a668b2", "#d07896", "#b58acb", "#6175bf", "#b4a4ca"],
};

function Breakdown({ title, subtitle, groups, variant }) {
  const entries = compactGroups(groups);
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  const colors = PALETTES[variant];
  let angle = 0;
  const segments = entries.map(([, n], i) => {
    const start = angle;
    angle += n / total * 100;
    return `${colors[i]} ${start}% ${angle}%`;
  });
  const legend = <ul className="vd-legend">{entries.map(([label, n], i) => <li key={label}>
    <span className="vd-legend-dot" style={{ background: colors[i] }} />
    <span>{label}</span><strong>{n} <small>({percent(n, total)})</small></strong>
  </li>)}</ul>;
  return <section className={`vd-analytics-panel vd-breakdown-${variant}`}>
    <h3>{title}</h3><p className="vd-analytics-muted">{subtitle}</p>
    {!total ? <p className="vd-analytics-empty">No records in this period.</p> :
      variant === "status" ? <div className="vd-breakdown">
        <div className="vd-donut" role="img" aria-label={entries.map(([label, n]) => `${label}: ${n}`).join(", ")} style={{ background: `conic-gradient(${segments.join(", ")})` }}>
          <div><strong>{total}</strong><span>Enquiries</span></div>
        </div>{legend}
      </div> : variant === "sources" ? <div className="vd-source-bars">
        {entries.map(([label, n], i) => <div key={label}>
          <div><span>{label}</span><strong>{percent(n, total)}</strong></div>
          <div className="vd-source-track"><i style={{ width: percent(n, total), background: colors[i] }} /></div>
        </div>)}
      </div> : variant === "cities" ? <div className="vd-city-chart" role="img" aria-label={entries.map(([label, n]) => `${label}: ${n} views`).join(", ")}>
        {entries.map(([label, n], i) => <div key={label} className="vd-city-column">
          <strong>{n}</strong><div className="vd-city-track"><i style={{ height: `${n / Math.max(...entries.map(([, value]) => value)) * 100}%`, background: colors[i] }} /></div>
          <span>{label}</span>
        </div>)}
      </div> : <div className="vd-type-chart">
        <div className="vd-type-strip" role="img" aria-label={entries.map(([label, n]) => `${label}: ${n}`).join(", ")}>
          {entries.map(([label, n], i) => <span key={label} title={label} style={{ flex: n, background: colors[i] }} />)}
        </div>{legend}
      </div>}
  </section>;
}

function ActivityChart({ buckets }) {
  const id = useId().replace(/:/g, "");
  const max = Math.max(1, ...buckets.flatMap((b) => [b.views, b.enquiries]));
  const ceiling = Math.max(2, Math.ceil(max / 2) * 2);
  const width = 720, height = 250, left = 36, top = 18, bottom = 212, right = 20;
  const x = (i) => buckets.length === 1 ? (left + width - right) / 2 : left + i * (width - left - right) / Math.max(1, buckets.length - 1);
  const y = (n) => bottom - n / ceiling * (bottom - top);
  const line = (key) => buckets.map((b, i) => `${i ? "L" : "M"} ${x(i)} ${y(b[key])}`).join(" ");
  const area = (key) => buckets.length > 1 ? `${line(key)} L ${x(buckets.length - 1)} ${bottom} L ${x(0)} ${bottom} Z` : "";
  const labelStep = Math.max(1, Math.ceil(buckets.length / 6));
  return <section className="vd-analytics-panel vd-activity-panel">
    <div className="vd-chart-heading"><div><h3>Activity over time</h3><p className="vd-analytics-muted">Profile views and enquiries received</p></div>
      <div className="vd-chart-key"><span><i style={{ background: "#347fc5" }} />Views</span><span><i style={{ background: "#df8058" }} />Enquiries</span></div>
    </div>
    <div className="vd-chart-scroll"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Activity chart. ${buckets.reduce((s, b) => s + b.views, 0)} views and ${buckets.reduce((s, b) => s + b.enquiries, 0)} enquiries.`} className="vd-activity-chart">
      <defs>
        <linearGradient id={`${id}-views`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#347fc5" stopOpacity=".28" /><stop offset="100%" stopColor="#347fc5" stopOpacity=".02" /></linearGradient>
        <linearGradient id={`${id}-enquiries`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#df8058" stopOpacity=".22" /><stop offset="100%" stopColor="#df8058" stopOpacity=".01" /></linearGradient>
      </defs>
      {[0, .25, .5, .75, 1].map((fraction) => <g key={fraction}><line x1={left} x2={width - right} y1={y(ceiling * fraction)} y2={y(ceiling * fraction)} stroke="#dfe6ed" strokeDasharray={fraction ? "3 5" : undefined} /><text x={left - 8} y={y(ceiling * fraction) + 4} textAnchor="end">{Number((ceiling * fraction).toFixed(1))}</text></g>)}
      {["views", "enquiries"].map((key) => <g key={key}>
        <path d={area(key)} fill={`url(#${id}-${key})`} />
        <path d={line(key)} fill="none" stroke={key === "views" ? "#347fc5" : "#df8058"} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>)}
      {buckets.map((b, i) => <g key={b.key}>
        {["views", "enquiries"].map((key) => <circle key={key} cx={x(i)} cy={y(b[key])} r={buckets.length === 1 ? 5 : 3} fill={key === "views" ? "#347fc5" : "#df8058"} stroke="#fff" strokeWidth="1"><title>{b.key}: {b[key]} {key}</title></circle>)}
        {(i % labelStep === 0 && (i === 0 || i < buckets.length - 2) || i === buckets.length - 1) && <text x={x(i)} y="239" textAnchor="middle">{b.label}</text>}
      </g>)}
    </svg></div>
  </section>;
}

export default function VendorAnalytics({ views, enquiries, bookings, campaigns }) {
  const [range, setRange] = useState("30");
  const [from, setFrom] = useState(() => daysAgo(29));
  const [to, setTo] = useState(() => daysAgo(0));
  const end = range === "custom" ? to : daysAgo(0);
  const begin = range === "custom" ? from : daysAgo(Number(range) - 1);
  const validRange = Boolean(begin && end && begin <= end && end <= daysAgo(0) && (new Date(end) - new Date(begin)) / 86400000 <= 365);
  const within = (date) => validRange && date && date >= begin && date <= end;
  const selectedViews = views.filter((v) => within(v.date));
  const selectedEnquiries = enquiries.filter((e) => within(dateKey(e.receivedAtISO)));
  const selectedBookings = bookings.filter((b) => within(b.eventDate));
  const confirmed = selectedBookings.filter((b) => b.status === "Confirmed").length;
  const accepted = selectedEnquiries.filter((e) => e.status === "Accepted").length;
  const replyMinutes = selectedEnquiries.flatMap((e) => {
    const received = Date.parse(e.receivedAtISO);
    const firstReply = Date.parse(e.replies?.[0]?.timestampISO);
    return Number.isFinite(received) && Number.isFinite(firstReply) && firstReply >= received
      ? [(firstReply - received) / 60000] : [];
  });
  const averageReply = replyMinutes.length
    ? Math.round(replyMinutes.reduce((sum, n) => sum + n, 0) / replyMinutes.length) : null;
  const buckets = useMemo(() => {
    if (!validRange) return [];
    const dates = [];
    const cursor = new Date(`${begin}T12:00:00`);
    const last = new Date(`${end}T12:00:00`);
    while (cursor <= last) {
      dates.push(dateKey(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    const step = Math.max(1, Math.ceil(dates.length / 31));
    const result = [];
    for (let i = 0; i < dates.length; i += step) {
      const group = dates.slice(i, i + step);
      const keys = new Set(group);
      result.push({
        key: group[0], label: new Date(`${group[0]}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        views: views.filter((v) => keys.has(v.date)).length,
        enquiries: enquiries.filter((e) => keys.has(dateKey(e.receivedAtISO))).length,
      });
    }
    return result;
  }, [begin, end, validRange, views, enquiries]);
  const clicks = campaigns.reduce((s, c) => s + Number(c.clicks || 0), 0);
  const impressions = campaigns.reduce((s, c) => s + Number(c.impressions || 0), 0);
  const spent = campaigns.reduce((s, c) => s + Number(c.spent || 0), 0);
  return <div className="vd-analytics">
    <header className="vd-analytics-header">
      <div><p className="vd-analytics-kicker">Growth & Insights</p><h2>Business analytics</h2><p className="vd-analytics-muted">Explore your visibility, enquiries and booking activity.</p></div>
      <div className="vd-analytics-range">
      <div className="vd-analytics-filters" aria-label="Analytics date range">
        {[["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["custom", "Custom"]].map(([id, label]) =>
          <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)}>{label}</button>)}
      </div>
    {range === "custom" && <div className="vd-analytics-dates">
      <label>From <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
      <label>To <input type="date" value={to} min={from} max={daysAgo(0)} onChange={(e) => setTo(e.target.value)} /></label>
    </div>}
      </div>
    </header>
    {!validRange && <p role="status">Choose a valid date range ending today or earlier, up to one year.</p>}
    <div className="vd-analytics-stats">
      {[
        ["Profile views", selectedViews.length, `${new Set(selectedViews.map((v) => v.phone).filter(Boolean)).size} unique visitors`, Eye],
        ["Enquiries", selectedEnquiries.length, `${selectedEnquiries.filter((e) => e.status === "Pending").length} pending`, MessageSquare],
        ["Confirmed bookings", confirmed, "By event date", Calendar],
        ["Enquiry acceptance", percent(accepted, selectedEnquiries.length), "Currently accepted enquiries", TrendingUp],
      ].map(([label, value, sub, Icon]) => <article className="vd-analytics-stat" key={label}>
        <div><span>{label}</span><Icon size={18} /></div><strong>{value}</strong><p>{sub}</p>
      </article>)}
    </div>
    <ActivityChart buckets={buckets} />
    <div className="vd-analytics-grid">
      <Breakdown variant="status" title="Enquiry status" subtitle="Current status of enquiries received in this period" groups={count(selectedEnquiries, "status")} />
      <Breakdown variant="sources" title="Discovery sources" subtitle="Where profile views came from" groups={count(selectedViews, "source")} />
      <Breakdown variant="cities" title="Views by city" subtitle="Cities with the most profile views" groups={count(selectedViews, "city")} />
      <Breakdown variant="types" title="Enquiry types" subtitle="Events customers enquired about" groups={count(selectedEnquiries, "eventType")} />
    </div>
    <section className="vd-analytics-panel">
      <h3>Response time</h3>
      <p className="vd-analytics-muted">{averageReply === null ? "No recorded first reply times for this period." : `Average first reply: ${averageReply} minutes across ${replyMinutes.length} enquiries.`}</p>
    </section>
    <section className="vd-analytics-panel">
      <div className="vd-chart-heading"><div><h3>Booking outcomes</h3><p className="vd-analytics-muted">Bookings by event date in the selected period</p></div><BarChart3 size={18} /></div>
      <div className="vd-outcome-list">{["Confirmed", "Completed", "Cancelled"].map((status) => {
        const n = selectedBookings.filter((b) => b.status === status).length;
        return <div key={status}><span>{status}</span><div className="vd-outcome-track"><i style={{ width: percent(n, selectedBookings.length) === "—" ? "0%" : percent(n, selectedBookings.length) }} /></div><strong>{n}</strong></div>;
      })}</div>
    </section>
    <section className="vd-analytics-panel">
      <div className="vd-chart-heading"><div><h3>Advertising performance</h3><p className="vd-analytics-muted">Campaign totals across all time</p></div><MousePointer size={18} /></div>
      <div className="vd-ad-summary">
        {[["Spend", money(spent)], ["Impressions", impressions.toLocaleString("en-IN")], ["Clicks", clicks.toLocaleString("en-IN")], ["Click rate", percent(clicks, impressions)]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
      </div>
      <div className="vd-campaign-list">{campaigns.length ? campaigns.map((c) => <div key={c.id}>
        <div><strong>{c.name}</strong><p>{c.placement} · {c.status}</p></div>
        <div><strong>{percent(c.clicks, c.impressions)}</strong><p>{c.clicks} clicks · {c.impressions} impressions · {money(c.spent)}</p></div>
      </div>) : <p className="vd-analytics-empty">No campaigns yet.</p>}</div>
    </section>
    <p className="vd-analytics-note">Enquiry dates use recorded receipt times. Booking conversion requires linked enquiry and booking records. Response time uses enquiries with a recorded first reply timestamp.</p>
  </div>;
}
