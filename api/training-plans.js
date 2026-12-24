import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data: plans, error } = await supabase
        .from('training_plans')
        .select('*')
        .order('id', { ascending: true });
      if (error) throw error;

      const { data: roles } = await supabase.from('roles').select('*');
      const { data: courses } = await supabase.from('courses').select('*');
      const { data: districts } = await supabase.from('districts').select('*');

      const enriched = (plans || []).map(p => ({
        ...p,
        role_name: roles?.find(r => r.id === p.role_id)?.name || 'Unknown',
        course_name: courses?.find(c => c.id === p.course_id)?.name || 'Unknown',
        district_name: districts?.find(d => d.id === p.district_id)?.name || 'Unknown',
        capacity_warning: p.proposed_seats > p.trainer_capacity * 15 || p.equipment_status === 'Insufficient',
      }));

      return res.status(200).json(enriched);
    }

    if (req.method === 'POST') {
      const { district_id, role_id, course_id, proposed_seats, trainer_capacity, equipment_status, employer_validation_status, evidence_note, planning_period } = req.body;
      const { data, error } = await supabase
        .from('training_plans')
        .insert({ district_id, role_id, course_id, proposed_seats, trainer_capacity, equipment_status, employer_validation_status, evidence_note, planning_period })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      delete updates.role_name;
      delete updates.course_name;
      delete updates.district_name;
      delete updates.capacity_warning;

      const { data, error } = await supabase
        .from('training_plans')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('training_plans').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Training plans API error:', err);
    res.status(500).json({ error: err.message });
  }
}
