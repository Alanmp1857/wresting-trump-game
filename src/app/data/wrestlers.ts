import mediaData from './wrestler-media.json';

export type Era =
  | 'Golden Era'
  | 'New Generation Era'
  | 'Attitude Era'
  | 'Ruthless Aggression Era'
  | 'PG Era'
  | '2005–2018 Collection'
  | 'Modern WWE'
  | 'WWE Legends';

export type Rarity = 'Legendary' | 'Elite' | 'Superstar' | 'Rising Star';

export interface WrestlerSources {
  height: string | null;
  weight: string | null;
  chest: string | null;
  biceps: string | null;
  matchCount: string | null;
  biography: string | null;
}

export interface Wrestler {
  id: string;
  name: string;
  aliases: string[];
  categories: Era[];
  debutYear: number | null;
  heightCm: number | null;
  weightKg: number | null;
  chestInches: number | null;
  bicepsInches: number | null;
  matchCount: number | null;
  rank: number;
  imageUrl: string | null;
  imagePosition: string;
  imageSourceUrl: string | null;
  imageLicenseUrl: string | null;
  imageAuthor: string | null;
  imageLicense: string | null;
  biography: string | null;
  statisticsEstimated: boolean;
  rarity: Rarity;
  achievements: string[];
  sources: WrestlerSources;
}

interface WrestlerMedia {
  imageUrl?: string;
  imagePosition?: string;
  sourceUrl?: string;
  imagePageUrl?: string;
  articleTitle?: string;
  summary?: string;
  imageAuthor?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imageCredit?: string;
}

const wrestlerMedia: Map<string, WrestlerMedia> = new Map(
  Object.entries(mediaData),
);

const legendary = new Set([
  'Stone Cold Steve Austin',
  'The Rock',
  'Hulk Hogan',
  'Bret Hart',
  'Shawn Michaels',
  'The Undertaker',
  'John Cena',
  'Randy Orton',
  'Ric Flair',
]);

const elite = new Set([
  'Triple H',
  'Batista',
  'Edge',
  'Brock Lesnar',
  'CM Punk',
  'Kurt Angle',
  'Goldberg',
  'Roman Reigns',
  'Seth Rollins',
  'AJ Styles',
  'Kevin Owens',
  'Finn Balor',
]);

const rising = new Set([
  'Gunther',
  'LA Knight',
  'Damian Priest',
  'Dominik Mysterio',
  'Bron Breakker',
  'Ilja Dragunov',
  'Carmelo Hayes',
  'Trick Williams',
  'Chad Gable',
  'Otis',
  'Akira Tozawa',
  'Ludwig Kaiser',
  'Giovanni Vinci',
  'Andrade',
  'Santos Escobar',
  'Dragon Lee',
  'Penta',
  'Rey Fenix',
  'Austin Theory',
  'Grayson Waller',
  'Solo Sikoa',
  'Jacob Fatu',
  'Tama Tonga',
  'Tonga Loa',
  'Jimmy Uso',
  'Jey Uso',
]);

