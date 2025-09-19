import User from "../models/userModel.js"
import bcrypt from 'bcryptjs'
import validator from 'validator'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';
const TOKEN_EXPIRES = '24h';

const createToken = (userid) => jwt.sign({ id: userid }, JWT_SECRET, {expiresIn: TOKEN_EXPIRES});



//REGISTER FUNCTION
export async function registerUser(req, res) {
    const { name, email, password } = req.body;

    if(!name || !email || !password) {
        return res.status(400).json({ succes:false, message: "All fields are required" });
    }
    if(!validator.isEmail(email)) {
        return res.status(400).json({ succes:false, message: "Invalid email" });
    }
    if(password.length < 6) {
        return res.status(400).json({ succes:false, message: "Password must be at least 6 characters" });
    } 
    try{
        if(await User.findOne({ email })) {
            return res.status(409).json({ succes:false, message: "User already exists" });
        }
        
        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({name, email, password: hashed});
        const token =createToken(user._id);
        res.status(201).json({ succes: true, message: "User registered successfully", token,user: { id: user._id, name: user.name, email: user.email }   });
    }  

    catch(err){
        console.log(err);
        res.status(500).json({ succes: false, message: "Server error" });  
    }
}

//LOGIN FUNCTION
export async function loginUser(req,res) {
    const { email, password } = req.body;
    if(!email || !password) {
        return res.status(400).json({ succes: false, message: "Email and password required" });
    }

    try{
        const user =await User.findOne({ email });
        if(!user) {
            return res.status(401).json({ succes: false, message: "Invalid Credentials" });
        }
        const match = await bcrypt.compare(password, user.password);
        if(!match) {
            return res.status(401).json({ succes: false, message: "Invalid Credentials" });
        }
        const token =createToken(user._id);
        res.json({ succes: true, token, user:{id:user._id,name:user.name , email:user.email} });
    }
    catch(err) {
        console.log(err);
        res.status(500).json({ succes: false, message: "Server error" });
    }
    
}

//GET CURRENT USER
export async function getCurrentUser(req, res) {
    try {
        const user = await User.findById(req.user.id).select("name email");
        if (!user) {
            return res.status(400).json({ succes: false, message: "User not found" });
        }
        res.json({ succes: true, user });
    } catch (err) {
        console.log(err);
        res.status(500).json({ succes: false, message: "Server error" });
    }
}

//UPDATE USER
export async function updateProfile(req, res) {
    const { name, email} = req.body;
    if(!name || !email || !validator.isEmail(email)) {
        return res.status(400).json({ succes: false, message: "Valid name and email required" });
    }

    try{
        const exists = await User.findOne({ email ,_id: { $ne: req.user.id } });
        if(exists) {
            return res.status(409).json({ succes: false, message: "Email already in use bt another account" });
        }
        const user = await User.findByIdAndUpdate(
            req.user.id, 
            { name, email }, { new: true ,select:"name email"}
        );
        res.json({succes:true,user});
    }
    catch(err) {
        console.log(err);
        res.status(500).json({ succes: false, message: "Server error" });
    }
}

//CHANGE PASSWORD
export async function updatePassword(req, res) {
    const { currentPassword, newPassword } = req.body;

    if(!currentPassword || !newPassword || newPassword.length < 8) {
        return res.status(400).json({ succes: false, message: "Password invalid or too short" });
    }

    try{
        const user = await User.findById(req.user.id).select("password");
        if(!user) {
            return res.status(404).json({ succes: false, message: "User not found" });
        }

        const match = await bcrypt.compare(currentPassword,user.password);
        if(!match) {
            return res.status(401).json({ succes: false, message: "Current password is incorrect" });
        }
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.json({ succes: true, message: "Password updated successfully" });
    }

    catch(err) {
        console.log(err);
        res.status(500).json({ succes: false, message: "Server error" });
    }
}