export const COOKIE_MAX_AGE_1_YEAR = 365 * 24 * 60 * 60

// Format time to days hours minutes from minutes
export const formatTime = (minutes: number): string => {
  if (minutes < 0)
    return '0m'
  const days = Math.floor(minutes / (24 * 60))

  minutes %= 24 * 60

  const hours = Math.floor(minutes / 60)

  minutes %= 60

  return `${days}d ${hours}h ${minutes}m`
}

export const phoneNumberValidator = (value: string) => {
  const regex = /^\+(\d{1,3})(\d{9,15})$/
  if (!regex.test(value))
    return 'Please enter a valid phone number with the country code (e.g., +2547XXXXXXXX)'

  const [, countryCode, localNumber] = value.match(regex) || []
  const totalDigits = (countryCode + localNumber).length

  if (totalDigits < 12 || totalDigits > 15)
    return 'Phone number must be between 12 and 15 digits long, including the country code.'

  return true
}

export function toTitleCase(str: string) {
  return str.replace(
    /\w\S*/g,
    text => text.charAt(0).toUpperCase() + text.substring(1).toLowerCase(),
  )
}
