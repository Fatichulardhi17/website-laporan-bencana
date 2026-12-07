export function friendlyAuthError(message: string) {
  if (/invalid login credentials/i.test(message)) {
    return "Email atau password salah.";
  }
  if (/email not confirmed/i.test(message)) {
    return "Email belum diverifikasi. Cek kotak masuk Anda, lalu coba masuk lagi.";
  }
  if (/user already registered/i.test(message)) {
    return "Email ini sudah terdaftar. Coba masuk.";
  }
  if (/password should be at least/i.test(message)) {
    return "Password terlalu pendek. Gunakan minimal 6 karakter.";
  }
  if (/rate limit|too many requests/i.test(message)) {
    return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  }
  if (/failed to fetch|network/i.test(message)) {
    return "Koneksi ke server gagal. Periksa jaringan Anda lalu coba lagi.";
  }
  return message;
}
