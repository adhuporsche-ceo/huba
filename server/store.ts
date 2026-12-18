import fs from 'node:fs';
import path from 'node:path';
import type {
  AppNotification,
  Article,
  AuditLogEntry,
  BlogComment,
  ContentReport,
  DepartmentAnnouncement,
  NewsletterIssue,
  Review,
  StudentAchievement,
  StudentProfile,
  UserRole,
} from '../src/types/editorial.ts';
import {
  BASELINE_RATING_AVERAGE,
  BASELINE_REVIEW_COUNT,
  FEATURED_STORY,
  INITIAL_REVIEWS,
  LATEST_ARTICLES,
} from '../src/data/editorialData.ts';
import { hashPassword } from './security.ts';

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  rollNo: string;
  department: string;
  academicYear: string;
  role: UserRole;
  designation?: string;
  passwordHash: string;
  createdAt: string;
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  name: string;
  frequency: 'Weekly Digest' | 'Instant Updates';
  active: boolean;
  subscribedAt: string;
}

export interface PlatformDatabase {
  users: StoredUserRecord[];
  profiles: StudentProfile[];
  blogs: Article[];
  comments: BlogComment[];
  likes: string[]; // `${userId}::${blogId}`
  bookmarks: string[]; // `${userId}::${blogId}`
  followers: string[]; // `${followerId}::${authorId}`
  viewKeys: string[]; // `${viewerKey}::${blogId}`
  reports: ContentReport[];
  announcements: DepartmentAnnouncement[];
  achievements: StudentAchievement[];
  notifications: AppNotification[];
  newsletterSubscribers: NewsletterSubscriberRecord[];
  newsletterIssues: NewsletterIssue[];
  auditLogs: AuditLogEntry[];
  reviews: Review[];
  facultyPasscodeHash: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'platform-db.json');

