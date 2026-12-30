import HomePage from "@/components/HomePage";

// Re-render at most once a day so new Google reviews appear without a redeploy.
export const revalidate = 86400;

export default async function Home() {
  return <HomePage />;
}
