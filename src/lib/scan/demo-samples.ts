import type { ScanState } from '@/lib/binder/scan-types'

export type DemoSampleKind =
  | 'easy'
  | 'far'
  | 'letterbox'
  | 'close-call'
  | 'out-of-catalog'
  | 'not-a-truck'

export type DemoSampleCredit = {
  /** Title of the source file. */
  title: string
  author: string
  license: string
  sourceUrl: string
  /** What was changed from the original, if anything (for example "black bars added"). */
  note?: string
}

export type DemoSample = {
  id: string
  kind: DemoSampleKind
  /** Public path, served from public/demo-samples/. */
  src: string
  /** Short button label: what makes this sample interesting. */
  label: string
  /** One line shown with the result: why this sample is in the demo. */
  why: string
  /** Catalog slug the scanner should answer, or null when no catalog truck is right. */
  expectedSlug: string | null
  expectedTitle: string | null
  credit: DemoSampleCredit
}

export type SampleVerdict = {
  tone: 'good' | 'warn' | 'bad'
  text: string
}

/**
 * Compares what the scanner showed with what the sample should produce.
 * `visible` is the list the visitor sees (after the display floor and adaptive 1–3 rule).
 */
export function sampleVerdict(
  sample: Pick<DemoSample, 'expectedSlug' | 'expectedTitle'>,
  state: ScanState,
  visible: Array<{ slug: string }>,
): SampleVerdict {
  if (sample.expectedSlug) {
    const name = sample.expectedTitle ?? sample.expectedSlug
    const index = visible.findIndex((match) => match.slug === sample.expectedSlug)
    if (index === 0) return { tone: 'good', text: `Right: the first guess is the ${name}.` }
    if (index > 0) {
      return { tone: 'warn', text: `Close: the ${name} is in the list, but as guess ${index + 1}, not first.` }
    }
    return { tone: 'bad', text: `Missed: this is a ${name}, and it was not in the guesses.` }
  }
  if (visible.length === 0) return { tone: 'good', text: 'Right: it did not claim a truck from the catalog.' }
  if (state === 'match') {
    return {
      tone: 'bad',
      text: 'Wrong: it confidently matched a catalog truck, but none of them is right for this photo.',
    }
  }
  return {
    tone: 'warn',
    text: 'Hedged: it offered guesses without a confident match. That is the safe answer for a photo with no catalog truck in it.',
  }
}

/** The built-in demo photos (Wikimedia Commons, credited below). Replace the files and these entries together. */
export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: 'ranger1',
    kind: 'easy',
    src: '/demo-samples/ranger1.jpg',
    label: 'Ranger with camper shell',
    why: 'A clear front-quarter view. The camper shell does not hide the Ranger\'s face.',
    expectedSlug: 'ranger-1',
    expectedTitle: 'Ford Ranger (1st Gen)',
    credit: {
      title: '1st-Ford-Ranger.jpg',
      author: 'IFCAR',
      license: 'Public domain',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:1st-Ford-Ranger.jpg',
      note: 'Resized for the web',
    },
  },
  {
    id: 's10ext',
    kind: 'easy',
    src: '/demo-samples/s10ext.jpg',
    label: 'S-10 extended cab',
    why: 'A close view of an S-10 extended cab. Its first guess is well ahead of the next trucks.',
    expectedSlug: 's10-1',
    expectedTitle: 'Chevy S-10 (1st Gen)',
    credit: {
      title: '\'92 Chevrolet S-10 Extended Cab.JPG',
      author: 'Bull-Doser',
      license: 'Public domain',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:%2792_Chevrolet_S-10_Extended_Cab.JPG',
      note: 'Resized for the web',
    },
  },
  {
    id: 'comanche',
    kind: 'easy',
    src: '/demo-samples/comanche.jpg',
    label: 'Comanche, front quarter',
    why: 'A Comanche from the front quarter, parked on a street.',
    expectedSlug: 'jeep-comanche',
    expectedTitle: 'Jeep Comanche (MJ)',
    credit: {
      title: 'Jeep Comanche 4x4 (4752100252).jpg',
      author: 'Michael Gil from Calgary, AB, Canada',
      license: 'CC BY 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jeep_Comanche_4x4_(4752100252).jpg',
      note: 'Resized for the web',
    },
  },
  {
    id: 'toyota5',
    kind: 'easy',
    src: '/demo-samples/toyota5.jpg',
    label: 'Lifted Toyota pickup',
    why: 'A lifted Toyota pickup on big tires. The stance is different, but the face still points to the 3rd generation.',
    expectedSlug: 'pickup-3',
    expectedTitle: 'Toyota Pickup (3rd Gen)',
    credit: {
      title: 'Toyota pickup truck - Flickr - dave 7 (5).jpg',
      author: 'dave_7 from Canada',
      license: 'CC BY-SA 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Toyota_pickup_truck_-_Flickr_-_dave_7_(5).jpg',
      note: 'Resized for the web',
    },
  },
  {
    id: 'b2300',
    kind: 'easy',
    src: '/demo-samples/b2300.jpg',
    label: 'Mazda B2300 regular cab',
    why: 'A plain white regular cab. The Ranger-based B-Series looks a lot like the Ford Ranger, which the scanner lists next.',
    expectedSlug: 'b-5',
    expectedTitle: 'Mazda B-Series (5th Gen)',
    credit: {
      title: '1997 Mazda B2300 (25717507176).jpg',
      author: 'Greg Gjerdingen from Willmar, USA',
      license: 'CC BY 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:1997_Mazda_B2300_(25717507176).jpg',
      note: 'Resized for the web',
    },
  },
  {
    id: 'dakota',
    kind: 'easy',
    src: '/demo-samples/dakota.jpg',
    label: 'Dakota regular cab',
    why: 'A clean front view of a Dakota. The Ford Ranger is the next closest guess.',
    expectedSlug: 'dodge-dakota-1',
    expectedTitle: 'Dodge Dakota (1st Gen)',
    credit: {
      title: '1991 Dodge Dakota regular cab.jpg',
      author: 'Mr.choppers',
      license: 'CC BY-SA 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:1991_Dodge_Dakota_regular_cab.jpg',
      note: 'Resized for the web',
    },
  },
  {
    id: 'datsun720',
    kind: 'close-call',
    src: '/demo-samples/datsun720.jpg',
    label: 'Datsun with a box body',
    why: "A box body on the back hides the bed. The scanner still picks the 720, but the P'up is close behind.",
    expectedSlug: 'datsun-4',
    expectedTitle: 'Nissan Datsun 720',
    credit: {
      title: 'Datsun720.jpg',
      author: 'dave_7',
      license: 'CC BY 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Datsun720.jpg',
      note: 'Resized for the web',
    },
  },
  {
    id: 'hombre',
    kind: 'easy',
    src: '/demo-samples/hombre.jpg',
    label: 'Isuzu Hombre',
    why: 'A dark Hombre parked beside a house. The Isuzu Pickup is its next guess.',
    expectedSlug: 'hombre',
    expectedTitle: 'Isuzu Hombre',
    credit: {
      title: 'Isuzu Hombre (5125987642).jpg',
      author: 'Michael Gil from Calgary, AB, Canada',
      license: 'CC BY 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Isuzu_Hombre_(5125987642).jpg',
      note: 'Resized for the web',
    },
  },
]
