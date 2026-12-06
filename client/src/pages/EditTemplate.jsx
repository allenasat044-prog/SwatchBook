import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import TemplateForm from '../components/TemplateForm.jsx';

export default function EditTemplate() {
  const { id } = useParams();
  const { user } = useAuth();
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('templates')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setTemplate(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p className="text-muted" role="status">Loading template…</p>;

  const message = !template
    ? 'That template does not exist, or it was deleted.'
    : template.author_id !== user.id && user.role !== 'admin'
      ? 'You can only edit templates you added.'
      : '';

  if (message) {
    return (
      <div>
        <p>{message}</p>
        <Link to="/templates" className="mt-4 inline-block font-medium text-accent underline">
          Back to templates
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-tight">Edit template</h1>
      <p className="mb-8 mt-2 text-muted">{template.title}</p>
      <TemplateForm key={template.id} template={template} />
    </div>
  );
}
