import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { IconBadge } from './ui';

/** The shared card for logging in, registering and verifying. */
export default function AuthPage({ icon = Compass, title, intro, children }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-md p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <IconBadge icon={icon} />
          <h1 className="mt-3 font-display text-2xl font-bold">{title}</h1>
          {intro && <p className="mt-1 break-words text-sm text-slate-500">{intro}</p>}
        </div>
        {children}
      </motion.div>
    </div>
  );
}
