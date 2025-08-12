"use client";
import styles from "./login.module.css";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Login gagal");
      } else {
        localStorage.setItem("token", data.token);
        router.replace("/onboarding");
      }
    } catch (err) {
      setError("Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logoWrap}>
          <div className={styles.logo}>
            <Image src="/search-logo.png" alt="Cariin Logo" width={48} height={48} priority />
          </div>
          <h1 className={styles.title}>Cariin</h1>
          <p className={styles.subtitle}>Cari Harga Termurah</p>
        </div>
        <form className={styles.form} autoComplete="off" onSubmit={handleSubmit}>
          <input name="email" type="email" placeholder="Masukkan email" className={styles.input} value={form.email} onChange={handleChange} required />
          <input name="password" type="password" placeholder="Masukkan password" className={styles.input} value={form.password} onChange={handleChange} required />
          <button type="submit" className={styles.button} disabled={loading}>{loading ? "Masuk..." : "Masuk"}</button>
          {error && <div className={styles.error} style={{marginTop:8}}>{error}</div>}
        </form>
        <div className={styles.bottomText}>
          <Link href="/register">Daftar</Link> &nbsp;|&nbsp; <Link href="#">Lupa Password?</Link>
        </div>
      </div>
    </div>
  );
} 