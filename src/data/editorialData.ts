import type { Article, EventReport, Review, ReviewCategory } from '../types/editorial';

export const EVENT_REPORTS: EventReport[] = [
  {
    id: 'beyond-the-digital-age',
    number: '01',
    category: 'Cybersecurity × Artificial Intelligence',
    filterGroup: 'Cybersecurity',
    headingDate: '03-08-2026',
    eventDate: '7 August 2026',
    title: 'Beyond the Digital Age',
    subtitle: 'Building a Cyber-AI Ready Future',
    speaker: 'Mr. Matt Bushby',
    designation: "CEO, Macquarie University's Cyber Skills Academy",
    participants: 450,
    audience: '450 Students & Faculty Members',
    location: 'Sarabhai Kalam Theater, Kumaraguru College of Technology',
    accent: '#6D28D9',
    symbol: '◈',
    tags: [
      'Artificial Intelligence',
      'Cybersecurity',
      'Cyber-AI Fluency',
      'Responsible AI',
      'AI Governance',
    ],
    description:
      'An international masterclass exploring Cyber-AI Fluency, responsible AI adoption, data privacy, identity protection and the future of intelligent cybersecurity.',
    images: [
      {
        src: '/src/assets/images/event_cyber_ai_1797523467777.jpg',
        caption: 'Students and faculty attending the Cyber-AI masterclass at Sarabhai Kalam Theater',
      },
    ],
    sections: [
      {
        heading: 'Beyond the Digital Age',
        body: 'As artificial intelligence reshapes the world, the ability to use technology is no longer enough. Understanding how to use it responsibly and protect it has become equally important.',
      },
      {
        heading: 'Building a Cyber-AI Ready Future',
        body: "The future belongs not merely to those who can work with technology, but to those who can understand, question and secure it. Exploring this very idea, the Department of Computer Science and Engineering, in collaboration with the Departments of Information Technology and Artificial Intelligence and Data Science, organised an international masterclass titled From Digital Literacy to Cyber-AI Fluency: Securing India's Intelligent Future on 7 August 2026.",
      },
      {
        heading: 'An International Masterclass',
        body: "Held at Sarabhai Kalam Theater, the masterclass brought together an impressive audience of 450 students and faculty members. The session featured Matt Bushby, CEO of Macquarie University's Cyber Skills Academy, who shared valuable insights into the increasingly interconnected worlds of Artificial Intelligence and Cybersecurity.",
      },
      {
        heading: 'From Digital Literacy to Cyber-AI Fluency',
        body: 'The discussion went beyond the conventional understanding of digital literacy, introducing participants to the concept of Cyber-AI Fluency. With AI becoming deeply integrated into everyday applications and professional environments, the session highlighted the importance of understanding AI governance, responsible AI adoption, data privacy and identity protection.',
      },
      {
        heading: 'Understanding AI-Enabled Cyber Threats',
        body: 'A particularly significant aspect was the growing landscape of AI-enabled cyber threats. While artificial intelligence presents immense opportunities for innovation, it also introduces new security challenges. Recognising these challenges and developing the ability to respond responsibly are essential skills for the next generation of technology professionals.',
      },
      {
        heading: 'Continuous Learning and Industry Readiness',
        body: 'The masterclass also emphasised the importance of continuous learning and industry-oriented skill development, encouraging participants to explore opportunities through Coursera and remain prepared for an evolving technological landscape.',
      },
      {
        heading: 'A Community Ready for the Future',
        body: 'With participation from 450 members of the academic community, the session served as a reminder that building an intelligent future requires more than technological advancement. It requires awareness, responsibility and the ability to innovate securely.',
      },
      {
        heading: 'The Bigger Picture',
        body: 'Because the future is not just about making technology smarter; it is about making our use of it wiser and safer.',
      },
    ],
  },
  {
    id: 'the-invisible-battlefield',
    number: '02',
    category: 'Cybersecurity × Wireless Networks',
    filterGroup: 'Cybersecurity',
    headingDate: '05-10-2026',
    eventDate: '6 October 2026',
    title: 'The Invisible Battlefield',
    subtitle: 'Uncovering the Hidden Risks of Wireless Networks',
    speaker: 'CSE Cybersecurity Track',
    designation: '1C1C Technical Session · Wireless Network Security',
    participants: 71,
    audience: '71 Participants',
    location: 'KCT Administration Block, DAA Lab',
    accent: '#0E7490',
    symbol: '⌁',
    tags: [
      'Wireless Network Security',
      'IEEE 802.11',
      'WLAN Vulnerabilities',
      'Ethical Hacking',
      'Network Protection',
    ],
    description:
      'An insightful technical session exploring IEEE 802.11, WEP vulnerabilities, traffic sniffing, WLAN scanning and wireless network protection.',
    images: [
      {
        src: '/src/assets/images/event_wireless_lab_1797523468020.jpg',
        caption: 'RF spectrum waveform analysis and WLAN diagnostic setup at the DAA Lab',
      },
    ],
    sections: [
      {
        heading: 'The Invisible Battlefield',
        body: 'Every wireless connection opens a gateway to convenience. But behind that convenience lies a world of vulnerabilities that demands attention, awareness and expertise.',
      },
      {
        heading: 'The Importance of Wireless Security',
        body: 'In an era where connectivity has become essential to everyday life, securing wireless networks is no longer an optional technical skill. From personal devices to large-scale organisational systems, wireless communication plays a vital role in keeping the digital world connected.',
      },
      {
        heading: 'Hacking Wireless Networks',
        body: 'The Department of Computer Science and Engineering, Kumaraguru College of Technology, organised a 1C1C session on Hacking Wireless Networks on 6 October 2026 at the KCT Administration Block, DAA Lab.',
      },
      {
        heading: 'An Interactive Technical Session',
        body: 'The session brought together 71 participants, providing an opportunity to explore the security mechanisms and vulnerabilities associated with wireless networking.',
      },
      {
        heading: 'Exploring IEEE 802.11 Security',
        body: 'The technical focus centred on the IEEE 802.11 wireless networking standard and the security challenges surrounding Wireless Local Area Networks (WLANs). Participants were introduced to concepts such as WEP vulnerabilities, traffic sniffing and WLAN scanning, along with an exploration of wireless attacks.',
      },
      {
        heading: 'Understanding Hidden Vulnerabilities',
        body: 'These concepts offer an important perspective on how seemingly invisible wireless communication can become a point of vulnerability when security measures are inadequate. Understanding how weaknesses emerge is a crucial step towards recognising potential risks and developing stronger network protection strategies.',
      },
      {
        heading: 'From Vulnerability to Protection',
        body: 'Beyond exploring vulnerabilities, the session highlighted the importance of applying appropriate security techniques to safeguard WLAN environments. It encouraged a shift in perspective: rather than viewing cybersecurity solely as a means of responding to threats, it is equally important to understand vulnerabilities before they can become risks.',
      },
      {
        heading: 'The Cybersecurity Perspective',
        body: 'The session reinforced an essential principle of cybersecurity — understanding how systems can be compromised is an important part of learning how to protect them.',
      },
      {
        heading: 'Building Safer Wireless Networks',
        body: 'As wireless connectivity continues to expand, the ability to identify security risks and build safer networks remains an indispensable skill for aspiring computer science professionals.',
      },
    ],
  },
  {
    id: 'behind-the-standards',
    number: '03',
    category: 'Academic Excellence',
    filterGroup: 'Academic Excellence',
    headingDate: '08-09-2026',
    eventDate: '10 September 2026',
    title: 'Behind the Standards',
    subtitle: 'A Commitment to Academic Excellence',
    speaker: 'Dr. R. Manjuladevi',
    designation:
      'Professor, PSG Institute of Technology and Applied Research (PSG I-Tech) · External Auditor',
    participants: 31,
    audience: '30 Internal Faculty · 1 External Auditor',
    location: 'Kumaraguru College of Technology',
    accent: '#B45309',
    symbol: '◎',
    tags: [
      'NBA Audit',
      'Academic Excellence',
      'Quality Assurance',
      'Faculty Course Files',
    ],
    description:
      'An NBA Audit focused on faculty course-file documentation, systematic evaluation, academic accountability and continuous improvement.',
    sections: [
      {
        heading: 'A Commitment to Academic Excellence',
        body: 'Excellence in education is not measured only by what happens inside a classroom. It is also reflected in the planning, documentation, evaluation and continuous improvement that take place behind the scenes.',
      },
      {
        heading: 'Maintaining Academic Standards',
        body: 'At the heart of a strong academic institution lies a commitment to maintaining standards and continually improving the quality of education. An important part of this process is ensuring that academic practices are systematically documented, reviewed and evaluated.',
      },
      {
        heading: 'NBA Audit at KCT',
        body: 'The Department of Computer Science and Engineering, Kumaraguru College of Technology, conducted an NBA Audit on 10 September 2026 at the institution.',
      },
      {
        heading: 'External Audit and Participation',
        body: 'The audit focused on the review of faculty course files, bringing together 30 internal faculty members and an external auditor, Dr. R. Manjuladevi, Professor at PSG Institute of Technology and Applied Research (PSG I-Tech).',
      },
      {
        heading: 'The Importance of Faculty Course Files',
        body: 'Course files form an important part of academic documentation. They provide a structured record of course-related information and serve as a reference for reviewing the academic processes followed by faculty members. Their systematic evaluation contributes to maintaining consistency, transparency and accountability in academic practices.',
      },
      {
        heading: 'Evaluation That Strengthens Quality',
        body: 'The audit provided an opportunity to examine these records and assess the documentation maintained by the department. With an external perspective brought into the process, the review also reflected the importance of evaluation in strengthening institutional quality standards.',
      },
      {
        heading: 'Beyond Documentation',
        body: 'Although much of the work involved in academic quality assurance happens away from the spotlight, its impact extends into every classroom. Well-maintained academic records and systematic evaluation contribute to a learning environment that values structure, responsibility and continuous improvement.',
      },
      {
        heading: 'A Commitment That Continues',
        body: "The NBA audit was more than a documentation exercise; it represented the department's ongoing commitment to academic quality and institutional excellence.",
      },
      {
        heading: 'The Bigger Picture',
        body: 'Because excellence is not a one-time achievement. It is a standard that must be consistently maintained, reviewed and strengthened.',
      },
    ],
  },
  {
    id: 'from-p-to-np-completeness',
    number: '04',
    category: 'Algorithms × Theory',
    filterGroup: 'Algorithms',
    headingDate: '09-10-2026',
    eventDate: '12 October 2026',
    title: 'From P to NP-Completeness',
    subtitle: 'Understanding the Complexity Behind Every Algorithm',
    speaker: 'Dr. Amanath R.',
    designation: 'Chief Architect, Code Ideas Solutions / MS Labs Private Limited',
    participants: 305,
    audience: '300 Students · 5 Faculty',
    location: 'Kumaraguru College of Technology',
    accent: '#4D5E3C',
    symbol: '∑',
    tags: ['P vs NP', 'NP-Completeness', 'Approximation'],
    description:
      'A technical session connecting computational complexity, approximation algorithms and real-world optimisation challenges.',
    sections: [
      {
        heading: 'When Finding an Answer Is Not the Same as Finding the Best Answer',
        body: 'The Department of Computer Science and Engineering organised the technical session Computational Complexity and Approximation Algorithms: P to NP-Completeness at Kumaraguru College of Technology.',
      },
      {
        heading: 'P, NP and Computational Complexity',
        body: 'The session explored P, NP, NP-Hard and NP-Complete problems. P represents decision problems solvable in polynomial time, while NP represents decision problems whose proposed solutions can be verified in polynomial time.',
      },
      {
        heading: 'The P versus NP Question',
        body: 'The discussion explored whether a solution that can be verified efficiently can also be found efficiently. This remains one of the major unanswered questions in theoretical computer science.',
      },
      {
        heading: 'Approximation Algorithms',
        body: 'For complex optimisation problems, finding an absolute optimal solution may require impractical computational time. Approximation algorithms aim to produce solutions close to optimal within reasonable computational time.',
      },
      {
        heading: 'Real-World Applications',
        body: 'Scheduling, routing, resource allocation and optimisation were discussed as practical applications of computational complexity and algorithm design.',
      },
      {
        heading: 'Learning from Industry Perspectives',
        body: 'Led by Dr. Amanath R., Chief Architect at Code Ideas Solutions / MS Labs Private Limited, the session connected theoretical foundations with practical problem-solving approaches.',
      },
      {
        heading: 'Beyond Writing Code',
        body: 'The session encouraged students to analyse problems, evaluate possible solutions and choose algorithms that balance accuracy and efficiency as problem sizes grow.',
      },
    ],
  },
  {
    id: 'department-lateral-immersion-2026',
    number: '05',
    category: 'Student Engagement',
    filterGroup: 'Student Engagement',
    headingDate: '28-08-2026',
    eventDate: '28 August 2026 · 10:30 AM–12:30 PM',
    title: 'Department Lateral Immersion 2026',
    subtitle: 'From Strangers to Squad',
    speaker: 'Not specified',
    designation:
      'Organized by Department of Computer Science & Engineering (DA CSE) in collaboration with Kumaraguru School of Innovation (KSI)',
    participants: 39,
    audience: '39 Lateral-Entry Students · 2nd Year CSE',
    location: 'Venue not specified',
    accent: '#7C3AED',
    symbol: '✳',
    tags: [
      'Lateral-Entry Students',
      'Teamwork',
      'Communication',
      'Creativity',
      'Student Engagement',
    ],
    images: [
      {
        src: '/src/assets/images/image1.png',
        caption: 'Department Lateral Immersion 2026 event poster',
      },
    ],
    description:
      'A welcoming event for lateral-entry students to connect with their peers, build friendships, and develop a strong sense of belonging in the CSE department.',
    sections: [
      {
        heading: 'Event Overview',
        body: 'The Department of Computer Science & Engineering (DA CSE), in collaboration with Kumaraguru School of Innovation (KSI), welcomed 2nd Year CSE lateral-entry students on 28 August 2026 from 10:30 AM to 12:30 PM.',
      },
      {
        heading: 'Objective',
        body: 'The event provided lateral-entry students with a comfortable platform to interact and build new friendships. It focused on easing initial barriers, encouraging teamwork, and creating a strong sense of belonging within the department.',
      },
      {
        heading: 'Whisper Challenge',
        body: 'Participants passed a whispered message along a team chain, testing their listening, concentration, communication, and teamwork skills.',
      },
      {
        heading: 'Debate',
        body: 'Participants expressed their opinions on thought-provoking topics within a time limit, enhancing confidence, public speaking, and critical thinking.',
      },
      {
        heading: 'Story Building Challenge',
        body: 'Participants collaboratively created stories by connecting ideas, encouraging creativity, imagination, spontaneity, and teamwork.',
      },
      {
        heading: 'Event Highlights',
        body: 'Interactive ice-breakers helped students connect and mingle. Team challenges promoted communication, creativity, and collaboration, while debate and storytelling encouraged confidence and self-expression. The fun-filled atmosphere transformed new acquaintances into friends and teammates.',
      },
      {
        heading: 'Financial Summary',
        body: 'AAD sanctioned ₹2,000. ₹387 was spent from DA and reimbursed.',
      },
      {
        heading: 'Prize Distribution',
        body: 'An overall handmade crown will be awarded to the lateral-entry student in each slot who demonstrates outstanding involvement and enthusiasm. Recognition is based on active participation, teamwork, performance, and consistent involvement throughout the event.',
      },
      {
        heading: 'Student Coordinators',
        body: 'Aswitha K (25BCS047) and Nandhini 5 (24BCS181).',
      },
      {
        heading: 'Outcomes & Impact',
        body: 'The event helped lateral-entry students overcome initial hesitation, interact with peers, and develop a stronger sense of belonging in the CSE community. It also promoted communication, teamwork, confidence, creativity, and new friendships.',
      },
      {
        heading: 'Conclusion',
        body: 'The Department Lateral Immersion 2026 provided a welcoming and engaging platform for students to connect, collaborate, and create memorable experiences. It reflected its theme, “From Strangers to Squad,” by turning unfamiliar faces into new friends and teammates.',
      },
    ],
  },
  {
    id: 'decode-to-discover-2026',
    number: '06',
    category: 'Student Engagement',
    filterGroup: 'Student Engagement',
    headingDate: '30-09-2026',
    eventDate: '30 September 2026 · 5:00–6:30 PM',
    title: 'Decode To Discover 2026',
    subtitle: 'A Treasure Hunt Beyond the Ordinary',
    speaker: 'Not specified',
    designation:
      'Organized by the Department Association of Computer Science & Engineering (DA CSE) in collaboration with Kumaraguru School of Innovation (KSI)',
    participants: 36,
    audience: 'KI Students · 10 Teams of 3–5',
    location:
      'Mahatma Gandhi Central Library · Sarabhai Kalam Theatre · The Orb · Ahimsa Vanam · Pickleball Court',
    accent: '#A16207',
    symbol: '⌖',
    tags: [
      'Campus Treasure Hunt',
      'Founders Day',
      'Gandhi Jayanthi',
      'Teamwork',
      'Problem Solving',
    ],
    images: [
      {
        src: '/src/assets/images/image2.png',
        caption: 'Decode To Discover 2026 event poster',
      },
    ],
    description:
      'A team-based campus treasure hunt that brought students together through location-based clues, mini-challenges, hidden tokens, and a final challenge.',
    sections: [
      {
        heading: 'Event Overview',
        body: 'Decode To Discover was organized by the Department Association of Computer Science & Engineering (DA CSE), in collaboration with Kumaraguru School of Innovation (KSI), on 30 September 2026 from 5:00 PM to 6:30 PM. The event was open to KI students as part of the Founders Day and Gandhi Jayanthi celebrations.',
      },
      {
        heading: 'Objective',
        body: 'The team-based campus treasure hunt offered an engaging experience beyond the classroom. Through location-based clues, mini-challenges, and hidden tokens, it encouraged teamwork, logical thinking, observation, problem-solving, and quick decision-making while promoting active student participation.',
      },
      {
        heading: 'Event Flow',
        body: 'The game followed a Discover → Challenge → Collect → Continue → Complete → Win format. Teams were assigned an alphabet and a starting clue leading to one of five campus locations. At each station, the DA member in charge conducted a mini-challenge; successful teams received their next clue and token. After completing all five stations and collecting their tokens, teams solved a final challenge and returned to the Assembly Point. Solutions were verified, and winners were determined by successful completion and finishing time.',
      },
      {
        heading: 'Treasure Hunt Locations',
        body: 'Mahatma Gandhi Central Library; the side steps of Sarabhai Kalam Theatre; The Orb; Ahimsa Vanam; and the Pickleball Court.',
      },
      {
        heading: 'Event Highlights',
        body: 'Teams explored five campus locations, followed alphabet-based clues, completed mini-challenges, and collected tokens before the final challenge. The gameplay encouraged collaboration and active participation, while successful completion and finishing time determined the winners. All participants received a token of appreciation, with special prizes for the Top 3 teams.',
      },
      {
        heading: 'Financial Summary',
        body: 'AAD sanctioned ₹4,000. The amount spent from DA was ₹0.',
      },
      {
        heading: 'Recognition & Appreciation',
        body: 'Every participating student received an individual participation gift. The Top 3 teams were additionally recognized with special prizes based on successful completion and finishing time.',
      },
      {
        heading: 'Student Coordinators',
        body: 'Nehaa Vetrivel (25BCS232) and Amrita Vinod Kumar (25BCS031).',
      },
      {
        heading: 'Outcomes & Impact',
        body: 'The event strengthened teamwork and communication, encouraged logical reasoning, observation, and problem-solving, and promoted interaction among students. Ten teams participated out of 15 registered teams, with 36 students attending out of 61 registered participants. Students engaged actively with the challenges and responded positively to the experience.',
      },
      {
        heading: 'Conclusion',
        body: 'Decode To Discover successfully combined campus exploration, mini-challenges, teamwork, and problem-solving into an engaging Founders Day and Gandhi Jayanthi celebration. With 36 participants across 10 teams, it offered a lively, memorable activity beyond the classroom and was well received by participants.',
      },
    ],
  },
  {
    id: 'innovex-2026',
    number: '07',
    category: 'Student Engagement',
    filterGroup: 'Student Engagement',
    headingDate: '22-09-2026',
    eventDate: '22 September 2026',
    title: 'INNOVEX 2026',
    subtitle: 'Innovate · Build · Showcase',
    speaker: 'Not specified',
    designation:
      'Organized by the Department of Computer Science & Engineering (DA CSE) in collaboration with Kumaraguru School of Innovation (KSI)',
    participants: null,
    audience: 'Not specified',
    location: 'ADM 209',
    accent: '#C2410C',
    symbol: '✦',
    tags: [
      'Project Expo',
      'Student Innovation',
      'AI and Digital Innovation',
      'Sustainability',
      'Smart Cities',
    ],
    images: [
      {
        src: '/src/assets/images/image3.png',
        caption: 'INNOVEX 2026 project expo poster',
      },
    ],
    description:
      'A student project expo where innovators presented solutions, demonstrated technical skills, and competed across four specialized tracks for recognition and cash prizes.',
    sections: [
      {
        heading: 'Event Overview',
        body: 'INNOVEX 2026 was organized by the Department of Computer Science & Engineering (DA CSE), in collaboration with Kumaraguru School of Innovation (KSI), on 22 September 2026 at ADM 209.',
      },
      {
        heading: 'Objective',
        body: 'The project expo gave students with innovative solutions a platform to present their projects, demonstrate technical skills, and compete across specialized innovation tracks for recognition and exclusive cash prizes.',
      },
      {
        heading: 'Innovation Tracks',
        body: 'Human First: healthcare, accessibility, and education. Planet First: climate, sustainability, and agriculture. AI & Digital Innovation: AI/ML, software, and applications. City of Tomorrow: mobility, infrastructure, and smart cities.',
      },
      {
        heading: 'Event Highlights',
        body: 'Live project demonstrations showcased prototypes and technical skills. Projects addressed real-world challenges across four interdisciplinary tracks. The expo provided a competitive evaluation platform and encouraged collaboration with mentors, peers, and innovation organizations.',
      },
      {
        heading: 'Financial Highlights',
        body: 'AAD sanctioned ₹0. The amount spent from DA was ₹0; prize money was sent directly to the winners’ bank accounts.',
      },
      {
        heading: 'Rewards & Prize Distribution',
        body: 'Projects were evaluated on innovation, technical implementation, practical viability, and presentation quality. Winners received recognition and exclusive cash prizes.',
      },
      {
        heading: 'Student Coordinators',
        body: 'Rithanya K V (24BCS226) and Shruthi Khanna S L (25BCS364).',
      },
      {
        heading: 'Outcomes & Impact',
        body: 'INNOVEX promoted hands-on application of technical concepts, product development, innovation, and problem-solving. It showcased student-led projects across multidisciplinary engineering and digital technology domains.',
      },
      {
        heading: 'Conclusion',
        body: 'INNOVEX 2026 brought student innovators together under the ethos “Innovate → Build → Showcase,” presenting creative prototypes designed to address real-world challenges in healthcare, sustainability, AI-driven digital systems, and smart-city infrastructure.',
      },
    ],
  },
  {
    id: 'teachers-day-celebration-2026',
    number: '08',
    category: 'Faculty Engagement',
    filterGroup: 'Faculty Engagement',
    headingDate: '05-09-2026',
    eventDate: '5 September 2026 · 11:30 AM–1:30 PM',
    title: 'Teachers’ Day Celebration 2026',
    subtitle: 'Celebrating the Guiding Lights Behind Every Success',
    speaker: 'Not specified',
    designation:
      'Organized by the Department of Computer Science & Engineering (DA CSE) in collaboration with Kumaraguru School of Innovation (KSI)',
    participants: 34,
    audience: 'CSE Department Faculty Members',
    location: 'Admin Block (ADM 209)',
    accent: '#37335D',
    symbol: '✦',
    tags: [
      'Faculty Appreciation',
      'Teachers’ Day',
      'Games',
      'Music',
      'Department Community',
    ],
    images: [
      {
        src: '/src/assets/images/image4.png',
        caption: 'Teachers’ Day Celebration 2026 event poster',
      },
    ],
    description:
      'A joyful celebration thanking CSE faculty for their guidance, dedication, and contribution through games, music, appreciation, and shared activities.',
    sections: [
      {
        heading: 'Event Overview',
        body: 'The Department of Computer Science & Engineering (DA CSE), in collaboration with Kumaraguru School of Innovation (KSI), held the Teachers’ Day Celebration on 5 September 2026 from 11:30 AM to 1:30 PM at the Admin Block (ADM 209). The event welcomed CSE department faculty members.',
      },
      {
        heading: 'Objective',
        body: 'The celebration expressed gratitude and appreciation to the department’s faculty members. It offered teachers a joyful, interactive platform to relax, take part in engaging activities, strengthen connections, and create memorable moments together.',
      },
      {
        heading: 'Truth or Dare',
        body: 'Faculty members picked a fun truth question and an engaging dare from two bowls. An online spin-the-wheel random name picker determined participation order, making the activity spontaneous and fair.',
      },
      {
        heading: 'Find the Teacher',
        body: 'Volunteers thought of another teacher and shared interesting clues without revealing their identity. Other participants guessed who the teacher was, encouraging observation, interaction, and friendly engagement.',
      },
      {
        heading: 'Music Jam',
        body: 'Background music and faculty song requests created a lively music session where teachers were encouraged to sing along and participate.',
      },
      {
        heading: 'Gifts and Hampers',
        body: 'Tokens of appreciation were prepared to recognize faculty members’ guidance, dedication, and valuable contribution to the CSE Department.',
      },
      {
        heading: 'Event Highlights',
        body: 'The celebration featured interactive games, Truth or Dare, clue-based challenges, music and singing, a cake-cutting ceremony, appreciation gifts, hampers and mini-certificates, and group photography.',
      },
      {
        heading: 'Financial Summary',
        body: 'AAD sanctioned ₹8,000. ₹5,310 was spent from DA and reimbursed.',
      },
      {
        heading: 'Recognition & Appreciation',
        body: 'Each faculty hamper included a thoughtful gift, a personalized mini-certificate with a special title, a Teachers’ Day card with a personalized message, and chocolates to recognize teachers’ ongoing guidance and dedication.',
      },
      {
        heading: 'Student Coordinators',
        body: 'Shruthi Khanna S L (25BCS364) and Shruthi V (24BCS266).',
      },
      {
        heading: 'Outcomes & Impact',
        body: 'The celebration gave faculty a chance to step away from regular academic responsibilities and enjoy an interactive experience. Games and group activities encouraged laughter, teamwork, and spontaneity, strengthened interpersonal connections, and expressed appreciation for faculty members’ ongoing support.',
      },
      {
        heading: 'Conclusion',
        body: 'The Teachers’ Day Celebration 2026 created a cheerful, memorable experience for CSE faculty. Through games, music, cake-cutting, appreciation gifts, and shared moments, it celebrated the invaluable role teachers play in shaping and inspiring students.',
      },
    ],
  },
];

