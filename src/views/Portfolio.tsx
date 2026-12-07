"use client";

import Navbar from "@/components/Navbar";
import PortfolioSection from "@/components/PortfolioSection";
import Footer from "@/components/Footer";
import { useReveal } from "@/hooks/use-reveal";

const Portfolio = () => {
  useReveal();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <PortfolioSection />
      </main>
      <Footer />
    </div>
  );
};

export default Portfolio;
