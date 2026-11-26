import echoImg from '../assets/echo-messaging.png';

export const projects = [
  {
    id: 'echo', number: '01', title: 'Echo Messaging', category: 'FULL-STACK / REAL-TIME',
    description: 'A real-time chat application with WebSockets, multi-provider authentication, and a deployment pipeline to AWS. Built with Java and Spring Boot.',
    tags: ['Java', 'Spring Boot', 'WebSocket', 'PostgreSQL', 'Docker', 'AWS'],
    liveUrl: 'https://echomessaging.duckdns.org/',
    github: 'https://github.com/theskysid', image: echoImg,
    headline: 'From a message to a live conversation.',
    focus: 'Build the backend for a conversation that keeps moving. Echo brings together real-time communication, authenticated access, and cloud deployment.',
    decisions: [
      { title: 'Keep the conversation open', description: 'Spring Boot WebSockets support real-time communication between the client and server.', label: 'REAL-TIME', tech: 'WebSocket / Spring Boot' },
      { title: 'Know who is connecting', description: 'JWT and multi-provider authentication support secure access to the messaging platform.', label: 'IDENTITY', tech: 'JWT / Authentication' },
      { title: 'Take it beyond localhost', description: 'Docker and a complete CI/CD pipeline carry the service to AWS EC2.', label: 'DELIVERY', tech: 'Docker / AWS EC2 / CI/CD' },
    ],
  },
  {
    id: 'library', number: '02', title: 'Library Management', category: 'BACKEND / SYSTEM DESIGN',
    description: 'A library backend for managing inventory and user access. REST APIs, role-based permissions, and JWT authentication, with MySQL for persistence.',
    tags: ['Java', 'Spring Boot', 'Spring Security', 'JPA', 'MySQL'],
    github: 'https://github.com/theskysid',
    headline: 'The catalog, the inventory, and who can change them.',
    focus: 'Bring structure to a library’s daily operations. The backend combines a RESTful interface, permission-based access, and inventory tracking.',
    decisions: [
      { title: 'Give the catalog a clear interface', description: 'A Java and Spring Boot service exposes the library platform through REST APIs.', label: 'INTERFACE', tech: 'Java / Spring Boot / REST' },
      { title: 'Match access to responsibility', description: 'JWT authentication and role-based access control help protect library operations.', label: 'ACCESS', tech: 'Spring Security / JWT' },
      { title: 'Keep the inventory in order', description: 'JPA and MySQL provide the persistence layer for the inventory-tracking platform.', label: 'PERSISTENCE', tech: 'JPA / MySQL' },
    ],
  },
];
