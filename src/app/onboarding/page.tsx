"use client";
import styles from "./onboarding.module.css";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api";

const slides = [
  {
    id: 1,
    title: "Selamat Datang di Cariin!",
    subtitle: "Temukan harga terbaik untuk produk yang Anda cari",
    description: "Cariin membantu Anda membandingkan harga dari berbagai e-commerce dalam satu tempat.",
    image: "/search-logo.png",
    color: "#2986f5"
  },
  {
    id: 2,
    title: "Cari Produk",
    subtitle: "Ketik nama produk yang ingin Anda cari",
    description: "Masukkan nama produk di search bar dan tekan Enter. Kami akan mencari di berbagai marketplace.",
    image: "🔍",
    color: "#4caf50"
  },
  {
    id: 3,
    title: "Bandingkan Harga",
    subtitle: "Lihat perbandingan harga dari berbagai e-commerce",
    description: "Dapatkan informasi harga, rating, dan review dari Tokopedia, Shopee, Bukalapak, dan Lazada.",
    image: "📊",
    color: "#ff9800"
  },
  {
    id: 4,
    title: "Pilih Preferensi",
    subtitle: "Atur preferensi pencarian Anda",
    description: "Pilih kategori produk yang sering Anda cari untuk pengalaman yang lebih personal.",
    image: "⚙️",
    color: "#9c27b0"
  }
];

const categories = [
  { id: "electronics", name: "Elektronik", icon: "📱", description: "Smartphone, Laptop, Gadget" },
  { id: "fashion", name: "Fashion", icon: "👕", description: "Pakaian, Sepatu, Aksesoris" },
  { id: "home", name: "Rumah Tangga", icon: "🏠", description: "Furniture, Dekorasi, Peralatan" },
  { id: "beauty", name: "Kecantikan", icon: "💄", description: "Kosmetik, Skincare, Parfum" },
  { id: "sports", name: "Olahraga", icon: "⚽", description: "Sepatu Olahraga, Peralatan Gym" },
  { id: "books", name: "Buku & Hobi", icon: "📚", description: "Buku, Mainan, Koleksi" }
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isLastSlide, setIsLastSlide] = useState(false);

  useEffect(() => {
    setIsLastSlide(currentSlide === slides.length - 1);
  }, [currentSlide]);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const finishOnboarding = async () => {
    try {
      // Simpan preferensi user ke localStorage
      localStorage.setItem("userCategories", JSON.stringify(selectedCategories));
      
      // Simpan preferensi user ke backend (opsional)
      const token = localStorage.getItem("token");
      if (token) {
        await fetch(`${API_BASE}/users/preferences`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ categories: selectedCategories })
        });
      }
    } catch (error) {
      console.log("Gagal menyimpan preferensi");
    }
    
    // Redirect ke dashboard
    router.replace("/dashboard");
  };

  const skipOnboarding = () => {
    router.replace("/dashboard");
  };

  return (
    <div className={styles.container}>
      <div className={styles.slider}>
        <div className={styles.slideContent}>
          <div className={styles.slideHeader}>
            <div className={styles.logo}>
              <Image src="/search-logo.png" alt="Cariin Logo" width={48} height={48} />
            </div>
            <h1 className={styles.title}>{slides[currentSlide].title}</h1>
            <h2 className={styles.subtitle}>{slides[currentSlide].subtitle}</h2>
          </div>

          <div className={styles.slideBody}>
            {isLastSlide ? (
              <div className={styles.categoriesSection}>
                <p className={styles.description}>{slides[currentSlide].description}</p>
                <div className={styles.categoriesGrid}>
                  {categories.map(category => (
                    <div
                      key={category.id}
                      className={`${styles.categoryCard} ${selectedCategories.includes(category.id) ? styles.selected : ''}`}
                      onClick={() => toggleCategory(category.id)}
                    >
                      <div className={styles.categoryIcon}>{category.icon}</div>
                      <div className={styles.categoryInfo}>
                        <h3 className={styles.categoryName}>{category.name}</h3>
                        <p className={styles.categoryDesc}>{category.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className={styles.slideInfo}>
                <div className={styles.slideImage}>
                  {slides[currentSlide].image.startsWith('/') ? (
                    <Image src={slides[currentSlide].image} alt="Slide" width={120} height={120} />
                  ) : (
                    <span className={styles.emoji}>{slides[currentSlide].image}</span>
                  )}
                </div>
                <p className={styles.description}>{slides[currentSlide].description}</p>
              </div>
            )}
          </div>
        </div>

        <div className={styles.slideFooter}>
          <div className={styles.indicators}>
            {slides.map((_, index) => (
              <div
                key={index}
                className={`${styles.indicator} ${index === currentSlide ? styles.active : ''}`}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>

          <div className={styles.actions}>
            {currentSlide > 0 && (
              <button className={styles.btnSecondary} onClick={prevSlide}>
                Sebelumnya
              </button>
            )}
            {!isLastSlide ? (
              <button className={styles.btnPrimary} onClick={nextSlide}>
                Selanjutnya
              </button>
            ) : (
              <button 
                className={styles.btnPrimary} 
                onClick={finishOnboarding}
                disabled={selectedCategories.length === 0}
              >
                Mulai Jelajahi
              </button>
            )}
          </div>

          <button className={styles.skipBtn} onClick={skipOnboarding}>
            Lewati
          </button>
        </div>
      </div>
    </div>
  );
} 