import AboutPage from "@/components/AboutPage";

export const revalidate = 86400;

export const metadata = {
  title: "About Us | Komla's Kitchen - Chicago African Food",
  description:
    "The story of Komla's Kitchen — authentic Ghanaian family recipes, cooked fresh and delivered across Chicago.",
};

export default async function About() {
  return <AboutPage />;
}
