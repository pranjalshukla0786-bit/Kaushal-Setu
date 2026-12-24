import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { role_id } = req.query;
    let query = supabase.from('career_pathways').select('*');
    if (role_id) query = query.eq('role_id', parseInt(role_id));

    const { data: pathways, error } = await query;
    if (error) throw error;

    const { data: roles } = await supabase.from('roles').select('*');
    const { data: placementAgg } = await supabase.from('placement_aggregates').select('*');
    const { data: courses } = await supabase.from('courses').select('*');
    const { data: districts } = await supabase.from('districts').select('*');

    const enriched = (pathways || []).map(p => {
      const role = roles?.find(r => r.id === p.role_id);
      const placements = placementAgg?.filter(pa => {
        const course = courses?.find(c => c.id === pa.course_id);
        return course && p.suggested_courses?.includes(course.name);
      }) || [];

      return {
        ...p,
        role_name: role?.name || 'Unknown',
        role_sector: role?.sector || 'Unknown',
        role_description: role?.description || '',
        placement_summary: placements.length > 0
          ? `${placements.reduce((s, p) => s + p.placed_count, 0)} of ${placements.reduce((s, p) => s + p.total_graduates, 0)} illustrative sample placements`
          : 'No illustrative placement data available',
      };
    });

    return res.status(200).json(enriched);
  } catch (err) {
    console.error('Career pathways API error:', err);
    res.status(500).json({ error: err.message });
  }
}
