import { useState, useRef, useEffect, useCallback } from "react";

const REP = { name: "Jordan Reeves", initials: "JR", title: "Senior CSM — Enterprise, North America", quarter: "Q1 2026", week: "Week 11 of 13", nrr: 112, grossRetention: 94.2, renewalTarget: 18, renewalsCompleted: 12, arr: 4200000, expansionPipeline: 680000, churnRisk: 3, healthScore: 78, accountsManaged: 42, qbrCompleted: 28, qbrTarget: 36, npsAvg: 62 };

const TABS = ["Renewal queue", "Churn risk", "Growth signals", "Follow-ups"];

const mkAcct = (id, name, company, role, stage, arr, healthScore, signals, message, priority) => ({ id, name, company, role, stage, arr, healthScore, signals, message, priority });
const sig = (label, type) => {
  const m = { churn: { bg: "#FCEBEB", color: "#A32D2D" }, renewal: { bg: "#FAEEDA", color: "#854F0B" }, growth: { bg: "#E1F5EE", color: "#0F6E56" }, usage: { bg: "#E6F1FB", color: "#185FA5" }, support: { bg: "#EEEDFE", color: "#534AB7" }, sentiment: { bg: "#FFF0E6", color: "#9C4D1A" } };
  return { label, ...(m[type] || m.renewal) };
};