export const FEATURED_STORY: Article = {
  id: 'architecture-of-student-inquiry',
  title: 'Where curiosity meets the colonnade: inside our student-led labs',
  category: 'Campus',
  readTime: '5 min read',
  publishedDate: 'October 2026',
  author: 'Adithya N. & Editorial Desk',
  authorRole: 'CSE Student Editorial Board',
  excerpt:
    'How late-afternoon conversations between lectures evolved into peer-led research circles, open-source sprints, and shared technical notebooks across the department.',
  image: '/src/assets/images/featured_campus_story_1797523463735.jpg',
  imageAlt: 'Students conversing in the sunlit campus colonnade holding notebooks',
  imageCaption:
    'Fig. 1 — Afternoon discussions outside the academic block following a seminar on systems design.',
  pullQuote:
    'The most memorable breakthroughs rarely begin in a silent exam hall; they start in the ten-minute debate along the walkway right after class.',
  featured: true,
  paragraphs: [
    'Walk past the shaded colonnade at 4:15 PM on a Wednesday and you will notice a familiar rhythm. Notebooks remain open long after the lecture bell fades, whiteboards get sketched on tablet screens, and second-year undergraduates trade architecture ideas with final-year project leads.',
    'Over the past two semesters, the Department of Computer Science and Engineering has seen a quiet shift in how students approach learning beyond graded assignments. Rather than treating algorithms, distributed systems, and security strictly as syllabus units, small peer circles now meet weekly to dissect research papers and test prototypes together.',
    'These informal gatherings complement structured department events like the Cyber-AI masterclass and 1C1C technical workshops. What starts as a question during a guest lecture often turns into a working repository by the weekend, documented carefully so incoming batches can follow the reasoning step by step.',
    'As The Inkline Editorial enters a new issue, our aim remains simple: to preserve these conversations in print-inspired clarity—giving student writers, builders, and reviewers a quiet, deliberate home for ideas that deserve more than a passing chat message.',
  ],
};

