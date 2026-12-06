import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="max-w-sm">
        <Brand className="mb-8" />
        <p className="font-display text-7xl font-bold tracking-tight text-accent">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold">That page doesn’t exist</h1>
        <p className="mt-2 text-muted">Check the address, or head back to the library.</p>
        <Link to="/" className="mt-6 inline-block rounded-md bg-accent px-4 py-2.5 font-medium text-accent-ink">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
