import ReviewsMarquee from "@/components/ReviewsMarquee";
import Footer from "./Footer";
import Header from "./Header";

const FoodKingLayout = ({ children }) => (
  <>
    <Header />
    {children}
    <ReviewsMarquee />
    <Footer />
  </>
);

export default FoodKingLayout;
