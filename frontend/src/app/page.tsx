import Bestsellers from "./components/home/BestSellers";
import Herosection from "./components/home/HeroSection";
import LatestCollection from "./components/home/LatestCollection";
import CuratedCategories from "./components/home/CuratedCategories";
import Shopwithus from "./components/home/ShopWithUs";
import { Frontendlayout } from "./components/layouts/FrontendLayout";

export default function Home() {
  return (
    <Frontendlayout>
      <div className="space-y-16 sm:space-y-24">
        <Herosection />
        <CuratedCategories />
        <LatestCollection />
        <Bestsellers />
        <Shopwithus />
      </div>
    </Frontendlayout>
  );
}
