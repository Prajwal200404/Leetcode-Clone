const redisClient = require("../config/redis");
const User =  require("../models/user")
const validate = require('../utils/validator');
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');
const Submission = require("../models/submission")


const register = async (req,res)=>{
    
    try{
        // validate the data

      validate(req.body); 
      const {firstName, emailId, password}  = req.body;

      req.body.password = await bcrypt.hash(password, 10);
      req.body.role = 'user'
    //
    
     const user =  await User.create(req.body);
     const token =  jwt.sign({_id:user._id , emailId:emailId, role:'user'},process.env.JWT_KEY,{expiresIn: 60*60});
     const reply = {
        firstName: user.firstName,
        emailId: user.emailId,
        _id: user._id,
        role:user.role,
    }
    
     res.cookie('token',token,{maxAge: 60*60*1000});
     res.status(201).json({
        user:reply,
        message:"Loggin Successfully"
    })
    }
    catch(err){
        const error = err && typeof err === "object" ? err : {message: String(err)};
        if (error.code === 11000) {
            return res.status(409).json({message: "We couldn’t complete that request. Please try again."});
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({message: "Please check that all required fields are filled in correctly."});
        }
        if (["Some Field Missing", "Invalid Email"].includes(error.message) || (typeof error.message === "string" && error.message.startsWith("Choose a stronger password"))) {
            return res.status(400).json({
                message: error.message === "Some Field Missing"
                    ? "Please complete all required fields."
                    : error.message === "Invalid Email"
                        ? "Enter a valid email address."
                        : error.message
            });
        }
        console.error("Registration failed:", error);
        res.status(500).json({message: "We couldn’t create your account. Please try again."});
    }
}


const login = async (req,res)=>{

    try{
        const {emailId, password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials");
        if(!password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({emailId});

        if(!user)
            throw new Error("Invalid Credentials");

        const match = await bcrypt.compare(password,user.password);

        if(!match)
            throw new Error("Invalid Credentials");

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role:user.role,
        }

        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).json({
            user:reply,
            message:"Loggin Successfully"
        })
    }
    catch(err){
        const error = err && typeof err === "object" ? err : {message: String(err)};
        if (error.message === "Invalid Credentials") {
            return res.status(401).json({message: error.message});
        }
        console.error("Login failed:", error);
        res.status(500).json({message: "We couldn’t sign you in. Please try again."});
    }
}


const logout = async(req,res)=>{

    try{
        const {token} = req.cookies;
        const payload = jwt.decode(token);


        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`,payload.exp);


    res.cookie("token",null,{expires: new Date(Date.now())});
    res.send("Logged Out Succesfully");

    }
    catch(err){
       const error = err && typeof err === "object" ? err : {message: String(err)};
       console.error("Logout failed:", error);
       res.status(503).json({message: "We couldn’t sign you out. Please try again."});
    }
}


const adminRegister = async(req,res)=>{
    try{

      validate(req.body); 
      const {firstName, emailId, password}  = req.body;

      req.body.password = await bcrypt.hash(password, 10);
    
    
     const user =  await User.create(req.body);
     const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
     res.cookie('token',token,{maxAge: 60*60*1000});
     res.status(201).send("User Registered Successfully");
    }
    catch(err){
        const error = err && typeof err === "object" ? err : {message: String(err)};
        if (error.code === 11000) {
            return res.status(409).json({message: "We couldn’t complete that request. Please try again."});
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({message: "Please check that all required fields are filled in correctly."});
        }
        if (["Some Field Missing", "Invalid Email"].includes(error.message) || (typeof error.message === "string" && error.message.startsWith("Choose a stronger password"))) {
            return res.status(400).json({message: error.message});
        }
        console.error("Admin registration failed:", error);
        res.status(500).json({message: "We couldn’t create the account. Please try again."});
    }
}

const deleteProfile = async(req,res)=>{
  
    try{
       const userId = req.result._id;
      

    await User.findByIdAndDelete(userId);
    res.status(200).send("Deleted Successfully");

    }
    catch(err){
      
        res.status(500).send("Internal Server Error");
    }
}


module.exports = {register, login,logout,adminRegister,deleteProfile};