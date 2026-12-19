import { links } from './profile.js';

// A project declares its own stack. The UI finds all matching projects automatically.
const groups = {
  Programming: [
    ['Python', 'python', 'I use Python to prepare datasets, train classifiers and build web services.'],
    ['Java', 'coffee', 'Android screens, device data and Firebase callbacks in AgriSense AI.'],
    ['JavaScript', 'javascript', 'Browser interactions, trip accounting and local storage in TrailTab.'],
    ['TypeScript', 'typescript', 'Typed interfaces for web apps and a remote-controlled TV launcher.'],
    ['SQL', 'database', 'Relational queries and database programming, including my Oracle coursework.'],
    ['C', 'c', 'Procedural programming and work with low-level data structures.'],
  ],
  Frontend: [
    ['React', 'react', 'Reusable interfaces for assessment workflows, reporting and agent tools.'],
    ['Next.js', 'nextdotjs', 'Page routing, server endpoints and dashboards in AssessFlow.'],
    ['HTML', 'html5', 'Accessible forms, documents and the structure of browser-based applications.'],
    ['CSS', 'css', 'Responsive layouts, themes and visible focus states for keyboard and remote controls.'],
    ['Tailwind CSS', 'tailwindcss', 'Utility classes for forms, navigation and responsive components.'],
    ['Bootstrap', 'bootstrap', 'The responsive grid in the standalone edition of TrailTab.'],
  ],
  Backend: [
    ['Node.js', 'nodedotjs', 'JavaScript services for assessment, expense and AI workflows.'],
    ['Express.js', 'express', 'API routing, input validation and retry handling for shared ledgers.'],
    ['FastAPI', 'fastapi', 'Python APIs for AI-assisted routing in RouteIQ.', 'routeiq', 'RouteIQ'],
    ['REST APIs', 'route', 'Interfaces between browser clients and backend assessment or expense records.'],
    ['Flask', 'flask', 'A Python web layer for Android permission analysis.'],
  ],
  'AI/ML': [
    ['Scikit-learn', 'scikitlearn', 'Random forest experiments on Android permission data.'],
    ['Pandas', 'pandas', 'Preparing feature tables from permission datasets.'],
    ['Machine Learning', 'brainCircuit', 'Classification and decision support for practical applications.'],
    ['Generative AI', 'sparkles', 'Exploring code generation and shared context across specialised agents.'],
    ['AI Agents', 'workflow', 'Planning how software development tasks pass between agents.'],
  ],
  Databases: [
    ['PostgreSQL', 'postgresql', 'Relational data for question banks, submissions and reports.'],
    ['MongoDB', 'mongodb', 'Trip records, transaction history and aggregation in the TrailTab team edition.'],
    ['Firebase', 'firebase', 'Authentication and real-time updates between Android and field hardware.'],
    ['Supabase', 'supabase', 'Backend data and authentication for web applications.'],
    ['MySQL', 'mysql', 'Working with tables and relational queries.'],
    ['Redis', 'redis', 'Exploring state management and fast access to shared data.'],
  ],
  Tools: [
    ['Git', 'git', 'Tracking changes, reviewing diffs and collaborating across branches.'],
    ['GitHub', 'github', 'Sharing public code, managing projects and working with teammates.'],
    ['VS Code', 'vscode', 'Editing and debugging web and Python projects.'],
    ['Postman', 'postman', 'Checking API requests and responses against collections.'],
    ['Android Studio', 'androidstudio', 'Building and testing Java screens for Android phones.'],
    ['Docker', 'docker', 'Learning container-based development environments and deployment workflows.'],
    ['Vercel', 'vercel', 'Hosting websites and frontend deployments.'],
    ['Power BI', 'chartNoAxesColumn', 'Exploring patterns in data and communicating results through dashboards.'],
  ],
  IoT: [
    ['ESP32', 'espressif', 'The microcontroller linking field measurements to the network.'],
    ['Arduino', 'arduino', 'Arduino tooling for the ESP32 firmware in AgriSense AI.'],
    ['Sensors', 'radioTower', 'Soil moisture, temperature, humidity and light readings for irrigation decisions.'],
    ['IoT', 'network', 'Connecting the field device, data store and mobile controls.'],
  ],
};

export const skillGroups = ['All', ...Object.keys(groups)];
export const skills = Object.entries(groups).flatMap(([group, entries]) =>
  entries.map(([name, icon, detail, external, label]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name, group, icon, detail, link: external && links.github + '/' + external, label,
  })));
