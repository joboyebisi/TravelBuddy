import type {Place} from "./Trip";

interface StoryChapter {
  readonly title: string;
  readonly caption: string;
  readonly narration: string;
}

interface LondonStop extends Place {
  readonly station: string;
  readonly edition: string;
  readonly source: string;
  readonly sourceUrl: string;
  readonly question: string;
  readonly chapters: readonly [StoryChapter, StoryChapter];
}

// Station order: https://tfl.gov.uk/tube/timetable/piccadilly?FromId=940GZZLUKSX&ToId=940GZZLUCOV
// Preview marker distances are local scene coordinates, independent of these real places.
export const demoRoute: readonly LondonStop[] = [
  {
    id: "station",
    station: "King's Cross St Pancras",
    title: "King's Cross station",
    category: "Railway architecture",
    description: "Look for the Victorian station facade.",
    guideText: "Start outside the mainline station.",
    lookFor: "Find the clock between the two arches.",
    edition: "1852  /  THE RAILWAY AGE",
    source: "Network Rail",
    sourceUrl: "https://www.networkrail.co.uk/who-we-are/our-history/iconic-infrastructure/the-history-of-london-kings-cross-station/",
    question: "What changed in 2012?",
    chapters: [
      {
        title: "A gateway in brick",
        caption: "Two arches, two train sheds.\nThe clock gave the facade its focus.",
        narration: "Start with the clock. Now trace the two huge arches on either side. When King's Cross opened in eighteen fifty-two, those arches framed the ends of two long train sheds. Architect Lewis Cubitt kept the brick frontage plain, so the clock was the one flourish. Inside, one passenger platform was used for arrivals and the other for departures. Look back at those arches. A whole terminal was hiding in that simple shape.",
      },
      {
        title: "From brick to glass",
        caption: "A steel-and-glass concourse opened\nin 2012. The old facade reappeared.",
        narration: "Jump forward to twenty twelve. A steel and glass dome opened over the western departures concourse. Then the seventies extension came down, revealing the old brick facade and making room for the square. Two different railway ages, side by side.",
      },
    ],
  },
  {
    id: "brunswick",
    station: "Russell Square",
    title: "Brunswick Centre",
    category: "Modern architecture",
    description: "Look for the stepped concrete terraces.",
    guideText: "Explore the Brunswick Centre near Russell Square.",
    lookFor: "Trace the terraces above the shops.",
    edition: "1972  /  A STREET IN THE SKY",
    source: "Historic England",
    sourceUrl: "https://historicengland.org.uk/listing/the-list/list-entry/1246230",
    question: "Why the stepped shape?",
    chapters: [
      {
        title: "A neighbourhood in section",
        caption: "Stepped homes flank an open street.\nShops sit below, with parking beneath.",
        narration: "Stand at the opening and look up. See how the buildings pull back in steps, like seats around a theatre? This is the Brunswick Centre, built from nineteen sixty-seven to nineteen seventy-two. The two blocks bring together five hundred and sixty flats, rows of shops, workshops, and parking. Walk your eyes from the shopping street to the terraces overhead. The surprise is how many parts of a neighbourhood fit in one section.",
      },
      {
        title: "A different kind of terrace",
        caption: "The stepped profile links the homes\nabove with the open precinct below.",
        narration: "Follow one terrace with your eyes. Now pick out the next one above it. The steps are the profile of the housing itself. Historic England compares the section with an earlier courtyard design developed by Patrick Hodgkinson and colleagues at Cambridge.",
      },
    ],
  },
  {
    id: "museum",
    station: "Holborn",
    title: "British Museum",
    category: "Museum architecture",
    description: "Look for the circular Reading Room and geometric roof.",
    guideText: "Explore the British Museum from Holborn.",
    lookFor: "Look up at the Great Court roof.",
    edition: "2000  /  A COURTYARD TRANSFORMED",
    source: "British Museum",
    sourceUrl: "https://www.britishmuseum.org/sites/default/files/2020-07/18%20gallery%20activity%20GC%20%28east%29%20shapes.pdf",
    question: "How many panes?",
    chapters: [
      {
        title: "Look up",
        caption: "The roof curves from the square court\ntoward the round Reading Room.",
        narration: "Imagine stepping inside the Great Court and looking straight up. A web of steel and glass stretches from the square edges of the courtyard to the round Reading Room in the centre. Follow a row of triangles with your eyes and notice how their shapes change as the roof curves. The Great Court opened to the public in December two thousand. Its roof turns the simple act of crossing a courtyard into a reason to stop and look.",
      },
      {
        title: "Count the triangles",
        caption: "The roof contains 3,212 panes of glass.\nEach pane has a different shape.",
        narration: "Have a guess. A few hundred, or a few thousand? The British Museum counts three thousand, two hundred and twelve panes of glass. Each has a different shape. Pick two neighbouring triangles in the pattern and try to spot the difference.",
      },
    ],
  },
];
