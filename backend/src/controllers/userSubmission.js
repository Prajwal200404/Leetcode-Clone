const Problem = require("../models/problem");
const Submission = require("../models/submission");
const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");

const submitCode = async (req,res)=>{
   
    try{
      
       const userId = req.result._id;
       const problemId = req.params.id;

       let {code,language} = req.body;

      if(!userId||!code||!problemId||!language)
        return res.status(400).send("Some field missing");
      

      if(language==='cpp')
        language='c++'
      
    //    Fetch the problem from database
       const problem =  await Problem.findById(problemId);
      if (!problem) {
       return res.status(404).json({message: "This problem is no longer available."});
      }
    
    const submittedResult = await Submission.create({
          userId,
          problemId,
          code,
          language,
          status:'pending',
          testCasesTotal:problem.hiddenTestCases.length
     })

    
    try {
    const languageId = getLanguageById(language);
    if (!languageId) {
      throw new Error("Unsupported programming language");
    }
   
    const submissions = problem.hiddenTestCases.map((testcase)=>({
        source_code:code,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output
    }));

    
    const submitResult = await submitBatch(submissions);
    
    if (!Array.isArray(submitResult) || submitResult.some((value) => !value?.token)) {
      throw new Error("Code evaluation could not be started");
    }
    const resultToken = submitResult.map((value)=> value.token);

    const testResult = await submitToken(resultToken);
    if (!Array.isArray(testResult)) {
      throw new Error("Code evaluation returned an invalid result");
    }
    

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = 'accepted';
    let errorMessage = null;


    for(const test of testResult){
        if(test.status_id==3){
           testCasesPassed++;
           runtime = runtime+parseFloat(test.time)
           memory = Math.max(memory,test.memory);
        }else{
          status = 'wrong'
        }
    }


    submittedResult.status   = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.errorMessage = errorMessage;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;

    await submittedResult.save();


    if(status === 'accepted' && !req.result.problemSolved.includes(problemId)){
      req.result.problemSolved.push(problemId);
      await req.result.save();
    }
    
    const accepted = (status == 'accepted')
    res.status(201).json({
      accepted,
      status,
      totalTestCases: submittedResult.testCasesTotal,
      passedTestCases: testCasesPassed,
      runtime,
      memory,
      submissionId: submittedResult._id
    });
    } catch (evaluationError) {
      console.error("Submission evaluation failed:", evaluationError);
      submittedResult.status = 'error';
      submittedResult.errorMessage = "We couldn’t evaluate your solution. Please try again.";
      await submittedResult.save();
      return res.status(503).json({
        message: "We couldn’t evaluate your solution. Please try again.",
        submissionId: submittedResult._id
      });
    }
       
    }
    catch(err){
      console.error("Could not save submission:", err);
      res.status(500).json({message: "We couldn’t save your submission. Please try again."});
    }
}


const runCode = async(req,res)=>{
    
     try{
      const userId = req.result._id;
      const problemId = req.params.id;

      let {code,language} = req.body;

     if(!userId||!code||!problemId||!language)
       return res.status(400).send("Some field missing");

      const problem =  await Problem.findById(problemId);
      if(language==='cpp')
        language='c++'


   const languageId = getLanguageById(language);

   const submissions = problem.visibleTestCases.map((testcase)=>({
       source_code:code,
       language_id: languageId,
       stdin: testcase.input,
       expected_output: testcase.output
   }));


   const submitResult = await submitBatch(submissions);
   
   const resultToken = submitResult.map((value)=> value.token);

   const testResult = await submitToken(resultToken);

    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = true;
    let errorMessage = null;

    for(const test of testResult){
        if(test.status_id==3){
           testCasesPassed++;
           runtime = runtime+parseFloat(test.time)
           memory = Math.max(memory,test.memory);
        }else{
          if(test.status_id==4){
            status = false
            errorMessage = test.stderr
          }
          else{
            status = false
            errorMessage = test.stderr
          }
        }
    }

   
  
   res.status(201).json({
    success:status,
    testCases: testResult,
    runtime,
    memory
   });
      
   }
   catch(err){
     res.status(500).send("Internal Server Error "+ err);
   }
}


module.exports = {submitCode,runCode};


