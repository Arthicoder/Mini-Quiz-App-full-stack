require('dotenv').config();
const mongoose = require('mongoose');
const Question = require('./models/Question');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mini_quiz';
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async ()=> {
    console.log('Connected to DB - seeding...');
    await Question.deleteMany({});
    const qs = [
      {
        text: "What is the capital of France?",
        options: ["Berlin","Madrid","Paris","Rome"],
        correctIndex: 2
      },
      {
        text: "Which language runs in a web browser?",
        options: ["Python","C++","JavaScript","Java"],
        correctIndex: 2
      },
      {
        text: "2 + 2 * 3 = ?",
        options: ["12","8","10","None of the above"],
        correctIndex: 2
      },
      {
        text: "Which planet is known as the Red Planet?",
        options: ["Earth","Mars","Venus","Jupiter"],
        correctIndex: 1
      },
      {
        text: "HTML stands for?",
        options: ["HyperText Markup Language","HighText Machine Language","Hyper Transfer Markup Language","None"],
        correctIndex: 0
      }
    ];
    await Question.insertMany(qs);
    console.log('Seeded questions. Exiting.');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
