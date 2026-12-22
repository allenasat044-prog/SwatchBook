import { useEffect, useState } from 'react';
import { checkVideo } from '../lib/video.js';
import PreviewVideo from './PreviewVideo.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ALLOWED_IMAGES, LIMITS, isHttpUrl, parseTags, screenshotUrl } from '../lib/templates.js';
import { buildTree, fetchCategories } from '../lib/categories.js';
import { STARTER_SNIPPET, clearCodeCache } from '../lib/preview.js';

const inputCls =
  'w-full rounded-md border border-rule bg-surface px-3 py-2.5 text-base placeholder:text-muted focus:border-accent';

function Row({ id, label, hint, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

export default function TemplateForm({ template }) {
  const editing = Boolean(template);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: template?.title ?? '',
    category_id: template?.category_id ?? '',
    description: template?.description ?? '',
    prompt: template?.prompt ?? '',
    reference_url: template?.reference_url ?? '',
    tags: (template?.tags ?? []).join(', '),
    code_html: template?.code_html ?? '',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(screenshotUrl(template?.screenshot_path));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [video, setVideo] = useState(null);

  useEffect(() => {
    fetchCategories().then((rows) => setCategories(buildTree(rows))).catch(() => {});
  }, []);

  useEffect(() => () => {
    if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
  }, [preview]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ALLOWED_IMAGES.includes(f.type)) {
      setError('Use a PNG, JPG, WebP or GIF image.');
      return;
    }
    if (f.size > LIMITS.imageBytes) {
      setError('That image is over 5 MB. Use a smaller one.');
      return;
    }
    setError('');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const pickVideo = async (e) => {
    const input = e.target;
    const f = input.files?.[0];
    setVideo(null);
    if (!f) return;
    const problem = await checkVideo(f);
    setError(problem);
    if (problem) input.value = '';
    else setVideo(f);
  };

  const validate = () => {
    const title = form.title.trim();
    if (title.length < LIMITS.title[0] || title.length > LIMITS.title[1]) {
      return `Title needs ${LIMITS.title[0]} to ${LIMITS.title[1]} characters.`;
    }
    if (!form.category_id) return 'Choose a category.';
    if (!form.prompt.trim()) return 'Add the prompt people will copy.';
    if (form.prompt.length > LIMITS.prompt) return 'The prompt is too long (20,000 characters max).';
    if (form.description.length > LIMITS.description) return 'The description is too long (2,000 characters max).';
    if (form.reference_url.trim() && !isHttpUrl(form.reference_url.trim())) {
      return 'The reference link must start with http:// or https://.';
    }
    if (form.code_html.length > LIMITS.code) return 'The code is too long (200,000 characters max).';
    return parseTags(form.tags).error;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    let uploadedPath = null;
    let videoPath = null;
    try {
      if (video) {
        // MOV screen recordings are H.264 underneath, so they are stored as MP4.
        const type = video.type === 'video/webm' ? 'video/webm' : 'video/mp4';
        const path = `${user.id}/${crypto.randomUUID()}.${type.split('/')[1]}`;
        const { error: vidErr } = await supabase.storage
          .from('previews')
          .upload(path, video.slice(0, video.size, type), { contentType: type });
        if (vidErr) throw new Error('Could not upload the video. Check that stage9_video.sql has been run.');
        videoPath = path;
      }

      if (file) {
        const ext = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
        uploadedPath = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('screenshots')
          .upload(uploadedPath, file, { contentType: file.type });
        if (upErr) {
          uploadedPath = null;
          throw new Error('Could not upload the screenshot. Try again or use a smaller image.');
        }
      }

      const row = {
        title: form.title.trim(),
        category_id: form.category_id,
        description: form.description.trim() || null,
        prompt: form.prompt.trim(),
        reference_url: form.reference_url.trim() || null,
        tags: parseTags(form.tags).tags,
        code_html: form.code_html.trim() || null,
      };
      if (uploadedPath) row.screenshot_path = uploadedPath;
      if (videoPath) row.preview_path = videoPath;

      const { error: dbErr } = editing
        ? await supabase.from('templates').update(row).eq('id', template.id)
        : await supabase.from('templates').insert(row);
      if (dbErr) throw new Error('Could not save the template. Check the fields and try again.');

      if (editing && uploadedPath && template.screenshot_path) {
        await supabase.storage.from('screenshots').remove([template.screenshot_path]);
      }
      if (editing && videoPath && template.preview_path) {
        await supabase.storage.from('previews').remove([template.preview_path]);
      }
      if (editing) clearCodeCache(template.id);
      navigate('/templates');
    } catch (err) {
      if (uploadedPath) await supabase.storage.from('screenshots').remove([uploadedPath]);
      if (videoPath) await supabase.storage.from('previews').remove([videoPath]);
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-6">
      <Row id="title" label="Title">
        <input id="title" className={inputCls} value={form.title} onChange={set('title')} maxLength={120} required />
      </Row>

      <Row id="category" label="Category">
        <select id="category" className={inputCls} value={form.category_id} onChange={set('category_id')} required>
          <option value="">Choose a category</option>
          {categories.map((p) =>
            p.children.length === 0 ? (
              <option key={p.id} value={p.id}>{p.name}</option>
            ) : (
              <optgroup key={p.id} label={p.name}>
                <option value={p.id}>{p.name} (general)</option>
                {p.children.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </optgroup>
            )
          )}
        </select>
      </Row>

      <Row id="description" label="Description" hint="Optional. What it looks like and when to use it.">
        <textarea id="description" rows={3} className={inputCls} value={form.description} onChange={set('description')} />
      </Row>

      <Row id="prompt" label="Prompt" hint="The text people copy into Claude or another AI coding tool.">
        <textarea id="prompt" rows={8} className={`${inputCls} font-mono text-sm`} value={form.prompt} onChange={set('prompt')} required />
      </Row>

      <Row id="reference_url" label="Reference link" hint="Optional. The original design, for example on 21st.dev.">
        <input id="reference_url" type="url" className={inputCls} value={form.reference_url} onChange={set('reference_url')} placeholder="https://" />
      </Row>

      <Row id="tags" label="Tags" hint="Optional. Separate with commas, up to 10: dark, glassmorphism, tailwind.">
        <input id="tags" className={inputCls} value={form.tags} onChange={set('tags')} />
      </Row>

      <Row id="screenshot" label="Screenshot" hint="Optional. PNG, JPG, WebP or GIF, up to 5 MB.">
        <input
          id="screenshot"
          type="file"
          accept={ALLOWED_IMAGES.join(',')}
          onChange={pickFile}
          className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-rule file:bg-surface file:px-3 file:py-2 file:text-sm"
        />
        {preview && (
          <img src={preview} alt="Screenshot preview" className="mt-3 max-h-56 rounded-md border border-rule" />
        )}
      </Row>

      <Row id="preview_video" label="Preview video" hint="Optional. A 5 to 6 second screen recording (MP4, MOV or WebM, up to 20 MB). It loops like a GIF.">
        <input
          id="preview_video"
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          onChange={pickVideo}
          className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-rule file:bg-surface file:px-3 file:py-2 file:text-sm"
        />
        {!video && template?.preview_path && (
          <PreviewVideo path={template.preview_path} title="Current preview" className="mt-3 max-h-56 rounded-md" />
        )}
      </Row>

      <Row
        id="code_html"
        label="Code"
        hint="Optional. A full HTML page or a snippet, styled with Tailwind classes. Used by the Playground. To follow themes, add the sb- classes listed on the Themes page."
      >
        <textarea id="code_html" rows={10} className={`${inputCls} font-mono text-sm`} value={form.code_html} onChange={set('code_html')} spellCheck={false} />
        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setForm({ ...form, code_html: STARTER_SNIPPET })}
            disabled={Boolean(form.code_html.trim())}
            className="rounded-md border border-rule px-3 py-1.5 text-sm hover:bg-rule/60 disabled:opacity-50"
          >
            Insert starter snippet
          </button>
        </div>
      </Row>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      <div className="flex items-center gap-3">
        <button disabled={busy} className="rounded-md bg-accent px-5 py-2.5 font-medium text-accent-ink disabled:opacity-60">
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Add template'}
        </button>
        <Link to="/templates" className="rounded-md border border-rule px-5 py-2.5 hover:bg-rule/60">
          Cancel
        </Link>
      </div>
    </form>
  );
}
