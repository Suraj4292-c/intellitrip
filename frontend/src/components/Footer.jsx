import { Link } from 'react-router-dom';
import { Compass, Github, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-100 bg-white">
      <div className="container-page grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Compass className="h-4 w-4" />
            </span>
            IntelliTrip
          </div>
          <p className="text-sm text-slate-500">AI-driven travel planning and booking, built for the modern Indian traveler.</p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-900">Product</h4>
          <ul className="space-y-2 text-sm text-slate-500">
            <li><Link to="/explore" className="hover:text-brand-600">Explore Destinations</Link></li>
            <li><Link to="/planner" className="hover:text-brand-600">AI Trip Planner</Link></li>
            <li><Link to="/bookings" className="hover:text-brand-600">Bookings</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-900">Company</h4>
          <ul className="space-y-2 text-sm text-slate-500">
            <li><Link to="/about" className="hover:text-brand-600">About IntelliTrip</Link></li>
            <li><a href="#" className="hover:text-brand-600">Careers</a></li>
            <li><a href="#" className="hover:text-brand-600">Privacy Policy</a></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-900">Connect</h4>
          <div className="flex gap-3">
            <a href="#" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-brand-100 hover:text-brand-600">
              <Github className="h-4 w-4" />
            </a>
            <a href="mailto:hello@intellitrip.dev" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-brand-100 hover:text-brand-600">
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} IntelliTrip. Built as an academic full-stack project. Not affiliated with any real booking provider.
      </div>
    </footer>
  );
}
