import Milestone from './Milestone';

/** The shared frame for logging in, registering and verifying. */
export default function AuthPage({ title, intro, children, footer }) {
  return (
    <div className="page max-w-md">
      <Milestone number="0" unit="km" size="md" className="mb-5" />
      <h1>{title}</h1>
      {intro && <p className="mt-2 text-muted">{intro}</p>}
      <div className="mt-6">{children}</div>
      {footer && <p className="mt-6 border-t border-line pt-5">{footer}</p>}
    </div>
  );
}
