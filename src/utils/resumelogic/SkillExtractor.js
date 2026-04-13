const SkillSet=[
    "c++","java","python","java","javascript","react","node.js","mongodb","sql","html","css"
];
const SkillExtractor=(text)=>{
    const FoundSkills=[];
      SkillSet.forEach(skill => {
        if (text.toLowerCase().includes(skill)) {
            FoundSkills.push(skill);
        }
    });
    return FoundSkills;
}
export {SkillExtractor};