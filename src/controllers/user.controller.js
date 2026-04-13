import asyncHandler from "../utils/asyncHandler.js"
import { User } from "../models/user.model.js"
import  ApiResponse from "../utils/ApiResponse.js"
import  ApiError from "../utils/ApiError.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import jwt from "jsonwebtoken"
 const generateAccessAndRefreshTokens=async(userId)=>{
    try{
const user=await User.findById(userId)
if (!user) {
    throw new ApiError(404, "User not found for token generation")
}
   const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()
    //save refresh token in DB
    user.refreshToken = refreshToken
    await user.save({validateBeforeSave: false})
    return { accessToken, refreshToken }
    }catch(e){
        throw new ApiError(500,"Something went wrong in Token generation ")
    }
 }
const registerUser=asyncHandler(async(req,res)=>{
    const {name,email,password}=req.body
    if(!name || !email || !password){
        throw new ApiError(400,"All fields are required")
    }
      const existedUser = await User.findOne({
        $or: [{ email }]
    })

    if (existedUser) {
        throw new ApiError(409, "User already exists")
    }
     // create user
    const user = await User.create({
        name,
        email,
        password
    });
// DEBUG
    console.log("BODY:", req.body)
    console.log("FILES:", req.files)
    // response
    return res.status(201).json(
        new ApiResponse(201, user, "User registered successfully")
    );
})
//Login User
const LoginUser=asyncHandler(async(req,res)=>{
    const {email,password}=req.body;
    if(!email || !password){
        throw new ApiError(400,"Email and Password required")
    }
    //find user
    const user=await User.findOne({
        email
    }).select("+password")
    if(!user){
        throw new ApiError(401,"user not found")
    }
    //check password valid
    const isPasswordValid=await user.matchPassword(password)
    if(!isPasswordValid){
        throw new ApiError(401,"Invalid password")
    }
    //generate tokens
   const{accessToken,refreshToken}=await generateAccessAndRefreshTokens(user._id)
// remove sensitive data
const loggedInUser=await User.findById(user._id).select("-password -refreshToken")
//cookie options
const options={
    httpOnly:true,
    secure:true,
}
 return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken
                },
                "User logged in successfully"
            )
        )
})
//Logout user
const LogoutUser=asyncHandler(async(req,res)=>{
// req.user._id  //user aa gya middleware se
await User.findByIdAndUpdate(
    req.user._id,
    {
$set:{
    refreshToken:undefined
}
},{
    new:true
})
    // cookie options
    const options = {
        httpOnly: true,
        secure: true,
    }
    return res.status(200).clearCookie("accessToken",options).clearCookie(
        "refreshToken",options
    ).json(
        new ApiResponse(200,{},"User Logout Successfully")
    )
})
//pdf upload by user
const uploadResume=asyncHandler(async(req,res)=>{
const PdfLocalPath=req.file?.path
console.log("BODY:", req.body);
console.log("FILE:", req.file);
if(!PdfLocalPath){
    throw new ApiError(400,"Pdf file is missing");
}
 const pdf= await uploadOnCloudinary(PdfLocalPath);
 if(!pdf.url){
    throw new ApiError(400,"Error while uploading the file")
 }
 const user=await User.findByIdAndUpdate(req.user?._id,{
$push:{
uploadedResumes: {
                    fileUrl: pdf.url,
                    uploadedAt: new Date(),
                    matchResults: {}
}
}
 },{
    new:true
 }).select("-password")
 return res.status(200)
 .json(new ApiResponse(200,user,"Pdf upload Successfully"))
})

const refreshAccessToken = asyncHandler(async (req, res) => {

    const incomingRefreshToken =
        req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(400, "Unauthorized request")
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )

        const user = await User.findById(decodedToken?.id)

        if (!user) {
            throw new ApiError(401, "Invalid Refresh Token")
        }
console.log("Incoming Token:", incomingRefreshToken);
console.log("DB Token:", user.refreshToken);
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh Token is expired or used")
        }

        const { accessToken, refreshToken } =
            await generateAccessAndRefreshTokens(user._id)

        const options = {
            httpOnly: true,
            secure: true
        }
        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", refreshToken, options)
            .json(
                new ApiResponse(200, {
                    accessToken,
                    refreshToken
                }, "Access TOKEN Refreshed")
            )

    } catch (e) {
        throw new ApiError(401, e?.message || "Invalid Refresh Token")
    }
})
//change password
const changeCurrentPassword=asyncHandler(async(req,res)=>{
    const {oldPassword,newPassword,confirmPassword}=req.body;
    //logged in user ki id lenge
    const user=await User.findById(req.user?._id)
    //validate old password
    const isPasswordCorrect=await user.matchPassword(oldPassword)
    if(!isPasswordCorrect){
        throw new ApiError(400,"Invalid Old Password");
    }
    if (newPassword.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
}
    if(newPassword!==confirmPassword){
        throw new ApiError(400,"New password and confirm password must m same");
    }
    user.password=newPassword;
    await user.save({
        validateBeforeSave:false
    })
    return res
    .status(200)
    .json(
        new ApiResponse(200,{},"Password Changed successfully")
    )
});
//get current user
  const getCurrentUser=asyncHandler(async(req,res)=>{
return res
.status(200)
.json(new ApiResponse(200, req.user, "Current User fetched successfully"))
})
//name + email update
const UpdateAccountDetails=asyncHandler(async(req,res)=>{
const {name,email}=req.body;
if(!name || !email){
    throw new ApiError(401,"All fields required");
}
const user=await User.findByIdAndUpdate(
    req.user?._id,{
        $set:{
            name,
            email
        }
    }, //new changes saved ho
    {
        new:true,
    }
).select("-password")
return res.status(200)
.json(new ApiResponse(200,user,"Account details Updated Successfully"))
})
//Pdf update
const updateResume = asyncHandler(async (req, res) => {
    const { resumeId } = req.params; // konsa resume update karna hai
    const pdfLocalPath = req.file?.path;

    if (!pdfLocalPath) {
        throw new ApiError(400, "PDF file is required");
    }

    // upload new pdf
    const pdf = await uploadOnCloudinary(pdfLocalPath);

    if (!pdf?.url) {
        throw new ApiError(400, "Error while uploading PDF");
    }

    // update specific resume inside array
    const user = await User.findOneAndUpdate(
        {
            _id: req.user?._id,
            "uploadedResumes._id": resumeId
        },
        {
            $set: {
                "uploadedResumes.$.fileUrl": pdf.url,
                "uploadedResumes.$.uploadedAt": new Date(),
                "uploadedResumes.$.matchResults": {}
            }
        },
        { new: true }
    ).select("-password");

    if (!user) {
        throw new ApiError(404, "Resume not found");
    }

    return res.status(200).json(
        new ApiResponse(200, user, "Resume updated successfully")
    );
});
const getUserResumes = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user?._id)
        .select("uploadedResumes");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            user.uploadedResumes,
            "Resumes fetched successfully"
        )
    );
});
//delete resumes
const deleteResume = asyncHandler(async (req, res) => {
    const { resumeId } = req.params;

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $pull: {
                uploadedResumes: { _id: resumeId }
            }
        },
        { new: true }
    ).select("-password");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(200, user, "Resume deleted successfully")
    );
});
export {registerUser, LoginUser, LogoutUser,refreshAccessToken,changeCurrentPassword,getCurrentUser
    ,UpdateAccountDetails,uploadResume,updateResume,getUserResumes ,deleteResume
}