const ALL_ACCOUNTS = {
  "Renewal queue": [
    mkAcct(1,"Sarah Chen","Meridian MSP","VP of Operations","Renewal 3/28","$186K",92,[sig("Renewal in 14 days","renewal"),sig("AVD usage up 34% QoQ","usage"),sig("NPS 78 — Promoter","sentiment")],"Hi Sarah — your renewal is coming up on 3/28. Given your team's 34% growth in AVD desktops this quarter, I'd love to walk through our new Nerdio Manager Pro tier — it includes the auto-scaling and cost optimization features your team has been requesting. Can we sync Thursday?","critical"),
    mkAcct(2,"Mike Patterson","CloudFirst Solutions","CEO","Renewal 3/31","$142K",88,[sig("Renewal in 17 days","renewal"),sig("Multi-tenant growth: 8→12 tenants","growth"),sig("Submitted 2 feature requests","support")],"Mike — with CloudFirst growing from 8 to 12 tenants this quarter, your renewal is a great time to look at our MSP licensing. The per-tenant pricing drops significantly at your scale, and the new centralized management console addresses both feature requests your team submitted. Quick call next week?","critical"),
    mkAcct(3,"Lisa Johansson","NorthStar IT Group","Director of Cloud","Renewal 4/12","$98K",85,[sig("Renewal in 29 days","renewal"),sig("Windows 365 adoption started","usage"),sig("QBR completed — positive","sentiment")],"Lisa — great QBR last week! With NorthStar starting to adopt Windows 365 alongside AVD, your renewal is a good moment to consolidate management under Nerdio. We can manage both from a single pane — no extra licensing. Want to review the proposal I'm putting together?","high"),
    mkAcct(4,"Robert Tran","Apex Cloud Services","CTO","Renewal 4/18","$224K",82,[sig("Renewal in 35 days","renewal"),sig("Azure spend managed: $1.2M/mo","usage"),sig("Requested enterprise SLA","support")],"Robert — your team is managing $1.2M/mo in Azure spend through Nerdio, and I know the enterprise SLA has been top of mind. For the renewal, I've put together an Enterprise tier proposal that includes priority support, dedicated CSM, and the SLA terms your procurement team requested. Can we review Friday?","high"),
    mkAcct(5,"Amanda Reiss","TechBridge Partners","Head of Service Delivery","Renewal 4/22","$76K",78,[sig("Renewal in 39 days","renewal"),sig("License utilization at 62%","usage"),sig("2 support tickets open","support")],"Amanda — I noticed your license utilization is at 62%, which means you might be over-provisioned. Before your renewal on 4/22, I'd love to right-size your plan to save ~$18K/yr while adding the automation features your team needs. Let's find 20 minutes this week?","medium"),
    mkAcct(6,"Carlos Gutierrez","Pinnacle Managed IT","VP Engineering","Renewal 5/1","$112K",75,[sig("Renewal in 48 days","renewal"),sig("Cost optimization savings: $340K","growth"),sig("Champion promoted to VP","sentiment")],"Congrats on the promotion, Carlos! With Pinnacle saving $340K in Azure costs through Nerdio this year, I'd love to discuss how we can amplify that at renewal. Our new FinOps dashboard gives your team real-time spend visibility. Quick sync next week?","medium"),
  ],
  "Churn risk": [
    mkAcct(7,"David Park","Horizon Digital","Head of Infrastructure","At risk","$168K",38,[sig("Usage down 45% in 60 days","churn"),sig("3 P1 tickets unresolved","support"),sig("Champion left company","churn")],"David — I wanted to personally reach out about the infrastructure challenges your team has been facing. I see there are 3 priority tickets open, and I've escalated all of them to our engineering team with a target resolution by EOW. I'd also love to introduce you to our new SE who specializes in enterprise deployments. Can we connect tomorrow?","critical"),
    mkAcct(8,"Jennifer Liu","CrestPoint MSP","CEO","At risk","$134K",42,[sig("Evaluating competitor (Citrix)","churn"),sig("Onboarding stalled — 2 months","churn"),sig("NPS dropped 72→31","sentiment")],"Jennifer — I know the onboarding experience hasn't met your expectations, and that's on us. I've assembled a dedicated tiger team to get your remaining 200 desktops migrated within 2 weeks. I'd also like to offer a complimentary optimization session where our architect reviews your entire AVD environment. Can we talk today?","critical"),
    mkAcct(9,"Marcus Webb","Allied Technology","Director of IT","At risk","$92K",45,[sig("No login in 30 days — admin","churn"),sig("Budget review mentioned","churn"),sig("Ticket: performance issues","support")],"Marcus — I noticed your team hasn't been active in the portal lately, and I want to make sure Nerdio is still delivering value. We've shipped significant performance improvements in the latest release that directly address the issues your team flagged. I'd love to give you a walkthrough and hear what's on your mind. Coffee chat this week?","critical"),
    mkAcct(10,"Samantha Price","Vertex Solutions","VP of Cloud Services","Watch","$88K",52,[sig("Usage flat for 3 months","churn"),sig("Contract dispute in billing","support"),sig("Key user deactivated","usage")],"Samantha — I want to address the billing issue head-on. I've worked with our finance team and have a credit ready for the disputed amount. Separately, I'd love to show you the new automation workflows we shipped — they're designed exactly for MSPs at your scale. Want to clear the air and look forward?","high"),
    mkAcct(11,"Brian Kowalski","DataCore IT","CTO","Watch","$64K",55,[sig("Downgraded plan last month","churn"),sig("Azure spend declining","usage")],"Brian — I saw DataCore moved to the Standard plan last month. I want to make sure that was the right fit and you're not missing features that matter. We have a new mid-tier option that keeps the cost optimization engine at a lower price point. Worth a quick comparison?","medium"),
  ],
  "Growth signals": [
    mkAcct(12,"Natalie Huang","Summit Cloud Partners","CEO","Expansion","$198K",94,[sig("Added 340 AVD desktops in Q1","growth"),sig("Hired 2 cloud architects","growth"),sig("Asked about Nerdio for Intune","usage")],"Natalie — Summit's growth this quarter has been incredible. With 340 new desktops and the cloud architect hires, I think it's time to look at Nerdio Manager Enterprise. Also, I'd love to demo Nerdio for Intune — it's purpose-built for the endpoint management use case your team asked about. Lunch meeting next week?","critical"),
    mkAcct(13,"Kevin O'Malley","ProCloud Systems","Head of Sales","Expansion","$156K",90,[sig("Won 6 new MSP clients","growth"),sig("Multi-tenant usage: 15→22 tenants","growth"),sig("Requested partner program info","growth")],"Kevin — congratulations on the 6 new clients! Going from 15 to 22 tenants is exactly where our MSP tiering saves the most. I've modeled out the pricing — you'd save ~$28K/yr on the Enterprise MSP plan while getting the centralized billing portal your team needs. Also looping in our partner team on the co-sell program. Call Wednesday?","critical"),
    mkAcct(14,"Rachel Foster","BlueSky Managed Services","Director of Engineering","Expansion","$118K",87,[sig("Windows 365 pilot starting","growth"),sig("Azure spend up 40% QoQ","usage"),sig("NPS 82 — Promoter","sentiment")],"Rachel — exciting to hear about the Windows 365 pilot! Nerdio is the only platform that manages both AVD and Windows 365 in a single console, and your existing automations will carry right over. With your Azure spend growing 40%, our cost optimization engine should save your clients 20-30%. Demo of the unified experience?","high"),
    mkAcct(15,"Greg Tanaka","Evolve IT Solutions","VP Operations","Upsell","$82K",85,[sig("Auto-scaling requests increasing","usage"),sig("Currently on Standard plan","renewal"),sig("Team growing: 12→18 engineers","growth")],"Greg — your team's scaling fast, and I've noticed the auto-scaling requests are bumping up against Standard plan limits. The Pro tier unlocks intelligent auto-scaling that would reduce your desktop costs by ~25% while handling the peak demand spikes automatically. Quick ROI walkthrough?","high"),
    mkAcct(16,"Diana Reeves","CloudNine MSP","COO","Upsell","$72K",83,[sig("Desktop count doubled in 90 days","growth"),sig("Requesting API access","usage"),sig("Referred 1 new customer","sentiment")],"Diana — first, thank you for the referral! CloudNine doubling its desktop count is a great signal. With the API access you're requesting, the Enterprise plan is the right move — it includes full API, webhooks, and the Terraform provider. I'll send a comparison. Quick call to review?","high"),
    mkAcct(17,"Alex Morrison","Catalyst Cloud","Head of Product","Cross-sell","$94K",80,[sig("No Intune management yet","growth"),sig("500+ endpoints unmanaged","usage"),sig("Attended Nerdio webinar on Intune","usage")],"Alex — loved seeing Catalyst at the Intune webinar. With 500+ endpoints currently unmanaged, Nerdio for Intune could save your team 15+ hours/week on device management. Since you're already on Nerdio Manager, the integration is seamless. Pilot program?","medium"),
  ],
  "Follow-ups": [
    mkAcct(18,"Patricia Walsh","Beacon Cloud","VP of Customer Success","QBR scheduled 3/19","$210K",88,[sig("QBR Wednesday 3/19","renewal"),sig("Expansion discussion pending","growth")],"Patricia — looking forward to our QBR Wednesday. I've prepared the usage report, ROI analysis ($420K in Azure savings this year), and a growth roadmap based on Beacon's H2 plans. Also bringing our product manager to walk through the Q2 release. See you at 10am CT!","critical"),
    mkAcct(19,"Jason Kim","Vertex Cloud Partners","CTO","POC in progress","$0 (prospect)","N/A",[sig("POC week 2 of 3","growth"),sig("Migrating 800 desktops","usage")],"Jason — checking in on week 2 of the POC. Your team has migrated 340 of 800 desktops so far, which is ahead of schedule. I've set up a mid-POC review for Friday with our SE to address the auto-scaling configuration questions. How's the team feeling about it?","high"),
    mkAcct(20,"Emily Rodriguez","Apex Managed Cloud","Director of Operations","Executive sponsor intro","$144K",86,[sig("Requesting executive alignment","growth"),sig("Multi-year deal discussion","renewal")],"Emily — I've confirmed our VP of Customer Success is available for the executive alignment call you requested. She'll share our product roadmap and discuss the multi-year terms. Does Thursday at 2pm work? I'll send a brief agenda ahead of time.","high"),
    mkAcct(21,"Thomas Andersen","Nordic Cloud AS","Head of AVD Practice","Case study follow-up","$96K",84,[sig("Agreed to case study","sentiment"),sig("Speaking at Nerdio conference","growth")],"Thomas — thank you for agreeing to the case study! Our marketing team will reach out to schedule a 30-minute interview. Also excited about your session at NerdioCon — I'll send the speaker brief and coordinate with our events team. Anything you need from me?","medium"),
    mkAcct(22,"Sandra Okafor","PrimeIT Solutions","CEO","Proposal sent","$68K",79,[sig("Sent Enterprise proposal 3/10","renewal"),sig("Awaiting procurement review","renewal")],"Sandra — checking in on the Enterprise proposal I sent Monday. Happy to jump on a call with your procurement team to walk through the licensing model and answer any questions. Would early next week work?","medium"),
  ],
};

