const ScoreCalculator=(skills,jobskills)=>{
    let matchCount=0;
    jobskills.forEach(skill => {
         if (skills.includes(skill)) {
            matchCount++;
        }
    });
     return Math.round((matchCount / jobskills.length) * 100);
}
export {ScoreCalculator};