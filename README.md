

# 🔐 NestJS JWT Authentication & Role-Based Access Control (RBAC)

REST API berbasis **NestJS** dan **Prisma ORM** yang mengimplementasikan sistem autentikasi **JWT (Access Token + HttpOnly Refresh Token Cookie)**, *token rotation*, pembatasan percobaan login (*rate limiting*), serta kontrol akses berbasis peran (**RBAC**) pada modul **Datasets** dan **Tasks**.

Link Github : https://github.com/stpndrs/tugas11-nest-jwt
---

## 📋 Fitur Utama

- **Autentikasi Lengkap (`/auth`)**: Registrasi akun, login, pembaruan token (*refresh*), logout, dan pengambilan profil pengguna aktif (`/auth/me`).
- **Dual-Token Security**:
  - **Access Token (JWT)**: Berlaku singkat (`15m` secara default) untuk otorisasi setiap *request*.
  - **Refresh Token (HttpOnly Cookie)**: Disimpan sebagai *hash* SHA-256 di database dengan masa berlaku 7 hari (`httpOnly: true`, `sameSite: 'lax'`, `path: '/auth'`) serta mendukung *token rotation* dan *revocation*.
- **Brute-Force Protection**: Pembatasan kecepatan (*rate limiting*) menggunakan `@nestjs/throttler` pada endpoint `POST /auth/login` (maksimal 5 percobaan per 60 detik).
- **Role-Based Access Control (RBAC) & Ownership**:
  - Proteksi rute menggunakan `JwtAuthGuard` dan `RolesGuard` dengan dekorator kustom `@Roles()` serta `@CurrentUser()`.
  - Validasi kepemilikan (*ownership*) pada modul **Datasets** (pengguna hanya dapat melihat miliknya sendiri, sedangkan `admin` dapat mengakses seluruh dataset).

---

## 🛠️ Teknologi yang Digunakan

- **Framework**: [NestJS](https://nestjs.com/) (TypeScript)
- **ORM & Database**: [Prisma ORM](https://www.prisma.io/)
- **Autentikasi & Keamanan**: `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `bcrypt`, `@nestjs/throttler`, `cookie-parser`

---

## ⚙️ Konfigurasi Environment (`.env`)

Buat file `.env` di direktori utama (*root*) proyek dan sesuaikan variabel berikut:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/nama_database"
JWT_SECRET="ganti-dengan-secret-key-produksi-yang-kuat"
JWT_EXPIRES_IN="15m"

```

---

## 🚀 Cara Menjalankan Proyek

1. **Install dependencies**
```bash
npm install

```


2. **Generate Prisma Client & jalankan migrasi database**
```bash
npx prisma generate
npx prisma migrate dev

```


3. **Jalankan server dalam mode development**
```bash
npm run start:dev

```



---

## 📌 Daftar Endpoint API

### 1. Autentikasi (`/auth`)

| Method | Endpoint | Akses | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Publik | Mendaftarkan pengguna baru dan mengatur cookie `refresh_token` |
| `POST` | `/auth/login` | Publik (Throttled: 5/mnt) | Login pengguna, mengembalikan `accessToken` & cookie `refresh_token` |
| `POST` | `/auth/refresh` | Cookie `refresh_token` | Memperbarui `accessToken` dan merotasi `refresh_token` |
| `POST` | `/auth/logout` | Cookie `refresh_token` | Mencabut (*revoke*) `refresh_token` di database dan menghapus cookie |
| `GET` | `/auth/me` | Bearer JWT | Mengambil profil pengguna yang sedang login |

### 2. Datasets (`/datasets`)

| Method | Endpoint | Akses | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/datasets` | Bearer JWT | Membuat dataset baru atas nama pengguna yang login |
| `GET` | `/datasets` | Bearer JWT | Mengambil semua dataset milik pengguna yang login |
| `GET` | `/datasets/:id` | Bearer JWT (Owner / Admin) | Mengambil detail dataset berdasarkan ID |
| `GET` | `/datasets/admin/all` | Bearer JWT (`Role.admin`) | Mengambil seluruh dataset dari semua pengguna |

### 3. Tasks (`/tasks`)

| Method | Endpoint | Akses | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/tasks` | Bearer JWT | Menambahkan task baru |
| `GET` | `/tasks` | Bearer JWT | Mengambil seluruh daftar task |
| `GET` | `/tasks/:id` | Bearer JWT | Mengambil detail task berdasarkan ID |
| `PATCH` | `/tasks/:id` | Bearer JWT | Memperbarui data task berdasarkan ID |
| `DELETE` | `/tasks/:id` | Bearer JWT | Menghapus task berdasarkan ID |

---

## 💻 Arsitektur & Cuplikan Kode Utama

### 1. Konfigurasi Konstanta Token & Cookie (`src/auth/auth.constant.ts`)

```typescript
export const JWT_SECRET =
  process.env.JWT_SECRET ?? 'dev-secret-ganti-di-produksi';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '15m';

export const REFRESH_TOKEN_COOKIE_NAME = 'refresh_token';
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/auth',
};

```

### 2. Rotasi Refresh Token & Hashing (`src/auth/auth.service.ts`)

```typescript
const newRawToken = this.generateRawToken();
const newExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

await this.prisma.$transaction([
  this.prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  }),
  this.prisma.refreshToken.create({
    data: {
      tokenHash: this.hashToken(newRawToken),
      userId: stored.user.id,
      expiresAt: newExpiresAt,
    },
  }),
]);

```

### 3. Proteksi RBAC & Ownership (`src/datasets/datasets.controller.ts`)

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('datasets')
export class DatasetsController {
  constructor(private readonly datasetsService: DatasetsService) {}

  @Get()
  findMine(@CurrentUser() user: AuthUser) {
    return this.datasetsService.findAllByOwner(user.id);
  }

  @Roles(Role.admin)
  @Get('admin/all')
  findAllAdmin() {
    return this.datasetsService.findAll();
  }
}

```

---

## 📸 Screenshot Pengujian API

### 1. Sebelum Login (`unauthorized`)
![Unauthorized](./docs/unauthorized.png)
### 2. Login (`get token, refresh token`)
![Auth](./docs/auth.png)
### 3. Setelah Login (`authorized`)
![Authorized](./docs/authorized.png)

```