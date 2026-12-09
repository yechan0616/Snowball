type ZodIssueLike = { path: readonly PropertyKey[]; code: string; message: string }

export const zodIssuesToFieldIssues = (issues: readonly ZodIssueLike[]) =>
  issues.map((issue) => ({
    field: issue.path.map(String).join('.'),
    reason: issue.code === 'custom' ? issue.message : issue.code,
  }))
