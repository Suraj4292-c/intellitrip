import { motion } from 'framer-motion';
import { Compass, Sparkles, ShieldCheck, Globe2 } from 'lucide-react';

const PILLARS = [
  { icon: Sparkles, title: 'AI-first planning', desc: 'A genuine RAG pipeline grounds every itinerary in real destination and weather data before Gemini writes a single word.' },
  { icon: Globe2, title: 'Built for Indian travel', desc: 'Curated destinations, INR budgeting, UPI payments and Hindi/Marathi support out of the box.' },
  { icon: ShieldCheck, title: 'Honest by design', desc: 'Every mock or development-mode feature is clearly labelled — nothing pretends to be a real booking or payment.' },
];

export default function AboutPage() {
  return (
    <div className="container-page py-20">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-glow">
          <Compass className="h-6 w-6" />
        </span>
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">About IntelliTrip</h1>
        <p className="mt-4 text-slate-500">
          IntelliTrip is an AI-driven travel planning and booking platform built as a full-stack demonstration of retrieval-augmented
          generation, real provider integration patterns, and a production-shaped Indian travel product — from itinerary generation to
          UPI checkout and post-trip expense splitting.
        </p>
      </motion.div>

      <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {PILLARS.map((p) => (
          <div key={p.title} className="card p-6">
            <p.icon className="mb-3 h-6 w-6 text-brand-600" />
            <h3 className="mb-1.5 font-semibold text-slate-900">{p.title}</h3>
            <p className="text-sm text-slate-500">{p.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