function createSeedDatabase(): PlatformDatabase {
  const seedProfiles: StudentProfile[] = [
    {
      id: 'author-adithya',
      name: 'Adithya N.',
      rollNo: '23CS104',
      department: 'Computer Science and Engineering',
      academicYear: 'III Year CSE',
      avatarUrl: '',
      interests: ['Distributed Systems', 'Compiler Design', 'Technical Writing'],
      skills: ['TypeScript', 'Go', 'React', 'PostgreSQL'],
      bio: 'Lead student editor documenting systems research circles, campus lab sprints, and architectural design notes.',
      githubUrl: 'https://github.com/kct-cse-inkline',
      linkedinUrl: 'https://linkedin.com/school/kumaraguru-college-of-technology',
      followersCount: 42,
      followingIds: ['author-rohan', 'author-kavya'],
      totalViews: 640,
      totalLikes: 38,
      publishedCount: 1,
      achievementsCount: 2,
      role: 'student',
    },
    {
      id: 'author-kavya',
      name: 'Kavya S.',
      rollNo: '23CS119',
      department: 'Computer Science and Engineering',
      academicYear: 'III Year CSE',
      avatarUrl: '',
      interests: ['Web Architecture', 'UI Systems', 'Peer Mentoring'],
      skills: ['React', 'Tailwind CSS', 'Node.js', 'Figma'],
      bio: 'Coordinates weekend peer code walkthroughs and writes about collaborative student engineering culture.',
      githubUrl: 'https://github.com/kct-cse-inkline',
      linkedinUrl: 'https://linkedin.com/school/kumaraguru-college-of-technology',
      followersCount: 31,
      followingIds: ['author-adithya'],
      totalViews: 410,
      totalLikes: 29,
      publishedCount: 1,
      achievementsCount: 1,
      role: 'student',
    },
    {
      id: 'author-rohan',
      name: 'Rohan V.',
      rollNo: '22CS082',
      department: 'Computer Science and Engineering',
      academicYear: 'IV Year CSE',
      avatarUrl: '',
      interests: ['AI Governance', 'Cybersecurity', 'Algorithmic Complexity'],
      skills: ['Python', 'PyTorch', 'C++', 'Wireshark'],
      bio: 'Senior CSE researcher focused on verifiable AI safety, network protocols, and approximation algorithms.',
      githubUrl: 'https://github.com/kct-cse-inkline',
      linkedinUrl: 'https://linkedin.com/school/kumaraguru-college-of-technology',
      followersCount: 54,
      followingIds: ['author-adithya', 'author-nandini'],
      totalViews: 790,
      totalLikes: 46,
      publishedCount: 2,
      achievementsCount: 2,
      role: 'student',
    },
    {
      id: 'author-nandini',
      name: 'Nandini M.',
      rollNo: '24CS035',
      department: 'Computer Science and Engineering',
      academicYear: 'II Year CSE',
      avatarUrl: '',
      interests: ['Human-Centered Computing', 'Editorial Essays', 'Open Source'],
      skills: ['TypeScript', 'Python', 'Markdown', 'Git'],
      bio: 'Editorial columnist exploring reflective engineering habits, technical notebooks, and developer craft.',
      githubUrl: 'https://github.com/kct-cse-inkline',
      linkedinUrl: 'https://linkedin.com/school/kumaraguru-college-of-technology',
      followersCount: 24,
      followingIds: ['author-kavya'],
      totalViews: 325,
      totalLikes: 22,
      publishedCount: 1,
      achievementsCount: 1,
      role: 'student',
    },
  ];

  const seedBlogs: Article[] = [
    {
      ...FEATURED_STORY,
      status: 'Published',
      authorId: 'author-adithya',
      authorRollNo: '23CS104',
      tags: ['Campus', 'Research Circles', 'Systems Design', 'Student Clubs'],
      readingTimeMinutes: 5,
      views: 640,
      likesCount: 38,
      commentsCount: 2,
      bookmarksCount: 19,
      trending: true,
      blocks: [
        { id: 'b1', type: 'heading', text: 'Afternoon Rhythms Outside the Classroom' },
        { id: 'b2', type: 'paragraph', text: FEATURED_STORY.paragraphs[0] },
        { id: 'b3', type: 'paragraph', text: FEATURED_STORY.paragraphs[1] },
        { id: 'b4', type: 'heading', text: 'From Guest Lectures to Working Repositories' },
        { id: 'b5', type: 'paragraph', text: FEATURED_STORY.paragraphs[2] },
        {
          id: 'b6',
          type: 'code',
          language: 'typescript',
          text: `// Weekly peer-circle review checklist used in CSE lab sprints\nexport interface StudySprint {\n  topic: string;\n  paperUrl: string;\n  maintainers: string[];\n}\n\nexport const nextSprint: StudySprint = {\n  topic: 'Raft Consensus & Failure Recovery',\n  paperUrl: 'https://raft.github.io/raft.pdf',\n  maintainers: ['23CS104', '23CS119'],\n};`,
        },
        { id: 'b7', type: 'paragraph', text: FEATURED_STORY.paragraphs[3] },
      ],
      createdAt: '2026-10-12T10:00:00Z',
      updatedAt: '2026-10-12T10:00:00Z',
    },
    {
      ...LATEST_ARTICLES[0],
      status: 'Published',
      authorId: 'author-kavya',
      authorRollNo: '23CS119',
      tags: ['Campus', 'Mentoring', 'Web Development', 'Code Walkthroughs'],
      readingTimeMinutes: 4,
      views: 410,
      likesCount: 29,
      commentsCount: 1,
      bookmarksCount: 14,
      trending: true,
      blocks: [
        { id: 'c1', type: 'heading', text: 'Beyond Syllabus Credit Hours' },
        { id: 'c2', type: 'paragraph', text: LATEST_ARTICLES[0].paragraphs[0] },
        { id: 'c3', type: 'paragraph', text: LATEST_ARTICLES[0].paragraphs[1] },
        { id: 'c4', type: 'paragraph', text: LATEST_ARTICLES[0].paragraphs[2] },
      ],
      createdAt: '2026-10-10T09:00:00Z',
      updatedAt: '2026-10-10T09:00:00Z',
    },
    {
      ...LATEST_ARTICLES[1],
      status: 'Published',
      authorId: 'author-rohan',
      authorRollNo: '22CS082',
      tags: ['Artificial Intelligence', 'Cybersecurity', 'Algorithms', 'Safety'],
      readingTimeMinutes: 6,
      views: 520,
      likesCount: 31,
      commentsCount: 1,
      bookmarksCount: 22,
      trending: true,
      blocks: [
        { id: 't1', type: 'heading', text: 'Abstractions and Physical Constraints' },
        { id: 't2', type: 'paragraph', text: LATEST_ARTICLES[1].paragraphs[0] },
        { id: 't3', type: 'paragraph', text: LATEST_ARTICLES[1].paragraphs[1] },
        {
          id: 't4',
          type: 'code',
          language: 'python',
          text: `# Bounded approximation check for scheduling bottlenecks\ndef greedy_load_balance(tasks: list[int], workers: int) -> list[int]:\n    loads = [0] * workers\n    for duration in sorted(tasks, reverse=True):\n        idx = min(range(workers), key=loads.__getitem__)\n        loads[idx] += duration\n    return loads`,
        },
        { id: 't5', type: 'paragraph', text: LATEST_ARTICLES[1].paragraphs[2] },
      ],
      createdAt: '2026-09-28T11:30:00Z',
      updatedAt: '2026-09-28T11:30:00Z',
    },
    {
      ...LATEST_ARTICLES[2],
      status: 'Published',
      authorId: 'author-nandini',
      authorRollNo: '24CS035',
      tags: ['Perspectives', 'Design Thinking', 'Technical Notes'],
      readingTimeMinutes: 3,
      views: 325,
      likesCount: 22,
      commentsCount: 0,
      bookmarksCount: 11,
      trending: false,
      blocks: [
        { id: 'p1', type: 'heading', text: 'Productive Friction on Paper' },
        { id: 'p2', type: 'paragraph', text: LATEST_ARTICLES[2].paragraphs[0] },
        { id: 'p3', type: 'paragraph', text: LATEST_ARTICLES[2].paragraphs[1] },
        { id: 'p4', type: 'paragraph', text: LATEST_ARTICLES[2].paragraphs[2] },
      ],
      createdAt: '2026-09-20T08:00:00Z',
      updatedAt: '2026-09-20T08:00:00Z',
    },
    {
      id: 'securing-wlan-campus-labs',
      title: 'Hardening Campus Wireless Labs Against Rogue Access Points',
      category: 'Cybersecurity',
      tags: ['Cybersecurity', 'IEEE 802.11', 'WPA3', 'Network Defense'],
      readTime: '5 min read',
      readingTimeMinutes: 5,
      publishedDate: 'October 2026',
      status: 'Published',
      author: 'Rohan V.',
      authorId: 'author-rohan',
      authorRollNo: '22CS082',
      authorRole: 'IV Year CSE',
      excerpt:
        'Following the 1C1C wireless security workshop, a practical engineering checklist for auditing campus WLAN frames and mutual authentication.',
      image: '/src/assets/images/event_wireless_lab_1797523468020.jpg',
      imageAlt: 'RF spectrum waveform analysis and wireless antennas on a university bench',
      imageCaption: 'Fig. 5 — Diagnostic WLAN spectrum trace captured during lab verification.',
      pullQuote:
        'Packet inspection teaches defensive engineering faster than any slide deck: you protect what you can measure.',
      paragraphs: [
        'Wireless security often stays invisible until an unsecured testbed reveals how trivially unauthenticated management frames can be spoofed.',
        'After the DAA Lab session on IEEE 802.11 vulnerabilities, our networking study group documented repeatable checks for Protected Management Frames (802.11w) and certificate pinning.',
      ],
      blocks: [
        { id: 'w1', type: 'heading', text: 'Auditing Management Frames in Practice' },
        {
          id: 'w2',
          type: 'paragraph',
          text: 'Wireless security often stays invisible until an unsecured testbed reveals how trivially unauthenticated management frames can be spoofed.',
        },
        {
          id: 'w3',
          type: 'paragraph',
          text: 'After the DAA Lab session on IEEE 802.11 vulnerabilities, our networking study group documented repeatable checks for Protected Management Frames (802.11w) and certificate pinning.',
        },
      ],
      views: 270,
      likesCount: 15,
      commentsCount: 0,
      bookmarksCount: 9,
      trending: false,
      createdAt: '2026-10-08T14:00:00Z',
      updatedAt: '2026-10-08T14:00:00Z',
    },
    {
      id: 'pending-federated-edge-iot',
      title: 'Federated TinyML on Campus Energy Telemetry Nodes',
      category: 'Internet of Things',
      tags: ['Internet of Things', 'Machine Learning', 'Edge AI'],
      readTime: '4 min read',
      readingTimeMinutes: 4,
      publishedDate: 'October 2026',
      status: 'Pending Approval',
      author: 'Kavya S.',
      authorId: 'author-kavya',
      authorRollNo: '23CS119',
      authorRole: 'III Year CSE',
      excerpt:
        'Prototype findings from running lightweight anomaly detection directly on ESP32 sensor nodes without streaming raw telemetry.',
      image: '/src/assets/images/event_cyber_ai_1797523467777.jpg',
      imageAlt: 'Auditoria keynote screen showing neural network topology',
      imageCaption: 'Fig. 6 — Distributed edge inference topology submitted for editorial review.',
      pullQuote:
        'Keeping raw telemetry local while sharing quantized weight updates respects both bandwidth and privacy.',
      paragraphs: [
        'Low-power campus microcontrollers rarely have the uplink budget to stream continuous sensor frames to central servers.',
        'By quantizing a two-layer anomaly classifier to int8 weights, our lab prototype reduced transmission overhead by 84% during trial weeks.',
      ],
      blocks: [
        { id: 'iot1', type: 'heading', text: 'Why Edge Quantization Matters' },
        {
          id: 'iot2',
          type: 'paragraph',
          text: 'Low-power campus microcontrollers rarely have the uplink budget to stream continuous sensor frames to central servers.',
        },
        {
          id: 'iot3',
          type: 'paragraph',
          text: 'By quantizing a two-layer anomaly classifier to int8 weights, our lab prototype reduced transmission overhead by 84% during trial weeks.',
        },
      ],
      views: 0,
      likesCount: 0,
      commentsCount: 0,
      bookmarksCount: 0,
      createdAt: '2026-10-16T08:30:00Z',
      updatedAt: '2026-10-16T08:30:00Z',
    },
  ];

  const seedComments: BlogComment[] = [
    {
      id: 'cmt-1',
      blogId: FEATURED_STORY.id,
      parentCommentId: null,
      authorId: 'author-kavya',
      authorName: 'Kavya S.',
      authorRole: 'student',
      authorRollNo: '23CS119',
      body: 'The Wednesday systems circle helped our team debug Raft log compaction before mid-semester demos.',
      createdAt: '2026-10-13T11:20:00Z',
      reportCount: 0,
    },
    {
      id: 'cmt-2',
      blogId: FEATURED_STORY.id,
      parentCommentId: 'cmt-1',
      authorId: 'author-adithya',
      authorName: 'Adithya N.',
      authorRole: 'student',
      authorRollNo: '23CS104',
      body: 'Glad it helped! Feel free to link your group repository notes for the next cohort.',
      createdAt: '2026-10-13T12:05:00Z',
      reportCount: 0,
    },
    {
      id: 'cmt-3',
      blogId: LATEST_ARTICLES[0].id,
      parentCommentId: null,
      authorId: 'author-nandini',
      authorName: 'Nandini M.',
      authorRole: 'student',
      authorRollNo: '24CS035',
      body: 'Peer walkthroughs made Git rebasing click in ten minutes for our second-year batch.',
      createdAt: '2026-10-11T15:10:00Z',
      reportCount: 0,
    },
    {
      id: 'cmt-4',
      blogId: LATEST_ARTICLES[1].id,
      parentCommentId: null,
      authorId: 'author-adithya',
      authorName: 'Adithya N.',
      authorRole: 'student',
      authorRollNo: '23CS104',
      body: 'Connecting Dr. Amanath’s complexity talk with greedy scheduling trade-offs makes this super clear.',
      createdAt: '2026-09-29T18:00:00Z',
      reportCount: 0,
    },
  ];

  const seedAnnouncements: DepartmentAnnouncement[] = [
    {
      id: 'ann-1',
      title: 'KCT CSE Winter Hackathon 2026 — Problem Statements Open',
      kind: 'Hackathon',
      dateLabel: '14 November 2026',
      eventDateISO: '2026-11-14',
      venue: 'Dr. Mahalingam Vigyan Bhavan, KCT',
      registrationUrl: 'https://kct.ac.in/cse-hackathon',
      summary:
        '24-hour departmental build sprint across AI Safety, Campus Sustainability, and Distributed Tooling tracks. Teams of 2–4 CSE students.',
      status: 'Upcoming',
      authorName: 'Dr. S. Meenakshi (HoD, CSE)',
      createdAt: '2026-10-15T09:00:00Z',
    },
    {
      id: 'ann-2',
      title: 'Hands-on Workshop: Zero-Trust Cloud Native Kubernetes',
      kind: 'Workshop',
      dateLabel: '28 October 2026',
      eventDateISO: '2026-10-28',
      venue: 'CSE Cloud Systems Lab, Block B',
      registrationUrl: 'https://kct.ac.in/cse-cloud-workshop',
      summary:
        'Practical lab covering workload identity, network policies, and container image signing for III & IV Year CSE students.',
      status: 'Upcoming',
      authorName: 'Prof. Arvind Kumar (CSE)',
      createdAt: '2026-10-14T10:30:00Z',
    },
    {
      id: 'ann-3',
      title: 'Call for Papers: KCT CSE Student Technical Symposium',
      kind: 'Symposium',
      dateLabel: '21 November 2026',
      eventDateISO: '2026-11-21',
      venue: 'Sarabhai Kalam Theater',
      registrationUrl: 'https://kct.ac.in/cse-symposium',
      summary:
        'Submit extended abstracts on Systems, ML Reliability, and Cryptography for peer review and proceedings publication.',
      status: 'Upcoming',
      authorName: 'CSE Editorial & Research Cell',
      createdAt: '2026-10-12T12:00:00Z',
    },
    {
      id: 'ann-4',
      title: 'International Masterclass: From Digital Literacy to Cyber-AI Fluency',
      kind: 'Guest Lecture',
      dateLabel: '7 August 2026',
      eventDateISO: '2026-08-07',
      venue: 'Sarabhai Kalam Theater',
      registrationUrl: '',
      summary:
        'Keynote session by Mr. Matt Bushby (CEO, Macquarie University Cyber Skills Academy) attended by 450 students and faculty.',
      status: 'Archived',
      authorName: 'Department of CSE',
      createdAt: '2026-08-07T16:00:00Z',
    },
  ];

  const seedAchievements: StudentAchievement[] = [
    {
      id: 'ach-1',
      studentId: 'author-rohan',
      studentName: 'Rohan V.',
      rollNo: '22CS082',
      category: 'Research',
      title: 'Best Student Paper Award — IEEE Conference on Edge Security',
      organization: 'IEEE Madras Section',
      dateLabel: 'September 2026',
      description:
        'Published empirical benchmarks on lightweight post-quantum TLS handshakes for constrained IoT gateways.',
      evidenceUrl: 'https://ieeexplore.ieee.org',
      verificationStatus: 'Verified',
      verifiedBy: 'Dr. S. Meenakshi',
      createdAt: '2026-09-25T10:00:00Z',
    },
    {
      id: 'ach-2',
      studentId: 'author-adithya',
      studentName: 'Adithya N.',
      rollNo: '23CS104',
      category: 'Hackathon',
      title: 'First Place — Smart India Hackathon Regional Finals',
      organization: 'Ministry of Education Innovation Cell',
      dateLabel: 'August 2026',
      description:
        'Built an offline-first telemetry triage platform for rural water distribution grids using Rust and TypeScript.',
      evidenceUrl: 'https://sih.gov.in',
      verificationStatus: 'Verified',
      verifiedBy: 'Prof. Arvind Kumar',
      createdAt: '2026-08-29T14:00:00Z',
    },
    {
      id: 'ach-3',
      studentId: 'author-kavya',
      studentName: 'Kavya S.',
      rollNo: '23CS119',
      category: 'Open Source',
      title: 'Merged Accessibility & Keyboard Focus Core PRs in Vite Docs',
      organization: 'Open Source Community',
      dateLabel: 'October 2026',
      description:
        'Contributed keyboard focus trap fixes and high-contrast documentation navigation improvements.',
      evidenceUrl: 'https://github.com/vitejs/vite',
      verificationStatus: 'Verified',
      verifiedBy: 'Prof. Arvind Kumar',
      createdAt: '2026-10-04T09:15:00Z',
    },
    {
      id: 'ach-4',
      studentId: 'author-nandini',
      studentName: 'Nandini M.',
      rollNo: '24CS035',
      category: 'Certification',
      title: 'AWS Certified Cloud Practitioner & Security Specialty Lab Badge',
      organization: 'Amazon Web Services',
      dateLabel: 'October 2026',
      description:
        'Completed cloud IAM boundary modeling and zero-trust VPC laboratory assessments.',
      evidenceUrl: 'https://aws.amazon.com/certification',
      verificationStatus: 'Pending',
      createdAt: '2026-10-15T11:45:00Z',
    },
  ];

  const seedIssues: NewsletterIssue[] = [
    {
      id: 'nl-1',
      subject: 'The Inkline Weekly Digest · Issue 14 — Systems, Wireless Defense & Winter Hackathon',
      summary:
        'Highlights from our 1C1C wireless security workshop, student-led colonnade study circles, and upcoming Winter Hackathon tracks.',
      highlights: [
        'Where curiosity meets the colonnade: inside our student-led labs',
        'Hardening Campus Wireless Labs Against Rogue Access Points',
        'Winter Hackathon 2026 registration opens for CSE teams',
      ],
      publishedBy: 'CSE Editorial Desk',
      publishedAt: '2026-10-14T08:00:00Z',
      recipientCount: 148,
    },
  ];

  const seedUsers: StoredUserRecord[] = [
    {
      id: 'author-adithya',
      name: 'Adithya N.',
      email: 'adithya.23cs104@kct.ac.in',
      rollNo: '23CS104',
      department: 'Computer Science and Engineering',
      academicYear: 'III Year CSE',
      role: 'student',
      passwordHash: hashPassword('InklineStudent#2026'),
      createdAt: '2026-08-01T09:00:00Z',
    },
    {
      id: 'author-kavya',
      name: 'Kavya S.',
      email: 'kavya.23cs119@kct.ac.in',
      rollNo: '23CS119',
      department: 'Computer Science and Engineering',
      academicYear: 'III Year CSE',
      role: 'student',
      passwordHash: hashPassword('InklineStudent#2026'),
      createdAt: '2026-08-01T09:05:00Z',
    },
  ];

  return {
    users: seedUsers,
    profiles: seedProfiles,
    blogs: seedBlogs,
    comments: seedComments,
    likes: [],
    bookmarks: [],
    followers: ['author-adithya::author-rohan', 'author-adithya::author-kavya'],
    viewKeys: [],
    reports: [],
    announcements: seedAnnouncements,
    achievements: seedAchievements,
    notifications: [
      {
        id: 'notif-seed-1',
        recipientId: 'all',
        type: 'announcement',
        title: 'Winter Hackathon 2026 Open',
        message: 'KCT CSE Winter Hackathon problem statements are now open for student teams.',
        read: false,
        targetId: 'ann-1',
        createdAt: '2026-10-15T09:05:00Z',
      },
      {
        id: 'notif-seed-2',
        recipientId: 'faculty',
        type: 'moderation',
        title: 'Article Awaiting Review',
        message: 'Kavya S. submitted "Federated TinyML on Campus Energy Telemetry Nodes" for approval.',
        read: false,
        targetId: 'pending-federated-edge-iot',
        createdAt: '2026-10-16T08:31:00Z',
      },
      {
        id: 'notif-seed-3',
        recipientId: 'faculty',
        type: 'achievement',
        title: 'Achievement Verification Pending',
        message: 'Nandini M. submitted an AWS certification achievement for faculty verification.',
        read: false,
        targetId: 'ach-4',
        createdAt: '2026-10-15T11:46:00Z',
      },
    ],
    newsletterSubscribers: [
      {
        id: 'sub-seed-1',
        email: 'editorial-archive@kct.ac.in',
        name: 'CSE Reading Room',
        frequency: 'Weekly Digest',
        active: true,
        subscribedAt: '2026-08-10T08:00:00Z',
      },
    ],
    newsletterIssues: seedIssues,
    auditLogs: [
      {
        id: 'audit-seed-1',
        actorId: 'faculty-admin',
        actorName: 'Dr. S. Meenakshi',
        actorRole: 'faculty',
        action: 'PUBLISH_ANNOUNCEMENT',
        targetType: 'announcement',
        targetId: 'ann-1',
        details: 'Published KCT CSE Winter Hackathon 2026 announcement.',
        createdAt: '2026-10-15T09:00:00Z',
      },
      {
        id: 'audit-seed-2',
        actorId: 'faculty-admin',
        actorName: 'Prof. Arvind Kumar',
        actorRole: 'faculty',
        action: 'VERIFY_ACHIEVEMENT',
        targetType: 'achievement',
        targetId: 'ach-3',
        details: 'Verified open-source contribution achievement for Kavya S. (23CS119).',
        createdAt: '2026-10-04T11:00:00Z',
      },
    ],
    reviews: INITIAL_REVIEWS,
    facultyPasscodeHash: null,
  };
}

let cachedDb: PlatformDatabase | null = null;

export function loadDatabase(): PlatformDatabase {
  if (cachedDb) return cachedDb;
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      cachedDb = JSON.parse(raw) as PlatformDatabase;
      return cachedDb;
    }
  } catch {
    // Recreate clean seed database if unreadable
  }
  cachedDb = createSeedDatabase();
  saveDatabase(cachedDb);
  return cachedDb;
}

export function saveDatabase(db: PlatformDatabase): void {
  cachedDb = db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_FILE);
}

export function getReviewsSummaryFromStore(db: PlatformDatabase): {
  average: string;
  count: number;
} {
  const addedReviews = db.reviews.slice(0, Math.max(0, db.reviews.length - INITIAL_REVIEWS.length));
  const totalCount = BASELINE_REVIEW_COUNT + addedReviews.length;
  const baselineScore = BASELINE_REVIEW_COUNT * BASELINE_RATING_AVERAGE;
  const addedScore = addedReviews.reduce((sum, r) => sum + r.rating, 0);
  const average = totalCount > 0 ? (baselineScore + addedScore) / totalCount : 0;
  return {
    average: average.toFixed(1),
    count: totalCount,
  };
}
