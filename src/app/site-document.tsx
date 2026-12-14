import { SpeedInsights } from "@vercel/speed-insights/next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./base.css";
import "./tokens.css";
import "./transitions.css";
import "./zoom.css";
import "./shell.css";
import "./parts.css";
import "./ground.css";
import "./say-hello.css";
import "./calm.css";

// Both faces are self-hosted, so no request goes to Google when a visitor loads a page.
// Passes and panels (docs/design/DESIGN.md "Type"): Newsreader for headings, figures and prose, with its
// optical-size axis; Instrument Sans for interface text. Both variable in weight and given next/font's fallback
// faces, which it sizes from each font's own metrics so a late font moves nothing.
// tokens.css reads them as --serif and --sans; every route, including the Résumé sheet, uses only these two faces.
// Newsreader is the Google latin file instanced to the weights the site sets (300 to 650) and cut to the characters it
// sets, both axes kept, so headings draw as before from a file 40% smaller (#539; scripts/subset-newsreader.sh).
const newsreader = localFont({
  src: "./fonts/newsreader/newsreader-var-latin.woff2",
  weight: "300 650",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "font-family", value: "Newsreader" }],
  variable: "--font-newsreader",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  style: "normal",
  variable: "--font-instrument-sans",
});

// Calm climb prototype, variant 2 (Working sheet): a third face, a mono, for its margin labels and the header's readout
// only. One weight, latin, self-hosted at build like the others; not preloaded, so a page that does not set it (every
// page outside variant 2) never fetches the file.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "400",
  style: "normal",
  preload: false,
  variable: "--font-mono",
});

// Boot script run synchronously in <head> before paint:
// - Sets data-script so header links may wait behind Menu on phones (shell.css); without script they show.
// - Restores remembered theme (elias-theme) and sets data-lights so the theme controller decides when the room changes.
// - On a fresh visit to the homepage with motion (no hash, no return through history, no scroll), sets data-arrive for
//   the opening's arrival (opening.css), lifted after 3 s, once everything has played, or at the first key press.
// - Creates <meta name="theme-color"> matching TOOLBAR_COLOUR (components/site/theme.ts; theme.spec.ts keeps them level)
//   imperatively rather than in JSX so React does not recreate a hoisted meta whose content script has changed.
// Calm climb prototype: `?v=1|2|3` picks a variant, kept in sessionStorage so it follows the visitor between pages;
// `?v=0` or nothing shows the baseline. NEXT_PUBLIC_CALM_V sets the default when no `?v` and nothing stored (Playwright).
const calmDefault = JSON.stringify(process.env.NEXT_PUBLIC_CALM_V ?? "");
// One checkpoint switch, carried the same way: `arrive=0` paints the opening whole (default: its word-by-word arrival;
// variant 1 paints it whole either way, in calm.css). Where I'm headed and Off the clock assemble under every variant.
const calmScript = `const q=new URLSearchParams(location.search);const k=(n)=>{let x=q.get(n);try{if(x===null)x=sessionStorage.getItem('calm-'+n);else sessionStorage.setItem('calm-'+n,x);}catch(_){}return x;};let v=k('v');if(v===null)v=${calmDefault};if(/^[1-3]$/.test(v))r.dataset.v=v;else delete r.dataset.v;const a=k('arrive')!=='0';`;

const siteBootScript = `try{const r=document.documentElement;r.dataset.script='';${calmScript}let s=null;try{s=localStorage.getItem('elias-theme');}catch(_){}if(s==='light'||s==='dark')r.dataset.theme=s;else delete r.dataset.theme;const d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;r.dataset.lights=d?'on':'off';if(a&&location.pathname==='/'&&!location.hash&&!scrollY&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){r.dataset.arrive='';const done=()=>{delete r.dataset.arrive;removeEventListener('keydown',done);};setTimeout(done,3000);addEventListener('keydown',done);}const m=document.createElement('meta');m.name='theme-color';m.content=d?'#0d0d0f':'#eeede9';document.head.appendChild(m);}catch(_){}`;

/**
 * The document every page is drawn in: the shared stylesheets, the two faces and the theme boot script. The root layout
 * and the 404 (global-not-found.tsx, which Next.js renders outside the layout) both use it, so they cannot drift.
 */
export function SiteDocument({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-GB"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${newsreader.variable} ${instrumentSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: siteBootScript }} />
      </head>
      <body>
        {children}
        {/* Field Core Web Vitals from real visitors (Vercel Speed Insights, free tier). No cookies; loads from /_vercel/, after the page. */}
        <SpeedInsights />
      </body>
    </html>
  );
}
