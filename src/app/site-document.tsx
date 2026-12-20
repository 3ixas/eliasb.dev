import { SpeedInsights } from "@vercel/speed-insights/next";
import { Instrument_Sans } from "next/font/google";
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
import "./plotter.css";
import "./plotter-stage.css";
import "./lightbox.css";
import "./trial-lens.css";
import "./jar.css";
import "./swing-tags.css";
import "./wind-up-timer.css";
import "./crafted.css";
import "./calm-ground.css";
import "./headed.css";
import "./ending.css";
import { CountVisitor } from "@/components/site/count-visitor";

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

// Boot script run synchronously in <head> before paint:
// - Sets data-script so header links may wait behind Menu on phones (shell.css); without script they show.
// - Restores remembered theme (elias-theme) and sets data-lights so the theme controller decides when the room changes.
// - On a fresh visit to the homepage with motion (no hash, no return through history, no scroll), sets data-arrive for
//   the opening's arrival (opening.css), lifted after 3 s, once everything has played, or at the first key press.
// - Creates <meta name="theme-color"> matching TOOLBAR_COLOUR (components/site/theme.ts; theme.spec.ts keeps them level)
//   imperatively rather than in JSX so React does not recreate a hoisted meta whose content script has changed.
// Calm climb prototype: `?v=1` picks the variant, kept in sessionStorage so it follows the visitor between pages; `?v=0`,
// anything else or nothing shows the baseline. NEXT_PUBLIC_CALM_V sets the default when no `?v` and nothing stored (Playwright).
const calmDefault = JSON.stringify(process.env.NEXT_PUBLIC_CALM_V ?? "");
// One checkpoint switch, carried the same way: `arrive=0` paints the opening whole. Under the variant the opening paints
// whole by default and only the pass swings in (`data-arrive="pass"`); `arrive=1` shows the word-by-word arrival.
// Where I'm headed and Off the clock assemble under every variant.
// Run 45: under the variant `stage=a` (the default) or `stage=b` holds BNP Paribas's sheet on a stage in two pacings;
// `stage=0` is the run before (plotter-stage.ts).
const calmScript = `const q=new URLSearchParams(location.search);const k=(n)=>{let x=q.get(n);try{if(x===null)x=sessionStorage.getItem('calm-'+n);else sessionStorage.setItem('calm-'+n,x);}catch(_){}return x;};let v=k('v');if(v===null)v=${calmDefault};if(v==='1')r.dataset.v=v;else delete r.dataset.v;const w=k('arrive');const a=w!=='0';const ap=v==='1'&&w!=='1'?'pass':'';const st=k('stage');if(v==='1'&&st!=='0')r.dataset.stage=st==='b'?'b':'a';else delete r.dataset.stage;`;

const siteBootScript = `try{const r=document.documentElement;r.dataset.script='';${calmScript}let s=null;try{s=localStorage.getItem('elias-theme');}catch(_){}if(s==='light'||s==='dark')r.dataset.theme=s;else delete r.dataset.theme;const d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;r.dataset.lights=d?'on':'off';if(a&&location.pathname==='/'&&!location.hash&&!scrollY&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){r.dataset.arrive=ap;const done=()=>{delete r.dataset.arrive;removeEventListener('keydown',done);};setTimeout(done,3000);addEventListener('keydown',done);}const m=document.createElement('meta');m.name='theme-color';m.content=d?'#0d0d0f':'#eeede9';document.head.appendChild(m);}catch(_){}`;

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
      className={`${newsreader.variable} ${instrumentSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: siteBootScript }} />
      </head>
      <body>
        {children}
        {/* Field Core Web Vitals from real visitors (Vercel Speed Insights, free tier). No cookies; loads from /_vercel/, after the page. */}
        <SpeedInsights />
        <CountVisitor />
      </body>
    </html>
  );
}
