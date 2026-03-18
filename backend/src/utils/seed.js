require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');

// Import models
const User = require('../models/User');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
//const Practice = require('../models/Practice');
const Progress = require('../models/Progress');
const Practice = require('../models/Practice');

/**
 * Seed database with sample data
 */
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Connect to database
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Course.deleteMany({});
    await Lesson.deleteMany({});
    await Practice.deleteMany({});
    await Progress.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Create Admin User
    console.log('👤 Creating admin user...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@pylearn.com',
      password: 'Admin@123',
      role: 'admin'
    });
    console.log('✅ Admin user created:', admin.email);

    // Create Student Users
    console.log('👥 Creating student users...');
    const shreya = await User.create({
      name: 'Shreya',
      email: 'shreya@student.com',
      password: 'Student@123',
      role: 'student',
      currentLevel: 'Intermediate'
    });

    const student2 = await User.create({
      name: 'Rahul Kumar',
      email: 'rahul@student.com',
      password: 'Student@123',
      role: 'student',
      currentLevel: 'Beginner'
    });

    console.log('✅ Student users created\n');

    // Create Courses
    console.log('📚 Creating courses...');
    const pythonBasics = await Course.create({
      title: 'Python Programming Basics',
      description: 'Learn the fundamentals of Python programming from scratch. Perfect for beginners with no prior coding experience.',
      category: 'Programming',
      level: 'Beginner',
      instructor: admin._id,
      duration: 20,
      isPublished: true,
      tags: ['python', 'programming', 'basics'],
      prerequisites: ['None'],
      learningOutcomes: [
        'Understand Python syntax and basic programming concepts',
        'Write and execute Python programs',
        'Work with variables, data types, and operators',
        'Use control structures like loops and conditionals',
        'Create and use functions'
      ]
    });

    const advancedPython = await Course.create({
      title: 'Advanced Python Concepts',
      description: 'Master advanced Python topics including OOP, decorators, generators, and more.',
      category: 'Programming',
      level: 'Advanced',
      instructor: admin._id,
      duration: 30,
      isPublished: true,
      tags: ['python', 'advanced', 'oop'],
      prerequisites: ['Python Basics'],
      learningOutcomes: [
        'Master Object-Oriented Programming in Python',
        'Use decorators and context managers',
        'Work with generators and iterators',
        'Understand async/await patterns'
      ]
    });

    console.log('✅ Courses created:', pythonBasics.title, ',', advancedPython.title, '\n');

    // Enroll students in courses
    shreya.enrolledCourses.push(pythonBasics._id);
    await shreya.save();
    // await pythonBasics.updateEnrollmentCount();

    student2.enrolledCourses.push(pythonBasics._id);
    await student2.save();
    // await pythonBasics.updateEnrollmentCount();

    // Create Lessons for Python Basics
    console.log('📖 Creating lessons...');
    const lessons = await Lesson.create([
      {
        courseId: pythonBasics._id,
        title: 'Introduction to Python',
        description: 'Get started with Python programming language',
        content: 'Python is a high-level, interpreted programming language...',
        order: 1,
        duration: 30,
        isPublished: true,
        isFree: true
      },
      {
        courseId: pythonBasics._id,
        title: 'Variables and Data Types',
        description: 'Learn about Python variables and data types',
        content: 'In Python, variables are containers for storing data...',
        order: 2,
        duration: 45,
        isPublished: true,
        isFree: false,
        codeExamples: [
          {
            title: 'Variable Declaration',
            code: 'name = "John"\nage = 25\nheight = 5.9',
            language: 'python',
            explanation: 'This shows how to declare different types of variables in Python'
          }
        ]
      },
      {
        courseId: pythonBasics._id,
        title: 'Control Structures - Loops',
        description: 'Master Python loops: for and while',
        content: 'Loops allow you to repeat code multiple times...',
        order: 3,
        duration: 60,
        isPublished: true,
        isFree: false
      },
      {
        courseId: pythonBasics._id,
        title: 'Functions in Python',
        description: 'Learn to create and use functions',
        content: 'Functions are reusable blocks of code...',
        order: 4,
        duration: 50,
        isPublished: true,
        isFree: false
      },
      {
        courseId: pythonBasics._id,
        title: 'Working with Lists',
        description: 'Understanding Python lists and list operations',
        content: 'Lists are ordered, mutable collections in Python...',
        order: 5,
        duration: 55,
        isPublished: true,
        isFree: false
      }
    ]);

    console.log(`✅ Created ${lessons.length} lessons\n`);

    // Create Practice Problems
    console.log('💡 Creating practice problems...');
    const practices = await Practice.create([
      {
        courseId: pythonBasics._id,
        lessonId: lessons[1]._id,
        title: 'Variable Assignment',
        description: 'Create variables to store student information',
        difficulty: 'Easy',
        points: 10,
        starterCode: '# Create variables for student name, age, and grade\n',
        solution: 'student_name = "Alice"\nstudent_age = 20\nstudent_grade = "A"',
        testCases: [
          {
            input: 'None',
            expectedOutput: 'Variables created successfully',
            isHidden: false
          }
        ],
        hints: ['Use the assignment operator =', 'Variable names should be descriptive'],
        tags: ['variables', 'basics'],
        isPublished: true
      },
      {
        courseId: pythonBasics._id,
        lessonId: lessons[2]._id,
        title: 'Sum of Numbers',
        description: 'Write a function to calculate sum of numbers from 1 to n',
        difficulty: 'Medium',
        points: 20,
        starterCode: 'def sum_numbers(n):\n    # Write your code here\n    pass',
        solution: 'def sum_numbers(n):\n    total = 0\n    for i in range(1, n+1):\n        total += i\n    return total',
        testCases: [
          {
            input: '5',
            expectedOutput: '15',
            isHidden: false
          },
          {
            input: '10',
            expectedOutput: '55',
            isHidden: true
          }
        ],
        hints: ['Use a for loop', 'Initialize a variable to store the sum'],
        tags: ['loops', 'functions'],
        isPublished: true
      }
    ]);

    console.log(`✅ Created ${practices.length} practice problems\n`);

    // Create Progress for Shreya
    console.log('📊 Creating progress records...');
    await Progress.create([
      {
        userId: shreya._id,
        courseId: pythonBasics._id,
        lessonId: lessons[0]._id,
        status: 'completed',
        completionPercentage: 100,
        timeSpent: 30
      },
      {
        userId: shreya._id,
        courseId: pythonBasics._id,
        lessonId: lessons[1]._id,
        status: 'completed',
        completionPercentage: 100,
        timeSpent: 45
      },
      {
        userId: shreya._id,
        courseId: pythonBasics._id,
        lessonId: lessons[2]._id,
        status: 'completed',
        completionPercentage: 100,
        timeSpent: 60
      },
      {
        userId: shreya._id,
        courseId: pythonBasics._id,
        lessonId: lessons[3]._id,
        status: 'in_progress',
        completionPercentage: 70,
        timeSpent: 35
      },
      {
        userId: shreya._id,
        courseId: pythonBasics._id,
        lessonId: lessons[4]._id,
        status: 'not_started',
        completionPercentage: 0,
        timeSpent: 0
      }
    ]);

    console.log('✅ Progress records created\n');

    console.log('=' .repeat(60));
    console.log('🎉 Database seeding completed successfully!');
    console.log('=' .repeat(60));
    console.log('\n📋 Sample Login Credentials:\n');
    console.log('Admin:');
    console.log('  Email: admin@pylearn.com');
    console.log('  Password: Admin@123\n');
    console.log('Student (Shreya):');
    console.log('  Email: shreya@student.com');
    console.log('  Password: Student@123\n');
    console.log('Student (Rahul):');
    console.log('  Email: rahul@student.com');
    console.log('  Password: Student@123\n');
    console.log('=' .repeat(60));

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeding
seedDatabase();