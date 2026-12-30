// Scores a contact-form message for sales / SEO / marketing spam.
// Messages at or over SPAM_THRESHOLD are saved to Admin → Messages → Spam and no
// email is sent; nothing is thrown away, so a real customer can always be rescued.

export const SPAM_THRESHOLD = 5;

// [pattern, points, reason]. Patterns are matched case-insensitively.
const RULES = [
  // SEO / web marketing — the main offenders
  [/\bs\.?e\.?o\b/, 3, "SEO pitch"],
  [/search engine/, 3, "SEO pitch"],
  [/back-?links?|link[- ]?building|guest[- ]?post|domain authority|\bDA\s*\/?\s*PA\b/, 4, "SEO pitch"],
  [/(first|1st|top|front) page (of|on) (google|bing|search)|rank(ing)? (higher|#?1|on google|in google)|google (ranking|first page|maps ranking)/, 4, "SEO pitch"],
  [/(organic|website|web|site) traffic|(increase|boost|drive|get) (more )?(traffic|visitors)/, 3, "Traffic pitch"],
  [/keywords?\b|serp\b|on-?page|off-?page|meta tags?/, 2, "SEO pitch"],
  [/google (my )?business (profile )?(optimi[sz]|listing|ranking)|\bGMB\b|local (seo|citations|listings)|citations?\b/, 3, "Listing pitch"],
  [/digital marketing|marketing (agency|services|team|expert|strategy|campaign)|social media (marketing|management|manager|growth)|\bsmm\b/, 3, "Marketing pitch"],
  [/web ?(site)? (design|development|redesign|developer)|re-?design (your|the) (web)?site|(build|create|develop) (you )?(a |an )?(new )?(website|app|mobile app)|wordpress|shopify (store|expert)|landing page/, 3, "Web design pitch"],
  [/lead generation|generate (more )?(leads|sales|customers)|more (leads|customers|clients|sales) (for|to) your|qualified (leads|appointments)|appointment setting/, 3, "Sales pitch"],
  [/\bppc\b|google ads|facebook ads|meta ads|ad campaigns?|pay[- ]per[- ]click/, 3, "Ads pitch"],
  [/virtual assistant|outsourc|white[- ]label|our (team of )?experts|we are an? (agency|company|team)|i am an? (seo|marketing|digital|web)|freelancer|fiverr|upwork/, 3, "Sales pitch"],
  [/(free|quick|complimentary) (audit|analysis|report|consultation|quote|trial|demo|proposal)|website audit/, 3, "Sales pitch"],
  [/(came|stumbled) across your (web)?site|(checked|checking|looked at|visited|noticed|reviewing) your (web)?site|your website (is|has|isn'?t|could|needs|lacks)|(errors|issues|problems) (on|with) your (web)?site/, 3, "Website pitch"],
  [/grow your (business|brand|sales|restaurant)|take your (business|brand) to the next level|online presence|brand (awareness|visibility)/, 2, "Marketing pitch"],
  [/chat ?bot|ai (agent|assistant|receptionist|tool)|explainer video|video (marketing|production)|(youtube|instagram|tiktok) (views|followers|likes)|(buy|get) (real )?(followers|likes|reviews)/, 3, "Marketing pitch"],
  [/(fake|positive|5[- ]star) reviews? (for|service)|review (management|generation) service/, 3, "Review-selling pitch"],
  [/crypto|bitcoin|forex|nft\b|investment (opportunity|plan)|business (loan|funding)|merchant (services|cash advance)|working capital|credit card processing/, 5, "Finance pitch"],
  [/casino|sports betting|viagra|cialis|\bcbd\b|escort service|weight loss (pill|program)/, 5, "Junk"],
  [/unsubscribe|opt[- ]?out|reply (with )?["']?(stop|no|remove)|not interested\?|to stop (receiving|getting) (these )?(messages|emails)/, 3, "Mass mailing"],
  [/(per|a|\/) ?month|monthly (plan|package|fee)|packages? (start|from)|affordable (price|rate|package)|\$\s?\d+\s?(\/|per)\s?(mo|month|hour)/, 2, "Sales pitch"],
  [/\b(whats ?app|telegram|skype)\b.{0,30}\+?\d[\d\s-]{7,}/, 2, "Off-site contact"],
];

// Words a real customer uses — these pull the score down.
const FOOD_WORDS =
  /\b(order|orders|ordering|tray|trays|jollof|banku|okra|okro|waakye|tilapia|fufu|kenkey|plantain|kelewele|sobolo|chicken|goat|beef|fish|rice|soup|stew|catering|cater|party|event|wedding|funeral|birthday|graduation|delivery|deliver|pickup|pick up|menu|food|meal|plate|plates|dinner|lunch|portion|spicy|pepper|allerg)/g;

const LINK = /(https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(com|net|org|io|co|info|biz|xyz|site|online|top|agency|digital|marketing|in|pk|ru|cn)(\/\S*)?\b/gi;

/**
 * @returns {{ score: number, spam: boolean, reasons: string[] }}
 */
export function scoreMessage({ name = "", email = "", message = "" }, extraWords = []) {
  // Rules look at the message only — a customer named "Seo" must not trip the SEO rule.
  const text = String(message).toLowerCase();
  let score = 0;
  const reasons = new Set();
  const add = (pts, why) => {
    score += pts;
    if (why) reasons.add(why);
  };

  for (const [re, pts, why] of RULES) if (re.test(text)) add(pts, why);

  // Komla's own blocked words / phrases from Admin → Settings.
  for (const w of extraWords) {
    if (w && text.includes(w.toLowerCase())) add(SPAM_THRESHOLD, `Blocked word “${w}”`);
  }

  // Links: real food orders almost never contain them.
  const links = (message.match(LINK) || []).filter((l) => !/komlaskitchen\.com/i.test(l));
  if (links.length) add(Math.min(2 + links.length, 6), links.length > 1 ? `${links.length} links` : "Contains a link");
  if (new RegExp(LINK.source, "i").test(name) || /marketing|agency|digital|solutions\b|services\b|\.com\b/i.test(name)) add(4, "Company/website as name");

  // Mostly non-Latin script (Cyrillic, CJK…) — common in bulk spam.
  const letters = message.replace(/[^\p{L}]/gu, "");
  const latin = letters.replace(/[^\p{Script=Latin}]/gu, "");
  if (letters.length > 20 && latin.length / letters.length < 0.5) add(5, "Foreign-script bulk text");

  // Long, polished pitches with no food talk at all.
  const foodHits = (text.match(FOOD_WORDS) || []).length;
  if (foodHits) score -= Math.min(foodHits, 3);
  else if (message.length > 450) add(1, "Long message with no food talk");

  // Free-mail senders are normal for customers, but role/no-reply addresses are not.
  if (/^(no-?reply|noreply|info|sales|marketing|seo|team|hello|support)@/i.test(email) && !foodHits) add(1, "Marketing-style sender");

  return { score, spam: score >= SPAM_THRESHOLD, reasons: [...reasons] };
}

export const parseBlockedWords = (v) =>
  String(v || "")
    .split(/[,\n]/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3)
    .slice(0, 100);
