// model/Application.js
import mongoose from "mongoose";

const ApplicationSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    gender: { type: String, trim: true },
    dateOfBirth: { type: Date },
    educationLevel: { type: String, trim: true },
    course: { type: String, required: true, trim: true },
    centre: { type: String, required: true, trim: true },
    schedule: { type: String, trim: true },
    referralSource: { type: String, trim: true },
    notes: { type: String, trim: true },
    // Promotion the applicant qualified for when they applied, e.g. "Black Friday · 10% off".
    // Set by the server from the submission time, never by the browser.
    offer: { type: String, trim: true },
    // Admissions workflow, edited from the admin dashboard.
    status: { type: String, default: "new", index: true },
    adminNote: { type: String, trim: true },
  },
  { timestamps: true },
);

ApplicationSchema.index({ createdAt: -1 });

export default mongoose.models.Application ||
  mongoose.model("Application", ApplicationSchema);
