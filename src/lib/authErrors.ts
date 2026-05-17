export function getAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'auth/invalid-email':
      return 'The phone number format is invalid.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/user-not-found':
      return 'No account found with this phone number.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/email-already-in-use':
      return 'This phone number is already registered.';
    case 'auth/operation-not-allowed':
      return 'Authentication method is not enabled. Please enable "Email/Password" sign-in provider in your Firebase Console.';
    case 'auth/weak-password':
      return 'The password is too weak. Use a stronger password.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Access has been temporarily disabled.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/unauthorized-domain':
      return 'Unauthorized Domain: Access your Firebase Console (Authentication > Settings > Authorized domains) and add the current domain to the list.';
    case 'auth/invalid-credential':
      return 'Invalid phone number or password.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
}
