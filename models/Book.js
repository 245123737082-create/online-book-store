const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title:   { type: String, required: true },
  author:  { type: String, required: true },
  price:   { type: Number, required: true },
  dept:    { type: String },
  contact: { type: String },
  imageUrl:{ type: String },
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
