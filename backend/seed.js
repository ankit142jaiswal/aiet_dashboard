/**
 * seed.js — Populates the database with:
 *   1. All AIET degree/diploma courses (10 categories)
 *   2. NSDPI skill development courses (BPWL, FDMS, etc.)
 *   3. Sample staff hierarchy: 1 Director → 1 Admission Head → 2 Field Officers → 5 PROs each
 *   4. Sample leads and admissions for demo data
 *
 * Run: node seed.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Course = require('./models/Course');
const Lead = require('./models/Lead');
const Admission = require('./models/Admission');

dotenv.config();

// ─── COURSE DATA ──────────────────────────────────────────────

const aietCourses = [
  // Engineering
  { institute: 'AIET', category: 'Engineering', courseName: 'B.Tech - Computer Science & Engineering', duration: '4 Years', baseFee: 85000 },
  { institute: 'AIET', category: 'Engineering', courseName: 'B.Tech - Civil Engineering', duration: '4 Years', baseFee: 75000 },
  { institute: 'AIET', category: 'Engineering', courseName: 'B.Tech - Mechanical Engineering', duration: '4 Years', baseFee: 75000 },
  { institute: 'AIET', category: 'Engineering', courseName: 'B.Tech - Electrical & Electronics Engineering', duration: '4 Years', baseFee: 75000 },
  { institute: 'AIET', category: 'Engineering', courseName: 'Diploma in Engineering (Lateral Entry)', duration: '3 Years', baseFee: 45000 },

  // Paramedical
  { institute: 'AIET', category: 'Paramedical', courseName: 'B.Sc Nursing', duration: '4 Years', baseFee: 90000 },
  { institute: 'AIET', category: 'Paramedical', courseName: 'B.Sc Medical Lab Technology', duration: '3 Years', baseFee: 55000 },
  { institute: 'AIET', category: 'Paramedical', courseName: 'B.Sc Radiology & Imaging Technology', duration: '3 Years', baseFee: 55000 },
  { institute: 'AIET', category: 'Paramedical', courseName: 'D.Pharm', duration: '2 Years', baseFee: 40000 },
  { institute: 'AIET', category: 'Paramedical', courseName: 'GNM (General Nursing & Midwifery)', duration: '3 Years', baseFee: 50000 },

  // Pharmacy
  { institute: 'AIET', category: 'Pharmacy', courseName: 'B.Pharm', duration: '4 Years', baseFee: 70000 },
  { institute: 'AIET', category: 'Pharmacy', courseName: 'M.Pharm', duration: '2 Years', baseFee: 65000 },
  { institute: 'AIET', category: 'Pharmacy', courseName: 'Pharm.D', duration: '6 Years', baseFee: 80000 },

  // Law
  { institute: 'AIET', category: 'Law', courseName: 'B.A LLB (Hons)', duration: '5 Years', baseFee: 65000 },
  { institute: 'AIET', category: 'Law', courseName: 'BBA LLB (Hons)', duration: '5 Years', baseFee: 70000 },
  { institute: 'AIET', category: 'Law', courseName: 'LLB (3 Year)', duration: '3 Years', baseFee: 50000 },
  { institute: 'AIET', category: 'Law', courseName: 'LLM', duration: '2 Years', baseFee: 45000 },

  // Management
  { institute: 'AIET', category: 'Management', courseName: 'BBA (Bachelor of Business Administration)', duration: '3 Years', baseFee: 50000 },
  { institute: 'AIET', category: 'Management', courseName: 'MBA (Master of Business Administration)', duration: '2 Years', baseFee: 75000 },
  { institute: 'AIET', category: 'Management', courseName: 'BBA - Hospital Management', duration: '3 Years', baseFee: 55000 },

  // Agriculture
  { institute: 'AIET', category: 'Agriculture', courseName: 'B.Sc Agriculture', duration: '4 Years', baseFee: 55000 },
  { institute: 'AIET', category: 'Agriculture', courseName: 'B.Sc Horticulture', duration: '4 Years', baseFee: 50000 },
  { institute: 'AIET', category: 'Agriculture', courseName: 'M.Sc Agriculture', duration: '2 Years', baseFee: 45000 },

  // Education
  { institute: 'AIET', category: 'Education', courseName: 'B.Ed (Bachelor of Education)', duration: '2 Years', baseFee: 40000 },
  { institute: 'AIET', category: 'Education', courseName: 'D.El.Ed (Diploma in Elementary Education)', duration: '2 Years', baseFee: 25000 },
  { institute: 'AIET', category: 'Education', courseName: 'M.Ed (Master of Education)', duration: '2 Years', baseFee: 45000 },

  // Computer Applications
  { institute: 'AIET', category: 'Computer Applications', courseName: 'BCA (Bachelor of Computer Applications)', duration: '3 Years', baseFee: 45000 },
  { institute: 'AIET', category: 'Computer Applications', courseName: 'MCA (Master of Computer Applications)', duration: '2 Years', baseFee: 55000 },
  { institute: 'AIET', category: 'Computer Applications', courseName: 'B.Sc Computer Science', duration: '3 Years', baseFee: 40000 },

  // Arts & Science
  { institute: 'AIET', category: 'Arts & Science', courseName: 'B.A (Bachelor of Arts)', duration: '3 Years', baseFee: 25000 },
  { institute: 'AIET', category: 'Arts & Science', courseName: 'B.Sc (Bachelor of Science)', duration: '3 Years', baseFee: 30000 },
  { institute: 'AIET', category: 'Arts & Science', courseName: 'B.Com (Bachelor of Commerce)', duration: '3 Years', baseFee: 28000 },
  { institute: 'AIET', category: 'Arts & Science', courseName: 'M.A (Master of Arts)', duration: '2 Years', baseFee: 25000 },

  // Lateral Entry
  { institute: 'AIET', category: 'Lateral Entry', courseName: 'B.Tech Lateral Entry (3rd Year)', duration: '3 Years', baseFee: 65000 },
  { institute: 'AIET', category: 'Lateral Entry', courseName: 'B.Pharm Lateral Entry', duration: '3 Years', baseFee: 55000 },
];

const nsdpiCourses = [
  // BPWL series — Beauty & Wellness
  { institute: 'NSDPI', category: 'Beauty & Wellness', courseCode: 'BPWL-401', courseName: 'Beauty Parlour & Wellness (Basic)', duration: '3 Months', baseFee: 8000 },
  { institute: 'NSDPI', category: 'Beauty & Wellness', courseCode: 'BPWL-402', courseName: 'Beauty Parlour & Wellness (Advanced)', duration: '6 Months', baseFee: 15000 },
  { institute: 'NSDPI', category: 'Beauty & Wellness', courseCode: 'BPWL-403', courseName: 'Mehndi & Bridal Makeup', duration: '3 Months', baseFee: 7000 },

  // FDMS series — Fashion Design & Management
  { institute: 'NSDPI', category: 'Fashion & Design', courseCode: 'FDMS-401', courseName: 'Fashion Design (Basic)', duration: '3 Months', baseFee: 9000 },
  { institute: 'NSDPI', category: 'Fashion & Design', courseCode: 'FDMS-402', courseName: 'Fashion Design & Merchandising', duration: '6 Months', baseFee: 18000 },
  { institute: 'NSDPI', category: 'Fashion & Design', courseCode: 'FDMS-403', courseName: 'Embroidery & Textile Design', duration: '3 Months', baseFee: 7500 },

  // IT & Digital Skills
  { institute: 'NSDPI', category: 'IT & Digital Skills', courseCode: 'ITS-401', courseName: 'Basic Computer & MS Office', duration: '3 Months', baseFee: 6000 },
  { institute: 'NSDPI', category: 'IT & Digital Skills', courseCode: 'ITS-402', courseName: 'Digital Marketing & Social Media', duration: '3 Months', baseFee: 8500 },
  { institute: 'NSDPI', category: 'IT & Digital Skills', courseCode: 'ITS-403', courseName: 'Web Design & Development (Basic)', duration: '6 Months', baseFee: 12000 },
  { institute: 'NSDPI', category: 'IT & Digital Skills', courseCode: 'ITS-404', courseName: 'Tally & GST Accounting', duration: '3 Months', baseFee: 7000 },

  // Healthcare Assistant
  { institute: 'NSDPI', category: 'Healthcare', courseCode: 'HCA-401', courseName: 'General Duty Assistant (GDA)', duration: '6 Months', baseFee: 10000 },
  { institute: 'NSDPI', category: 'Healthcare', courseCode: 'HCA-402', courseName: 'Home Health Aide', duration: '3 Months', baseFee: 7500 },
  { institute: 'NSDPI', category: 'Healthcare', courseCode: 'HCA-403', courseName: 'Phlebotomy Technician', duration: '3 Months', baseFee: 8000 },

  // Hospitality
  { institute: 'NSDPI', category: 'Hospitality', courseCode: 'HSP-401', courseName: 'Food & Beverage Service', duration: '3 Months', baseFee: 7000 },
  { institute: 'NSDPI', category: 'Hospitality', courseCode: 'HSP-402', courseName: 'Housekeeping & Front Office', duration: '3 Months', baseFee: 7000 },
  { institute: 'NSDPI', category: 'Hospitality', courseCode: 'HSP-403', courseName: 'Cookery & Food Production', duration: '6 Months', baseFee: 11000 },

  // Electrical & Plumbing
  { institute: 'NSDPI', category: 'Electrical & Trades', courseCode: 'ELT-401', courseName: 'Electrician & Wireman', duration: '6 Months', baseFee: 9000 },
  { institute: 'NSDPI', category: 'Electrical & Trades', courseCode: 'ELT-402', courseName: 'Solar Panel Installation', duration: '3 Months', baseFee: 8500 },
  { institute: 'NSDPI', category: 'Electrical & Trades', courseCode: 'ELT-403', courseName: 'Plumbing & Sanitation', duration: '3 Months', baseFee: 7000 },
];

// ─── STAFF HIERARCHY ──────────────────────────────────────────

const staffData = {
  director: {
    name: 'Dr. Ramesh Kumar',
    email: 'director@aiet.edu.in',
    password: 'Director@123',
    role: 'DIRECTOR',
    phone: '9800000001',
    monthlyTarget: 0,
  },
  admissionHead: {
    name: 'Priya Sharma',
    email: 'head@aiet.edu.in',
    password: 'Head@12345',
    role: 'ADMISSION_HEAD',
    phone: '9800000002',
    monthlyTarget: 0,
  },
  fieldOfficers: [
    {
      name: 'Suresh Patel',
      email: 'fo1@aiet.edu.in',
      password: 'FO1@12345',
      role: 'FIELD_OFFICER',
      phone: '9800000010',
      monthlyTarget: 50,
    },
    {
      name: 'Anjali Singh',
      email: 'fo2@aiet.edu.in',
      password: 'FO2@12345',
      role: 'FIELD_OFFICER',
      phone: '9800000011',
      monthlyTarget: 50,
    },
  ],
  pros: [
    // Under Field Officer 1 (5 PROs)
    { name: 'Amit Verma', email: 'pro1@aiet.edu.in', password: 'PRO1@12345', role: 'PRO', phone: '9900000001', monthlyTarget: 10, foIndex: 0 },
    { name: 'Neha Gupta', email: 'pro2@aiet.edu.in', password: 'PRO2@12345', role: 'PRO', phone: '9900000002', monthlyTarget: 10, foIndex: 0 },
    { name: 'Rahul Das', email: 'pro3@aiet.edu.in', password: 'PRO3@12345', role: 'PRO', phone: '9900000003', monthlyTarget: 10, foIndex: 0 },
    { name: 'Sunita Rao', email: 'pro4@aiet.edu.in', password: 'PRO4@12345', role: 'PRO', phone: '9900000004', monthlyTarget: 10, foIndex: 0 },
    { name: 'Vikram Joshi', email: 'pro5@aiet.edu.in', password: 'PRO5@12345', role: 'PRO', phone: '9900000005', monthlyTarget: 10, foIndex: 0 },
    // Under Field Officer 2 (5 PROs)
    { name: 'Kavya Nair', email: 'pro6@aiet.edu.in', password: 'PRO6@12345', role: 'PRO', phone: '9900000006', monthlyTarget: 10, foIndex: 1 },
    { name: 'Deepak Mehta', email: 'pro7@aiet.edu.in', password: 'PRO7@12345', role: 'PRO', phone: '9900000007', monthlyTarget: 10, foIndex: 1 },
    { name: 'Pooja Iyer', email: 'pro8@aiet.edu.in', password: 'PRO8@12345', role: 'PRO', phone: '9900000008', monthlyTarget: 10, foIndex: 1 },
    { name: 'Arun Krishnan', email: 'pro9@aiet.edu.in', password: 'PRO9@12345', role: 'PRO', phone: '9900000009', monthlyTarget: 10, foIndex: 1 },
    { name: 'Meena Pillai', email: 'pro10@aiet.edu.in', password: 'PRO10@1234', role: 'PRO', phone: '9900000010', monthlyTarget: 10, foIndex: 1 },
  ],
};

// ─── SEED FUNCTION ────────────────────────────────────────────

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Lead.deleteMany({}),
      Admission.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Insert courses
    const insertedCourses = await Course.insertMany([...aietCourses, ...nsdpiCourses]);
    console.log(`Inserted ${insertedCourses.length} courses`);

    // Insert Director
    const director = await User.create(staffData.director);

    // Insert Admission Head (manager = Director)
    const head = await User.create({
      ...staffData.admissionHead,
      managerId: director._id,
    });

    // Insert Field Officers (manager = Admission Head)
    const fieldOfficers = [];
    for (const fo of staffData.fieldOfficers) {
      const created = await User.create({ ...fo, managerId: head._id });
      fieldOfficers.push(created);
    }

    // Insert PROs (manager = their Field Officer)
    const pros = [];
    for (const pro of staffData.pros) {
      const created = await User.create({
        name: pro.name,
        email: pro.email,
        password: pro.password,
        role: pro.role,
        phone: pro.phone,
        monthlyTarget: pro.monthlyTarget,
        managerId: fieldOfficers[pro.foIndex]._id,
      });
      pros.push(created);
    }
    console.log(`Inserted ${pros.length} PROs under ${fieldOfficers.length} Field Officers`);

    // Sample demo admissions for current month
    const currentMonth = new Date();
    const aietEngCourses = insertedCourses.filter(
      (c) => c.institute === 'AIET' && c.category === 'Engineering'
    );
    const nsdpiCoursesSample = insertedCourses.filter((c) => c.institute === 'NSDPI');

    const sampleAdmissions = [];
    const students = [
      'Rahul Sharma', 'Priya Singh', 'Arjun Patel', 'Divya Nair', 'Kiran Kumar',
      'Sneha Reddy', 'Rohit Gupta', 'Ananya Das', 'Sunil Joshi', 'Pooja Verma',
    ];

    for (let i = 0; i < 10; i++) {
      const pro = pros[i % pros.length];
      const fo = fieldOfficers[staffData.pros[i % pros.length].foIndex];
      const course = i % 2 === 0 ? aietEngCourses[i % aietEngCourses.length] : nsdpiCoursesSample[i % nsdpiCoursesSample.length];

      sampleAdmissions.push({
        studentName: students[i],
        phone: `98000${10000 + i}`,
        courseId: course._id,
        proId: pro._id,
        fieldOfficerId: fo._id,
        feePaid: course.baseFee * 0.5,
        totalFee: course.baseFee,
        status: 'VERIFIED',
        verifiedAt: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i + 1),
        academicYear: '2026-27',
      });
    }

    await Admission.insertMany(sampleAdmissions);
    console.log(`Inserted ${sampleAdmissions.length} sample admissions (all verified)`);

    // Sample leads
    const sampleLeads = pros.slice(0, 5).map((pro, i) => ({
      studentName: `Lead Student ${i + 1}`,
      phone: `97000${10000 + i}`,
      assignedProId: pro._id,
      interestedCourse: insertedCourses[i * 3]._id,
      status: ['COLD', 'WARM', 'HOT', 'WARM', 'HOT'][i],
      source: 'WALK_IN',
    }));
    await Lead.insertMany(sampleLeads);
    console.log(`Inserted ${sampleLeads.length} sample leads`);

    console.log('\n✅ Seed complete! Login credentials:');
    console.log('  Director:       director@aiet.edu.in  / Director@123');
    console.log('  Admission Head: head@aiet.edu.in      / Head@12345');
    console.log('  Field Officer 1: fo1@aiet.edu.in      / FO1@12345');
    console.log('  Field Officer 2: fo2@aiet.edu.in      / FO2@12345');
    console.log('  PRO 1:          pro1@aiet.edu.in      / PRO1@12345');
    console.log('  PRO 2:          pro2@aiet.edu.in      / PRO2@12345');

    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seed();
