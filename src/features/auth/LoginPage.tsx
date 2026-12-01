import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { FieldError, Input, Label } from '@/components/ui/input'
import { env } from '@/config/env'
import { cn } from '@/lib/utils'
import { demoUsers, hrms, MOCK_PASSWORD } from '@/services/hrms'
import { roleLabel, useAuthStore } from '@/store/auth'
import type { User } from '@/types'

const schema = z.object({
  email: z.email('Enter a valid email'),
  password: z.string().min(6, 'Minimum 6 characters'),
})
type FormValues = z.infer<typeof schema>

function FloatingCards() {
  return (
    <div className="relative mx-auto h-[340px] w-full max-w-md">
      {/* punch card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.7 }}
        className="absolute top-6 left-0 w-72"
      >
        <div className="glass animate-float rounded-2xl p-4 text-white shadow-2xl">
          <div className="flex items-center gap-3">
            <Avatar name="Aarav Sharma" size="md" />
            <div className="flex-1">
              <p className="text-sm font-semibold">Aarav Sharma</p>
              <p className="flex items-center gap-1 text-xs text-white/70">
                <MapPin className="size-3" /> Pune HQ · inside geo-fence
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-[11px] tracking-wider text-white/60 uppercase">Checked in</p>
              <p className="font-display text-3xl font-bold">09:24</p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-medium text-emerald-200">
              <ShieldCheck className="size-3.5" /> Face + GPS
            </span>
          </div>
        </div>
      </motion.div>

      {/* attendance mini chart */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.7 }}
        className="absolute top-36 right-0 w-56"
      >
        <div className="glass animate-float rounded-2xl p-4 text-white shadow-2xl [animation-delay:-2s]">
          <p className="text-xs text-white/70">Attendance this week</p>
          <p className="font-display text-2xl font-bold">96.4%</p>
          <div className="mt-3 flex h-14 items-end gap-1.5">
            {[62, 80, 71, 95, 88, 100].map((h, i) => (
              <motion.span
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ delay: 0.8 + i * 0.08, duration: 0.6 }}
                className="flex-1 rounded-md bg-white/80"
              />
            ))}
          </div>
        </div>
      </motion.div>

      {/* approval toast */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.75, duration: 0.7 }}
        className="absolute bottom-0 left-10 w-64"
      >
        <div className="glass animate-float flex items-center gap-3 rounded-2xl p-3 text-white shadow-2xl [animation-delay:-4s]">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-400/25">
            <CheckCircle2 className="size-5 text-emerald-200" />
          </span>
          <div>
            <p className="text-sm font-medium">Leave approved</p>
            <p className="text-xs text-white/65">Casual Leave · 18 Dec</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [showPw, setShowPw] = useState(false)
  const [pending, setPending] = useState<{ token: string; user: User } | null>(null)
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })
  const email = watch('email')

  const finish = (token: string, user: User, membershipId?: string) => {
    login(
      token,
      user,
      user.memberships.find((m) => m.id === membershipId),
    )
    toast.success(`Welcome back, ${user.name.split(' ')[0]}!`)
    navigate('/')
  }

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await hrms.login(values.email, values.password)
      if (res.user.memberships.length > 1) setPending(res)
      else finish(res.token, res.user)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Login failed')
    }
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      {/* ---------- brand side ---------- */}
      <div className="bg-brand-gradient relative hidden overflow-hidden p-12 lg:flex lg:flex-col">
        <div className="pointer-events-none absolute inset-0 [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:44px_44px] opacity-[0.07]" />
        <div className="animate-blob absolute -top-24 -left-24 size-96 rounded-full bg-white/15 blur-3xl" />
        <div className="animate-blob absolute -right-32 -bottom-32 size-[28rem] rounded-full bg-black/25 blur-3xl [animation-delay:-6s]" />

        <div className="relative flex items-center gap-2.5 text-white">
          <div className="glass grid size-11 place-items-center rounded-2xl">
            <Fingerprint className="size-6" />
          </div>
          <span className="font-display text-xl font-bold">WorkPulse</span>
        </div>

        <div className="relative my-auto py-10">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-white"
          >
            <Sparkles className="size-3.5" /> Smart attendance for modern teams
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-5 max-w-lg text-[44px] leading-[1.08] font-extrabold text-white"
          >
            Attendance, leave & payroll in one calm place.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="mt-4 max-w-md text-white/75"
          >
            Biometric & selfie punches, approvals and payslips for every organization you work with.
          </motion.p>
          <div className="mt-10">
            <FloatingCards />
          </div>
        </div>

        <div className="relative flex items-center gap-6 text-sm text-white/70">
          <span>
            <b className="text-white">500+</b> organizations
          </span>
          <span>
            <b className="text-white">1.2M</b> punches / month
          </span>
          <span>
            <b className="text-white">99.9%</b> uptime
          </span>
        </div>
      </div>

      {/* ---------- form side ---------- */}
      <div className="relative flex items-center justify-center overflow-hidden p-6 sm:p-10">
        <div className="bg-accent/10 pointer-events-none absolute -top-40 -right-40 size-96 rounded-full blur-3xl" />
        <AnimatePresence mode="wait">
          {!pending ? (
            <motion.form
              key="login"
              onSubmit={handleSubmit(onSubmit)}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="relative w-full max-w-md space-y-6"
            >
              <div className="flex items-center gap-2.5 lg:hidden">
                <div className="bg-brand-gradient grid size-10 place-items-center rounded-xl text-white">
                  <Fingerprint className="size-5" />
                </div>
                <span className="font-display text-xl font-bold">WorkPulse</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold">
                  Welcome <span className="animate-shine text-brand-gradient">back</span> 👋
                </h1>
                <p className="text-muted-foreground mt-2 text-sm">
                  Sign in with your work email to continue.
                </p>
              </div>

              {env.useMock && (
                <div className="bg-card/60 rounded-2xl border border-dashed p-4">
                  <p className="text-muted-foreground mb-3 text-xs font-medium">
                    Quick demo login · password{' '}
                    <code className="bg-muted rounded px-1">{MOCK_PASSWORD}</code>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {demoUsers.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setValue('email', u.email, { shouldValidate: true })
                          setValue('password', MOCK_PASSWORD, { shouldValidate: true })
                        }}
                        className={cn(
                          'bg-card hover:border-accent flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-xs font-medium transition hover:-translate-y-0.5 hover:shadow-md',
                          email === u.email &&
                            'border-accent bg-secondary text-secondary-foreground',
                        )}
                      >
                        <Avatar name={u.name} size="xs" />
                        {roleLabel[u.role]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    className="h-11 pl-9"
                    {...register('email')}
                  />
                </div>
                <FieldError message={errors.email?.message} />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button
                    type="button"
                    className="text-primary text-xs font-medium hover:underline"
                    onClick={() => toast.info('Reset link flow comes with the API')}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                  <Input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="h-11 px-9"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <FieldError message={errors.password?.message} />
              </div>
              <Button
                type="submit"
                size="lg"
                className="group bg-brand-gradient h-12 w-full text-base"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : 'Sign in'}
                {!isSubmitting && (
                  <ArrowRight className="transition-transform group-hover:translate-x-1" />
                )}
              </Button>
              <p className="text-muted-foreground text-center text-xs">
                Protected by role-based access · Every organization's data is isolated
              </p>
            </motion.form>
          ) : (
            <motion.div
              key="org"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="w-full max-w-md space-y-6"
            >
              <div>
                <h1 className="text-3xl font-bold">Choose organization</h1>
                <p className="text-muted-foreground mt-2 text-sm">
                  {pending.user.name}, you belong to {pending.user.memberships.length}{' '}
                  organizations.
                </p>
              </div>
              <div className="space-y-3">
                {pending.user.memberships.map((m, i) => (
                  <motion.button
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    onClick={() => finish(pending.token, pending.user, m.id)}
                    className="group bg-card hover:border-accent flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <span className="bg-brand-gradient grid size-12 place-items-center rounded-xl text-white">
                      <Building2 className="size-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold">{m.orgName}</span>
                      <span className="text-muted-foreground text-sm">{roleLabel[m.role]}</span>
                    </span>
                    <ArrowRight className="text-muted-foreground group-hover:text-primary size-5 transition group-hover:translate-x-1" />
                  </motion.button>
                ))}
              </div>
              <Button variant="ghost" onClick={() => setPending(null)}>
                ← Use another account
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
