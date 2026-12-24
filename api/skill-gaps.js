import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { data: signals } = await supabase.from('demand_signals').select('*').order('sample_count', { ascending: false });
    const { data: roles } = await supabase.from('roles').select('*');
    const { data: skills } = await supabase.from('skills').select('*');
    const { data: courses } = await supabase.from('courses').select('*');
    const { data: coverage } = await supabase.from('course_skill_coverage').select('*');
    const { data: mappings } = await supabase.from('nsqf_mappings').select('*');
    const { data: districts } = await supabase.from('districts').select('*');

    const gaps = (signals || []).map(signal => {
      const role = roles?.find(r => r.id === signal.role_id);
      const skill = skills?.find(sk => sk.id === signal.skill_id);
      const district = districts?.find(d => d.id === signal.district_id);
      const skillCoverage = coverage?.filter(c => c.skill_id === signal.skill_id) || [];
      const coverageLevel = skillCoverage.length > 0
        ? skillCoverage.reduce((max, c) => {
            const levels = { 'Full': 3, 'Partial': 2, 'Minimal': 1, 'None': 0 };
            return (levels[c.coverage_level] || 0) > (levels[max] || 0) ? c.coverage_level : max;
          }, 'None')
        : 'None';
      const relatedCourses = skillCoverage.map(c => courses?.find(co => co.id === c.course_id)).filter(Boolean);
      const nsqfMapping = mappings?.find(m => m.skill_id === signal.skill_id);

      const demandStrength = signal.sample_count * (signal.evidence_quality === 'Moderate' ? 1 : signal.evidence_quality === 'Low' ? 0.5 : 1.5);
      const coverageScore = { 'Full': 10, 'Partial': 5, 'Minimal': 2, 'None': 0 }[coverageLevel] || 0;
      const gapScore = Math.round(Math.max(0, demandStrength - coverageScore) * 10) / 10;

      let status;
      if (gapScore >= 8) status = 'Potential gap';
      else if (gapScore >= 4) status = 'Needs review';
      else if (coverageLevel === 'Full' && demandStrength < 5) status = 'Covered';
      else if (signal.evidence_quality === 'Low' && signal.sample_count < 5) status = 'Insufficient evidence';
      else status = 'Covered';

      return {
        id: signal.id,
        role_name: role?.name || 'Unknown',
        role_sector: role?.sector || 'Unknown',
        skill_name: skill?.name || 'Unknown',
        skill_category: skill?.category || 'Unknown',
        district_name: district?.name || 'Unknown',
        sample_demand: signal.sample_count,
        proficiency: signal.proficiency,
        coverage_level: coverageLevel,
        gap_score: gapScore,
        status,
        nsqf_level: nsqfMapping?.nsqf_level || null,
        qualification_name: nsqfMapping?.qualification_name || 'Not mapped',
        related_courses: relatedCourses.map(c => c.name),
        source_type: signal.source_type,
        observation_date: signal.observation_date,
        evidence_quality: signal.evidence_quality,
      };
    });

    return res.status(200).json(gaps);
  } catch (err) {
    console.error('Skill gaps API error:', err);
    res.status(500).json({ error: err.message });
  }
}
