export const demo = "https://api.thejobsapi.com/v1/demo/jobs?limit=100";
export function source(id) {
  id = id.trim();
  if (!id) return demo;
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))
    throw Error(
      "Enter a public board ID, or leave it blank for the daily sample.",
    );
  return "https://thejobsapi.com/api/job-boards/" + id;
}
const clean = (s) =>
  typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]+/g, " ").trim() : "";
export function normalize(j) {
  if (
    !j ||
    (j.status && j.status !== "active") ||
    j.expired_at ||
    Date.parse(j.valid_through || j.expires) <= Date.now()
  )
    return;
  let link;
  try {
    link = new URL(j.url);
  } catch {
    return;
  }
  const title = clean(j.title),
    company = clean(j.organization || j.company);
  if (
    !title ||
    !company ||
    link.protocol !== "https:" ||
    link.username ||
    link.password
  )
    return;
  const places = (Array.isArray(j.locations) ? j.locations : [])
    .map((l) => clean(typeof l === "string" ? l : l?.label || l?.city))
    .filter(Boolean);
  const remote =
    j.remote === true ||
    String(j.work || j.work_arrangement).toLowerCase() === "remote";
  return {
    title,
    company,
    url: link.href,
    places,
    remote,
    place: [
      ...places,
      remote && !places.some((x) => /^remote$/i.test(x)) ? "Remote" : "",
    ]
      .filter(Boolean)
      .join(" · "),
    pay:
      clean(j.pay || j.salary?.text).length <= 70
        ? clean(j.pay || j.salary?.text)
        : "",
  };
}
export async function get(url) {
  const res = await fetch(url, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(15000),
  });
  if (res.status === 204) throw Error("This board is switched off.");
  if (!res.ok) throw Error("Check your board ID or try again later.");
  return res.json();
}
export async function load(id = "", request = get) {
  const base = source(id),
    jobs = new Map(),
    seen = new Set();
  let url = base;
  while (url && !seen.has(url)) {
    seen.add(url);
    const data = await request(url);
    if (!Array.isArray(data?.jobs)) throw Error("Could not read job listings.");
    for (const raw of data.jobs) {
      const j = normalize(raw);
      if (j) jobs.set(j.url, j);
    }
    url =
      base === demo && data.next_cursor && seen.size < 5
        ? demo + "&cursor=" + encodeURIComponent(data.next_cursor)
        : null;
  }
  return [...jobs.values()];
}
export const matches = (j, q, city, remote) =>
  (!remote || j.remote) &&
  j.place.toLowerCase().includes(city.trim().toLowerCase()) &&
  q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((term) => (j.title + " " + j.company).toLowerCase().includes(term));
export const info = (j) =>
  [j.company, j.place, j.pay].filter(Boolean).join(" · ");
export const plain = (j) => [j.title, info(j), j.url].join("\n");
const escape = (s) => s.replace(/[\\`*_{}[\]()<>#+.!|~-]/g, "\\$&");
export const markdown = (j) =>
  "[" + escape(j.title) + "](<" + j.url + ">) — " + escape(info(j));
