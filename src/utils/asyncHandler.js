const asyncHandler=(requestHandler)=>{
    //next flag h middleware ka
   return  (req,res,next)=>{
        Promise.resolve(requestHandler(req,res,next)).catch((e)=>
            next(e)
        )
    }

}
export default asyncHandler