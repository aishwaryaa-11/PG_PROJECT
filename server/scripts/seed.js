import mongoose from 'mongoose';
import dotenv from 'dotenv';
import PG from '../models/PG.js';
import User from '../models/User.js';

dotenv.config();

const samplePGs = [
  {
    name: 'Stanza Living Dublin House',
    location: 'Near North Campus, Hudson Lane, Delhi',
    city: 'Delhi',
    rent: 9500,
    gender: 'Boys',
    sharing: 'Double Sharing',
    rating: 4.8,
    photos: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Premium student living space right in the heart of Hudson Lane. Specially designed for students of DU North Campus with walking access to colleges. Offers fully-managed services, delicious multi-cuisine meals, high-speed Wi-Fi, and a lively community environment with regular events.',
    rules: [
      'Gate closes at 11:30 PM.',
      'No loud music after 10:00 PM.',
      'Visitors are allowed in the lounge area until 8:00 PM.'
    ],
    deposit: 19000,
    noticePeriod: '1 Month',
    facilities: {
      ac: true,
      wifi: true,
      food: true,
      cctv: true,
      laundry: true,
      powerBackup: true,
      gym: true,
      cleaning: true
    },
    reviews: [
      {
        author: 'Rohan Sharma',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
        rating: 5,
        date: '2 weeks ago',
        comment: 'Absolutely love the food and WiFi speed here. Walkable distance to SRCC. The staff keeps everything clean.'
      },
      {
        author: 'Aman Verma',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=100',
        rating: 4,
        date: '1 month ago',
        comment: 'Great infrastructure, but curfew is slightly strict. Perfect place if you want zero hassle with flatmates.'
      }
    ],
    owner: {
      name: 'Vikram Malhotra',
      phone: '+91 98765 43210',
      email: 'northcamp.dublin@stanzaliving.com'
    }
  },
  {
    name: 'Nestaway Cozy Haven PG',
    location: '4th Block, Koramangala, Bangalore',
    city: 'Bangalore',
    rent: 12500,
    gender: 'Girls',
    sharing: 'Single Room',
    rating: 4.6,
    photos: [
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'A cozy, secure girls-only PG located in the vibrant hub of Koramangala. Perfect for students attending Christ University or working professionals. Offers fully furnished private rooms, healthy home-style food cooked daily, high-speed fiber internet, and 24/7 security with biometric entry.',
    rules: [
      'Gate closes at 10:30 PM.',
      'Male guests strictly prohibited inside the rooms.',
      'Inform the warden in advance for overnight stays outside.'
    ],
    deposit: 25000,
    noticePeriod: '1 Month',
    facilities: {
      ac: true,
      wifi: true,
      food: true,
      cctv: true,
      laundry: true,
      powerBackup: true,
      gym: false,
      cleaning: true
    },
    reviews: [
      {
        author: 'Sneha Rao',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
        rating: 5,
        date: '3 weeks ago',
        comment: 'Very safe, clean, and in a fantastic locality with lots of cafes. The security guard is very helpful.'
      },
      {
        author: 'Divya N.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100',
        rating: 4,
        date: '2 months ago',
        comment: 'The single rooms are well-ventilated. Home food standard is pretty good compared to other PGs in Koramangala.'
      }
    ],
    owner: {
      name: 'Sudha Murthy (Warden)',
      phone: '+91 87654 32109',
      email: 'koramangala.havengirls@nestaway.com'
    }
  },
  {
    name: 'Zolo Stay Elite Hostel',
    location: 'Near Bharti Vidyapeeth, Katraj, Pune',
    city: 'Pune',
    rent: 6800,
    gender: 'Unisex',
    sharing: 'Triple Sharing',
    rating: 4.3,
    photos: [
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Budget-friendly, highly social unisex student housing setup next to Bharti Vidyapeeth Campus. Includes separate wings for boys and girls with shared co-living co-studying common lounges, study hubs, indoor gaming zone, and self-cooking kitchen access. Free high-speed WiFi and laundry facilities.',
    rules: [
      'Common rooms close at 12:00 Midnight.',
      'Clean up the self-cooking counter after use.',
      'Prior entry registration required for outside visitors.'
    ],
    deposit: 10000,
    noticePeriod: '1 Month',
    facilities: {
      ac: false,
      wifi: true,
      food: false,
      cctv: true,
      laundry: true,
      powerBackup: true,
      gym: true,
      cleaning: true
    },
    reviews: [
      {
        author: 'Rahul Deshmukh',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
        rating: 4,
        date: '5 days ago',
        comment: 'Perfect for students looking for low budget. The common area with table tennis is great!'
      },
      {
        author: 'Neha Joshi',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100',
        rating: 4.5,
        date: '1 month ago',
        comment: 'Wifi is super fast. It does not provide food, but there are plenty of options outside the gate.'
      }
    ],
    owner: {
      name: 'Ramesh Kulkarni',
      phone: '+91 76543 21098',
      email: 'katraj.elite@zolostays.com'
    }
  },
  {
    name: 'Skylark Premium Co-Living',
    location: 'Sector 62, Near JP University, Noida',
    city: 'Noida',
    rent: 14000,
    gender: 'Unisex',
    sharing: 'Single Room',
    rating: 4.9,
    photos: [
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Ultra-premium co-living facility located in Sector 62, Noida, with state-of-the-art furnishings and student comforts. Perfect for JP University and Amity students. Each room is fully air-conditioned and features a smart TV, attached luxury bathroom, personal study table, and cleaning service twice a day.',
    rules: [
      'Curfew-free biometric entry (24h accessible).',
      'Loud events require community manager permission.',
      'Maintain hygiene standards in the dining hall.'
    ],
    deposit: 28000,
    noticePeriod: '2 Months',
    facilities: {
      ac: true,
      wifi: true,
      food: true,
      cctv: true,
      laundry: true,
      powerBackup: true,
      gym: true,
      cleaning: true
    },
    reviews: [
      {
        author: 'Kriti Sen',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
        rating: 5,
        date: '1 week ago',
        comment: 'Worth every rupee. The gym is top notch and the food buffet style is excellent. Biometric entry is convenient.'
      }
    ],
    owner: {
      name: 'Aditya Gupta',
      phone: '+91 99988 77766',
      email: 'noida62@skylarkcoliving.com'
    }
  },
  {
    name: 'Ganga Girls Student Residency',
    location: 'Sector 5, Salt Lake, Kolkata',
    city: 'Kolkata',
    rent: 7500,
    gender: 'Girls',
    sharing: 'Double Sharing',
    rating: 4.4,
    photos: [
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Safe, affordable and extremely peaceful girls-only residency situated in the heart of Salt Lake Sector 5. Specially catered for students attending IEM or Techno India. High emphasis on academic environment, hygienic meals (Bengali & North Indian styles), and dedicated student study desks.',
    rules: [
      'Curfew strictly enforced at 10:00 PM.',
      'No guest stays without warden written approval.',
      'No cooking allowed inside individual rooms.'
    ],
    deposit: 15000,
    noticePeriod: '1 Month',
    facilities: {
      ac: false,
      wifi: true,
      food: true,
      cctv: true,
      laundry: true,
      powerBackup: false,
      gym: false,
      cleaning: true
    },
    reviews: [
      {
        author: 'Mita Banerjee',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=100',
        rating: 4.5,
        date: '2 months ago',
        comment: 'Very home-like environment. The food is healthy, and the area is safe to walk even at night.'
      }
    ],
    owner: {
      name: 'Pratima Ray',
      phone: '+91 65432 10987',
      email: 'saltlake.ganga@gmail.com'
    }
  },
  {
    name: 'Sardar Patel PG for Boys',
    location: 'Gandhinagar, Metro Pillar 44, Hyderabad',
    city: 'Hyderabad',
    rent: 8000,
    gender: 'Boys',
    sharing: 'Double Sharing',
    rating: 4.5,
    photos: [
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Affordable, fully furnished PG designed specifically for male students. Conveniently located near the metro station and major coaching hubs in Gandhinagar. Daily South/North Indian food, active high-speed WiFi, laundry services, and 24/7 CCTV surveillance.',
    rules: [
      'Gate curfew at 11:00 PM.',
      'No smoking or drinking allowed inside premises.',
      'Keep individual rooms clean and orderly.'
    ],
    deposit: 8000,
    noticePeriod: '1 Month',
    facilities: {
      ac: true,
      wifi: true,
      food: true,
      cctv: true,
      laundry: true,
      powerBackup: true,
      gym: false,
      cleaning: true
    },
    reviews: [
      {
        author: 'Karthik Rao',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
        rating: 4.5,
        date: '3 weeks ago',
        comment: 'Value for money. The food is decent, and the metro station is just a 2-minute walk.'
      }
    ],
    owner: {
      name: 'Narayana Swamy',
      phone: '+91 77766 55544',
      email: 'spboygandhinagar@gmail.com'
    }
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/staymate';
    console.log(`Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    // Clear DB
    await PG.deleteMany();
    await User.deleteMany();
    console.log('Cleared existing PG and User databases.');

    // Create Owner User
    const ownerUser = await User.create({
      name: 'Malhotra Stays (Owner)',
      email: 'owner@staymate.com',
      password: 'Password123',
      role: 'owner',
      avatarUrl: 'https://ui-avatars.com/api/?name=Malhotra+Stays&background=8B5CF6&color=fff&size=200',
    });
    console.log('Seeded Owner User: owner@staymate.com / Password123');

    // Create Roommate Profiles
    await User.create([
      {
        name: 'Aditya Sen',
        email: 'aditya@example.com',
        password: 'Password123',
        role: 'student',
        college: 'BITS Pilani',
        course: 'B.E. Computer Science',
        year: '2nd Year',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
        hasRoommateProfile: true,
        budget: 9000,
        foodPreference: 'Veg',
        smoking: 'Non-Smoker',
        drinking: 'Non-Drinker',
        sleepTime: '11:00 PM',
        wakeTime: '7:00 AM',
        studyHabits: 'Quiet Library',
        cleanliness: 'Moderate',
        bio: 'Hey! I am a computer science student. I like quiet study spaces and playing chess. Looking for a neat flatmate.',
      },
      {
        name: 'Priya Mehta',
        email: 'priya@example.com',
        password: 'Password123',
        role: 'student',
        college: 'SRM University',
        course: 'B.Tech Biotech',
        year: '3rd Year',
        avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
        hasRoommateProfile: true,
        budget: 13000,
        foodPreference: 'Non-Veg',
        smoking: 'Non-Smoker',
        drinking: 'Occasional',
        sleepTime: '10:00 PM',
        wakeTime: '6:00 AM',
        studyHabits: 'Group Study',
        cleanliness: 'Clean Freak',
        bio: 'Biotech student, early bird, and absolute foodie! I love cooking and keeping my room super clean. Let’s match!',
      },
      {
        name: 'Varun Nair',
        email: 'varun@example.com',
        password: 'Password123',
        role: 'student',
        college: 'Christ University',
        course: 'BBA Finance',
        year: '1st Year',
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
        hasRoommateProfile: true,
        budget: 11000,
        foodPreference: 'Any',
        smoking: 'Smoker',
        drinking: 'Regular',
        sleepTime: '02:00 AM',
        wakeTime: '09:00 AM',
        studyHabits: 'Late Night Owl',
        cleanliness: 'Moderate',
        bio: 'Hey guys, I am Varun. Love exploring night life and playing guitar. I stay up late. Looking for a chilled out flatmate.',
      }
    ]);
    console.log('Seeded 3 mock student roommate profiles.');

    // Assign ownerId to samplePGs and seed analytics metrics
    const pgsWithOwner = samplePGs.map((pg, index) => {
      const viewsCount = 120 + (index * 45) + Math.floor(Math.random() * 25);
      const savesCount = 15 + (index * 9) + Math.floor(Math.random() * 8);
      const reportsCount = index === 2 ? 1 : 0; // 1 report for the 3rd PG stay
      const isVerified = index % 2 === 0; // verified every alternate PG
      
      // Calculate safetyScore
      let safetyScore = 70;
      if (isVerified) safetyScore += 20;
      if (pg.rating >= 4.5) safetyScore += 10;
      else if (pg.rating >= 4.0) safetyScore += 5;
      safetyScore -= (reportsCount * 12);
      safetyScore = Math.max(30, Math.min(100, safetyScore));

      return {
        ...pg,
        viewsCount,
        savesCount,
        reportsCount,
        isVerified,
        safetyScore,
        ownerId: ownerUser._id,
        owner: {
          name: ownerUser.name,
          phone: '+91 98765 43210',
          email: ownerUser.email,
        }
      };
    });

    // Insert Seed Data
    const seeded = await PG.insertMany(pgsWithOwner);
    console.log(`Successfully seeded ${seeded.length} verified PG accommodations into MongoDB.`);

    await mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Database Error:', error);
    process.exit(1);
  }
};

seedDB();
