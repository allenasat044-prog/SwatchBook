import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import PreviewSection from '../components/PreviewSection.jsx';

export default function PreviewPage() {
  const { id } = useParams();
  const [t, setT] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    supabase
      .from('templates')
      .select('id, title, code_html')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setT(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p className="text-muted" role="status">Loading preview…</p>;

  if (!t || !t.code_html?.trim()) {
    return (
      <div>
        <p>{t ? 'This template has no code to preview yet.' : 'That template does not exist, or it was deleted.'}</p>
        <Link to={t ? `/templates/${id}` : '/templates'} className="mt-4 inline-block font-medium text-accent underline">
          Back
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link to={`/templates/${id}`} className="text-sm text-muted underline">← Back to template</Link>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">{t.title}</h1>
      <PreviewSection code={t.code_html} id={t.id} full />
    </div>
  );
}
