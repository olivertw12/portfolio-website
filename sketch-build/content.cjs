// Words the page templates need that are not in projects.js or case-copy.cjs.
// stepTitles: a heading for the 2nd, 3rd and 4th paragraph of each case study.
// chapterTitles: headings for the chapters of the three long-form case studies.
// collections: how the work is grouped, in reading order (work index, next-project links).
const stepTitles = {
  mainframe: ['Reference the building, not a photo', 'A typeface drawn from the facade', 'Award at the 52nd Juried Student Exhibition'],
  forged: ['One identity across several divisions', 'An anvil as the shared mark', 'Logos, stationery and merchandise'],
  relays: ['Theme: Racing Through Time', 'Retro-futurist type and neon color', 'Used across campus at the 2025 Relays'],
  'brushfactory-identity': ['Readable at favicon size, light and dark', 'A pen nib with an orange ink stroke', 'Launched with the app in August 2026'],
  dessa: ['First concept: too somber', 'Matching the EP’s pink color grade', 'Approved for the January announcement'],
  jeremy: ['Two events, one related pair of flyers', 'A scrapbook collage, cats included', 'Used on social media and ticketing'],
  xmas: ['Wayfinding for a new event layout', 'Routes, vendor zones and landmarks', 'Printed in the event pamphlet'],
  pyrkia: ['Care and unity without medical clichés', 'A human figure inside a circle', 'One symbol for the whole brand'],
  citymap: ['A map children can play on', 'Roads wide enough for toy cars', 'A finished rug prototype'],
  cityintern: ['Inconsistent, hard-to-use city forms', 'Fillable PDFs on the city brand kit', 'A consistent set of digital forms'],
  art: ['Committing to every mark', 'Charcoal, pastel and high contrast', 'Practice in composition and balance'],
  data: ['Stand out from other campus events', 'Retro-computing posters in two colorways', 'Promoting the workshop on campus'],
  duolingo: ['Reaching Rocket League players', 'Leading the visual work', 'Campaign deck and video pitch'],
  icymi: ['From streaming thumbnail to campus poster', 'Cover art and a weekly poster template', 'Weekly promotion across campus'],
};
const chapterTitles = {
  brushfactory: ['Reverse-engineering brush formats', 'Matching how a brush feels', 'Measuring drift between formats', 'Publishing what carries over', 'A live product, with explicit limits'],
  dmarc: ['Standardizing the visitor logs', 'Mapping repeat-visit density', 'The original 2025 forecast', 'Demographic shifts, 2018–2024', 'Finding service gaps with Census data'],
  'site-build': ['A site I can maintain', 'Shared styles and small scripts', 'Deploying with GitHub and Cloudflare Pages', 'Project content kept separate from layout', 'Generating a page for every project'],
};
const collections = [
  { id: 'identity', name: 'Brand identity', theme: 'design', note: 'Logos and visual systems for organizations and events.', ids: ['relays', 'forged', 'pyrkia', 'icymi'] },
  { id: 'data', name: 'Data & analysis', theme: 'data', note: 'Food pantry analysis in R, followed by a separate look at the code and publishing workflow behind this portfolio.', ids: ['dmarc', 'site-build'] },
  { id: 'product', name: 'Product', theme: 'brushfactory', note: 'Brushfactory, the brush converter I design, build and run.', ids: ['brushfactory', 'brushfactory-identity'] },
  { id: 'campaigns', name: 'Posters & campaigns', theme: 'design', note: 'Posters, flyers and pitches that announce something.', ids: ['mainframe', 'dessa', 'jeremy', 'data', 'duolingo'] },
  { id: 'maps', name: 'Maps & public work', theme: 'design', note: 'Maps and documents made for local communities.', ids: ['xmas', 'citymap', 'cityintern'] },
  { id: 'studio', name: 'Studio', theme: 'design', note: 'Drawing from life in charcoal and pastel.', ids: ['art'] },
];
/* the line under the title on the long-form case studies */
const longLede = {
  brushfactory: 'A live brush converter for Photoshop, Procreate, Clip Studio Paint, Krita and GIMP. I design the product and brand, direct its development, and validate the conversions.',
  dmarc: 'A 2025 analysis of food pantry access across the Des Moines metro: visitor logs cleaned in R, joined with Census data, and turned into maps and a demand forecast.',
  'site-build': 'The portfolio behind the portfolio: structured project content, shared templates, and static pages published through GitHub and Cloudflare Pages.',
};
/* headline figures, only where the case study states them */
const stats = {
  dmarc: [
    ['90+', 'pantry locations whose visitor logs I cleaned into one dataset'],
    ['8.2%', 'of residents reached in the highest-engagement Des Moines zip codes'],
    ['40,000', 'monthly visits projected for late 2025 in the original model'],
    ['8%', 'of visits came from Hispanic families in 2024, up from about 4% in 2018'],
  ],
};
/* Short summaries use documented project facts, not inferred business impact. */
const caseSummaries = {
  relays: {
    problem: 'Give the 2025 Drake Relays a distinctive identity for the theme “Racing Through Time.”',
    contribution: 'Selected from 11 finalists to design the official logo and visual theme.',
    decision: 'Combine retro-futurist lettering, neon color and the Des Moines skyline in a mark that scales from merchandise to banners.',
    outcome: 'Used on campus banners, event merchandise and materials for the identity reveal.'
  },
  dmarc: {
    problem: 'Understand how food pantry use varies across places, seasons and demographic groups.',
    contribution: 'Built an R pipeline to clean visitor logs, join ACS Census data, map access and model monthly demand.',
    decision: 'Separate observed usage from projected demand, and make missing data and modeling assumptions visible.',
    outcome: 'A reproducible analysis with geographic maps, demographic comparisons and a documented forecast for 2025.'
  },
  brushfactory: {
    problem: 'Artists lose familiar brush behavior when moving between drawing applications.',
    contribution: 'Product and brand design, format research, AI-assisted development, and conversion validation.',
    decision: 'Translate settings into native formats and show where a target application requires an approximation.',
    outcome: 'A live converter for five applications, with batch conversion, published fidelity notes and a separate manual setup export for MediBang.'
  },
  mainframe: {
    problem: 'Make a First Friday poster that reflects Mainframe Studios’ recognizable building.',
    contribution: 'Designed the poster and a custom display typeface from the building’s geometric forms.',
    decision: 'Use the architecture to construct the lettering, carrying its identity into the typography.',
    outcome: 'Displayed in the Anderson Gallery and awarded at the 52nd Annual Juried Student Exhibition.'
  },
  forged: {
    problem: 'Distinguish a consulting firm’s divisions while keeping them recognizable as one group.',
    contribution: 'Brand strategy and identity development within a collaborative project.',
    decision: 'Use a shared anvil symbol and consistent typographic structure across the divisions.',
    outcome: 'An identity suite with sub-brand logo variations, stationery and merchandise applications.'
  },
  'brushfactory-identity': {
    problem: 'Give a technical brush converter an identity that feels approachable to digital artists.',
    contribution: 'Designed the pen-nib symbol, wordmark and color palette.',
    decision: 'Pair a geometric nib with a rounded serif wordmark and a consistent orange accent across light and dark surfaces.',
    outcome: 'Launched with the app in August 2026 across the interface, marketing pages, favicon and social previews.'
  },
  dessa: {
    problem: 'Create feed and story artwork for Dessa’s March 2026 East Coast tour announcement.',
    contribution: 'Designed the announcement artwork and revised it in response to client feedback.',
    decision: 'Replace a somber first direction with a hand-matched pink color grade drawn from the recent EP.',
    outcome: 'The revised designs were approved and used for the mid-January 2026 announcement.'
  },
  jeremy: {
    problem: 'Promote a songwriting workshop and a performance as related but distinct events.',
    contribution: 'Designed a pair of digital flyers for Jeremy Messersmith.',
    decision: 'Use a shared scrapbook style with different color palettes and a visual reference to his music.',
    outcome: 'Used on social media and ticketing platforms for both February 2026 events.'
  },
  xmas: {
    problem: 'Help visitors navigate the first Christmas Market in Excelsior.',
    contribution: 'Volunteered to design the visitor map for print.',
    decision: 'Prioritize walking routes, vendor zones and key landmarks in a readable event map.',
    outcome: 'Printed in the event pamphlet and distributed to visitors.'
  },
  pyrkia: {
    problem: 'Express care, nature and unity without a generic medical symbol.',
    contribution: 'Designed a logo for Pyrkia Health Services.',
    decision: 'Combine an abstract human figure with a circle representing completeness.',
    outcome: 'A unified mark shown in use on Pyrkia’s website.'
  },
  citymap: {
    problem: 'Help children learn local geography through play.',
    contribution: 'Designed an illustrated Shorewood play rug as a university prototype.',
    decision: 'Use recognizable landmarks and roads wide enough for toy cars while retaining the city’s layout.',
    outcome: 'A finished rug prototype depicting Shorewood and the surrounding townships.'
  },
  cityintern: {
    problem: 'City documents varied in appearance and were difficult to complete.',
    contribution: 'Redesigned administrative forms during a graphic design internship with the City of Shorewood.',
    decision: 'Apply the city’s brand kit and add interactive fields, dropdowns and clearer instructions.',
    outcome: 'A consistent library of fillable digital forms made in InDesign and Acrobat.'
  },
  data: {
    problem: 'Make a campus ransomware exercise stand out from ordinary academic events.',
    contribution: 'Organized the exercise as DATA Club President and designed its promotional posters.',
    decision: 'Build a retro-computing visual theme in complementary light and dark colorways.',
    outcome: 'Posters displayed across campus to promote the workshop to students and technology professionals.'
  },
  duolingo: {
    problem: 'Respond to a Young Ones competition brief asking Duolingo to reach a new audience.',
    contribution: 'Led visual development for a team campaign concept.',
    decision: 'Propose a Rocket League crossover for players communicating across languages.',
    outcome: 'A campaign deck and video pitch; this was a competition concept, not a launched partnership.'
  },
  icymi: {
    problem: 'Make an audio news podcast visible on streaming services and around campus.',
    contribution: 'Co-hosted the show and led its visual design.',
    decision: 'Create a bold cover and reusable poster template for weekly episodes.',
    outcome: 'Cover art and weekly promotional posters for Drake University’s ICYMI podcast.'
  },
  art: {
    problem: 'Study form, light and composition through traditional drawing.',
    contribution: 'Created charcoal and pastel studies between 2021 and 2024.',
    decision: 'Use value and texture to describe volume under high-contrast light.',
    outcome: 'A collection of studies supporting my practice in composition and visual observation.'
  },
  'site-build': {
    problem: 'Maintain a portfolio with control over its content, presentation and hosting.',
    contribution: 'Built a static portfolio using structured content and shared page templates.',
    decision: 'Generate complete HTML pages so project content is available without client-side rendering.',
    outcome: 'A reusable publishing workflow for the homepage, work index and individual case studies.'
  }
};
module.exports = { stepTitles, chapterTitles, collections, longLede, stats, caseSummaries };
