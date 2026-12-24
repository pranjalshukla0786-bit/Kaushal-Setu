import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { data: demandSignals } = await supabase.from('demand_signals').select('*');
    const { data: roles } = await supabase.from('roles').select('*');
    const { data: skills } = await supabase.from('skills').select('*');
    const { data: recommendations } = await supabase.from('recommendations').select('*');
    const { data: districts } = await supabase.from('districts').select('*');
    const { data: courses } = await supabase.from('courses').select('*');

    const totalSignals = demandSignals?.length || 0;
    const totalRoles = roles?.length || 0;
    const totalSkills = skills?.length || 0;

    const gapSkills = demandSignals?.filter(d => d.sample_count > 5) || [];
    const uniqueGapSkills = new Set(gapSkills.map(g => g.skill_id));

    const awaitingReview = recommendations?.filter(
      r => r.status === 'Draft' || r.status === 'Awaiting employer validation'
    ).length || 0;

    const demandBySector = {};
    for (const signal of (demandSignals || [])) {
      const role = roles?.find(r => r.id === signal.role_id);
      if (!role) continue;
      const sector = role.sector || 'Other';
      demandBySector[sector] = (demandBySector[sector] || 0) + signal.sample_count;
    }

    const demandByRole = {};
    for (const signal of (demandSignals || [])) {
      const role = roles?.find(r => r.id === signal.role_id);
      if (!role) continue;
      demandByRole[role.name] = (demandByRole[role.name] || 0) + signal.sample_count;
    }

    const demandByDistrict = {};
    for (const signal of (demandSignals || [])) {
      const district = districts?.find(d => d.id === signal.district_id);
      if (!district) continue;
      demandByDistrict[district.name] = (demandByDistrict[district.name] || 0) + signal.sample_count;
    }

    const recentChanges = [
      { text: 'EV Technician demand signal updated for Vadodara', date: '2026-12-15', type: 'demand' },
      { text: 'Solar PV Installer module flagged for review', date: '2026-12-10', type: 'gap' },
      { text: 'Employer validation received for AI Data Annotator', date: '2026-12-08', type: 'validation' },
      { text: 'Training plan seats adjusted for Bharuch district', date: '2026-12-05', type: 'plan' },
    ];

    return res.status(200).json({
      kpis: {
        totalSignals,
        totalRoles,
        skillsWithGaps: uniqueGapSkills.size,
        awaitingReview,
      },
      demandBySector: Object.entries(demandBySector).map(([name, value]) => ({ name, value })),
      demandByRole: Object.entries(demandByRole).map(([name, value]) => ({ name, value })),
      demandByDistrict: Object.entries(demandByDistrict).map(([name, value]) => ({ name, value })),
      recentChanges,
      seedFreshnessDate: '2026-12-01',
    });
  } catch (err) {
    console.error('Dashboard API error:', err);
    res.status(500).json({ error: err.message });
  }
}