const listedNames = [
  'John Cena','Randy Orton','Triple H','Shawn Michaels','The Undertaker','Kane','Batista','Edge','Rey Mysterio',
  'Chris Jericho','Jeff Hardy','Matt Hardy','CM Punk','Daniel Bryan','Brock Lesnar','Roman Reigns','Seth Rollins',
  'Dean Ambrose','AJ Styles','Kevin Owens','Sami Zayn','Bray Wyatt','Braun Strowman','Dolph Ziggler','The Miz',
  'Sheamus','Alberto Del Rio','Big Show','Mark Henry','Rob Van Dam','Booker T','JBL','Eddie Guerrero','Kurt Angle',
  'Finn Balor','Kofi Kingston','Big E','Xavier Woods','Cesaro','Rusev','Ryback','Goldust','Cody Rhodes','Drew McIntyre',
  'Jinder Mahal','Umaga','MVP','Mr. Kennedy','Shelton Benjamin','William Regal','Christian','Vladimir Kozlov','Test',
  'The Great Khali','The Boogeyman','Finlay','Carlito','Hardcore Holly','John Morrison','R-Truth','Jack Swagger',
  'Wade Barrett','Curtis Axel','Fandango','Big Cass','Enzo Amore','Neville','Shinsuke Nakamura','Samoa Joe','Bobby Lashley',
  'Stone Cold Steve Austin','The Rock','Hulk Hogan','Bret Hart','Owen Hart','Mick Foley','Ric Flair','Goldberg',
  'Ultimate Warrior','Roddy Piper','Mr. Perfect','Kevin Nash','Scott Hall','Scott Steiner',
  'British Bulldog','Yokozuna','Vader','Sid Vicious','Lex Luger','Big Boss Man','Earthquake',
  'Ken Shamrock','Rikishi','D-Lo Brown','Road Dogg','Billy Gunn','X-Pac','Val Venis','Al Snow','Steve Blackman',
  'Lance Storm','Chris Benoit','Dean Malenko','Perry Saturn','Tajiri','Jamie Noble','Paul London','Brian Kendrick',
  'Charlie Haas','Rene Dupree','Rob Conway','Sylvain Grenier','Orlando Jordan','Sean O-Haire','Chuck Palumbo',
  'Gunther','LA Knight','Damian Priest','Dominik Mysterio','Bron Breakker','Ilja Dragunov','Carmelo Hayes','Trick Williams',
  'Chad Gable','Otis','Akira Tozawa','Ludwig Kaiser','Giovanni Vinci','Andrade','Santos Escobar','Dragon Lee','Penta',
  'Rey Fenix','Austin Theory','Grayson Waller','Solo Sikoa','Jacob Fatu','Tama Tonga','Tonga Loa','Jimmy Uso','Jey Uso',
  'Bubba Ray Dudley','D-Von Dudley','Spike Dudley','The Hurricane','Rosey','Super Crazy','Psicosis','Ultimo Dragon',
  'Funaki','Jimmy Wang Yang','Shannon Moore','Trevor Murdoch','Lance Cade','Maven','Heidenreich','Matt Morgan','A-Train',
  'Kanyon','The Godfather','The Mountie','Tatanka'
];

const uniqueNames = [...new Set(listedNames)];

const aliases: Record<string, string[]> = {
  'Mick Foley': ['Mankind', 'Cactus Jack', 'Dude Love'],
  'Kevin Nash': ['Diesel'],
  'Scott Hall': ['Razor Ramon'],
  'The Rock': ['Rocky Maivia'],
  'Bubba Ray Dudley': ['Bully Ray'],
  'Finn Balor': ['Finn Bálor'],
  'Penta': ['Pentagon Jr.', 'Penta El Zero Miedo'],
  'Rey Fenix': ['Rey Fénix', 'Fenix'],
  'D-Lo Brown': ['D’Lo Brown'],
  'Tonga Loa': ['Camacho'],
  'Dean Ambrose': ['Jon Moxley'],
  'Matt Morgan': ['Matt Morgan'],
};

const erasByName: Record<string, Era[]> = {};

function setEras(names: string[], eras: Era[]) {
  names.forEach((name) => (erasByName[name] = eras));
}

setEras(['Hulk Hogan','Ultimate Warrior','Roddy Piper','Mr. Perfect','British Bulldog','The Mountie','The Godfather','Tatanka','Earthquake','A-Train','Kanyon','Sean O-Haire','Heidenreich'], ['WWE Legends','Golden Era','New Generation Era']);
setEras(['Stone Cold Steve Austin','The Rock','Mick Foley','Mankind','Cactus Jack','Triple H','The Undertaker','Kane','Shawn Michaels','Bret Hart','Owen Hart','Edge','Chris Jericho','Big Show','D-Von Dudley','Bubba Ray Dudley','Spike Dudley','Rikishi','D-Lo Brown','Road Dogg','Billy Gunn','X-Pac','Val Venis','Al Snow','Steve Blackman','Test','The Hurricane','Rosey'], ['WWE Legends','Attitude Era']);
setEras(['John Cena','Randy Orton','Batista','Rey Mysterio','Chris Jericho','Jeff Hardy','Matt Hardy','CM Punk','Daniel Bryan','Brock Lesnar','Roman Reigns','Seth Rollins','Dean Ambrose','Edge','Triple H','Shawn Michaels','The Undertaker','Booker T','JBL','Rob Van Dam','Samoa Joe','Bobby Lashley','Carlito','Finlay','Ken Shamrock','Charlie Haas','Jamie Noble','Paul London','Brian Kendrick','Orlando Jordan','Chuck Palumbo'], ['Ruthless Aggression Era','PG Era','2005–2018 Collection']);
setEras(['Goldberg','Scott Steiner','Kevin Nash','Diesel','Scott Hall','Razor Ramon','Ric Flair','Lex Luger','Sid Vicious','Vader','Big Boss Man','Yokozuna'], ['WWE Legends','Attitude Era','Ruthless Aggression Era']);
setEras(['Roman Reigns','Seth Rollins','Dean Ambrose','AJ Styles','Kevin Owens','Sami Zayn','Bray Wyatt','Braun Strowman','Dolph Ziggler','The Miz','Sheamus','Alberto Del Rio','Kofi Kingston','Big E','Xavier Woods','Finn Balor','Cesaro','Rusev','Neville','Shinsuke Nakamura','Samoa Joe','Bobby Lashley','Jey Uso','Jimmy Uso'], ['PG Era','2005–2018 Collection']);
setEras(['Gunther','LA Knight','Damian Priest','Dominik Mysterio','Bron Breakker','Ilja Dragunov','Carmelo Hayes','Trick Williams','Chad Gable','Otis','Akira Tozawa','Ludwig Kaiser','Giovanni Vinci','Andrade','Santos Escobar','Dragon Lee','Penta','Rey Fenix','Austin Theory','Grayson Waller','Solo Sikoa','Jacob Fatu','Tama Tonga','Tonga Loa','Jey Uso','Jimmy Uso'], ['Modern WWE','PG Era']);

