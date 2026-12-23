// Account and onboarding parts (ADR-022): a composing layer like site; nothing imports it.
export { AuthLayout, type AuthLayoutProps } from './AuthLayout.js'
export type { AccountFormProps, AuthProvider, FormAction } from './form-parts.js'
export { SignInForm, type SignInFormProps, type SignInFormLabels } from './SignInForm.js'
export { SignUpForm, type SignUpFormProps, type SignUpFormLabels } from './SignUpForm.js'
export {
  ForgotPasswordForm,
  type ForgotPasswordFormProps,
  type ForgotPasswordFormLabels,
} from './ForgotPasswordForm.js'
export {
  ResetPasswordForm,
  type ResetPasswordFormProps,
  type ResetPasswordFormLabels,
} from './ResetPasswordForm.js'
export { VerifyCodeForm, type VerifyCodeFormProps, type VerifyCodeFormLabels } from './VerifyCodeForm.js'
