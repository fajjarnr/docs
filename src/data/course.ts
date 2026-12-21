export type UnitMotif = 'arch' | 'hexagon' | 'grid' | 'wave' | 'diamond' | 'orbit';

export type CourseUnitMeta = {
  id: string;
  title: string;
  description: string;
  motif: UnitMotif;
  chapters: string[];
};

export type CourseMeta = {
  slug: string;
  path: string;
  title: string;
  description: string;
  language: string;
  units: CourseUnitMeta[];
};

export const courseMeta: CourseMeta = {
  slug: 'system-design-interview',
  path: '/system-design',
  title: 'System Design Interview',
  description:
    'An Indonesian translation of System Design Interview, from the fundamentals to real-world design cases. 31 chapters in six units, each closing with a short quiz.',
  language: 'Indonesian',
  units: [
    {
      id: 'foundations',
      title: 'Foundations',
      description:
        'Scaling from a single server to millions of users, back-of-the-envelope estimation, and the four-step interview framework.',
      motif: 'arch',
      chapters: ['00', '01', '02', '03', '04'],
    },
    {
      id: 'building-blocks',
      title: 'Building blocks',
      description:
        'Rate limiting, consistent hashing, key-value stores, distributed unique IDs, and URL shorteners.',
      motif: 'hexagon',
      chapters: ['05', '06', '07', '08', '09'],
    },
    {
      id: 'content-and-communication',
      title: 'Content and communication',
      description:
        'Web crawlers, notifications, news feeds, chat, search autocomplete, YouTube, and Google Drive.',
      motif: 'wave',
      chapters: ['10', '11', '12', '13', '14', '15', '16'],
    },
    {
      id: 'location-services',
      title: 'Location services',
      description: 'Proximity search, nearby friends, and Google Maps.',
      motif: 'diamond',
      chapters: ['17', '18', '19'],
    },
    {
      id: 'data-infrastructure',
      title: 'Data infrastructure',
      description:
        'Distributed message queues, metrics monitoring and alerting, and ad click aggregation.',
      motif: 'grid',
      chapters: ['20', '21', '22'],
    },
    {
      id: 'transactions-and-storage',
      title: 'Transactions and storage',
      description:
        'Hotel reservations, email, object storage, gaming leaderboards, payments, digital wallets, stock exchanges, and where to go next.',
      motif: 'orbit',
      chapters: ['23', '24', '25', '26', '27', '28', '29', '30'],
    },
  ],
};