export const LATEST_ARTICLES: Article[] = [
  {
    id: 'life-beyond-the-classroom',
    title: 'Life beyond the classroom',
    category : 'Campus',
    readTime: '4 min read',
    publishedDate: 'October 2026',
    author: 'Kavya S.',
    authorRole: 'III Year CSE',
    excerpt:
      'From dusk study tables under the courtyard canopy to weekend hack sprints, student clubs are turning theory into shared craft.',
    image: '/src/assets/images/article_campus_life_1797523465714.jpg',
    imageAlt: 'Students gathered around a stone courtyard table with laptops and notebooks',
    imageCaption: 'Fig. 2 — Peer mentoring session on the campus lawn.',
    pullQuote:
      'When you build alongside peers from different semesters, debugging becomes a shared language rather than a solitary hurdle.',
    paragraphs: [
      'A computer science degree is often summarised by credit hours and lab evaluations, yet much of the real growth happens outdoors at stone tables between scheduled sessions.',
      'This semester, student-run study groups introduced structured code walkthroughs where freshmen pair with seniors to untangle data structures, version control workflows, and clean API design.',
      'By documenting mistakes alongside working solutions, these sessions lower the barrier for newcomers and remind experienced builders why clarity in explanation matters as much as speed in implementation.',
    ],
  },
  {
    id: 'understanding-a-changing-world',
    title: 'Understanding a changing world',
    category: 'Technology',
    readTime: '6 min read',
    publishedDate: 'September 2026',
    author: 'Rohan V.',
    authorRole: 'IV Year CSE',
    excerpt:
      'As AI systems move into critical infrastructure, engineers must balance algorithmic capability with verifiable safety and mathematical rigour.',
    image: '/src/assets/images/article_tech_world_1797523466975.jpg',
    imageAlt: 'Silicon wafer, brass caliper, prism, and an algorithms textbook on a stone desk',
    imageCaption: 'Fig. 3 — Bridging silicon foundations and formal algorithmic analysis.',
    pullQuote:
      'Speed without verification creates fragile systems; understanding complexity and governance keeps innovation accountable.',
    paragraphs: [
      'Modern software engineering sits at an unusual crossroads. High-level models can generate boilerplate in seconds, yet the underlying constraints of latency, memory bandwidth, wireless security, and computational complexity remain stubbornly physical.',
      'Insights from our recent sessions on P versus NP-Completeness and IEEE 802.11 security underscore the same lesson: abstractions only empower engineers who understand what happens beneath them.',
      'Tomorrow’s systems architects will not simply assemble frameworks—they will audit model boundaries, reason about approximation guarantees, and design resilient protocols from first principles.',
    ],
  },
  {
    id: 'a-thought-worth-considering',
    title: 'A thought worth considering',
    category: 'Perspectives',
    readTime: '3 min read',
    publishedDate: 'September 2026',
    author: 'Nandini M.',
    authorRole: 'Editorial Columnist',
    excerpt:
      'Why keeping a physical margin notebook in an age of instant search sharpens technical thinking and deepens reflective writing.',
    image: '/src/assets/images/article_perspectives_1797523466981.jpg',
    imageAlt: 'Open linen notebook with handwritten notes, fountain pen, and reading glasses',
    imageCaption: 'Fig. 4 — Marginalia and longhand reflections from the editorial desk.',
    pullQuote:
      'Writing slowly forces every vague assumption onto the page where it can finally be examined.',
    paragraphs: [
      'In a week dominated by terminal windows and rapid notifications, opening an unlined notebook feels almost rebellious. Yet some of the clearest system designs begin on paper before a single line of TypeScript is written.',
      'Longhand notes impose a productive friction. Without copy-paste or instant autocomplete, you are compelled to condense a forty-minute lecture into three precise sentences and one honest question in the margin.',
      'Whether sketching a state machine or drafting an editorial essay, slowing down the first draft remains the fastest route to original thought.',
    ],
  },
];