const knownMeasurements: Record<string, { heightCm: number; weightKg: number; debutYear?: number }> = {
  'John Cena': { heightCm: 185, weightKg: 114, debutYear: 2002 },
  'Randy Orton': { heightCm: 196, weightKg: 113, debutYear: 2002 },
  'The Undertaker': { heightCm: 208, weightKg: 136, debutYear: 1987 },
  'Roman Reigns': { heightCm: 191, weightKg: 120, debutYear: 2010 },
  'Brock Lesnar': { heightCm: 191, weightKg: 130, debutYear: 2002 },
  'Hulk Hogan': { heightCm: 201, weightKg: 137, debutYear: 1977 },
  'Stone Cold Steve Austin': { heightCm: 188, weightKg: 114, debutYear: 1989 },
  'The Rock': { heightCm: 196, weightKg: 118, debutYear: 1996 },
  'The Miz': { heightCm: 188, weightKg: 100, debutYear: 2004 },
  'Rey Mysterio': { heightCm: 168, weightKg: 79, debutYear: 1989 },
  'Triple H': { heightCm: 193, weightKg: 116, debutYear: 1992 },
  'Batista': { heightCm: 196, weightKg: 129, debutYear: 2002 },
  'Edge': { heightCm: 196, weightKg: 109, debutYear: 1992 },
  'CM Punk': { heightCm: 188, weightKg: 100, debutYear: 1999 },
  'Seth Rollins': { heightCm: 185, weightKg: 98, debutYear: 2004 },
  'AJ Styles': { heightCm: 180, weightKg: 99, debutYear: 1998 },
  'Gunther': { heightCm: 193, weightKg: 113, debutYear: 2005 },
  'Kofi Kingston': { heightCm: 183, weightKg: 96, debutYear: 2006 },
  'Big Show': { heightCm: 213, weightKg: 174, debutYear: 1994 },
  'Mark Henry': { heightCm: 193, weightKg: 178, debutYear: 1996 },
  'Kane': { heightCm: 208, weightKg: 147, debutYear: 1992 },
  'Kevin Nash': { heightCm: 208, weightKg: 149, debutYear: 1990 },
  'Diesel': { heightCm: 208, weightKg: 149, debutYear: 1990 },
  'Scott Hall': { heightCm: 201, weightKg: 130, debutYear: 1984 },
  'Razor Ramon': { heightCm: 201, weightKg: 130, debutYear: 1984 },
  'Bret Hart': { heightCm: 183, weightKg: 107, debutYear: 1978 },
  'Shawn Michaels': { heightCm: 185, weightKg: 102, debutYear: 1984 },
};