const CHAT_RESPONSES = {
  renewals: "Here's your renewal pipeline for the next 45 days:\n\n1. **Sarah Chen** (Meridian MSP) — $186K, renews 3/28. Health 92, NPS 78. **Low risk.** Usage up 34%. Push for Enterprise tier upsell.\n2. **Mike Patterson** (CloudFirst) — $142K, renews 3/31. Health 88. Growing from 8→12 tenants. Good MSP tiering upsell opportunity.\n3. **Lisa Johansson** (NorthStar) — $98K, renews 4/12. Health 85. Just started Windows 365 — position unified management.\n4. **Robert Tran** (Apex Cloud) — $224K, renews 4/18. Health 82. Wants enterprise SLA. **Largest renewal — needs attention.**\n5. **Amanda Reiss** (TechBridge) — $76K, renews 4/22. Health 78. **Under-utilizing** at 62% — right-size to save the renewal.\n6. **Carlos Gutierrez** (Pinnacle) — $112K, renews 5/1. Health 75. Champion promoted, good signal.\n\nTotal at-risk: **$76K** (Amanda). Total pipeline: **$838K**. Recommended focus: Robert's $224K and Amanda's right-sizing conversation.",
  churn: "Your 5 at-risk accounts ranked by urgency:\n\n1. **David Park** (Horizon Digital) — $168K ARR, Health 38. **Critical.** Usage cratered 45%, 3 unresolved P1 tickets, champion left. This is your #1 save priority. Escalate tickets TODAY and get exec sponsor involved.\n2. **Jennifer Liu** (CrestPoint) — $134K ARR, Health 42. **Critical.** Evaluating Citrix, onboarding stalled 2 months. Tiger team needed ASAP.\n3. **Marcus Webb** (Allied Tech) — $92K ARR, Health 45. **Critical.** Admin hasn't logged in 30 days. Budget review = potential non-renewal. Needs immediate re-engagement.\n4. **Samantha Price** (Vertex) — $88K ARR, Health 52. Contract dispute + key user deactivated. Fix billing first, then rebuild relationship.\n5. **Brian Kowalski** (DataCore) — $64K ARR, Health 55. Downgraded last month. Least urgent but needs monitoring.\n\n**Total ARR at risk: $546K.** If you save Horizon and CrestPoint, that's $302K protected. I'd block 2 hours today for calls to David and Jennifer.",
  growth: "Your expansion pipeline is **$680K** — here are the top bets:\n\n1. **Natalie Huang** (Summit Cloud) — $198K base, asking about Intune. 340 new desktops this quarter. Enterprise upsell + Intune cross-sell = **est. $85K expansion.**\n2. **Kevin O'Malley** (ProCloud) — $156K base, grew from 15→22 tenants. Enterprise MSP tier saves him $28K = easy close. **Est. $42K net expansion.**\n3. **Rachel Foster** (BlueSky) — $118K base, Windows 365 pilot. Unified management positioning. **Est. $35K expansion.**\n4. **Greg Tanaka** (Evolve IT) — $82K base, hitting Standard limits. Pro tier auto-scaling unlock. **Est. $28K expansion.**\n5. **Diana Reeves** (CloudNine) — $72K base, desktop count doubled. Enterprise plan for API. **Est. $32K expansion.**\n\n**Combined expansion: ~$222K.** Natalie and Kevin are your fastest closes — both have clear pain points that map to higher tiers.",
  health: "Your portfolio health breakdown (42 accounts):\n\n**Healthy (score 80+):** 28 accounts, $2.8M ARR — 67% of book\n**Watch (score 60-79):** 9 accounts, $890K ARR — 21% of book\n**At risk (score <60):** 5 accounts, $546K ARR — 13% of book\n\n**Key metrics vs target:**\n• NRR: **112%** (target 110%) — you're ahead\n• Gross retention: **94.2%** (target 93%) — healthy\n• QBRs completed: **28/36** (78%) — need to schedule 8 more by end of quarter\n• NPS average: **62** (up from 58 last quarter)\n\n**Biggest risk:** $546K in at-risk accounts. If you lose Horizon Digital ($168K) and CrestPoint ($134K), NRR drops to 105%.\n\n**Biggest opportunity:** Your 6 growth signal accounts represent $222K in expansion. Landing even half closes your NRR target comfortably.",
  fallback: "Based on your current book of business:\n\nYou manage **42 accounts** totaling **$4.2M ARR** with a **112% NRR**. You're tracking ahead of target with 2 weeks left in Q1.\n\n**Priority actions:**\n• 6 renewals due in next 45 days ($838K) — focus on Robert Tran's $224K enterprise renewal\n• 5 at-risk accounts ($546K) — David Park and Jennifer Liu need immediate attention\n• 6 expansion opportunities ($222K pipeline) — Natalie Huang is your fastest close\n• 8 QBRs remaining this quarter — Patricia Walsh's is Wednesday\n\nWant me to drill into renewals, churn risks, expansion plays, or your health metrics?"
};

