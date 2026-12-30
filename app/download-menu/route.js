import { getSettings } from "@/lib/siteData";
import { DEFAULT_MENU_IMAGE, DEFAULT_MENU_PDF } from "@/lib/siteDefaults";

// Short, shareable link for new customers: www.komlaskitchen.com/download-menu
// Sends them to the current menu flyer set in Admin → Settings (?format=pdf for the
// print-ready PDF, available while the built-in flyer is in use).
export const dynamic = "force-dynamic";

export async function GET(request) {
  const settings = await getSettings();
  const image = settings.menuImage || DEFAULT_MENU_IMAGE;
  const wantsPdf = new URL(request.url).searchParams.get("format") === "pdf";
  const target = wantsPdf && image === DEFAULT_MENU_IMAGE ? DEFAULT_MENU_PDF : image;
  return new Response(null, {
    status: 302,
    headers: { Location: new URL(target, request.url).toString(), "Cache-Control": "no-store" },
  });
}
