import { CodeStandard } from '../types';

export const PRELOADED_STANDARDS: CodeStandard[] = [
  {
    id: 'sbc-801',
    name: 'SBC 801',
    fullName: 'Saudi Building Code - Fire Protection',
    description: 'Requirements for fire-safe design, detection, alarm systems, and emergency evacuation protocols across Saudi Arabia.',
    category: 'Fire Safety',
    country: 'Saudi Arabia',
    sections: [
      {
        id: 'sbc-801-sec-10-4-1',
        standardId: 'sbc-801',
        standardName: 'SBC 801',
        number: 'SBC 801 Section 10.4.1',
        title: 'Minimum Corridor Width for Evacuation',
        content: 'The minimum width of corridors used for emergency egress in residential buildings (Occupancy Group R) shall not be less than 1100 mm. For buildings exceeding 4 stories or with occupancy loads greater than 100, the minimum width shall be increased to 1200 mm to ensure frictionless flow under evacuation.',
        keywords: ['corridor', 'width', 'egress', 'evacuation', 'residential', 'exit', 'hallway'],
        category: 'Fire Safety'
      },
      {
        id: 'sbc-801-sec-12-3',
        standardId: 'sbc-801',
        standardName: 'SBC 801',
        number: 'SBC 801 Section 12.3',
        title: 'Maximum Egress Travel Distance',
        content: 'The maximum travel distance from any point in a building to an approved exit door or stair enclosure shall not exceed 75 meters in non-sprinklered buildings, or 100 meters in buildings equipped with an approved automatic fire sprinkler system (under SBC 801 Standards).',
        keywords: ['travel distance', 'egress', 'exit', 'sprinkler', 'maximum distance', 'evacuation'],
        category: 'Fire Safety'
      },
      {
        id: 'sbc-801-sec-15-2',
        standardId: 'sbc-801',
        standardName: 'SBC 801',
        number: 'SBC 801 Section 15.2',
        title: 'Fire Extinguisher Installation Intervals',
        content: 'Portable fire extinguishers shall be installed along normal paths of travel. The maximum travel distance to any portable fire extinguisher shall not exceed 23 meters (75 feet) for Class A fire hazards, and must be visually accessible at all times with clear marking plaques.',
        keywords: ['fire extinguisher', 'interval', 'travel distance', 'class a', 'hazard', 'portable'],
        category: 'Fire Safety'
      }
    ]
  },
  {
    id: 'nfpa-101',
    name: 'NFPA 101',
    fullName: 'National Fire Protection Association - Life Safety Code',
    description: 'International benchmark for building design, construction, and operations to protect occupants from fire, smoke, and toxic fumes.',
    category: 'Fire Safety',
    country: 'United States / Global',
    sections: [
      {
        id: 'nfpa-101-sec-7-2-1',
        standardId: 'nfpa-101',
        standardName: 'NFPA 101',
        number: 'NFPA 101 Section 7.2.1',
        title: 'Minimum Door Width in Means of Egress',
        content: 'Every egress door leaf shall provide a minimum clear width of not less than 32 inches (810 mm). For double doors, at least one leaf shall meet this requirement. Egress doors must swing in the direction of travel if serving an area with an occupancy load of 50 or more.',
        keywords: ['door', 'door width', 'egress', 'clear width', 'door swing', 'exit width'],
        category: 'Fire Safety'
      },
      {
        id: 'nfpa-101-sec-7-2-2',
        standardId: 'nfpa-101',
        standardName: 'NFPA 101',
        number: 'NFPA 101 Section 7.2.2',
        title: 'Stairway Risers and Treads Dimensions',
        content: 'New stairways in means of egress shall have a maximum riser height of 7 inches (180 mm) and a minimum tread depth of 11 inches (280 mm). The minimum width of stairs serving an occupant load greater than 50 shall be 44 inches (1120 mm).',
        keywords: ['stairs', 'riser', 'tread', 'staircase', 'stair width', 'egress stairs'],
        category: 'Fire Safety'
      }
    ]
  },
  {
    id: 'ipc-2021',
    name: 'IPC (2021)',
    fullName: 'International Plumbing Code',
    description: 'Comprehensive plumbing model code specifying sanitation, fixture counts, and safety guidelines for water and drainage systems.',
    category: 'Plumbing',
    country: 'Global',
    sections: [
      {
        id: 'ipc-sec-403-1',
        standardId: 'ipc-2021',
        standardName: 'IPC (2021)',
        number: 'IPC Section 403.1',
        title: 'Minimum Number of Required Plumbing Fixtures',
        content: 'Plumbing fixtures shall be provided for the occupancy groups based on the occupant load. For Group B (Business/Offices), water closets must be provided at a rate of 1 per 25 occupants for the first 50 occupants, and 1 per 50 occupants for the remaining load over 50.',
        keywords: ['plumbing', 'fixtures', 'water closet', 'toilet', 'occupant load', 'office fixture count'],
        category: 'Plumbing'
      },
      {
        id: 'ipc-sec-708-1',
        standardId: 'ipc-2021',
        standardName: 'IPC (2021)',
        number: 'IPC Section 708.1',
        title: 'Cleanout Locations and Clearances',
        content: 'Cleanouts shall be installed at each change of direction of the drainage piping that is greater than 45 degrees. The clearance in front of cleanouts shall be not less than 18 inches (457 mm) for pipes 3 inches and larger, and 12 inches (305 mm) for smaller lines.',
        keywords: ['cleanout', 'drainage', 'piping', 'clearance', 'bend', 'plumbing cleanout'],
        category: 'Plumbing'
      }
    ]
  },
  {
    id: 'upc-2021',
    name: 'UPC (2021)',
    fullName: 'Uniform Plumbing Code',
    description: 'A plumbing standard focused on materials, design safety, and protection of public drinking water networks.',
    category: 'Plumbing',
    country: 'United States',
    sections: [
      {
        id: 'upc-sec-603-2',
        standardId: 'upc-2021',
        standardName: 'UPC (2021)',
        number: 'UPC Section 603.2',
        title: 'Backflow Prevention Devices',
        content: 'No device or connection shall exist that could allow non-potable water, chemicals, or waste to enter the potable water supply. An approved backflow prevention assembly, such as a Reduced Pressure Principle (RP) backflow preventer, must be installed at all high-hazard service connections.',
        keywords: ['backflow', 'potable water', 'contamination', 'rp backflow', 'drinking water', 'plumbing safety'],
        category: 'Plumbing'
      }
    ]
  },
  {
    id: 'sbc-401',
    name: 'SBC 401',
    fullName: 'Saudi Building Code - Electrical Standards (SBC 401)',
    description: 'Electrical wiring, conductor safety, and earthing regulations adapted for climatic conditions of Saudi Arabia.',
    category: 'Electrical',
    country: 'Saudi Arabia',
    sections: [
      {
        id: 'sbc-401-sec-411',
        standardId: 'sbc-401',
        standardName: 'SBC 401',
        number: 'SBC 401 Section 411.3',
        title: 'Protective Earthing and Grounding Bonding',
        content: 'All exposed conductive parts of electrical installations must be bonded to the main earthing terminal. Residual Current Devices (RCDs) with a rated operating current of no more than 30mA must be used to protect all socket outlets rated up to 32A in wet areas and general-purpose sockets.',
        keywords: ['electrical', 'earthing', 'grounding', 'rcd', 'socket', 'shock protection', 'bonding'],
        category: 'Electrical'
      },
      {
        id: 'sbc-401-sec-521',
        standardId: 'sbc-401',
        standardName: 'SBC 401',
        number: 'SBC 401 Section 521.1',
        title: 'Conductor Derating for High Ambient Temperature',
        content: 'Since local design temperatures routinely exceed 40°C in Saudi Arabia, the current-carrying capacities of copper and aluminum electrical conductors must be derated according to Table 52-C1. For ambient temperatures between 46°C and 50°C, a derating correction factor of 0.71 must be applied to XLPE insulated cables.',
        keywords: ['electrical', 'derating', 'cable capacity', 'temperature', 'xlpe', 'conductor', 'high heat'],
        category: 'Electrical'
      }
    ]
  },
  {
    id: 'bs-7671',
    name: 'BS 7671',
    fullName: 'BSE British Standard Requirements for Electrical Installations',
    description: 'The national standard for electrical wiring safety and design in the UK, widely utilized across Commonwealth nations.',
    category: 'Electrical',
    country: 'United Kingdom',
    sections: [
      {
        id: 'bs-7671-sec-701',
        standardId: 'bs-7671',
        standardName: 'BS 7671',
        number: 'BS 7671 Section 701',
        title: 'Special Locations: Bathrooms and Wet Rooms',
        content: 'In bathrooms, electrical zones 0, 1, and 2 are established. No 230V mains sockets are permitted within 3 meters of the boundary of zone 1 (bath or shower basin). All circuits serving these wet rooms must be protected by a 30mA RCD and wiring must be run concealed behind insulation.',
        keywords: ['bathroom socket', 'electrical zone', 'rcd protection', 'wet room', 'bs 7671', 'mains power'],
        category: 'Electrical'
      }
    ]
  }
];
