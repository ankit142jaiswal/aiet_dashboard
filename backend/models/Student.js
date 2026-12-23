const mongoose = require('mongoose');

/**
 * Student / Candidate
 * Tracks every person who approaches the institution about a course.
 *
 * source values:
 *   PRO_REFERRED  — brought in by a PRO (proId + snapshotted fieldOfficerId)
 *   FO_REFERRED   — brought in directly by a Field Officer
 *   WALK_IN       — came on their own
 *   ONLINE        — website / social media enquiry
 *   CAMP          — education camp / event
 *   OTHER
 *
 * status lifecycle:
 *   ENQUIRY → COUNSELLED → ENROLLED → (Admission record created)
 *                                 ↘ DROPPED
 */
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: { type: String, lowercase: true, trim: true, default: null },
    address: { type: String, trim: true },
    dateOfBirth: { type: Date, default: null },
    gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER', null], default: null },

    interestedCourseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    interestedCourseText: { type: String, trim: true },

    source: {
      type: String,
      enum: ['PRO_REFERRED', 'FO_REFERRED', 'WALK_IN', 'ONLINE', 'CAMP', 'OTHER'],
      required: true,
      default: 'WALK_IN',
    },

    // Set when source === PRO_REFERRED
    proId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    // Snapshotted from PRO.managerId or set directly for FO_REFERRED
    fieldOfficerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    // Staff member who registered the record
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    status: {
      type: String,
      enum: ['ENQUIRY', 'COUNSELLED', 'ENROLLED', 'DROPPED'],
      default: 'ENQUIRY',
    },

    // Linked once student converts to an admission
    admissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admission', default: null },

    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

studentSchema.index({ proId: 1, status: 1 });
studentSchema.index({ fieldOfficerId: 1, status: 1 });
studentSchema.index({ phone: 1 });
studentSchema.index({ source: 1, createdAt: -1 });
studentSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Student', studentSchema);
