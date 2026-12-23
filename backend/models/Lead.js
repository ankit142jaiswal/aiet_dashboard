const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    interestedCourse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
    },
    assignedProId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['COLD', 'WARM', 'HOT', 'CONVERTED', 'DROPPED'],
      default: 'COLD',
    },
    notes: {
      type: String,
      trim: true,
    },
    source: {
      type: String,
      enum: ['WALK_IN', 'PHONE', 'REFERRAL', 'CAMP', 'ONLINE', 'OTHER'],
      default: 'OTHER',
    },
    followUpDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Indexes for fast lookup by PRO and status
leadSchema.index({ assignedProId: 1, status: 1 });
leadSchema.index({ phone: 1 });

module.exports = mongoose.model('Lead', leadSchema);
