import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { role_id, district_id, skill_id } = req.query;

    let query = supabase.from('demand_signals').select('*');
    if (role_id) query = query.eq('role_id', parseInt(role_id));
    if (district_id) query = query.eq('district_id', parseInt(district_id));
    if (skill_id) query = query.eq('skill_id', parseInt(skill_id));
    query = query.order('sample_count', { ascending: false });

    const { data: signals, error } = await query;
    if (error) throw error;

    const { data: roles } = await supabase.from('roles').select('*');
    const { data: skills } = await supabase.from('skills').select('*');
    const { data: districts } = await supabase.from('districts').select('*');

    const enriched = (signals || []).map(s => ({
      ...s,
      role_name: roles?.find(r => r.id === s.role_id)?.name || 'Unknown',
      role_sector: roles?.find(r => r.id === s.role_id)?.sector || 'Unknown',
      skill_name: skills?.find(sk => sk.id === s.skill_id)?.name || 'Unknown',
      skill_category: skills?.find(sk => sk.id === s.skill_id)?.category || 'Unknown',
      district_name: districts?.find(d => d.id === s.district_id)?.name || 'Unknown',
    }));

    return res.status(200).json(enriched);
  } catch (err) {
    console.error('Demand API error:', err);
    res.status(500).json({ error: err.message });
  }
}
