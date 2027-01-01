// Common mailbox syntax suitable for displaying as a single mailto address.
// Deliberately reject URI query delimiters, control characters and malformed dots.
const mailbox=/^[a-z0-9_+'-]+(?:\.[a-z0-9_+'-]+)*@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i
export function isSafeEmail(value){
  return typeof value==='string'&&value.length<=254&&value.indexOf('@')<=64&&mailbox.test(value)
}
export function hasUnsafeHeaderChars(value){return /\p{Cc}/u.test(value)}
