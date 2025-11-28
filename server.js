// server.js - test-ready minimal backend
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors()); // allow all origins
app.use(express.json());

// mongo
const MONGO = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/bookhub';
mongoose.connect(MONGO)
  .then(()=>console.log('MongoDB Connected'))
  .catch(err=>{
    console.error('Mongo connection error:', err.message);
    // do not exit - we still want ping to work for debug
  });

// simple logger for incoming requests
app.use((req,res,next)=>{
  console.log(`${new Date().toISOString()} --> ${req.method} ${req.url}`);
  next();
});

// quick ping route to test reachability
app.get('/ping', (req,res) => {
  return res.json({ ok: true, time: new Date().toISOString() });
});

// keep your register/login endpoints if you already have them
// minimal register endpoint (non-production)
const userSchema = new mongoose.Schema({ name:String, email:{type:String,unique:true}, password:String }, { timestamps:true });
const User = mongoose.models.User || mongoose.model('User', userSchema);

app.post('/api/register', async (req,res) => {
  try {
    const { name, email, password } = req.body;
    if(!name||!email||!password) return res.status(400).json({ message: 'Missing fields' });
    const exists = await User.findOne({ email });
    if(exists) return res.status(409).json({ message: 'Email already registered' });
    const u = new User({ name, email, password });
    await u.save();
    return res.json({ success:true, message:'Signup successful' });
  } catch(err){
    console.error('Register error:', err);
    return res.status(500).json({ message:'Registration failed', error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>console.log(`🚀 Server running on port ${PORT}`));
