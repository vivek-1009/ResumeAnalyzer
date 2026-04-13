import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { ExtractTextFromPDF } from "../utils/resumelogic/PdfParse.js";
import { SkillExtractor } from "../utils/resumelogic/SkillExtractor.js";
import { ScoreCalculator } from "../utils/resumelogic/ScoreCalculator.js";
const analyzeResume=asyncHandler(async(req,res)=>{
    const resumePath=req?.file.path;
if(!resumePath){
    throw new ApiError(400,"Resume file required")
}
//Extract Text From Pdf
const text=await ExtractTextFromPDF(resumePath);
console.log("TEXT:", text);
// Extract Skills from Text
const skills=SkillExtractor(text)
//match skills
    const jobSkills = ["javascript", "react", "node"];
    const score = ScoreCalculator(skills, jobSkills);
     return res.status(200).json(
        new ApiResponse(200, {
            skills,
            score
        }, "Resume analyzed successfully")
    );
})
export {analyzeResume}