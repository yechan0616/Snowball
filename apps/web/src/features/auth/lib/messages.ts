export const authMessages = {
  title: '로그인',
  description: '보유 종목을 저장하려면 로그인하세요. 계산기는 로그인 없이 쓸 수 있어요.',
  googleUnconfigured: 'Google 로그인이 설정되지 않았어요.',
  googleLoading: 'Google 로그인을 준비하고 있어요.',
  googleFailed: 'Google 로그인을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.',
  devSignIn: '개발 계정으로 로그인',
  devHint: '개발 환경에서만 보여요.',
  signingIn: '로그인하는 중이에요.',
  signIn: '로그인',
  signOut: '로그아웃',
  accountFallback: '내 계정',
  problem: {
    AUTH_GOOGLE_TOKEN_INVALID: 'Google 로그인을 확인하지 못했어요. 다시 시도해 주세요.',
    AUTH_NONCE_INVALID: '로그인 시간이 지났어요. 다시 시도해 주세요.',
    AUTH_GOOGLE_UNAVAILABLE: 'Google 로그인을 지금 쓸 수 없어요. 잠시 뒤에 다시 시도해 주세요.',
  } as Record<string, string>,
} as const
