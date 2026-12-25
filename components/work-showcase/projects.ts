/**
 * Client work shown on /work and /work/[slug]. The words and media are the
 * live site's own; the layout follows the new 13UTOPiA work page.
 */

export interface Film {
  src: string;
  /** Tall phone reel or wide film. */
  wide: boolean;
}

export interface Project {
  title: string;
  slug: string;
  client: string;
  role: string;
  /** What we solved. The first sentence is the need. */
  description: string;
  /** Who they are. */
  about: string;
  /** Founding year, where known. */
  year?: string;
  /** Brand mark, shown whole on its card. */
  logo?: string;
  /** A photograph that can fill a card or the top of the project page. */
  still?: string;
  /** Plays on the card in front of the ring and at the top of the project page. */
  cardVideo?: string;
  cardVideoWide?: boolean;
  /** More films for the project page. */
  films: Film[];
  /** Posts and other pictures for the project page. */
  pictures: string[];
}

const video = (file: string) => `/videos/${encodeURIComponent(file)}`;
const reel = (file: string): Film => ({ src: video(file), wide: false });
const wide = (file: string): Film => ({ src: video(file), wide: true });

export const PROJECTS: Project[] = [
  {
    title: "13 UTOPiA",
    slug: "13-utopia",
    client: "13 UTOPiA",
    role: "Brand / Website / Content / Performance marketing",
    description:
      "Our challenge was to make it easy for potential clients to understand what we do and see how we work. We built the 13 UTOPiA portfolio around individual client stories. Each page shows the problem we were brought in to solve, the work we delivered, and what that looked like in practice.",
    about:
      "Founded by Yash Gandhi, 13 UTOPiA is an Ahmedabad-based creative and digital agency. We build brand identities and websites, produce content, and run performance marketing campaigns for businesses across fashion, hospitality, real estate, and industrial sectors.",
    logo: "/brand/13-utopia-logo.png",
    cardVideo: video("Utopia.mp4"),
    films: [reel("Utopia1.mp4"), reel("Utopia2.mp4")],
    pictures: [],
  },
  {
    title: "TQS Bearings",
    slug: "tqs-bearings",
    client: "TQS Bearings",
    role: "Social media / Performance marketing / Google Business Profile",
    year: "1998",
    description:
      "TQS Bearings needed to make its technical product range easier for industrial buyers to discover and understand. We create social content that shows where different bearings are used, run paid campaigns focused on generating B2B enquiries, and manage the Google Business Profile so buyers can find and contact TQS.",
    about:
      "Founded in Ahmedabad in 1998, TQS Bearings began as a ball bearing specialist. It now supplies industrial bearings, including pillow block, tapered roller and spherical roller bearings, to equipment manufacturers and businesses across India.",
    logo: "/wp-content/uploads/2025/02/TQS.webp",
    cardVideo: video("TQS.mp4"),
    films: [reel("TQS!.mp4"), reel("TQS BALL BEARING.mp4")],
    pictures: [],
  },
  {
    title: "Fujitec Express",
    slug: "fujitec-express",
    client: "Fujitec Express",
    role: "Social media / On-site project shoots",
    year: "2022",
    description:
      "Fujitec Express needed to show prospective clients how its elevators look and work in real buildings. We film projects on-site and turn the footage into reels that show each installation in context. We also manage social media and create posts that explain elevator features and passenger safety in plain language.",
    about:
      "The business began as Express Lifts in Ahmedabad in 1995, founded by Vasant B. Detroja and Bhupat D. Khunt. It incorporated in 2006 and joined Fujitec India in 2022. Today, it manufactures, installs and services elevators and escalators for projects across India.",
    logo: "/wp-content/uploads/2026/05/Fujitec-Expresss-Logo-1.webp",
    cardVideo: video("Fujitec Cinematic Revised.mp4"),
    films: [reel("FUJItech (6).mp4"), reel("fuijtec script reel 2 (2).mp4")],
    pictures: [],
  },
  {
    title: "KaryaUp",
    slug: "karyaup",
    client: "KaryaUp",
    role: "Website development / Social media / Google Business Profile",
    year: "2026",
    description:
      "KaryaUp needed to show growing teams how one platform could connect work spread across separate tools. We built a website that explains practical use cases and lets visitors start a free trial. Through reels and carousels, we show what disconnected work looks like day to day. We also manage KaryaUp’s Google Business Profile so people can find its website and contact details.",
    about:
      "Founded in Ahmedabad in 2026, KaryaUp was built by Yash Gandhi and his team for agencies, startups and growing businesses. The AI-powered platform brings lead management, projects, team communication and workflow automation into one workspace.",
    logo: "/img/logos/karyaup.webp",
    cardVideo: video("Karyaup1.mp4"),
    cardVideoWide: true,
    films: [wide("Karyaup.mp4"), wide("Karyaup2.mp4"), reel("KU.mp4")],
    pictures: [],
  },
  {
    title: "Keshav Clothing",
    slug: "keshav-clothing",
    client: "Keshav Clothing",
    role: "Website development / Social media / Performance marketing",
    description:
      "Keshav Clothing needed to show online shoppers what they’d normally see in person, from the fit of a tee to the texture of its embroidery. We brought those details to Instagram through product reels and the Behind Keshav Clothing series, built a Shopify store with collections and fit guides, and ran paid campaigns to introduce new shoppers to the drops.",
    about:
      "Keshav Clothing is a streetwear label based in Bharuch, Gujarat. It makes statement tees, hoodies and co-ord sets, with collections that range from bold graphic prints and detailed embroidery to pieces that combine both techniques.",
    logo: "/work/kc-logo.webp",
    cardVideo: video("KC.mp4"),
    films: [reel("kc bird.mp4")],
    pictures: ["/work/kc-post-1.webp", "/work/kc-post-2.webp", "/work/kc-post-3.webp"],
  },
  {
    title: "Merasa Restaurant",
    slug: "merasa",
    client: "Merasa Restro & Cafe",
    role: "Social media",
    description:
      "Merasa needed its Instagram to show what a visit feels like, from the food on the table to an evening in the garden. We manage its social media and create reels and posts that pair close-ups of dishes and drinks with outdoor dining and celebration setups, helping guests picture their visit before they book.",
    about:
      "Merasa Restro & Cafe is a vegetarian restaurant in Shela, near South Bopal, Ahmedabad. It serves North Indian and Continental dishes in a garden setting with open-air seating and candlelit gazebos, and hosts private celebrations such as birthdays and anniversaries.",
    logo: "/img/logos/merasa.webp",
    cardVideo: video("Merasa Reel 1.mp4"),
    films: [reel("Merasa.mov"), reel("Merasa Food+emb Reel.mov")],
    pictures: [],
  },
  {
    title: "Tanya’s Dental House",
    slug: "tanyas-dental-house",
    client: "Tanya’s Dental House",
    role: "Website development / Social media / Google Business Profile",
    year: "2023",
    description:
      "Tanya’s Dental House needed to make its treatment options easier for local patients to understand. We manage its social media and create posts and reels that explain topics like wisdom teeth and dentures. We built a website where patients can explore treatments and request an appointment, and manage the clinic’s Google Business Profile so people nearby can find directions and contact the clinic.",
    about:
      "Tanya’s Dental House opened in Shela, Ahmedabad, in 2023 and is led by Dr. Tanya Agarwal. The clinic provides general, restorative and cosmetic dental care, including root canal treatment, braces, veneers, dental implants and dentures.",
    logo: "/wp-content/uploads/2024/09/1.webp",
    cardVideo: video("TDH - Treatment Reel.mp4"),
    films: [reel("TDH - GOOD & BAD TEETH.mp4"), reel("TDH DENTAL IMPLANT.mov")],
    pictures: [],
  },
  {
    title: "Zersey",
    slug: "zersey",
    client: "Zersey",
    role: "Website development / Social media / Performance marketing",
    description:
      "Zersey needed to show shoppers what made its tees stand out in a crowded online market. We manage its social media and use embroidery close-ups and print reveals to show the details behind each design. We built a Shopify storefront around its collections and manage paid campaigns that take shoppers from the featured design to the product page.",
    about:
      "Zersey is an Ahmedabad-based clothing label that makes unisex tees for everyday wear. Its collections range from understated cotton staples to statement pieces featuring embroidery, graphic prints, silk leheriya and jute patchwork.",
    still: "/work/zersey.webp",
    cardVideo: video("zersey (tee reel) (1).mp4"),
    films: [reel("zersey heart tee  (2).mp4")],
    pictures: ["/work/zersey.webp", "/work/zersey-tees.webp"],
  },
  {
    title: "Navkar Tubes & Tools",
    slug: "navkar-tubes-tools",
    client: "Navkar Tubes & Tools",
    role: "Website development / Google Business Profile",
    year: "1995",
    description:
      "Navkar needed to reach industrial buyers searching for specific pipe brands and sizes. We manage its Google Business Profile and built a website where buyers can browse products, check specifications and request a quote. Navkar appeared first in our Google Maps check for “Jindal Pipe dealer in Ahmedabad” on 1 December 2026.",
    about:
      "Founded in Ahmedabad in 1995 by Shripal Shah, Navkar Tubes & Tools is a steel pipe stockist and supplier. Its range includes mild steel seamless and ERW pipes, galvanised pipes, hollow sections and fittings. It supplies buyers across Gujarat and project orders throughout India.",
    logo: "/wp-content/uploads/2024/09/6.webp",
    films: [],
    pictures: [],
  },
  {
    title: "Rashmi Buildcon",
    slug: "rashmi-buildcon",
    client: "Rashmi Buildcon",
    role: "Performance marketing / Lead generation",
    year: "2010",
    description:
      "Rashmi Buildcon needed a way to turn interest in its developments into enquiries its sales team could act on. We manage paid lead-generation campaigns that reach prospective property buyers and give interested people a direct way to share their contact details for follow-up.",
    about:
      "Rashmi Buildcon is an Ahmedabad-based real estate partnership established in 2010, with Dipak Hirpara and Jignesh Hirpara listed as partners. Its developments include Rashmi Growth Hub 2, a commercial and industrial project in Odhav with 303 units across sheds, offices and shops.",
    logo: "/img/logos/rashmi-buildcon.webp",
    still: "/wp-content/uploads/2024/09/building1.webp",
    films: [],
    pictures: [],
  },
  {
    title: "HN Safal",
    slug: "hn-safal",
    client: "HN Safal",
    role: "Website development",
    year: "2010",
    description:
      "HN Safal needed a website that made its property portfolio easy to explore across cities and project types. We built a site where buyers can filter developments by location, property type and construction status, then view project details, download brochures and enquire about pricing or site visits.",
    about:
      "Founded in Ahmedabad in 2010 by Uday Vora and Dhiren Vora, HN Safal develops residential communities, commercial spaces, plotted developments and townships. Its portfolio includes Sky City and Mondeal One in Ahmedabad and Titanium Tech Park in Bengaluru.",
    logo: "/img/logos/hn-safal.webp",
    still: "/wp-content/uploads/2024/09/building1.webp",
    films: [],
    pictures: [],
  },
  {
    title: "AIA Engineering",
    slug: "aia-engineering",
    client: "AIA Engineering",
    role: "3D website / Interactive product explorer / HRMS software development",
    year: "1978",
    description:
      "AIA Engineering needed a way to show industrial customers how its mill components differ by material and application. We built a 3D website for AIA Engineering and Vega Industries with an interactive explorer based on AIA’s CAD models. Visitors can switch between liner materials, see which components are used across mining, cement, quarrying and thermal power, and find relevant services and case studies. We also developed HRMS software for their internal teams.",
    about:
      "AIA Engineering traces its roots to Ahmedabad Induction Alloys, founded by Bhadresh K. Shah in 1978. Based in Ahmedabad, the company designs and manufactures high-chromium grinding media, mill liners and other wear-resistant components for industrial grinding. Its subsidiary Vega Industries supports customers in international markets.",
    cardVideo: video("AIA.mp4"),
    cardVideoWide: true,
    films: [wide("AIA-1.mp4")],
    pictures: [],
  },
];

/** The story opens with what the client needed; the rest is what we did about it. */
export function storyOf({ description }: Project): { need: string; answer: string } {
  const end = description.indexOf(". ") + 1;
  return { need: description.slice(0, end), answer: description.slice(end + 1) };
}