const NRR_DATA = [
  { month: "Oct", value: 108 }, { month: "Nov", value: 109 }, { month: "Dec", value: 110 },
  { month: "Jan", value: 111 }, { month: "Feb", value: 111.5 }, { month: "Mar", value: 112 },
];

const HEALTH_DIST = [
  { label: "Healthy (80+)", count: 28, color: "#1D9E75" },
  { label: "Watch (60-79)", count: 9, color: "#EF9F27" },
  { label: "At risk (<60)", count: 5, color: "#E24B4A" },
];

function MiniLine({ data, maxH = 55, color = "#1D9E75" }) {
  const mx = Math.max(...data.map(d => d.value));
  const mn = Math.min(...data.map(d => d.value));
  const range = mx - mn || 1;
  const pts = data.map((d, i) => ({ x: (i / (data.length - 1)) * 100, y: maxH - ((d.value - mn) / range) * (maxH - 16) - 8 }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = path + ` L100,${maxH} L0,${maxH} Z`;
  return (
    <svg viewBox={`0 0 100 ${maxH}`} style={{ width: "100%", height: maxH, marginTop: 8 }} preserveAspectRatio="none">
      <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.2" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={area} fill="url(#cg)" />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx={pts[pts.length-1].x} cy={pts[pts.length-1].y} r="2.5" fill={color} />
    </svg>
  );
}

function HealthBadge({ score }) {
  if (score === "N/A") return <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 5, background: "#F1EFE8", color: "#5F5E5A", fontWeight: 600 }}>N/A</span>;
  const c = score >= 80 ? { bg: "#E1F5EE", color: "#0F6E56" } : score >= 60 ? { bg: "#FAEEDA", color: "#854F0B" } : { bg: "#FCEBEB", color: "#A32D2D" };
  return <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 5, background: c.bg, color: c.color, fontWeight: 600, whiteSpace: "nowrap" }}>{score}</span>;
}

function PriorityDot({ priority }) {
  const c = { critical: "#E24B4A", high: "#EF9F27", medium: "#85B7EB", low: "#B4B2A9" };
  return <span style={{ width: 6, height: 6, borderRadius: "50%", background: c[priority] || c.low, display: "inline-block", flexShrink: 0 }} />;
}

