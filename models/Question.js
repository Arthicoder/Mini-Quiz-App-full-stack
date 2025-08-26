const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: { type: [String], required: true }, // array of options
  correctIndex: { type: Number, required: true } // index in options array
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);
