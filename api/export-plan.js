import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { data: plans } = await supabase.from('training_plans').select('*').order('id');
    const { data: roles } = await supabase.from('roles').select('*');
    const { data: courses } = await supabase.from('courses').select('*');
    const { data: districts } = await supabase.from('districts').select('*');

    const header = 'District,Role,Course,Proposed Seats,Trainer Capacity,Equipment Status,Employer Validation,Evidence Note,Planning Period\n';
    const rows = (plans || []).map(p => {
      const district = districts?.find(d => d.id === p.district_id)?.name || '';
      const role = roles?.find(r => r.id === p.role_id)?.name || '';
      const course = courses?.find(c => c.id === p.course_id)?.name || '';
      return `"${district}","${role}","${course}",${p.proposed_seats},${p.trainer_capacity},"${p.equipment_status}","${p.employer_validation_status}","${p.evidence_note}","${p.planning_period}"`;
    }).join('\n');

    const csv = header + rows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=kaushal-setu-training-plan-illustrative.csv');
    return res.status(200).send(csv);
  } catch (err) {
    console.error('Export API error:', err);
    res.status(500).json({ error: err.message });
  }
}
