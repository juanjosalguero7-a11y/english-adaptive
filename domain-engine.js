export function getAdaptiveChallenge(bank,answers=[],track=""){
  const history=answers.filter(item=>item.track===track);
  const questionIdOf=answer=>answer.questionId||bank[Number(answer.difficulty)]?.id;
  const correctIds=new Set(history.filter(item=>item.correct).map(questionIdOf).filter(Boolean));
  const complete=correctIds.size>=bank.length;
  const latestByQuestion=new Map();
  history.forEach(answer=>{const id=questionIdOf(answer);if(id)latestByQuestion.set(id,answer)});
  const pendingWrong=bank.find(question=>{
    const attempts=history.filter(answer=>questionIdOf(answer)===question.id);
    return attempts.some(answer=>!answer.correct)&&!correctIds.has(question.id);
  });
  const unanswered=bank.filter(question=>!correctIds.has(question.id));
  const skillStats=[...new Set(bank.map(question=>question.skill))].map(skill=>{
    const questions=bank.filter(question=>question.skill===skill);
    const attempted=questions.map(question=>latestByQuestion.get(question.id)).filter(Boolean);
    const correct=attempted.filter(answer=>answer.correct).length;
    return {skill,attempted:attempted.length,total:questions.length,correct,rate:attempted.length?correct/attempted.length:null};
  });
  const weakest=skillStats.filter(item=>item.attempted>0).sort((a,b)=>a.rate-b.rate||a.attempted-b.attempted)[0];
  const item=pendingWrong||unanswered.sort((a,b)=>{
    const aStat=skillStats.find(x=>x.skill===a.skill),bStat=skillStats.find(x=>x.skill===b.skill);
    return (aStat?.rate??-1)-(bStat?.rate??-1)||a.id.localeCompare(b.id);
  })[0]||bank[bank.length-1];
  return {item,index:correctIds.size,progress:correctIds.size,history,complete,bankSize:bank.length,skillStats,weakest};
}