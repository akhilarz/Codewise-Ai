const topics = [
  { pattern: /egress|exit|corridor|stair|door|width|evacuat/i, title: 'Egress review', points: [
    'Identify the jurisdiction, adopted code edition, occupancy classification and any local amendments.',
    'Record occupant loads, the number and arrangement of exits, and the clear widths at each door, corridor and stair.',
    'Check the applicable capacity, accessibility and travel-distance provisions in the adopted text. Document assumptions and exceptions.'
  ] },
  { pattern: /plumb|fixture|toilet|water|drain|sanitary/i, title: 'Plumbing review', points: [
    'Identify the adopted plumbing code, edition, occupancy and calculated occupant load.',
    'List the fixture types, quantities, users served and any shared or accessible facilities.',
    'Compare the schedule with the applicable fixture tables and local amendments. Check supply, drainage and accessibility separately.'
  ] },
  { pattern: /fire|sprinkler|alarm|smoke|fireproof/i, title: 'Fire safety review', points: [
    'Identify the adopted fire and building codes, occupancy, construction type and building height.',
    'Record the fire protection systems, compartmentation and relevant occupant or area information.',
    'Check the applicable provisions and exceptions with the authority having jurisdiction and a qualified fire protection professional.'
  ] },
  { pattern: /electri|circuit|power|voltage|panel/i, title: 'Electrical review', points: [
    'Identify the adopted electrical code and edition, installation type and jurisdiction.',
    'Gather equipment ratings, load information, circuit details and installation conditions.',
    'Have a qualified electrical professional verify the applicable requirements and calculations.'
  ] },
  { pattern: /mechanical|ventilat|hvac|airflow|duct/i, title: 'Mechanical review', points: [
    'Identify the adopted mechanical code, edition, space use and occupancy.',
    'Gather design loads, ventilation rates, equipment schedules and system drawings.',
    'Check applicable tables, exceptions and local amendments with the design professional.'
  ] }
];

export function localAnswer(body, reason = '') {
  const question = String(body.question || '');
  const topic = topics.find(t => t.pattern.test(question));
  const refs = Array.isArray(body.relevantCodes) ? body.relevantCodes.slice(0, 4) : [];
  const points = topic?.points || [
    'Identify the jurisdiction, adopted code edition and local amendments.',
    'Specify the building use, project scope and the exact condition being reviewed.',
    'Locate the relevant provision in the adopted text and record any exceptions or assumptions.'
  ];
  const lines = [
    '**Local research guide**',
    reason || 'This guide uses local topic matching and does not generate a live AI answer.',
    '**' + (topic?.title || 'Review checklist') + '**',
    points.map(p => '- ' + p).join('\n'),
    refs.length ? '**Possible library matches**\n' + refs.map(r => '- ' + String(r.standardName || '') + ' ' + String(r.number || '') + ' — ' + String(r.title || '')).join('\n') + '\n\nThese entries may be incomplete or unverified. Confirm them against the adopted code.' : 'No matching library entries were found. Add the jurisdiction, edition and project details to narrow the search.'
  ];
  return { answer: lines.join('\n\n'), modelUsed: 'Local research guide', groundingSources: [], isThinking: false };
}
