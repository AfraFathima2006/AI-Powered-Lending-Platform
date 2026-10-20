import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import HowItWorks from "../components/HowItWorks";
import LoanServices from "../components/LoanServices";
import CTA from "../components/CTA";
import Footer from "../components/Footer";

function Home() {
  return (
    <div>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <LoanServices />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

export default Home;