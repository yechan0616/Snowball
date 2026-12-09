export const authMessages = {
  signIn: {
    title: '로그인',
    description: '보유 종목을 저장하려면 로그인하세요. 계산기는 로그인 없이 쓸 수 있어요.',
    submit: '로그인',
    toSignUp: '계정이 없나요?',
    toSignUpLink: '회원가입',
  },
  signUp: {
    title: '회원가입',
    description: '이메일과 비밀번호로 계정을 만들어요. 메일은 보내지 않아요.',
    submit: '가입하기',
    toSignIn: '이미 계정이 있나요?',
    toSignInLink: '로그인',
  },
  field: {
    email: '이메일',
    password: '비밀번호',
    passwordHint: '8자 이상',
    name: '이름',
    nameHint: '선택, 20자 이하',
    currentPassword: '지금 비밀번호',
    newPassword: '새 비밀번호',
  },
  submitting: '처리하는 중이에요.',
  signInLink: '로그인',
  signOut: '로그아웃',
  accountFallback: '내 계정',
  showPassword: '비밀번호 보기',
  hidePassword: '비밀번호 숨기기',
  issue: {
    email: { invalid: '이메일 형식이 맞지 않아요.', taken: '이미 가입한 이메일이에요.' },
    password: {
      too_small: '비밀번호는 8자 이상이에요.',
      too_big: '비밀번호는 128자 이하예요.',
      same_as_email: '이메일과 다른 비밀번호를 써 주세요.',
      required: '비밀번호를 넣어 주세요.',
    },
    newPassword: {
      too_small: '새 비밀번호는 8자 이상이에요.',
      too_big: '새 비밀번호는 128자 이하예요.',
      same_as_current: '지금 비밀번호와 다른 비밀번호를 써 주세요.',
    },
    currentPassword: {
      required: '지금 비밀번호를 넣어 주세요.',
      incorrect: '지금 비밀번호가 맞지 않아요.',
    },
    name: { too_big: '이름은 20자 이하예요.' },
  },
  problem: {
    AUTH_INVALID_CREDENTIALS: '이메일 또는 비밀번호가 맞지 않아요.',
    RATE_LIMITED: '시도가 너무 많아요. 잠시 뒤에 다시 시도해 주세요.',
  } as Record<string, string>,
} as const
