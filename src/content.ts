export const links = {
  email: 'mailto:a39faisa@uwaterloo.ca',
  linkedin: 'https://www.linkedin.com/in/syed-abdullah-faisal/',
  github: 'https://github.com/Abdulcool',
  resume: './Abdullah_Faisal_RESUME.pdf',
}

export const filters = ['All work', 'Robotics', 'Computer Vision', 'Embedded Systems'] as const
export type Filter = typeof filters[number]

export const projects = [
  {
    id: 'drive', index: '01', category: 'Robotics', title: 'VEX Autonomous Robotics',
    period: '2023–2026', color: '#b19aff',
    summary: 'Competition robots with autonomous and driver-control systems built around PID and odometry.',
    details: 'Led a five-member team through three seasons and helped design, fabricate, program, and test more than 14 robots. Implemented PID control and odometry across 30 autonomous routines per season using VEX V5 motors, inertial sensors, and encoders.',
    result: 'Competed at the 2025 VEX World Championship in Dallas and won the Syncrude Design Award at the Alberta Provincial Championship.',
    tags: ['C++', 'PROS', 'VEX V5', 'PID Control'],
  },
  {
    id: 'vision', index: '02', category: 'Computer Vision', title: 'Smart Attendance System',
    period: '2023 / 2025', color: '#8adddc',
    summary: 'A Raspberry Pi system for real-time facial recognition and emotion analysis.',
    details: 'Used image processing for face detection and feature extraction, then combined OpenCV and TensorFlow for real-time recognition and sentiment analysis.',
    result: 'Best Theme Award at the HDSB Ontario District-Wide Hackathon and finalist at Eastern Michigan University’s Dare2Design EMUiNVENT competition.',
    tags: ['Python', 'OpenCV', 'TensorFlow', 'Raspberry Pi'],
  },
  {
    id: 'irrigation', index: '03', category: 'Embedded Systems', title: 'Smart Irrigation System',
    period: 'UTech Digital Education', color: '#f0b77f',
    summary: 'An Arduino teaching project that connects sensors, relays, and real-time monitoring.',
    details: 'Designed and delivered an automated irrigation project during STEM teaching internships, giving students a hands-on example of how sensor readings can control a physical system.',
    result: 'One of several hands-on embedded systems and IoT projects developed and delivered during the internships.',
    tags: ['Arduino', 'C/C++', 'Sensors', 'Relays'],
  },
  {
    id: 'track', index: '04', category: 'Embedded Systems', title: 'Python–Arduino Finger Tracking',
    period: 'UTech Digital Education', color: '#ef9fbe',
    summary: 'A hands-on project linking Python finger tracking with Arduino hardware.',
    details: 'Developed a Python–Arduino finger-tracking system using PyFirmata as part of hands-on engineering instruction at UTech Digital Education.',
    result: 'Used as a teaching project alongside embedded systems, robotics, and IoT applications.',
    tags: ['Python', 'Arduino', 'PyFirmata'],
  },
] as const

export type Project = typeof projects[number]
export const selectProjects = (filter: Filter) => projects.filter((project) => filter === 'All work' || project.category === filter)

export const experience = [
  { date: 'JAN – APR 2027', role: 'Electrical Engineering Co-op Intern', place: 'VIYA Environmental', incoming: true, description: 'Will support thermal remediation through electrical soil profiling, monitoring, remediation design, and technical reporting.' },
  { date: 'JUL 2023 – AUG 2026', role: 'STEM Teaching Intern', place: 'UTech Digital Education Ltd.', description: 'Taught more than 250 international students over 480+ hours across four internships. Recognized as Young STEM Teacher of the Year for three consecutive years.' },
  { date: 'NOV 2023 – MAY 2026', role: 'Team Captain & Lead Programmer', place: 'VEX Robotics Team 45519C', description: 'Led a five-member competition team across three seasons and implemented PID control and odometry for autonomous routines.' },
  { date: 'NOV 2023 – MAY 2026', role: 'Founder & President', place: 'High School Arduino Robotics Club', description: 'Founded the school’s first Arduino Robotics Club and taught embedded systems, electronics, and programming to 35+ students.' },
]

export const skills = [
  { title: 'Embedded & Control', items: ['Arduino', 'Raspberry Pi', 'PID Control', 'Odometry', 'PROS VEX', 'PyFirmata'] },
  { title: 'Programming & Vision', items: ['Python', 'C/C++', 'OpenCV', 'TensorFlow', 'VS Code'] },
  { title: 'Modeling & Prototyping', items: ['MATLAB', 'Simulink', 'Tinkercad Circuits'] },
]

export const certifications = ['IBM Machine Learning with Python', 'DeepLearning.AI AI for Everyone', 'MATLAB Onramp', 'Simulink Onramp']
