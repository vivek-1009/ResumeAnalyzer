import mongoose,{Schema} from "mongoose"
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const UserSchema=new Schema(
    {
        name:{
            type:String,
            required:true,
            minLength: 2,
      maxLength: 50,
        },
        email:{
            type:String,
            required:true,
            unique:true
        },
       password: {
            type: String,
      required: [true, "Password is required"],
      minLength: 6,
      required:true
        },
        refreshToken: {
  type: String
},
        uploadedResumes: [
      {
        fileUrl: String,
        uploadedAt: { type: Date, default: Date.now },
        matchResults: { type: Object, default: {} },
      },
    ],
    },{
        timestamps:true,
    }
);
//    / / Step 2: Hash password before saving
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Step 3: Method to compare password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
UserSchema.methods.generateAccessToken=function(){
  return jwt.sign({
    id:this._id,
    email:this.email,
  },
   process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
)
}
UserSchema.methods.generateRefreshToken=function(){
  return jwt.sign({
    id:this._id, 
  },
process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
    })
}
export const User=mongoose.model("User",UserSchema);