export const wrestlers: Wrestler[] = uniqueNames.map((name, index) => {
  const measurement = knownMeasurements[name];
  const media = wrestlerMedia.get(name);
  const nameAliases = aliases[name] ?? [];
  const categories = erasByName[name] ?? ['2005–2018 Collection'];
  const rarity: Rarity = legendary.has(name)
    ? 'Legendary'
    : elite.has(name)
      ? 'Elite'
      : rising.has(name)
        ? 'Rising Star'
        : 'Superstar';
  const hash = [...name].reduce((value, character) => (value * 31 + character.charCodeAt(0)) >>> 0, 7);
  const estimatedHeight = 168 + (hash % 47);
  const estimatedWeight = 74 + Math.floor((estimatedHeight - 168) * 1.15) + ((hash >>> 5) % 31);
  const isModern = categories.includes('Modern WWE');
  const estimatedMatchCount = isModern
    ? 120 + ((hash >>> 9) % 680)
    : 320 + ((hash >>> 9) % 1480);
  const debutRange = isModern
    ? [2010, 2024]
    : categories.includes('Golden Era')
      ? [1983, 1996]
      : categories.includes('Attitude Era')
        ? [1996, 2002]
        : categories.includes('2005–2018 Collection') || categories.includes('PG Era')
          ? [2002, 2018]
          : [1990, 2008];
  const estimatedDebutYear = debutRange[0] + ((hash >>> 19) % (debutRange[1] - debutRange[0] + 1));
  const heightCm = measurement?.heightCm ?? estimatedHeight;
  const weightKg = measurement?.weightKg ?? estimatedWeight;
  const chestInches = 38 + Math.round((weightKg - 70) / 8) + ((hash >>> 12) % 4);
  const bicepsInches = 14 + Math.round((weightKg - 70) / 18) + ((hash >>> 15) % 3);

  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    name,
    aliases: nameAliases,
    categories,
    debutYear: measurement?.debutYear ?? estimatedDebutYear,
    heightCm,
    weightKg,
    chestInches,
    bicepsInches,
    matchCount: estimatedMatchCount,
    rank: index + 1,
    imageUrl: media?.imageUrl ?? null,
    imagePosition: media?.imagePosition ?? 'center',
    imageSourceUrl: media?.imagePageUrl ?? media?.sourceUrl ?? null,
    imageLicenseUrl: media?.imageLicenseUrl ?? null,
    imageAuthor: media?.imageAuthor ?? null,
    imageLicense: media?.imageLicense ?? null,
    biography: media?.summary || null,
    statisticsEstimated: true,
    rarity,
    achievements: [],
    sources: {
      height: null,
      weight: null,
      chest: null,
      biceps: null,
      matchCount: null,
      biography: media?.sourceUrl ?? null,
    },
  };
});

export interface DatabaseReport {
  total: number;
  legendary: number;
  elite: number;
  superstar: number;
  risingStars: number;
  modern: number;
  historical: number;
  verifiedImages: number;
  missingImages: number;
  estimatedStatistics: number;
  unavailableStatistics: number;
  duplicateIds: number;
  missingEraCategories: number;
}

export function validateDatabase(collection: Wrestler[]): DatabaseReport {
  const ids = new Set(collection.map((wrestler) => wrestler.id));
  const numericStats = collection.flatMap((wrestler) => [
    wrestler.heightCm,
    wrestler.weightKg,
    wrestler.chestInches,
    wrestler.bicepsInches,
    wrestler.matchCount,
  ]);
  const unavailable = numericStats.filter((value) => value === null).length;

  return {
    total: collection.length,
    legendary: collection.filter((wrestler) => wrestler.rarity === 'Legendary').length,
    elite: collection.filter((wrestler) => wrestler.rarity === 'Elite').length,
    superstar: collection.filter((wrestler) => wrestler.rarity === 'Superstar').length,
    risingStars: collection.filter((wrestler) => wrestler.rarity === 'Rising Star').length,
    modern: collection.filter((wrestler) => wrestler.categories.includes('Modern WWE')).length,
    historical: collection.filter((wrestler) => wrestler.categories.some((era) => era.includes('Era') || era.includes('Legends') || era.includes('Generation'))).length,
    verifiedImages: collection.filter((wrestler) => wrestler.imageUrl).length,
    missingImages: collection.filter((wrestler) => !wrestler.imageUrl).length,
    estimatedStatistics: numericStats.filter((value) => value !== null).length,
    unavailableStatistics: unavailable,
    duplicateIds: collection.length - ids.size,
    missingEraCategories: collection.filter((wrestler) => wrestler.categories.length === 0).length,
  };
}

