const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  name: { type: String },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  details: [{ questionId: mongoose.Schema.Types.ObjectId, chosenIndex: Number, correctIndex: Number }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Result', resultSchema);
