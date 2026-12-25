// ══════════════════════════════════════════════════════════
//  RESUME DATA: edit this file to change any text on the site.
//  The 3D model reads it too: containers in the skills yard, floors of the
//  tower and, on the university building, the college name, the CGPA and the
//  framed certificates are built from these lists.
// ══════════════════════════════════════════════════════════
export const DATA = {
  name:     "Rohit Rathaur",
  role:     "Senior Software Engineer",
  tagline:  "Full Stack Developer: .NET, React, Node.js and AI",
  location: "Greater Noida, India",
  email:    "rohitrathaur72@gmail.com",
  phone:    "+91-9650528875",
  linkedin: "linkedin.com/in/rohitrathaur",
  github:   "github.com/RohitRathaur123",
  workSamples: "rohitwork.netlify.app",
  linkedinHref:    "https://www.linkedin.com/in/rohitrathaur/",
  githubHref:      "https://github.com/RohitRathaur123",
  workSamplesHref: "https://rohitwork.netlify.app/",

  summary:
    "Senior Software Engineer at Ajeevi Technologies (Noida) with 3+ years of experience building production web platforms with the MERN stack and .NET. I build complete products: React/TypeScript front ends, Node.js/Express and ASP.NET Core APIs, and SQL Server, MySQL and MongoDB databases, shipped with Docker. My recent work includes real-time 3D digital twins built with Three.js, smart-city monitoring dashboards and a smart waste management platform, and I add AI to the products I build with LLM integration and RAG pipelines.",

  stats: [
    { val: "3+", label: "years of experience" },
    { val: "5",  label: "key projects" },
    { val: "2",  label: "stacks: .NET and MERN" },
    { val: "2",  label: "IBM certifications" },
  ],

  // `stop` is the place in the 3D model that belongs to the project (see world/stops.js).
  // `model` explains what the visitor is looking at.
  projects: [
    {
      stop: "dcim", sign: "DCIM", color: "blue",
      name: "DCIM: 3D Data Centre Digital Twin",
      desc: "A data-centre infrastructure management platform with an interactive real-time 3D digital twin of the facility: racks, servers and equipment as navigable 3D models, live power, cooling, environment and asset dashboards with alerts, and ASP.NET Core Web APIs with SQL Server for sensor, device and asset data.",
      tags: ["React", "Three.js", "ASP.NET Core Web API", "C#", "SQL Server", "REST APIs"],
      model: "Server racks with cold and hot aisles, coolers and the power feed. The roof lifts so you can look inside.",
      live: "https://dcim-react-web.netlify.app",
      github: "https://github.com/RohitRathaur123",
    },
    {
      stop: "city", sign: "Smart City", color: "red",
      name: "Smart City Monitoring Suite",
      desc: "Real-time monitoring dashboards for smart-city infrastructure: flood sensors, environment monitoring, public addressing (PAS), emergency call boxes (ECB), smart poles, variable message displays (VMD) and citizen kiosks, with live device status, alerts, trends and map views.",
      tags: ["React", "ASP.NET Core Web API", "C#", "SQL Server", "REST APIs"],
      model: "The seven device types along the river. Watch the water rise: the flood sensor and the message display react to it.",
    },
    {
      stop: "waste", sign: "Smart Waste", color: "green",
      name: "Smart Waste Management Platform",
      desc: "A city-scale solid waste management platform with an integrated vehicle tracking system (VTS): collection dashboards, live vehicle tracking with map views and trip history, role-based access, and ASP.NET Core APIs with SQL Server stored procedures.",
      tags: ["React", "ASP.NET Core Web API", "C#", "SQL Server", "Stored Procedures"],
      model: "Trucks on their collection route. A bin fills up slowly and empties when a truck stops next to it.",
    },
    {
      stop: "devforge", sign: "DevForge AI", color: "purple",
      name: "DevForge AI: Multi-Agent AI Software Engineering Platform",
      desc: "8 AI agents (requirements to documentation) coordinated by a LangGraph orchestrator. Node.js + Express backend with a Python FastAPI AI service, React + Monaco diff review, RAG and project memory, pluggable LLM providers, Socket.IO real-time updates, JWT roles and a Docker sandbox.",
      tags: ["Node.js", "Express", "React", "MongoDB", "FastAPI", "LangGraph", "LLMs", "RAG"],
      model: "Eight agent workshops around one orchestrator. Work goes back through the centre after every step.",
    },
    {
      stop: "jobagent", sign: "JobAgent", color: "orange",
      name: "JobAgent: Agentic AI Job Search Platform",
      desc: "10 AI agents that find, de-duplicate, verify and rank real job openings against a resume, using 15 legal job-source adapters, local LLMs via Ollama with a rule-based fallback, AI cover letters and dry-run application packets.",
      tags: ["Node.js", "Express", "MongoDB", "React", "Material UI", "Ollama", "AI Agents"],
      model: "Fifteen sources feed one belt, ten agents check it, and only the best matches reach the ranking at the end.",
    },
  ],

  // `from` / `to` are year-month. The tower gets one floor for every month,
  // so the current job adds a new floor by itself each month.
  experience: [
    {
      from: "2026-04", to: null,
      period: "Apr 2026 to present", company: "Ajeevi Technologies Pvt Ltd",
      kind: "Full-time", location: "Noida, India", role: "Senior Software Engineer",
      bullets: [
        "Lead development of <b>3D digital-twin platforms</b> (React + Three.js) for data-centre management (DCIM), power-transmission networks and bus depots",
        "Built a suite of <b>smart-city monitoring dashboards</b> (flood, environment, PAS, ECB, smart pole, VMD and kiosk) with live sensor data and analytics",
        "Designed <b>REST APIs and integrations for IoT sensor data</b>, including a parking-sensor data API delivered to a client",
        "Containerised applications with <b>Docker</b> and integrated <b>LLM-based features</b> into products",
      ],
    },
    {
      from: "2025-01", to: "2026-04",
      period: "Jan 2025 to Mar 2026", company: "Ajeevi Technologies Pvt Ltd",
      kind: "Full-time", location: "Noida, India", role: "Junior Software Developer",
      bullets: [
        "Developed full-stack modules with <b>React, Node.js and ASP.NET Web API</b>, backed by SQL Server stored procedures and MySQL",
        "Built a <b>Smart Waste Management portal</b> with vehicle tracking (VTS) for city deployments",
        "Optimised <b>MySQL queries</b> in production and built reusable dashboard components",
      ],
    },
    {
      from: "2024-07", to: "2025-01",
      period: "Jul 2024 to Jan 2025", company: "Ajeevi Technologies Pvt Ltd",
      kind: "Internship", location: "Noida, India", role: "Software Developer Intern",
      bullets: [
        "Built and maintained web modules using <b>JavaScript, React and .NET Framework / ASP.NET Web API</b>",
        "Worked on API integration, bug fixing and UI improvements for production dashboards",
      ],
    },
    {
      from: "2023-07", to: "2024-07",
      period: "Jul 2023 to Jul 2024", company: "Aqua Mech",
      kind: "Trainee", location: "Greater Noida, India", role: "Software Developer Trainee",
      bullets: [
        "Trained on the <b>MERN stack</b> (MongoDB, Express, React, Node.js) and built responsive web pages with JavaScript and Bootstrap",
        "Built full-stack <b>CRUD modules with REST APIs</b> as part of hands-on project work",
      ],
    },
  ],

  skills: [
    { cat: "Frontend & UI",   color: "blue",   items: ["React.js", "Next.js", "TypeScript", "JavaScript (ES6+)", "HTML5", "CSS3", "Tailwind CSS", "Material UI"] },
    { cat: "3D & Creative",   color: "pink",   items: ["Three.js", "WebGL", "3D Digital Twins", "Interactive 3D Scenes", "GSAP Animations", "Canvas API"] },
    { cat: "Backend & APIs",  color: "green",  items: ["ASP.NET Core / Web API", "C#", "Node.js", "Express.js", "REST APIs", "Python (FastAPI)"] },
    { cat: "AI & LLMs",       color: "purple", items: ["Large Language Models (LLM)", "RAG", "AI Agents", "LangGraph", "Ollama", "Generative AI"] },
    { cat: "Databases",       color: "red",    items: ["SQL Server", "MySQL", "MongoDB", "Stored Procedures"] },
    { cat: "Cloud & DevOps",  color: "orange", items: ["Docker", "AWS", "CI/CD", "Git", "GitHub"] },
    { cat: "Data Viz & Maps", color: "yellow", items: ["Real-time Dashboards", "Leaflet.js", "D3.js", "Geospatial"] },
  ],

  // `sign` is the short name in the frame on the university building.
  certifications: [
    { sign: "IBM", name: "IBM Full Stack Software Developer", issuer: "Coursera", date: "Feb 2026",
      desc: "15 courses: HTML, CSS, JavaScript, Node.js, React, Python, Django, Docker, Kubernetes, OpenShift, CI/CD, Microservices, Serverless, App Security & Generative AI.",
      link: "https://coursera.org/verify/professional-cert/BG7600W3CWAC" },
    { sign: "IBM", name: "IBM Full Stack JavaScript Developer", issuer: "Coursera", date: "Jan 2026",
      desc: "12 courses: HTML, CSS, JavaScript, Git, GitHub, React, Node.js, Express, MongoDB, DevOps, Agile, CI/CD, Docker, Kubernetes, OpenShift & Microservices.",
      link: "https://coursera.org/verify/professional-cert/01A3WZ4C855Z" },
    { sign: "Agile", name: "Agile Methodology Virtual Experience Program", issuer: "Cognizant", date: "Oct 2022",
      desc: "Hands-on virtual experience covering Agile methodology, scrum ceremonies, sprint planning, backlog grooming, and iterative software delivery practices." },
    { sign: "Security", name: "Computer System Security", issuer: "ICT Academy, IIT Kanpur", date: "Mar 2021",
      desc: "Comprehensive course on computer system security fundamentals, cybersecurity principles, threat analysis, and secure system design from IIT Kanpur." },
    { sign: "Python", name: "Python Programming — A Practical Approach", issuer: "ICT Academy, IIT Kanpur", date: "Aug 2021",
      desc: "Practical Python programming covering core syntax, data structures, OOP concepts, file handling, and real-world application development from IIT Kanpur." },
    { sign: "DCA", name: "DCA — Diploma in Computer Applications", issuer: "Computer Applications", date: "Completed",
      desc: "Foundation in computer applications, software tools, office productivity, and fundamental programming concepts." },
  ],

  education: {
    sign: "Education", color: "teal",
    model: "My college, with my certificates on its walls.",
    degree: "Bachelor of Technology", field: "Computer Science & Engineering",
    college: "Accurate Institute of Management and Technology",
    location: "Greater Noida", cgpa: "8.4", year: "2019 to 2023",
  },

  contactNote:
    "Senior Software Engineer based in Greater Noida, India. Open to Full Stack, MERN, .NET and AI Engineer roles.",
};
