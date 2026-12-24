import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { recommendation_id } = req.query;
      let query = supabase.from('employer_feedback').select('*');
      if (recommendation_id) query = query.eq('recommendation_id', parseInt(recommendation_id));
      query = query.order('created_at', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;

      const { data: recs } = await supabase.from('recommendations').select('*');
      const { data: roles } = await supabase.from('roles').select('*');
      const { data: skills } = await supabase.from('skills').select('*');

      const enriched = (data || []).map(f => {
        const rec = recs?.find(r => r.id === f.recommendation_id);
        return {
          ...f,
          recommendation: rec ? {
            ...rec,
            role_name: roles?.find(r => r.id === rec.role_id)?.name || 'Unknown',
            skill_name: skills?.find(s => s.id === rec.skill_id)?.name || 'Unknown',
          } : null,
        };
      });

      return res.status(200).json(enriched);
    }

    if (req.method === 'POST') {
      const { recommendation_id, employer_type, action, comment } = req.body;
      const { data, error } = await supabase
        .from('employer_feedback')
        .insert({
          recommendation_id,
          employer_type,
          action,
          comment,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (error) throw error;

      if (action === 'Confirm') {
        await supabase.from('recommendations').update({ status: 'Validated' }).eq('id', recommendation_id);
      } else if (action === 'Question') {
        await supabase.from('recommendations').update({ status: 'Needs more evidence' }).eq('id', recommendation_id);
      }

      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, action, comment } = req.body;
      const { data, error } = await supabase
        .from('employer_feedback')
        .update({ action, comment })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Employer feedback API error:', err);
    res.status(500).json({ error: err.message });
  }
}
