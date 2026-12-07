// lib/applications.js — validation for course applications.
import {
  ALL_COURSES,
  CENTRES,
  EDUCATION_LEVELS,
  GENDERS,
  REFERRAL_SOURCES,
  SCHEDULES,
} from "@/data/applyOptions";

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = (v, list) => (list.includes(v) ? v : "");

/**
 * Validates and cleans a raw application payload.
 * Used on the client (for instant feedback) and on the server (the source of truth).
 * @returns {{ data: object, errors: Record<string, string> }}
 */
export function validateApplication(raw = {}) {
  const data = {
    fullName: str(raw.fullName, 120),
    email: str(raw.email, 160).toLowerCase(),
    phone: str(raw.phone, 30),
    gender: oneOf(str(raw.gender, 40), GENDERS),
    dateOfBirth: str(raw.dateOfBirth, 10),
    educationLevel: oneOf(str(raw.educationLevel, 80), EDUCATION_LEVELS),
    course: oneOf(str(raw.course, 160), ALL_COURSES),
    centre: oneOf(str(raw.centre, 40), CENTRES),
    schedule: oneOf(str(raw.schedule, 40), SCHEDULES),
    referralSource: oneOf(str(raw.referralSource, 40), REFERRAL_SOURCES),
    notes: str(raw.notes, 2000),
  };

  const errors = {};
  if (data.fullName.length < 2) errors.fullName = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "Enter a valid email address.";
  const digits = data.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) errors.phone = "Enter a valid phone number.";
  if (!data.course) errors.course = "Choose a course.";
  if (!data.centre) errors.centre = "Choose a centre.";
  if (!data.educationLevel) errors.educationLevel = "Choose your highest qualification.";
  if (!data.schedule) errors.schedule = "Choose a class schedule.";

  if (data.dateOfBirth) {
    const dob = new Date(data.dateOfBirth);
    const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000);
    if (Number.isNaN(age) || age < 10 || age > 90) errors.dateOfBirth = "Enter a valid date of birth.";
  }

  return { data, errors };
}
