import { MongoClient, ObjectId } from 'mongodb';

import dns from 'dns';
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}

const uri = process.env.MONGODB_URI || 'mongodb://harikishorereddy9908_db_user:GeonixaLoom@ac-qdl9dar-shard-00-00.lsj9dut.mongodb.net:27017,ac-qdl9dar-shard-00-01.lsj9dut.mongodb.net:27017,ac-qdl9dar-shard-00-02.lsj9dut.mongodb.net:27017/loom?ssl=true&replicaSet=atlas-b0p3vc-shard-0&authSource=admin&appName=Cluster0';

async function run() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    const db = client.db('loom');
    const coursesCol = db.collection('courses');

    // Find all courses
    const allCourses = await coursesCol.find({}).toArray();
    console.log(`Found ${allCourses.length} courses in DB:`);
    for (const c of allCourses) {
      console.log(` - ID: ${c._id.toString()} | Title: ${c.title || c.name}`);
    }

    // Look for "Web Development" or "web development"
    let webDev = allCourses.find(c => 
      (c.title && c.title.toLowerCase().includes('web dev')) || 
      (c.name && c.name.toLowerCase().includes('web dev'))
    );

    const defaultMentorFolders = [
      {
        id: 'mf-1',
        name: 'mentor-1 web development',
        mentorName: 'Priya Sharma',
        mentorEmail: 'priya.sharma@geonixa.com',
        classes: [
          {
            id: 'class-1',
            classNumber: 1,
            title: 'Class - 1: Introduction to Web Development & Modern Tooling',
            duration: '45 mins',
            description: 'Core concepts of modern web stack, DOM, browser rendering engine, and VS Code ecosystem.',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            status: 'Completed',
            date: 'Oct 12, 2026'
          },
          {
            id: 'class-2',
            classNumber: 2,
            title: 'Class - 2: Semantic HTML5, CSS Grid & Flexbox Deep Dive',
            duration: '60 mins',
            description: 'Building responsive accessible components using CSS modern layout specifications.',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            status: 'Completed',
            date: 'Oct 15, 2026'
          },
          {
            id: 'class-3',
            classNumber: 3,
            title: 'Class - 3: JavaScript ES6+, Async/Await & Event Loop',
            duration: '55 mins',
            description: 'Mastering execution context, closures, promises, microtasks and network fetch calls.',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            status: 'Upcoming',
            date: 'Oct 18, 2026'
          }
        ]
      },
      {
        id: 'mf-2',
        name: 'mentor-2 web development',
        mentorName: 'Dr. Sarah Jenkins',
        mentorEmail: 'sarah.jenkins@geonixa.com',
        classes: [
          {
            id: 'class-4',
            classNumber: 1,
            title: 'Class - 1: React 19 State, Hooks & Component Architecture',
            duration: '50 mins',
            description: 'Component lifecycles, custom hooks, and practical patterns for scalable frontends.',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
            status: 'Completed',
            date: 'Oct 14, 2026'
          },
          {
            id: 'class-5',
            classNumber: 2,
            title: 'Class - 2: Next.js 15 Server Components & Server Actions',
            duration: '65 mins',
            description: 'Zero-bundle-size server components, hydration boundaries, and database mutations.',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            status: 'Completed',
            date: 'Oct 17, 2026'
          },
          {
            id: 'class-6',
            classNumber: 3,
            title: 'Class - 3: Full-Stack APIs & MongoDB Atlas Production Integration',
            duration: '75 mins',
            description: 'Designing REST & RPC endpoints, authentication, connection pooling, and error boundaries.',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
            status: 'Upcoming',
            date: 'Oct 20, 2026'
          }
        ]
      }
    ];

    if (webDev) {
      console.log(`Updating existing course ${webDev._id} with mentor folders...`);
      await coursesCol.updateOne(
        { _id: webDev._id },
        { 
          $set: { 
            title: 'Web Development Masterclass',
            name: 'Web Development Masterclass',
            category: 'Software Development',
            mentorFolders: defaultMentorFolders,
            updatedAt: Date.now()
          } 
        }
      );
      console.log('Updated existing course successfully!');
    } else {
      console.log('Creating new Web Development course...');
      const insertResult = await coursesCol.insertOne({
        title: 'Web Development Masterclass',
        name: 'Web Development Masterclass',
        category: 'Software Development',
        level: 'Intermediate',
        price: 3999,
        status: 'Published',
        enrolledCount: 18,
        instructor: 'Priya Sharma & Dr. Sarah Jenkins',
        mentorFolders: defaultMentorFolders,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      console.log(`Created new course with ID: ${insertResult.insertedId}`);
    }

    // Also ensure any other courses have at least an empty or default mentorFolder so everything is clean
    const remainingCourses = await coursesCol.find({}).toArray();
    for (const c of remainingCourses) {
      if (!c.mentorFolders || c.mentorFolders.length === 0) {
        const titleStr = c.title || c.name || 'Course';
        await coursesCol.updateOne(
          { _id: c._id },
          {
            $set: {
              mentorFolders: [
                {
                  id: `mf-${c._id.toString().slice(-4)}`,
                  name: `mentor-1 ${titleStr.toLowerCase().replace(/[^a-z0-9]/g, ' ').trim()}`,
                  mentorName: c.instructor || 'Faculty Mentor',
                  mentorEmail: 'mentor@geonixa.com',
                  classes: [
                    {
                      id: `class-${c._id.toString().slice(-4)}-1`,
                      classNumber: 1,
                      title: 'Class - 1: Core Fundamentals & Orientation',
                      duration: '45 mins',
                      description: 'Overview of syllabus, prerequisites, and foundational architecture.',
                      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                      status: 'Completed',
                      date: 'Oct 10, 2026'
                    },
                    {
                      id: `class-${c._id.toString().slice(-4)}-2`,
                      classNumber: 2,
                      title: 'Class - 2: Applied Techniques & Practical Labs',
                      duration: '50 mins',
                      description: 'Hands-on live coding exercise and problem solving session.',
                      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                      status: 'Upcoming',
                      date: 'Oct 14, 2026'
                    }
                  ]
                }
              ]
            }
          }
        );
      }
    }
    console.log('All courses updated with mentor folders and classes!');
  } finally {
    await client.close();
  }
}

run().catch(console.error);
