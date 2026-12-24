import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data: recs, error } = await supabase
        .from('recommendations')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;

      const { data: roles } = await supabase.from('roles').select('*');
      const { data: skills } = await supabase.from('skills').select('*');
      const { data: courses } = await supabase.from('courses').select('*');
      const { data: districts } = await supabase.from('districts').select('*');

      const enriched = (recs || []).map(r => ({
        ...r,
        role_name: roles?.find(ro => ro.id === r.role_id)?.name || 'Unknown',
        skill_name: skills?.find(s => s.id === r.skill_id)?.name || 'Unknown',
        course_name: courses?.find(c => c.id === r.course_id)?.name || 'Unknown',
        district_name: districts?.find(d => d.id === r.district_id)?.name || 'Unknown',
      }));

      return res.status(200).json(enriched);
    }

    if (req.method === 'POST') {
      const { role_id, skill_id, course_id, district_id, suggested_change, evidence, source_type, source_date, confidence } = req.body;
      const { data, error } = await supabase
        .from('recommendations')
        .insert({
          role_id, skill_id, course_id, district_id,
          suggested_change, evidence, source_type, source_date, confidence,
          status: 'Draft',
          comments: [],
          created_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, status, suggested_change, evidence, comment } = req.body;
      const updateData = {};
      if (status) updateData.status = status;
      if (suggested_change !== undefined) updateData.suggested_change = suggested_change;
      if (evidence !== undefined) updateData.evidence = evidence;

      if (comment) {
        const { data: existing } = await supabase.from('recommendations').select('comments').eq('id', id).single();
        const comments = existing?.comments || [];
        comments.push({ text: comment, timestamp: new Date().toISOString() });
        updateData.comments = comments;
      }

      const { data, error } = await supabase
        .from('recommendations')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('recommendations').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Recommendations API error:', err);
    res.status(500).json({ error: err.message });
  }
}
