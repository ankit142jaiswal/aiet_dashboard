const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    institute: {
      type: String,
      enum: ['AIET', 'NSDPI'],
      required: true,
    },
    category: {
      type: String,
      required: true,
      // AIET: Engineering, Paramedical, Pharmacy, Law, Management, Agriculture,
      //       Education, Computer Applications, Arts & Science, Lateral Entry
      // NSDPI: Skill Development
    },
    courseCode: {
      type: String,
      unique: true,
      sparse: true, // some courses may not have codes
      trim: true,
    },
    courseName: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: String, // e.g. "4 Years", "3 Months", "6 Months"
      trim: true,
    },
    baseFee: {
      type: Number,
      required: true,
    },
    // 1 admission = 1 target point regardless of institute (as per requirement)
    targetWeight: {
      type: Number,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
