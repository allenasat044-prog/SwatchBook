import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';

export function useFavorites() {
  const [ids, setIds] = useState(() => new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase
      .from('favorites')
      .select('template_id')
      .then(({ data }) => {
        setIds(new Set((data ?? []).map((r) => r.template_id)));
        setReady(true);
      });
  }, []);

  const flip = (templateId, on) =>
    setIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(templateId);
      else next.delete(templateId);
      return next;
    });

  const toggle = async (templateId) => {
    const had = ids.has(templateId);
    flip(templateId, !had); // optimistic
    const { error } = had
      ? await supabase.from('favorites').delete().eq('template_id', templateId)
      : await supabase.from('favorites').insert({ template_id: templateId });
    if (error) flip(templateId, had); // put it back
  };

  return { ids, ready, toggle };
}