export default function CSCockpit() {
  const [activeTab, setActiveTab] = useState("Renewal queue");
  const [editingId, setEditingId] = useState(null);
  const [editedMessages, setEditedMessages] = useState({});
  const [sentIds, setSentIds] = useState(new Set());
  const [skippedIds, setSkippedIds] = useState(new Set());
  const [chatInput, setChatInput] = useState("");
  const [chatMsgs, setChatMsgs] = useState([
    { from: "claude", text: "Good morning, Jordan. Your NRR is at **112%** — ahead of the 110% target with 2 weeks left in Q1." },
    { from: "claude", text: "**3 accounts need immediate attention:** Horizon Digital (health score 38, usage down 45%), CrestPoint MSP (evaluating Citrix), and Allied Technology (admin inactive 30 days). Combined **$394K ARR** at risk." },
    { from: "claude", text: "On the bright side, you have **6 renewals** worth **$838K** in the next 45 days and **$680K** in expansion pipeline. Patricia Walsh's QBR is Wednesday — I've prepared your deck." },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [selectedAcct, setSelectedAcct] = useState(null);
  const [showCompleted, setShowCompleted] = useState(false);
  const [view, setView] = useState("queue");
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMsgs, chatLoading]);

  const allAccounts = Object.values(ALL_ACCOUNTS).flat();
  const accounts = (ALL_ACCOUNTS[activeTab] || []).filter(a => showCompleted || (!sentIds.has(a.id) && !skippedIds.has(a.id)));
  const tabCounts = {};
  TABS.forEach(t => { tabCounts[t] = (ALL_ACCOUNTS[t] || []).filter(a => !sentIds.has(a.id) && !skippedIds.has(a.id)).length; });
  const totalActions = Object.values(tabCounts).reduce((a, b) => a + b, 0);
  const completedToday = sentIds.size + skippedIds.size;

  const handleSend = (id) => { setSentIds(prev => new Set([...prev, id])); setEditingId(null); setSelectedAcct(null); };
  const handleSkip = (id) => { setSkippedIds(prev => new Set([...prev, id])); setSelectedAcct(null); };

  const handleChat = useCallback((text) => {
    const q = text || chatInput;
    if (!q.trim()) return;
    setChatMsgs(prev => [...prev, { from: "user", text: q }]);
    setChatInput("");
    setChatLoading(true);
    setTimeout(() => {
      const ql = q.toLowerCase();
      let reply = CHAT_RESPONSES.fallback;
      if (ql.includes("renewal") || ql.includes("renew")) reply = CHAT_RESPONSES.renewals;
      else if (ql.includes("churn") || ql.includes("risk") || ql.includes("at-risk") || ql.includes("save")) reply = CHAT_RESPONSES.churn;
      else if (ql.includes("growth") || ql.includes("expan") || ql.includes("upsell") || ql.includes("cross")) reply = CHAT_RESPONSES.growth;
      else if (ql.includes("health") || ql.includes("portfolio") || ql.includes("nrr") || ql.includes("metric")) reply = CHAT_RESPONSES.health;
      else {
        const mentionedAcct = allAccounts.find(a => ql.includes(a.name.split(" ")[0].toLowerCase()) || ql.includes(a.company.toLowerCase()));
        if (mentionedAcct) reply = `**${mentionedAcct.name} — ${mentionedAcct.company}**\n\nRole: ${mentionedAcct.role}\nStage: ${mentionedAcct.stage}\nARR: ${mentionedAcct.arr}\nHealth Score: ${mentionedAcct.healthScore}\nSignals: ${mentionedAcct.signals.map(s => s.label).join(", ")}\n\nRecommended action: ${typeof mentionedAcct.healthScore === 'number' && mentionedAcct.healthScore < 60 ? "Immediate intervention — schedule a call today, escalate open tickets, and involve exec sponsor if needed." : typeof mentionedAcct.healthScore === 'number' && mentionedAcct.healthScore < 80 ? "Proactive outreach — address open issues, schedule a check-in, and position value reinforcement." : "Account is healthy — focus on expansion and deepening the relationship. Look for upsell/cross-sell triggers."}`;
      }
      setChatMsgs(prev => [...prev, { from: "claude", text: reply }]);
      setChatLoading(false);
    }, 800 + Math.random() * 600);
  }, [chatInput, allAccounts]);

  const renderText = (text) => text.split("\n").map((line, i) => (
    <span key={i}>{i > 0 && <br />}{line.split("**").map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}</span>
  ));

  const sl = selectedAcct ? allAccounts.find(a => a.id === selectedAcct) : null;
  const slMsg = sl ? (editedMessages[sl.id] || sl.message) : "";

  return (
    <div style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif", background: "#FAFAF8", minHeight: "100vh" }}>
      {/* Top nav */}
      <div style={{ background: "#fff", borderBottom: "1px solid #eee", padding: "0 24px", display: "flex", alignItems: "center", height: 52 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 32 }}>
          <svg width="20" height="20" viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#0078D4"/><text x="4" y="17" fontSize="13" fontWeight="700" fill="#fff">N</text></svg>
          <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: -0.3 }}>Nerdio</span>
          <span style={{ fontSize: 12, color: "#888", marginLeft: 4 }}>CS Cockpit</span>
        </div>
        <div style={{ display: "flex", gap: 2 }}>
          {["queue", "analytics"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ fontSize: 13, padding: "6px 16px", borderRadius: 6, background: view === v ? "#f0efe9" : "transparent", color: view === v ? "#1a1a1a" : "#888", border: "none", cursor: "pointer", fontWeight: view === v ? 500 : 400 }}>
              {v === "queue" ? "Action queue" : "Analytics"}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#E1F5EE", color: "#0F6E56", fontWeight: 500 }}>{totalActions} actions</span>
          <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#FCEBEB", color: "#A32D2D", fontWeight: 500 }}>{REP.churnRisk} at risk</span>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#E6F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 11, color: "#185FA5" }}>JR</div>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Jordan Reeves</span>
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 24px", display: "flex", gap: 16 }}>
        {/* Left column */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Metrics strip */}
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                <div>
                  <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Net Revenue Retention</p>
                  <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{REP.nrr}%</p>
                </div>
                <span style={{ fontSize: 11, color: "#0F6E56", fontWeight: 500 }}>Target 110%</span>
              </div>
              <div style={{ height: 4, borderRadius: 2, background: "#f0efe9", marginTop: 10, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 2, background: "#1D9E75", width: "100%" }} />
              </div>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Gross Retention</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{REP.grossRetention}%</p>
              <p style={{ fontSize: 11, color: "#0F6E56", margin: "6px 0 0" }}>Above 93% target</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Renewals</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{REP.renewalsCompleted}<span style={{ fontSize: 14, fontWeight: 400, color: "#888" }}>/{REP.renewalTarget}</span></p>
              <p style={{ fontSize: 11, color: "#BA7517", margin: "6px 0 0" }}>{REP.renewalTarget - REP.renewalsCompleted} remaining</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Book of Business</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>${(REP.arr / 1000000).toFixed(1)}M</p>
              <p style={{ fontSize: 11, color: "#888", margin: "6px 0 0" }}>{REP.accountsManaged} accounts</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Expansion Pipeline</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>${(REP.expansionPipeline / 1000).toFixed(0)}K</p>
              <p style={{ fontSize: 11, color: "#0F6E56", margin: "6px 0 0" }}>6 opportunities</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 10, padding: "14px 16px", border: "1px solid #eee" }}>
              <p style={{ fontSize: 11, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>QBRs</p>
              <p style={{ fontSize: 26, fontWeight: 600, margin: "4px 0 0", letterSpacing: -0.5 }}>{REP.qbrCompleted}<span style={{ fontSize: 14, fontWeight: 400, color: "#888" }}>/{REP.qbrTarget}</span></p>
              <p style={{ fontSize: 11, color: "#BA7517", margin: "6px 0 0" }}>{REP.qbrTarget - REP.qbrCompleted} to schedule</p>
            </div>
          </div>

          {view === "analytics" ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: "1px solid #eee" }}>
                <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 4px" }}>NRR Trend</p>
                <p style={{ fontSize: 11, color: "#888", margin: "0 0 4px" }}>Monthly net revenue retention (%)</p>
                <MiniLine data={NRR_DATA} maxH={120} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                  {NRR_DATA.map((d,i) => <span key={i} style={{ fontSize: 9, color: "#888" }}>{d.month}</span>)}
                </div>
              </div>
              <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: "1px solid #eee" }}>
                <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 12px" }}>Portfolio Health Distribution</p>
                {HEALTH_DIST.map((h, i) => (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: h.color, display: "inline-block" }} />
                        <span>{h.label}</span>
                      </div>
                      <span style={{ fontWeight: 500 }}>{h.count} <span style={{ color: "#888", fontWeight: 400 }}>({Math.round(h.count / 42 * 100)}%)</span></span>
                    </div>
                    <div style={{ height: 6, background: "#f0efe9", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", background: h.color, borderRadius: 3, width: `${(h.count / 42) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: "1px solid #eee" }}>
                <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 12px" }}>Renewal Pipeline (Next 60 Days)</p>
                {[
                  { name: "Sarah Chen — Meridian MSP", arr: "$186K", date: "3/28", health: 92 },
                  { name: "Mike Patterson — CloudFirst", arr: "$142K", date: "3/31", health: 88 },
                  { name: "Robert Tran — Apex Cloud", arr: "$224K", date: "4/18", health: 82 },
                  { name: "Lisa Johansson — NorthStar", arr: "$98K", date: "4/12", health: 85 },
                  { name: "Amanda Reiss — TechBridge", arr: "$76K", date: "4/22", health: 78 },
                  { name: "Carlos Gutierrez — Pinnacle", arr: "$112K", date: "5/1", health: 75 },
                ].map((r, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: i < 5 ? "1px solid #f5f5f2" : "none" }}>
                    <div>
                      <p style={{ fontSize: 12, margin: 0 }}>{r.name}</p>
                      <p style={{ fontSize: 10, color: "#888", margin: 0 }}>{r.arr} · Due {r.date}</p>
                    </div>
                    <HealthBadge score={r.health} />
                  </div>
                ))}
              </div>
              <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: "1px solid #eee" }}>
                <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 12px" }}>Churn Risk Summary</p>
                {[
                  { name: "Horizon Digital", arr: "$168K", health: 38, reason: "Usage -45%, P1 tickets" },
                  { name: "CrestPoint MSP", arr: "$134K", health: 42, reason: "Evaluating Citrix" },
                  { name: "Allied Technology", arr: "$92K", health: 45, reason: "Admin inactive 30d" },
                  { name: "Vertex Solutions", arr: "$88K", health: 52, reason: "Billing dispute" },
                  { name: "DataCore IT", arr: "$64K", health: 55, reason: "Downgraded plan" },
                ].map((r, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", borderBottom: i < 4 ? "1px solid #f5f5f2" : "none" }}>
                    <div>
                      <p style={{ fontSize: 12, margin: 0 }}>{r.name}</p>
                      <p style={{ fontSize: 10, color: "#A32D2D", margin: 0 }}>{r.arr} · {r.reason}</p>
                    </div>
                    <HealthBadge score={r.health} />
                  </div>
                ))}
                <div style={{ marginTop: 12, padding: "8px 12px", background: "#FCEBEB", borderRadius: 6 }}>
                  <p style={{ fontSize: 11, color: "#A32D2D", fontWeight: 500, margin: 0 }}>Total ARR at risk: $546K</p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ display: "flex", gap: 4, flex: 1, flexWrap: "wrap" }}>
                  {TABS.map(t => (
                    <button key={t} onClick={() => { setActiveTab(t); setSelectedAcct(null); }} style={{ fontSize: 12, padding: "5px 14px", borderRadius: 6, background: activeTab === t ? "#1a1a1a" : "#fff", color: activeTab === t ? "#fff" : "#666", border: activeTab === t ? "none" : "1px solid #e0e0e0", cursor: "pointer", fontWeight: activeTab === t ? 500 : 400 }}>
                      {t} <span style={{ opacity: 0.7 }}>({tabCounts[t]})</span>
                    </button>
                  ))}
                </div>
                {completedToday > 0 && (
                  <button onClick={() => setShowCompleted(!showCompleted)} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 5, background: showCompleted ? "#f0efe9" : "transparent", color: "#888", border: "1px solid #e0e0e0", cursor: "pointer" }}>
                    {showCompleted ? "Hide" : "Show"} completed ({completedToday})
                  </button>
                )}
              </div>

              {/* Split: list + detail */}
              <div style={{ display: "grid", gridTemplateColumns: sl ? "1fr 1.1fr" : "1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 520, overflowY: "auto", paddingRight: 4 }}>
                  {accounts.length === 0 && <div style={{ padding: 40, textAlign: "center", color: "#888", fontSize: 13 }}>All caught up in this queue!</div>}
                  {accounts.map(acct => {
                    const isSent = sentIds.has(acct.id);
                    const isSkipped = skippedIds.has(acct.id);
                    const isSelected = selectedAcct === acct.id;
                    const healthNum = typeof acct.healthScore === 'number' ? acct.healthScore : 50;
                    return (
                      <div key={acct.id} onClick={() => !isSent && !isSkipped && setSelectedAcct(isSelected ? null : acct.id)} style={{ background: isSelected ? "#f7f6f3" : "#fff", border: `1px solid ${isSelected ? "#ccc" : "#eee"}`, borderLeft: `3px solid ${healthNum >= 80 ? "#1D9E75" : healthNum >= 60 ? "#EF9F27" : "#E24B4A"}`, borderRadius: 8, padding: "10px 12px", cursor: isSent || isSkipped ? "default" : "pointer", opacity: isSent || isSkipped ? 0.45 : 1, transition: "all 0.15s" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <PriorityDot priority={acct.priority} />
                          <span style={{ fontWeight: 500, fontSize: 13, flex: 1 }}>{acct.name}</span>
                          <HealthBadge score={acct.healthScore} />
                        </div>
                        <p style={{ fontSize: 11, color: "#888", margin: "3px 0 0 12px" }}>{acct.company} · {acct.role} · {acct.arr}</p>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 5, marginLeft: 12 }}>
                          {acct.signals.slice(0, 2).map((sg, i) => (
                            <span key={i} style={{ fontSize: 9, padding: "1px 6px", borderRadius: 4, background: sg.bg, color: sg.color }}>{sg.label}</span>
                          ))}
                          {acct.signals.length > 2 && <span style={{ fontSize: 9, color: "#888" }}>+{acct.signals.length - 2}</span>}
                        </div>
                        {(isSent || isSkipped) && <p style={{ fontSize: 10, color: isSent ? "#0F6E56" : "#888", margin: "4px 0 0 12px", fontWeight: 500 }}>{isSent ? "Sent" : "Skipped"}</p>}
                      </div>
                    );
                  })}
                </div>

                {sl && (
                  <div style={{ background: "#fff", border: "1px solid #eee", borderRadius: 10, padding: 20, maxHeight: 520, overflowY: "auto" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 12 }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#E6F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 12, color: "#185FA5" }}>{sl.name.split(" ").map(n => n[0]).join("")}</div>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: 15, margin: 0 }}>{sl.name}</p>
                            <p style={{ fontSize: 12, color: "#888", margin: "1px 0 0" }}>{sl.role}</p>
                          </div>
                        </div>
                      </div>
                      <HealthBadge score={sl.healthScore} />
                    </div>
                    <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                      <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 5, background: "#f0efe9", color: "#555" }}>{sl.company}</span>
                      <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 5, background: "#f0efe9", color: "#555" }}>{sl.stage}</span>
                      <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 5, background: "#f0efe9", color: "#555" }}>{sl.arr} ARR</span>
                    </div>

                    <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Signals</p>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 16 }}>
                      {sl.signals.map((sg, i) => (
                        <span key={i} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 5, background: sg.bg, color: sg.color }}>{sg.label}</span>
                      ))}
                    </div>

                    <p style={{ fontSize: 11, color: "#888", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 500 }}>Suggested message</p>
                    <div style={{ background: "#FAFAF8", borderRadius: 8, padding: 14, marginBottom: 14, border: "1px solid #f0efe9" }}>
                      {editingId === sl.id ? (
                        <textarea value={slMsg} onChange={e => setEditedMessages({ ...editedMessages, [sl.id]: e.target.value })} style={{ width: "100%", fontSize: 13, lineHeight: 1.6, border: "1px solid #ccc", borderRadius: 6, padding: 10, minHeight: 100, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }} />
                      ) : (
                        <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>{slMsg}</p>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button onClick={() => handleSend(sl.id)} style={{ fontSize: 12, padding: "8px 20px", borderRadius: 6, background: "#1a1a1a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500 }}>Send via email</button>
                      {editingId === sl.id ? (
                        <button onClick={() => setEditingId(null)} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#0F6E56", border: "1px solid #0F6E56", cursor: "pointer" }}>Save</button>
                      ) : (
                        <button onClick={() => { setEditingId(sl.id); if (!editedMessages[sl.id]) setEditedMessages({ ...editedMessages, [sl.id]: sl.message }); }} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#666", border: "1px solid #ddd", cursor: "pointer" }}>Edit message</button>
                      )}
                      <button onClick={() => handleSkip(sl.id)} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#888", border: "1px solid #ddd", cursor: "pointer" }}>Skip</button>
                      <button onClick={() => handleChat(`Tell me more about ${sl.name} at ${sl.company}`)} style={{ fontSize: 12, padding: "8px 16px", borderRadius: 6, background: "transparent", color: "#185FA5", border: "1px solid #85B7EB", cursor: "pointer" }}>Ask Claude</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right: Claude chat */}
        <div style={{ width: 340, flexShrink: 0, background: "#fff", border: "1px solid #eee", borderRadius: 12, display: "flex", flexDirection: "column", overflow: "hidden", height: "calc(100vh - 100px)", position: "sticky", top: 16 }}>
          <div style={{ padding: "10px 16px", borderBottom: "1px solid #eee", display: "flex", alignItems: "center", gap: 8, background: "#FAFAF8" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#D4A574", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="#fff"/></svg>
            </div>
            <span style={{ fontWeight: 600, fontSize: 13 }}>Claude</span>
            <span style={{ fontSize: 11, color: "#888" }}>CS copilot</span>
          </div>

          <div style={{ flex: 1, padding: 14, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
            {chatMsgs.map((m, i) => (
              <div key={i} style={{ alignSelf: m.from === "user" ? "flex-end" : "flex-start", maxWidth: "92%", background: m.from === "user" ? "#E6F1FB" : "#FAFAF8", borderRadius: m.from === "user" ? "10px 10px 2px 10px" : "10px 10px 10px 2px", padding: "10px 14px", border: m.from === "user" ? "none" : "1px solid #f0efe9" }}>
                <p style={{ fontSize: 12, lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap" }}>{renderText(m.text)}</p>
              </div>
            ))}
            {chatLoading && (
              <div style={{ alignSelf: "flex-start", background: "#FAFAF8", borderRadius: "10px 10px 10px 2px", padding: "10px 14px", border: "1px solid #f0efe9" }}>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#ccc", animation: `pulse 1s ${i * 0.2}s infinite` }} />)}
                </div>
                <style>{`@keyframes pulse { 0%,100% { opacity:0.3 } 50% { opacity:1 } }`}</style>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div style={{ padding: "10px 14px", borderTop: "1px solid #eee", background: "#FAFAF8" }}>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
              {["Renewal pipeline", "Churn risks", "Growth opportunities", "Portfolio health"].map((sg, i) => (
                <button key={i} onClick={() => handleChat(sg)} style={{ fontSize: 10, padding: "4px 8px", borderRadius: 5, background: "#fff", color: "#666", border: "1px solid #e0e0e0", cursor: "pointer" }}>{sg}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChat()} placeholder="Ask about your accounts..." style={{ flex: 1, fontSize: 12, padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", outline: "none", background: "#fff" }} />
              <button onClick={() => handleChat()} style={{ fontSize: 12, padding: "8px 14px", borderRadius: 8, background: "#1a1a1a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500 }}>Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
