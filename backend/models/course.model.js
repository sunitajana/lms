import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: 'General',
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Je teacher course-ta banachen tar ID
    },
    enrolledStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Payment complete hole student-er ID ekhane add hobe
      },
    ],
  },
  { timestamps: true }
);

const Course = mongoose.model('Course', courseSchema);

export default Course;