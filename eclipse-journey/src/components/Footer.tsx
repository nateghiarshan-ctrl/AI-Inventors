import Link from "next/link";
import { Rocket } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-deep-navy border-t border-white/10 py-12">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1">
          <Link href="/" className="flex items-center gap-2 group mb-4">
            <Rocket className="w-5 h-5 text-cyan-400" />
            <span className="font-mono text-xl font-bold tracking-widest text-white">
              ECLIPSE
            </span>
          </Link>
          <p className="text-gray-400 text-sm leading-relaxed">
            The official digital experience for the ECLIPSE Space Exploration Centre.
            Explore the past. Discover the missions. Shape the future.
          </p>
        </div>

        <div>
          <h3 className="font-mono text-white text-lg mb-4">Explore</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Link href="/timeline" className="hover:text-cyan-400 transition-colors">Timeline</Link>
            </li>
            <li>
              <Link href="/missions" className="hover:text-cyan-400 transition-colors">Missions</Link>
            </li>
            <li>
              <Link href="/solar-system" className="hover:text-cyan-400 transition-colors">Solar System</Link>
            </li>
            <li>
              <Link href="/facts" className="hover:text-cyan-400 transition-colors">Space Facts</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-white text-lg mb-4">Visit Us</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Link href="/visit" className="hover:text-cyan-400 transition-colors">Tickets & Booking</Link>
            </li>
            <li>
              <Link href="/visit#hours" className="hover:text-cyan-400 transition-colors">Opening Hours</Link>
            </li>
            <li>
              <Link href="/visit#accessibility" className="hover:text-cyan-400 transition-colors">Accessibility</Link>
            </li>
            <li>
              <Link href="/visit#faq" className="hover:text-cyan-400 transition-colors">FAQ</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-white text-lg mb-4">Newsletter</h3>
          <p className="text-sm text-gray-400 mb-4">
            Subscribe for the latest space discoveries and exhibition news.
          </p>
          <form className="flex">
            <input
              type="email"
              placeholder="Your email"
              className="bg-black/50 border border-white/10 rounded-l-lg px-4 py-2 w-full text-sm text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-r-lg text-sm font-medium transition-colors"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
        <p>&copy; {new Date().getFullYear()} ECLIPSE Space Exploration Centre. All rights reserved.</p>
        <div className="flex gap-4 mt-4 md:mt-0">
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms of Service</Link>
          <Link href="/sources" className="hover:text-white">Data Sources</Link>
        </div>
      </div>
    </footer>
  );
}
