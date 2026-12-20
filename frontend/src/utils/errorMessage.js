const fallbackMessages = {
  registration: 'We couldn’t create your account. Please check your details and try again.',
  login: 'We couldn’t sign you in. Please check your details and try again.',
  session: 'We couldn’t verify your session. Please try again.',
  logout: 'We couldn’t sign you out. Please try again.',
  upload: 'We couldn’t upload your file. Please try again.',
  problem: 'We couldn’t load this problem. Please try again.',
  run: 'We couldn’t run your code. Please try again.',
  submit: 'We couldn’t submit your solution. Please try again.',
  default: 'Something went wrong. Please try again.'
};

const knownMessages = {
  'invalid credentials': 'The email or password you entered is incorrect.',
  'invalid email': 'Enter a valid email address.',
  'week password': 'Choose a stronger password with at least 8 characters, including uppercase and lowercase letters, a number, and a symbol.',
  'weak password': 'Choose a stronger password with at least 8 characters, including uppercase and lowercase letters, a number, and a symbol.',
  'some field missing': 'Please complete all required fields.',
  'please complete all required fields.': 'Please complete all required fields.',
  'please check that all required fields are filled in correctly.': 'Please check that all required fields are filled in correctly.',
  'user already exists': 'We couldn’t complete that request. Please try again.',
  'email already exists': 'We couldn’t complete that request. Please try again.',
  'emailid already exists': 'We couldn’t complete that request. Please try again.',
  'duplicate email': 'We couldn’t complete that request. Please try again.',
  'an account with this email already exists. try signing in instead.': 'We couldn’t complete that request. Please try again.',
  'an account with this email already exists.': 'We couldn’t complete that request. Please try again.',
  'enter a valid email address.': 'Enter a valid email address.',
  'we couldn’t create your account. please try again.': 'We couldn’t create your account. Please try again.',
  'we couldn’t sign you in. please try again.': 'We couldn’t sign you in. Please try again.',
  'we couldn’t sign you out. please try again.': 'We couldn’t sign you out. Please try again.',
  'we couldn’t create the account. please try again.': 'We couldn’t create the account. Please try again.',
  'we couldn’t load this problem. please try again.': 'We couldn’t load this problem. Please try again.',
  'we couldn’t upload your file. please try again.': 'We couldn’t upload your file. Please try again.',
  'compilation error': 'Your code did not compile. Check the compiler output and try again.',
  'wrong answer': 'Your solution did not pass all test cases. Review the failing cases and try again.',
  'time limit exceeded': 'Your solution took too long to finish. Try improving its efficiency.',
  'runtime error': 'Your code stopped unexpectedly while running. Check your code and try again.',
  'problem not found': 'We couldn’t find this problem. It may have been removed.',
  'failed to fetch': 'We couldn’t connect to the server. Check your internet connection and try again.',
  'network error': 'We couldn’t connect to the server. Check your internet connection and try again.'
};

const getErrorText = (error) => {
  if (typeof error === 'string') return error;
  if (!error || typeof error !== 'object') return '';

  if (typeof error.response?.data === 'string') return error.response.data;

  const data = error.response?.data;
  if (data && typeof data === 'object') {
    for (const key of ['message', 'error', 'detail']) {
      if (typeof data[key] === 'string') return data[key];
    }
    if (Array.isArray(data.errors)) {
      const firstMessage = data.errors.find((item) => typeof item === 'string' || typeof item?.message === 'string');
      if (typeof firstMessage === 'string') return firstMessage;
      if (firstMessage?.message) return firstMessage.message;
    }
  }

  if (typeof error.message === 'string') return error.message;
  return '';
};

export function getUserErrorMessage(error, context = 'default') {
  const text = getErrorText(error).trim();
  const normalized = text.toLowerCase();
  const fallback = fallbackMessages[context] || fallbackMessages.default;

  if (!text || typeof text !== 'string') return fallback;
  if (/\be11000\b|duplicate key|duplicate.*email|email.*duplicate|already exists/.test(normalized)) {
    return 'We couldn’t complete that request. Please try again.';
  }

  if (knownMessages[normalized]) return knownMessages[normalized];
  if (normalized.includes('compilation error')) return knownMessages['compilation error'];
  if (normalized.includes('wrong answer')) return knownMessages['wrong answer'];
  if (normalized.includes('time limit exceeded')) return knownMessages['time limit exceeded'];
  if (normalized.includes('runtime error')) return knownMessages['runtime error'];
  if (normalized.includes('invalid credential')) return knownMessages['invalid credentials'];
  if (normalized.includes('password') && /(weak|strong|week)/.test(normalized)) return knownMessages['weak password'];
  if (normalized.includes('email') && normalized.includes('invalid')) return knownMessages['invalid email'];
  if (normalized.includes('network') || normalized.includes('failed to fetch') || normalized.includes('timeout')) {
    return 'We couldn’t connect to the server. Check your internet connection and try again.';
  }

  const trimmedText = text.trimStart();
  const isStructuredText = trimmedText.startsWith('{') || trimmedText.startsWith('[');
  const isTechnical = isStructuredText || /(\b(error|exception|stack|mongoose|mongo|mongodb|axios|redis|jwt|econnrefused|internal server)\b)|(\bat\s+\w+[\s.(])|(\bstatus code\b)/i.test(text);
  if (isTechnical) return fallback;

  return fallback;
}

export default getUserErrorMessage;
