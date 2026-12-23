const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema(
  {
    // Link to lead (optional - can admit without prior lead)
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      default: null,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },

    // --- Hierarchical Credit Attribution ---
    // Direct credit: the PRO who closed the sale
    proId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'PRO is required'],
    },
    // SNAPSHOTTED at time of admission creation so team transfers don't
    // alter historical credit. This is the single source of truth for
    // Field Officer rollup queries.
    fieldOfficerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    feePaid: {
      type: Number,
      required: [true, 'Fee paid is required'],
      min: 0,
    },
    totalFee: {
      type: Number,
    },

    // Status gate: only VERIFIED admissions count toward targets
    status: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'CANCELLED'],
      default: 'PENDING',
    },
    // Set when admission is fee-verified — triggers target credit
    verifiedAt: {
      type: Date,
      default: null,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    academicYear: {
      type: String, // e.g. "2026-27"
      trim: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Indexes for fast monthly rollup aggregation
admissionSchema.index({ proId: 1, verifiedAt: 1, status: 1 });
admissionSchema.index({ fieldOfficerId: 1, verifiedAt: 1, status: 1 });
admissionSchema.index({ status: 1, verifiedAt: 1 });

module.exports = mongoose.model('Admission', admissionSchema);
