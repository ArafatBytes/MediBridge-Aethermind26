export const joinPath = (code: string) => '/join/' + code
export const signUpPath = (code: string) => '/register?invite=' + code

export function validCode(code: string | null): code is string {
  return !!code && /^[a-f0-9]{24}\.[a-f0-9]{24}$/.test(code)
}

export function referralFrom(search: string) {
  const code = new URLSearchParams(search).get('invite')
  return validCode(code) ? code : undefined
}

export function senderOf(code: string) {
  return code.split('.')[0]
}
export function confirmation(code: string, memberId: string) {
  return code + '.' + memberId
}
