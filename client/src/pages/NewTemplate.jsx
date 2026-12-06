import TemplateForm from '../components/TemplateForm.jsx';

export default function NewTemplate() {
  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-tight">Add a template</h1>
      <p className="mb-8 mt-2 text-muted">Save a design prompt so the whole team can reuse it.</p>
      <TemplateForm />
    </div>
  );
}
