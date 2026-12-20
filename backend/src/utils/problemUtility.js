const axios = require('axios');


const getLanguageById = (lang)=>{

    const language = {
        "c++":54,
        "java":62,
        "javascript":63
    }


    return language[lang.toLowerCase()];
}


const submitBatch = async (submissions)=>{


const options = {
  method: 'POST',
  url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
  params: {
    base64_encoded: 'false'
  },
  headers: {
    'x-rapidapi-key': process.env.JUDGE0_KEY,
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
    'Content-Type': 'application/json'
  },
  data: {
    submissions
  }
};

  const response = await axios.request(options);
  if (!Array.isArray(response.data)) {
    throw new Error('Code evaluation service returned an invalid response');
  }
  return response.data;
}

const waiting = (timer) => new Promise((resolve) => setTimeout(resolve, timer));


const submitToken = async(resultToken)=>{

const options = {
  method: 'GET',
  url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
  params: {
    tokens: resultToken.join(","),
    base64_encoded: 'false',
    fields: '*'
  },
  headers: {
    'x-rapidapi-key': process.env.JUDGE0_KEY,
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
  }
};

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const response = await axios.request(options);
    const submissions = response.data?.submissions;
    if (!Array.isArray(submissions)) {
      throw new Error('Code evaluation service returned an invalid response');
    }

    if (submissions.every((submission) => submission.status_id > 2)) {
      return submissions;
    }

    await waiting(1000);
  }

  throw new Error('Code evaluation timed out');
}


module.exports = {getLanguageById,submitBatch,submitToken};








// 