export const BASELINE_REVIEW_COUNT = 24;
export const BASELINE_RATING_AVERAGE = 4.8;

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    name: 'Ananya R.',
    roll: '23CS101',
    rating: 5,
    category: 'Event Experience',
    message: 'The event reports are clear, informative and beautifully presented.',
    helpfulCount: 18,
    createdAt: '2026-10-14T10:00:00Z',
  },
  {
    id: 'rev-2',
    name: 'Karthik S.',
    roll: '23CS118',
    rating: 5,
    category: 'Department Content',
    message: "A thoughtful way to showcase the department's learning experiences.",
    helpfulCount: 15,
    createdAt: '2026-10-13T14:20:00Z',
  },
  {
    id: 'rev-3',
    name: 'Priya M.',
    roll: '23CS142',
    rating: 4,
    category: 'Event Experience',
    message: 'Easy to explore and useful for understanding each event.',
    helpfulCount: 12,
    createdAt: '2026-10-11T09:30:00Z',
  },
  {
    id: 'rev-4',
    name: 'Raghav P.',
    roll: '23CS156',
    rating: 5,
    category: 'Content Quality',
    message: 'The detailed reports make the activities easy to understand and memorable.',
    helpfulCount: 11,
    createdAt: '2026-10-09T16:45:00Z',
  },
  {
    id: 'rev-5',
    name: 'Meera K.',
    roll: '23CS173',
    rating: 5,
    category: 'Visual Experience',
    message: 'The visual gallery and report sections provide a complete view of the event.',
    helpfulCount: 9,
    createdAt: '2026-10-07T11:15:00Z',
  },
  {
    id: 'rev-6',
    name: 'Vishnu A.',
    roll: '23CS188',
    rating: 4,
    category: 'Department Content',
    message: 'Professional presentation and well-organised information for students.',
    helpfulCount: 8,
    createdAt: '2026-10-05T15:00:00Z',
  },
];

export const REVIEW_CATEGORIES: ReviewCategory[] = [
  'Event Experience',
  'Content Quality',
  'Visual Experience',
  'Department Content',
];
