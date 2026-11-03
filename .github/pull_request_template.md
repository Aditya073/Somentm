## What and why
<!-- Linked FR / milestone, e.g. FR-4.2, M4 -->

## Checklist
- [ ] Linked FR / milestone
- [ ] `pnpm db:test` green (if SQL changed), with NEW tests for the new behaviour
- [ ] `pnpm typecheck` green
- [ ] Tested on a real Android device (screen recording attached for UI changes)
- [ ] RLS: a second consumer can't read/write my rows (test added)
- [ ] Errors use `raise_app_error` codes + copy in `lib/errors.ts`
- [ ] Loading / empty / error / offline states handled
- [ ] No hard-coded prices, quotas or phone numbers (DB or env)
- [ ] 112 + dispatch number reachable from the SOS screen in every state
- [ ] Docs updated if behaviour differs from them