/* ============================================================
   GRAPHIONIC INFOTECH — PROJECTS CONFIGURATION
   ============================================================
   Verified compatibility & metadata:
   - sunflowerinnsalina.com : HTTP 500 on origin -> scrollable-screenshot
   - shopbiog.com           : HTTP 200, iframe allowed -> live
   - rapidelectric.in       : HTTP 500 on origin -> scrollable-screenshot
   - fastlanefreedom.com    : HTTP 200, iframe allowed -> live
   - vrsystemandsolution.com: HTTP 200, iframe allowed -> live
   ============================================================ */

export const PROJECTS = [
  {
    id: 'sunflower-inn',
    sortOrder: 1,
    name: 'Sunflower Inn and Suites',
    displayName: 'Sunflower Inn',
    websiteUrl: 'https://sunflowerinnsalina.com/',
    websiteEmbedUrl: 'https://sunflowerinnsalina.com/',
    domain: 'sunflowerinnsalina.com',
    industry: 'Hospitality',
    location: 'Salina, USA',
    description:
      'Guests can explore rooms, check amenities and plan their stay from any device.',
    previewMode: 'scrollable-screenshot',
    desktopScreenshot: '/projects/sunflower.jpg',
    mobileScreenshot: '/projects/sunflower.jpg',
  },
  {
    id: 'bio-g',
    sortOrder: 2,
    name: 'BiO-G',
    displayName: 'BiO-G',
    websiteUrl: 'https://shopbiog.com/',
    websiteEmbedUrl: 'https://shopbiog.com/',
    domain: 'shopbiog.com',
    industry: 'D2C E-Commerce',
    location: null,
    description:
      "Direct-to-consumer online store offering breathable, odor-resistant socks and men's boxer briefs with streamlined product discovery and checkout.",
    previewMode: 'live',
    desktopScreenshot: '/projects/biog.jpg',
    mobileScreenshot: '/projects/biog.jpg',
  },
  {
    id: 'rapid-electric',
    sortOrder: 3,
    name: 'Rapid Electric',
    displayName: 'Rapid Electric',
    websiteUrl: 'https://rapidelectric.in/',
    websiteEmbedUrl: 'https://rapidelectric.in/',
    domain: 'rapidelectric.in',
    industry: 'Electrical E-Commerce',
    location: null,
    description:
      'Online electrical storefront for modular switches, MCBs, plates, and accessories with category browsing, product search, and checkout.',
    previewMode: 'scrollable-screenshot',
    desktopScreenshot: '/projects/rapid-electric.jpg',
    mobileScreenshot: '/projects/rapid-electric.jpg',
  },
  {
    id: 'fastlane-freedom',
    sortOrder: 4,
    name: 'Fastlane Freedom',
    displayName: 'Fastlane Freedom',
    websiteUrl: 'https://fastlanefreedom.com/',
    websiteEmbedUrl: 'https://fastlanefreedom.com/',
    domain: 'fastlanefreedom.com',
    industry: 'Digital Publishing',
    location: null,
    description:
      'Editorial blog and publishing platform covering mindfulness, financial wellbeing, productivity, and inspiration in a clean, distraction-free reading layout.',
    previewMode: 'live',
    desktopScreenshot: '/projects/fastlane.jpg',
    mobileScreenshot: '/projects/fastlane.jpg',
  },
  {
    id: 'vr-system-solution',
    sortOrder: 5,
    name: 'VR System & Solution',
    displayName: 'VR System & Solution',
    websiteUrl: 'https://vrsystemandsolution.com/',
    websiteEmbedUrl: 'https://vrsystemandsolution.com/',
    domain: 'vrsystemandsolution.com',
    industry: 'Security & Surveillance',
    location: 'Surat, India',
    description:
      'Corporate security and surveillance website showcasing CCTV camera installations, access control, and networking services with clear enquiry pathways.',
    previewMode: 'live',
    desktopScreenshot: '/projects/vr-system.jpg',
    mobileScreenshot: '/projects/vr-system.jpg',
  },
].sort((a, b) => a.sortOrder - b.sortOrder);
