export interface AppPropagation {
  tag: string
  context: Context | undefined
  depServices: AppPropagation[]
  register: (cxt: Context) => void
  loginCallback: () => void
  logoutCallback: () => void
}