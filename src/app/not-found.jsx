import NotFound from "../Page/NotFound";

export const metadata = {
  title: "404 - Page Not Found | Mohammad Mehdi Sadeghi",
  description:
    "The page you are looking for does not exist on Mohammad Mehdi Sadeghi's portfolio.",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return <NotFound />;
}
