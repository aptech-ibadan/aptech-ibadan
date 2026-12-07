// Options for the /apply form. Shared by the page (to render choices) and the
// API (to validate what is submitted), so the two can never drift apart.
import { COURSE } from "@/const";

// Titles match the course pages under /courses/[slug], so a link from a course
// page (/apply?course=<title>) preselects the right option.
export const DIPLOMA_COURSES = [
  "Aptech Certifed Computer Professional with AI",
  "Diploma in MIS and Cross-Platform App Development",
  "Diploma in Data Science, AI, and Machine Learning",
  "Diploma in Network Administration",
  "Diploma in Cybersecurity and Digital Forensics",
  "Advanced Certificate in Network & Security (ACNS)",
  "Arena Multimedia Specialist Program (AMSP)",
  "Certificate in Realtime 3D & Game Art",
  "Certificate in VFX for Animation & Films",
];

export const SHORT_COURSES = COURSE;

export const COURSE_GROUPS = [
  { label: "Diploma & certificate programmes", courses: DIPLOMA_COURSES },
  { label: "Short courses", courses: SHORT_COURSES },
];

export const ALL_COURSES = [...DIPLOMA_COURSES, ...SHORT_COURSES];

export const CENTRES = ["Agodi", "Ring Road", "Bodija"];

export const GENDERS = ["Female", "Male", "Prefer not to say"];

export const EDUCATION_LEVELS = [
  "Secondary school (SSCE / WAEC / NECO)",
  "OND / NCE",
  "HND / Bachelor's degree",
  "Master's degree or higher",
  "Other",
];

export const SCHEDULES = ["Weekday mornings", "Weekday afternoons", "Weekends", "Flexible"];

export const REFERRAL_SOURCES = [
  "Instagram",
  "Facebook",
  "TikTok",
  "Google search",
  "Friend or family",
  "Flyer / billboard",
  "Open day / event",
  "Other",
];

export const APPLICATION_STATUSES = ["new", "contacted", "enrolled", "declined"];
