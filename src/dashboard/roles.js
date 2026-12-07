// Who can open which dashboard tab. The database enforces the same rules (11-roles.sql); this only decides what to show.
export const ROLE_LABEL = {
  admin: "Communications (administrator)", editor: "Website editor", sales: "Sales", care: "Customer care",
  qa: "Quality assurance (QA)", gm: "General manager (view only)", agent: "Sales field agent", staff: "Staff",
};
export const TABS_FOR = {
  admin: ["projects", "news", "quotes", "enquiries", "applications", "calllog", "feedback", "reviews", "professionals", "awards", "media", "alerts", "subscribers", "activity", "scans", "team", "forwards"],
  editor: ["projects", "news", "reviews", "awards", "media", "subscribers", "forwards"],
  sales: ["quotes", "enquiries", "applications", "calllog", "feedback", "reviews", "professionals", "alerts", "activity", "forwards"],
  care: ["calllog", "feedback", "reviews", "forwards"],
  qa: ["feedback", "forwards"],
  gm: ["quotes", "enquiries", "applications", "feedback", "reviews", "professionals", "activity", "scans", "forwards"],
  agent: ["quotes", "enquiries", "forwards"],
};
// "staff" was the first, all-access role before roles existed; keep it working until an administrator gives each person a proper role.
export const tabsFor = role => TABS_FOR[role] || TABS_FOR.admin.filter(t => t !== "team");
export const isReadOnly = role => role === "gm";
