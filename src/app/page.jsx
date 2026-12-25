import Home from "../Page/Home";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";

export const metadata = {
  title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
  description:
    "Full-stack developer in Mashhad building fast, SEO-ready web apps and corporate websites with React, Next.js, Node.js and Express — محمد مهدی صادقی.",
  alternates: { canonical: `${ORIGIN}/` },
  openGraph: {
    title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Full-stack developer in Mashhad building fast, SEO-ready web apps and corporate websites with React, Next.js, Node.js and Express.",
    url: `${ORIGIN}/`,
    images: [`${ORIGIN}/og-preview.png`],
  },
};

export default function HomePage() {
  return <Home />;
}
