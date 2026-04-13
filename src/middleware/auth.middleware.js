import { User } from "../models/user.model.js";
import  ApiError  from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import jwt from"jsonwebtoken"
const verifyJWT=asyncHandler(async(req,_,next)=>{
    try{
        //header in case of mobile
    //replace 
const token=req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","")
if(!token){
    throw new ApiError(401,"Unauthorized Request")
}
const decodedToken=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
const user=await User.findById(decodedToken?.id).select("-password -refreshToken")
if(!user){
    //Todo frontend
    throw new ApiError(401,"Invalid Access Token")
}
req.user=user;
next()
    }
  catch(e){
    throw new ApiError(401,e?.message ||"Invalid Access Token")
  }
})

export default verifyJWT;