import { InquiryProvider } from './context/Inquiry';
import SmoothScroll from './context/SmoothScroll';
import AnnouncementBar from './components/AnnouncementBar';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ServicesSection from './components/ServicesSection';
import TechnologyMarquee from './components/TechnologyMarquee';
import About from './components/About';
import Stats from './components/Stats';
import EngagementModels from './components/EngagementModels';
import Projects from './components/Projects';
import WhyGraphionic from './components/WhyGraphionic';
import Reviews from './components/Reviews';
import Faq from './components/Faq';
import FinalCta from './components/FinalCta';
import Footer from './components/Footer';
import InquiryForm from './components/InquiryForm';
import WhatsAppFab from './components/WhatsAppFab';
import NotFound from './components/NotFound';

const isHomePath =
  typeof window === 'undefined' ||
  window.location.pathname === '/' ||
  window.location.pathname === '';

export default function App() {
  if (!isHomePath) {
    return (
      <InquiryProvider>
        <div className="page">
          <NotFound />
          <WhatsAppFab />
        </div>
      </InquiryProvider>
    );
  }

  return (
    <InquiryProvider>
      <SmoothScroll>
        <AnnouncementBar />
        <div className="page">
          <Navbar />
          <main>
            {/* 1 */} <Hero />
            <TechnologyMarquee />
            {/* 2 */} <Stats />
            {/* 3 */} <ServicesSection />
            {/* 4 */} <Projects />
            {/* 5 */} <WhyGraphionic />
            {/* 6 */} <About />
            {/* 7 */} <EngagementModels />
            {/* 8 */} <Reviews />
            {/* 10 */} <Faq />
            {/* 11 */} <FinalCta />
          </main>
          {/* 13 */}
          <Footer />
          {/* 12 — modal, mounted last */}
          <InquiryForm />
          {/* 14 — always-on WhatsApp CTA */}
          <WhatsAppFab />
        </div>
      </SmoothScroll>
    </InquiryProvider>
  );
}
